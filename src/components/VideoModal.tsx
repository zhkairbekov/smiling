import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  PictureInPicture2,
  RotateCcw,
  RotateCw,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useFinePointer } from '../hooks/useMotionPrefs';

interface VideoModalProps {
  isOpen: boolean;
  src: string;
  title: string;
  subtitle?: string;
  poster?: string;
  onClose: () => void;
}

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  src,
  title,
  subtitle,
  poster,
  onClose,
}) => {
  const finePointer = useFinePointer();
  const useCustomControls = finePointer;

  const playerWrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const isScrubbingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverPercent, setHoverPercent] = useState(0);

  const pipSupported =
    typeof document !== 'undefined' && Boolean(document.pictureInPictureEnabled);

  const scheduleHideControls = useCallback(() => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setControlsVisible(true);
    if (!videoRef.current?.paused && !isScrubbingRef.current) {
      hideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
        setSpeedMenuOpen(false);
      }, 2400);
    }
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || hasError) return;
    if (video.paused || video.ended) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    scheduleHideControls();
  }, [hasError, scheduleHideControls]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted || video.volume === 0) {
      video.muted = false;
      if (video.volume === 0) {
        video.volume = 0.7;
        setVolume(0.7);
      }
      setIsMuted(false);
    } else {
      video.muted = true;
      setIsMuted(true);
    }
    scheduleHideControls();
  }, [scheduleHideControls]);

  const seekTo = useCallback(
    (nextTime: number) => {
      const video = videoRef.current;
      if (!video || !Number.isFinite(video.duration)) return;
      const clamped = Math.max(0, Math.min(video.duration, nextTime));
      video.currentTime = clamped;
      setCurrentTime(clamped);
      scheduleHideControls();
    },
    [scheduleHideControls]
  );

  const toggleFullscreen = useCallback(() => {
    const container = playerWrapRef.current;
    const video = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (container?.requestFullscreen) {
      container.requestFullscreen().catch(() => {});
    } else if (video?.webkitEnterFullscreen) {
      video.webkitEnterFullscreen();
    }
  }, []);

  const togglePiP = useCallback(() => {
    const video = videoRef.current;
    if (!video || !document.pictureInPictureEnabled) return;
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture().catch(() => {});
    } else {
      video.requestPictureInPicture().catch(() => {});
    }
  }, []);

  const handleSpeedChange = (rate: number) => {
    const video = videoRef.current;
    if (video) video.playbackRate = rate;
    setPlaybackRate(rate);
    setSpeedMenuOpen(false);
    scheduleHideControls();
  };

  // Autoplay when opened
  useEffect(() => {
    if (!isOpen) return;
    const video = videoRef.current;
    if (!video) return;
    const playPromise = video.play();
    if (playPromise) {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, [isOpen, src]);

  // Body scroll lock & YouTube keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) return;
        e.preventDefault();
        onClose();
        return;
      }

      // On native mobile controls, don't hijack standard video keys
      if (!useCustomControls) return;

      const key = e.key.toLowerCase();
      if (e.key === ' ' || key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (key === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (key === 'j') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime ?? 0) - 10);
      } else if (key === 'l') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime ?? 0) + 10);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime ?? 0) - 5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekTo((videoRef.current?.currentTime ?? 0) + 5);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const v = Math.min(1, (videoRef.current?.volume ?? 1) + 0.1);
        if (videoRef.current) {
          videoRef.current.volume = v;
          videoRef.current.muted = false;
        }
        setVolume(v);
        setIsMuted(false);
        scheduleHideControls();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const v = Math.max(0, (videoRef.current?.volume ?? 1) - 0.1);
        if (videoRef.current) {
          videoRef.current.volume = v;
          videoRef.current.muted = v === 0;
        }
        setVolume(v);
        setIsMuted(v === 0);
        scheduleHideControls();
      }
    };

    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      scheduleHideControls();
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, [
    isOpen,
    onClose,
    scheduleHideControls,
    seekTo,
    toggleFullscreen,
    toggleMute,
    togglePlay,
    useCustomControls,
  ]);

  // Scrubbing pointer helpers (YouTube-style click & drag)
  const getRatioFromClientX = (clientX: number): number => {
    const bar = progressBarRef.current;
    if (!bar) return 0;
    const rect = bar.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
  };

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!duration) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    isScrubbingRef.current = true;
    const ratio = getRatioFromClientX(e.clientX);
    seekTo(ratio * duration);
  };

  const handleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!duration) return;
    const ratio = getRatioFromClientX(e.clientX);
    setHoverPercent(ratio * 100);
    setHoverTime(ratio * duration);
    if (isScrubbingRef.current) {
      seekTo(ratio * duration);
    }
  };

  const handleBarPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    isScrubbingRef.current = false;
    scheduleHideControls();
  };

  const updateBuffered = (video: HTMLVideoElement) => {
    if (!video.duration || video.buffered.length === 0) return;
    const end = video.buffered.end(video.buffered.length - 1);
    setBufferedPercent(Math.min(100, (end / video.duration) * 100));
  };

  if (!isOpen) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const showChrome = !isPlaying || controlsVisible || speedMenuOpen || hasError;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Видео — ${title}`}
      data-native-cursor="true"
      onClick={onClose}
      className="modal-backdrop fixed inset-0 z-[85] flex items-center justify-center bg-black/92 p-3 backdrop-blur-md sm:p-8"
    >
      <div
        ref={playerWrapRef}
        onClick={(e) => e.stopPropagation()}
        onMouseMove={useCustomControls ? scheduleHideControls : undefined}
        onMouseLeave={() => {
          if (useCustomControls && isPlaying && !speedMenuOpen) {
            setControlsVisible(false);
          }
        }}
        className={`modal-panel relative w-full overflow-hidden bg-black shadow-2xl ${
          isFullscreen
            ? 'flex h-full max-w-none items-center justify-center'
            : 'max-w-[1160px] rounded-[2px] border border-white/[0.1]'
        }`}
      >
        {/* Mobile / Touch Header Bar (keeps native browser video controls 100% unobstructed) */}
        {!useCustomControls && (
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0d0d0d] px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-display text-xs tracking-[0.2em] text-[#F5F5F5] uppercase">
                {title}
              </p>
              {subtitle && (
                <p className="mt-0.5 truncate text-[11px] text-[#858585]">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть плеер"
              className="btn-tactile inline-flex h-9 w-9 shrink-0 items-center justify-center text-[#F5F5F5] hover:text-[#B9A58A]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Video Stage */}
        <div
          className={`relative w-full bg-black ${
            isFullscreen ? 'h-full w-full' : 'aspect-video'
          }`}
        >
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            controls={!useCustomControls}
            controlsList="nodownload"
            playsInline
            preload="metadata"
            onClick={useCustomControls ? togglePlay : undefined}
            onDoubleClick={useCustomControls ? toggleFullscreen : undefined}
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration || 0);
              updateBuffered(e.currentTarget);
              setIsBuffering(false);
              setHasError(false);
            }}
            onProgress={(e) => updateBuffered(e.currentTarget)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => {
              setIsPlaying(true);
              setIsBuffering(false);
              scheduleHideControls();
            }}
            onPause={() => {
              setIsPlaying(false);
              setControlsVisible(true);
            }}
            onEnded={() => {
              setIsPlaying(false);
              setControlsVisible(true);
            }}
            onWaiting={() => setIsBuffering(true)}
            onCanPlay={() => setIsBuffering(false)}
            onError={() => {
              setHasError(true);
              setIsBuffering(false);
              setIsPlaying(false);
            }}
            className={`h-full w-full object-contain ${
              useCustomControls ? 'cursor-pointer' : ''
            }`}
          />

          {/* Error State */}
          {hasError && (
            <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#080808]/95 px-6 text-center">
              <AlertCircle className="h-6 w-6 text-[#B9A58A]" />
              <p className="text-sm font-light text-[#F5F5F5]/90">
                Не удалось загрузить видеофайл
              </p>
              <p className="text-xs text-[#858585]">
                Проверьте наличие файла в{' '}
                <code className="text-[#B9A58A]">public{decodeURI(src)}</code>
              </p>
            </div>
          )}

          {/* Desktop YouTube-Style Overlay Controls (auto-hide during playback) */}
          {useCustomControls && !hasError && (
            <>
              {/* Top Gradient Overlay (Title + Close) */}
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between bg-gradient-to-b from-black/80 via-black/35 to-transparent px-5 pt-4 pb-10 transition-opacity duration-300 ${
                  showChrome ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className="min-w-0 pr-6">
                  <p className="truncate font-display text-sm font-normal tracking-[0.14em] text-[#F5F5F5] uppercase">
                    {title}
                  </p>
                  {subtitle && (
                    <p className="mt-0.5 truncate text-xs text-[#F5F5F5]/65">
                      {subtitle}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть плеер"
                  className="pointer-events-auto btn-tactile inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/45 text-[#F5F5F5] backdrop-blur-sm transition-colors hover:bg-white/15 hover:text-[#B9A58A]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Buffering Spinner */}
              {isBuffering && (
                <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                  <Loader2 className="h-10 w-10 animate-spin text-[#F5F5F5]/90" />
                </div>
              )}

              {/* Center Play Button when paused */}
              {!isPlaying && !isBuffering && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Воспроизвести видео"
                  className="group absolute inset-0 z-10 flex items-center justify-center bg-black/20 transition-colors hover:bg-black/10"
                >
                  <span className="btn-tactile flex h-16 w-16 items-center justify-center rounded-full bg-black/65 text-[#F5F5F5] ring-1 ring-white/25 backdrop-blur-md transition-[background-color,transform,color] duration-200 group-hover:scale-105 group-hover:bg-[#B9A58A] group-hover:text-[#080808] group-hover:ring-[#B9A58A]">
                    <Play className="ml-1 h-7 w-7 fill-current" />
                  </span>
                </button>
              )}

              {/* Bottom YouTube-Style Control Deck */}
              <div
                className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pt-12 pb-3 transition-opacity duration-300 sm:px-5 ${
                  showChrome ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
              >
                {/* Interactive Progress Scrubber with Buffer + Hover Tooltip */}
                <div
                  ref={progressBarRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Перемотка видео"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration)}
                  aria-valuenow={Math.round(currentTime)}
                  onPointerDown={handleBarPointerDown}
                  onPointerMove={handleBarPointerMove}
                  onPointerUp={handleBarPointerUp}
                  onPointerLeave={() => setHoverTime(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') seekTo(currentTime + 5);
                    else if (e.key === 'ArrowLeft') seekTo(currentTime - 5);
                  }}
                  className="group/bar relative mb-2.5 flex h-4 cursor-pointer items-center select-none touch-none"
                >
                  {/* Hover Timestamp Pill */}
                  {hoverTime !== null && (
                    <span
                      style={{ left: `${hoverPercent}%` }}
                      className="pointer-events-none absolute -top-7 -translate-x-1/2 rounded bg-black/85 px-1.5 py-0.5 text-[11px] font-medium text-[#F5F5F5] tabular-nums ring-1 ring-white/15"
                    >
                      {formatTime(hoverTime)}
                    </span>
                  )}

                  {/* Track */}
                  <div className="relative h-[3px] w-full overflow-visible bg-white/20 transition-[height] duration-150 group-hover/bar:h-[5px]">
                    {/* Buffered */}
                    <div
                      className="absolute inset-y-0 left-0 bg-white/35"
                      style={{ width: `${bufferedPercent}%` }}
                    />
                    {/* Hover preview fill */}
                    {hoverTime !== null && (
                      <div
                        className="absolute inset-y-0 left-0 bg-white/40"
                        style={{ width: `${hoverPercent}%` }}
                      />
                    )}
                    {/* Played */}
                    <div
                      className="absolute inset-y-0 left-0 bg-[#B9A58A]"
                      style={{ width: `${progress}%` }}
                    />
                    {/* Scrubber Thumb */}
                    <span
                      style={{ left: `${progress}%` }}
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-[#B9A58A] shadow transition-transform duration-150 group-hover/bar:scale-100"
                    />
                  </div>
                </div>

                {/* Controls Row */}
                <div className="flex items-center justify-between gap-3">
                  {/* Left Controls: Play, -10s, +10s, Volume, Time */}
                  <div className="flex items-center gap-1 sm:gap-2">
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Пауза (K)' : 'Воспроизвести (K)'}
                      title={isPlaying ? 'Пауза (K)' : 'Воспроизвести (K)'}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F5F5F5] transition-colors hover:bg-white/10"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => seekTo(currentTime - 10)}
                      aria-label="Назад 10 секунд (J)"
                      title="Назад 10 сек (J)"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#F5F5F5]/80 transition-colors hover:bg-white/10 hover:text-[#F5F5F5]"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => seekTo(currentTime + 10)}
                      aria-label="Вперёд 10 секунд (L)"
                      title="Вперёд 10 сек (L)"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#F5F5F5]/80 transition-colors hover:bg-white/10 hover:text-[#F5F5F5]"
                    >
                      <RotateCw className="h-4 w-4" />
                    </button>

                    {/* Volume Group */}
                    <div className="group/vol flex items-center">
                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted || volume === 0 ? 'Включить звук (M)' : 'Выключить звук (M)'}
                        title={isMuted || volume === 0 ? 'Включить звук (M)' : 'Выключить звук (M)'}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F5F5F5] transition-colors hover:bg-white/10"
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="h-4 w-4" />
                        ) : volume < 0.5 ? (
                          <Volume1 className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>

                      <div className="w-0 overflow-hidden transition-[width,margin] duration-200 group-hover/vol:ml-1 group-hover/vol:w-20">
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          onChange={(e) => {
                            const nextVol = Number(e.target.value);
                            setVolume(nextVol);
                            if (videoRef.current) {
                              videoRef.current.volume = nextVol;
                              videoRef.current.muted = nextVol === 0;
                            }
                            setIsMuted(nextVol === 0);
                          }}
                          aria-label="Громкость"
                          className="h-[3px] w-20 cursor-pointer accent-[#B9A58A]"
                        />
                      </div>
                    </div>

                    {/* Timecode */}
                    <span className="ml-1.5 text-xs text-[#F5F5F5]/75 tabular-nums">
                      <span className="text-[#F5F5F5]">{formatTime(currentTime)}</span>
                      <span className="mx-1 text-[#F5F5F5]/45">/</span>
                      {formatTime(duration)}
                    </span>
                  </div>

                  {/* Right Controls: Speed, PiP, Fullscreen */}
                  <div className="relative flex items-center gap-1">
                    {/* Speed Menu */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setSpeedMenuOpen((v) => !v)}
                        aria-label="Скорость воспроизведения"
                        title="Скорость"
                        className="inline-flex h-8 items-center justify-center rounded px-2 text-xs font-medium text-[#F5F5F5]/85 tabular-nums transition-colors hover:bg-white/10 hover:text-[#F5F5F5]"
                      >
                        {playbackRate}×
                      </button>

                      {speedMenuOpen && (
                        <div className="absolute right-0 bottom-10 z-30 flex flex-col overflow-hidden rounded bg-[#141414]/95 py-1 shadow-xl ring-1 ring-white/15 backdrop-blur-md">
                          {PLAYBACK_RATES.map((rate) => (
                            <button
                              key={rate}
                              type="button"
                              onClick={() => handleSpeedChange(rate)}
                              className={`px-4 py-1.5 text-left text-xs tabular-nums transition-colors hover:bg-white/10 ${
                                playbackRate === rate
                                  ? 'text-[#B9A58A]'
                                  : 'text-[#F5F5F5]/85'
                              }`}
                            >
                              {rate === 1 ? 'Обычная' : `${rate}×`}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {pipSupported && (
                      <button
                        type="button"
                        onClick={togglePiP}
                        aria-label="Картинка в картинке"
                        title="Картинка в картинке"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F5F5F5]/85 transition-colors hover:bg-white/10 hover:text-[#F5F5F5]"
                      >
                        <PictureInPicture2 className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label={isFullscreen ? 'Выйти из полноэкранного режима (F)' : 'На весь экран (F)'}
                      title={isFullscreen ? 'Выйти из полноэкранного режима (F)' : 'На весь экран (F)'}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#F5F5F5] transition-colors hover:bg-white/10"
                    >
                      {isFullscreen ? (
                        <Minimize className="h-4 w-4" />
                      ) : (
                        <Maximize className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
