import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  X,
  Loader2,
} from 'lucide-react';

interface VideoModalProps {
  isOpen: boolean;
  src: string;
  title: string;
  subtitle?: string;
  poster?: string;
  onClose: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  src,
  title,
  subtitle,
  poster,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video || hasError) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [hasError]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }, []);

  // Lock body scroll & wire keyboard shortcuts (Escape, Space, M, F)
  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === 'm') {
        toggleMute();
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [isOpen, onClose, togglePlay, toggleMute, toggleFullscreen]);

  if (!isOpen) return null;

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const nextTime = (Number(e.target.value) / 100) * duration;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Видеоплеер — ${title}`}
      onClick={onClose}
      className="modal-backdrop fixed inset-0 z-[95] flex items-center justify-center bg-[#080808]/95 p-4 backdrop-blur-md sm:p-8"
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        className="modal-panel relative flex w-full max-w-[1180px] flex-col overflow-hidden border border-white/[0.1] bg-[#080808] shadow-2xl"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0 pr-4">
            <span className="block truncate font-display text-xs tracking-[0.22em] text-[#F5F5F5]/95 uppercase">
              {title}
            </span>
            {subtitle && (
              <span className="mt-0.5 block truncate text-[10px] tracking-[0.18em] text-[#858585] uppercase">
                {subtitle}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть видеоплеер"
            className="btn-tactile inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#F5F5F5] transition-colors hover:text-[#B9A58A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Video Stage */}
        <div className="relative flex aspect-video w-full items-center justify-center bg-black">
          {isLoading && !hasError && (
            <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#080808]/80">
              <Loader2 className="h-6 w-6 animate-spin text-[#B9A58A]" />
              <span className="text-[11px] tracking-[0.22em] text-[#858585] uppercase">
                Загрузка видео
              </span>
            </div>
          )}

          {hasError ? (
            <div className="flex flex-col items-center justify-center px-6 text-center">
              <p className="font-display text-lg font-light text-[#F5F5F5]">
                Видеофайл не найден
              </p>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-[#858585]">
                Проверьте, что файл размещён в папке{' '}
                <code className="text-[#B9A58A]">public{src}</code>
              </p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                key={src}
                src={src}
                poster={poster}
                autoPlay
                playsInline
                preload="metadata"
                onClick={togglePlay}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  setDuration(v.duration || 0);
                  setIsLoading(false);
                }}
                onCanPlay={() => setIsLoading(false)}
                onWaiting={() => setIsLoading(true)}
                onPlaying={() => setIsLoading(false)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
                className="h-full w-full cursor-pointer object-contain"
              />

              {/* Center Play Indicator when paused */}
              {!isPlaying && !isLoading && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="Воспроизвести видео"
                  className="btn-tactile absolute z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#B9A58A]/80 bg-[#080808]/65 text-[#F5F5F5] backdrop-blur-md transition-colors hover:bg-[#B9A58A] hover:text-[#080808] sm:h-20 sm:w-20"
                >
                  <Play className="ml-0.5 h-6 w-6 fill-current" />
                </button>
              )}
            </>
          )}
        </div>

        {/* Custom Minimalist Control Bar */}
        {!hasError && (
          <div className="flex flex-col gap-2.5 border-t border-white/[0.08] bg-[#0B0B0B] px-4 py-3 sm:px-6 sm:py-3.5">
            {/* Scrubber */}
            <div className="relative flex items-center">
              <div className="h-[2px] w-full bg-white/15">
                <div
                  className="h-full bg-[#B9A58A] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={0.1}
                value={progress}
                onChange={handleSeek}
                aria-label="Перемотка видео"
                className="absolute inset-0 h-4 w-full cursor-pointer opacity-0"
              />
            </div>

            {/* Buttons & Time */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
                  className="btn-tactile inline-flex h-8 w-8 items-center justify-center text-[#F5F5F5] transition-colors hover:text-[#B9A58A]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
                  className="btn-tactile inline-flex h-8 w-8 items-center justify-center text-[#858585] transition-colors hover:text-[#F5F5F5]"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>

                <span className="text-[11px] tracking-[0.14em] text-[#858585] tabular-nums">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={
                  isFullscreen ? 'Выйти из полноэкранного режима' : 'На весь экран'
                }
                className="btn-tactile inline-flex h-8 w-8 items-center justify-center text-[#858585] transition-colors hover:text-[#F5F5F5]"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
