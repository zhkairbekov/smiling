import React, { useEffect, useRef, useState } from 'react';
import {
  useDesktopViewport,
  useFinePointer,
  useReducedMotion,
} from '../hooks/useMotionPrefs';

interface HeroSceneProps {
  imageSrc: string;
  imageAlt: string;
  onImageReady?: () => void;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  uniform vec2 uMouse;
  uniform float uHover;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float dist = distance(uv, uMouse * 0.5 + 0.5);
    float depthWave = exp(-dist * 2.1) * 0.04 * uHover;
    pos.z += depthWave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform sampler2D uTexture;
  uniform vec2 uResolution;
  uniform vec2 uImageRes;
  uniform vec2 uMouse;
  uniform float uHover;

  varying vec2 vUv;

  void main() {
    float screenAspect = uResolution.x / max(uResolution.y, 1.0);
    float imageAspect = uImageRes.x / max(uImageRes.y, 1.0);

    vec2 uv = vUv;
    vec2 scale = vec2(1.0);
    if (screenAspect > imageAspect) {
      scale.y = imageAspect / screenAspect;
    } else {
      scale.x = screenAspect / imageAspect;
    }

    // Balanced portrait crop centered on face so full face stays visible even on short viewports
    uv = (uv - 0.5) * scale + vec2(0.5, 0.5 + (1.0 - scale.y) * 0.08);
    uv += -uMouse * 0.01 * uHover;

    vec4 tex = texture2D(uTexture, uv);

    // Subtle warm directional studio key-light responding to pointer (#B9A58A)
    vec2 lightPos = uMouse * 0.42 + 0.5;
    float lightDist = distance(vUv, lightPos);
    float sheen = smoothstep(0.72, 0.0, lightDist) * 0.1 * uHover;
    vec3 warmTint = vec3(0.725, 0.647, 0.541);
    vec3 color = tex.rgb + warmTint * sheen;

    // Seamless dark edge feathering into #080808 without hiding the lower face
    float edgeLeft = smoothstep(0.0, 0.18, vUv.x);
    float edgeRight = smoothstep(1.0, 0.84, vUv.x);
    float edgeBottom = smoothstep(0.0, 0.20, vUv.y);
    float edgeTop = smoothstep(1.0, 0.92, vUv.y);
    float vignette = edgeLeft * edgeRight * edgeBottom * edgeTop;

    vec3 bg = vec3(0.0314, 0.0314, 0.0314);
    color = mix(bg, color, clamp(vignette * 1.05, 0.0, 1.0));
    color = pow(max(color, vec3(0.0)), vec3(1.02));

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const HeroScene: React.FC<HeroSceneProps> = ({
  imageSrc,
  imageAlt,
  onImageReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const isDesktop = useDesktopViewport();
  const [webglReady, setWebglReady] = useState(false);

  // Restrict WebGL strictly to desktop fine-pointer devices without reduced motion
  const enableWebGL = finePointer && isDesktop && !reducedMotion;

  useEffect(() => {
    if (!enableWebGL) {
      return;
    }
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    import('three')
      .then((THREE) => {
        if (disposed || !container) return;

        let renderer: import('three').WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          });
        } catch {
          return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setClearColor(0x080808, 0);

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;
        renderer.setSize(width, height);
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
          34,
          width / Math.max(height, 1),
          0.1,
          20
        );
        camera.position.z = 3.2;

        const getPlaneSize = (w: number, h: number) => {
          const fovRad = (camera.fov * Math.PI) / 180;
          const visibleH = 2 * Math.tan(fovRad / 2) * camera.position.z;
          const visibleW = visibleH * (w / Math.max(h, 1));
          return { visibleW, visibleH };
        };

        const { visibleW, visibleH } = getPlaneSize(width, height);

        const uniforms = {
          uTexture: { value: null as import('three').Texture | null },
          uResolution: { value: new THREE.Vector2(width, height) },
          uImageRes: { value: new THREE.Vector2(1800, 2700) },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uHover: { value: 0 },
        };

        const geometry = new THREE.PlaneGeometry(
          visibleW * 0.96,
          visibleH * 0.96,
          24,
          24
        );
        const material = new THREE.ShaderMaterial({
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          uniforms,
          transparent: true,
        });

        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        const loader = new THREE.TextureLoader();
        let loadedTexture: import('three').Texture | null = null;
        loader.load(imageSrc, (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          loadedTexture = tex;
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          uniforms.uTexture.value = tex;
          if (tex.image) {
            uniforms.uImageRes.value.set(tex.image.width, tex.image.height);
          }
          renderer.render(scene, camera);
          setWebglReady(true);
          onImageReady?.();
        });

        const targetMouse = { x: 0, y: 0 };
        const currentMouse = { x: 0, y: 0 };
        let targetHover = 0;
        let currentHover = 0;
        let isVisible = true;
        let rafId = 0;

        const handlePointerMove = (e: MouseEvent) => {
          const rect = container.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
          const ny = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
          targetMouse.x = Math.max(-1, Math.min(1, nx));
          targetMouse.y = Math.max(-1, Math.min(1, ny));
          targetHover = 1;
        };

        const handlePointerLeave = () => {
          targetMouse.x = 0;
          targetMouse.y = 0;
          targetHover = 0;
        };

        window.addEventListener('mousemove', handlePointerMove, { passive: true });
        document.addEventListener('mouseleave', handlePointerLeave);

        const handleResize = () => {
          if (!container) return;
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          camera.aspect = w / Math.max(h, 1);
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          uniforms.uResolution.value.set(w, h);

          const { visibleW: vw, visibleH: vh } = getPlaneSize(w, h);
          mesh.geometry.dispose();
          mesh.geometry = new THREE.PlaneGeometry(vw * 0.96, vh * 0.96, 24, 24);
        };

        const resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);

        const intersectionObserver = new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
          },
          { threshold: 0.01 }
        );
        intersectionObserver.observe(container);

        const animate = () => {
          rafId = requestAnimationFrame(animate);
          if (!isVisible || document.hidden || !uniforms.uTexture.value) return;

          currentMouse.x += (targetMouse.x - currentMouse.x) * 0.055;
          currentMouse.y += (targetMouse.y - currentMouse.y) * 0.055;
          currentHover += (targetHover - currentHover) * 0.05;

          uniforms.uMouse.value.set(currentMouse.x, currentMouse.y);
          uniforms.uHover.value = currentHover;

          mesh.rotation.y = currentMouse.x * 0.07;
          mesh.rotation.x = -currentMouse.y * 0.05;
          mesh.position.x = currentMouse.x * 0.035;
          mesh.position.y = currentMouse.y * 0.025;

          renderer.render(scene, camera);
        };

        animate();

        cleanup = () => {
          cancelAnimationFrame(rafId);
          window.removeEventListener('mousemove', handlePointerMove);
          document.removeEventListener('mouseleave', handlePointerLeave);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          mesh.geometry.dispose();
          material.dispose();
          loadedTexture?.dispose();
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
          setWebglReady(false);
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [enableWebGL, imageSrc, onImageReady]);

  const showWebGL = enableWebGL && webglReady;

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Crisp photographic base layer (always serves mobile, tablet & reduced-motion) */}
      <img
        src={imageSrc}
        alt={imageAlt}
        fetchPriority="high"
        decoding="async"
        onLoad={onImageReady}
        className={`h-full w-full object-contain object-top sm:object-contain lg:object-cover lg:object-[50%_20%] transition-opacity duration-500 ${
          showWebGL ? 'opacity-0' : 'opacity-100'
        }`}
      />

      {/* Cinematic photographic vignette for static / mobile rendering — feathers all 4 edges cleanly into #080808 */}
      {!showWebGL && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/20 to-[#080808]/40"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-[18%] bg-gradient-to-r from-[#080808] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-[18%] bg-gradient-to-l from-[#080808] to-transparent"
          />
        </>
      )}

      {/* Desktop interactive 3D WebGL portrait stage */}
      {enableWebGL && (
        <div
          ref={containerRef}
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-500 ${
            showWebGL ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
};
