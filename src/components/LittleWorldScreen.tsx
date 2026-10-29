import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  BookOpen,
  ChevronDown,
  X,
  Compass,
  ArrowRight,
} from 'lucide-react';
import {
  phase14Config,
  PHASE14_SCENES,
  getPhase14FrameUrl,
  type Phase14Scene,
} from '../config/phase14.config';

interface LittleWorldScreenProps {
  onProceedToPhase15?: () => void;
  onBackToPhase13: () => void;
  onBackToLotus: () => void;
}

export const LittleWorldScreen: React.FC<LittleWorldScreenProps> = ({
  onProceedToPhase15,
  onBackToPhase13,
  onBackToLotus,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Animation & Frame tracking refs
  const currentFrameRef = useRef<number>(1);
  const targetFrameRef = useRef<number>(1);
  const animFrameIdRef = useRef<number | null>(null);
  const prefersReducedMotionRef = useRef<boolean>(false);
  const lastDrawnFrameRef = useRef<number>(-1);

  // Frame Cache & Queue
  const imagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const loadingQueueRef = useRef<Set<number>>(new Set());

  // Component UI state
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isInitialFrameReady, setIsInitialFrameReady] = useState<boolean>(false);
  const [isSceneDrawerOpen, setIsSceneDrawerOpen] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Check prefers-reduced-motion
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      prefersReducedMotionRef.current = mediaQuery.matches;
      const handler = (e: MediaQueryListEvent) => {
        prefersReducedMotionRef.current = e.matches;
      };
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, []);

  // Outward nearest-neighbor search to guarantee zero flickering or black flashes
  const findClosestLoadedFrame = useCallback(
    (target: number): HTMLImageElement | null => {
      const map = imagesRef.current;
      if (map.has(target)) {
        const img = map.get(target)!;
        if (img.complete && img.naturalWidth > 0) return img;
      }

      const maxOffset = Math.max(target - 1, phase14Config.totalFrames - target);
      for (let offset = 1; offset <= maxOffset; offset++) {
        const down = target - offset;
        if (down >= 1 && map.has(down)) {
          const img = map.get(down)!;
          if (img.complete && img.naturalWidth > 0) return img;
        }
        const up = target + offset;
        if (up <= phase14Config.totalFrames && map.has(up)) {
          const img = map.get(up)!;
          if (img.complete && img.naturalWidth > 0) return img;
        }
      }
      return null;
    },
    []
  );

  // Canvas drawing routine with aspect-ratio containment and cinematic vignette
  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = findClosestLoadedFrame(frameIndex);
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const cWidth = canvas.width;
      const cHeight = canvas.height;
      if (cWidth === 0 || cHeight === 0) return;

      const imgAspect = phase14Config.aspectRatio;
      const canvasAspect = cWidth / cHeight;

      let drawWidth = cWidth;
      let drawHeight = cHeight;
      let offsetX = 0;
      let offsetY = 0;

      // 'contain' fit mode ensures the full widescreen frame is preserved without crop
      if (canvasAspect > imgAspect) {
        drawHeight = cHeight;
        drawWidth = cHeight * imgAspect;
        offsetX = (cWidth - drawWidth) / 2;
      } else {
        drawWidth = cWidth;
        drawHeight = cWidth / imgAspect;
        offsetY = (cHeight - drawHeight) / 2;
      }

      ctx.clearRect(0, 0, cWidth, cHeight);

      // Deep atmospheric background fill
      ctx.fillStyle = '#030407';
      ctx.fillRect(0, 0, cWidth, cHeight);

      // Render the image frame
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

      // Subtle edge vignette for cinematic depth
      const vignette = ctx.createRadialGradient(
        cWidth / 2,
        cHeight / 2,
        Math.min(cWidth, cHeight) * 0.42,
        cWidth / 2,
        cHeight / 2,
        Math.max(cWidth, cHeight) * 0.78
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(3, 4, 7, 0.78)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, cWidth, cHeight);

      lastDrawnFrameRef.current = frameIndex;
    },
    [findClosestLoadedFrame]
  );

  // Load a single frame by index with caching
  const loadSingleFrame = useCallback(
    (index: number, priority: boolean = false): Promise<void> => {
      if (index < 1 || index > phase14Config.totalFrames) {
        return Promise.resolve();
      }
      if (imagesRef.current.has(index)) {
        return Promise.resolve();
      }
      if (loadingQueueRef.current.has(index) && !priority) {
        return Promise.resolve();
      }

      loadingQueueRef.current.add(index);

      return new Promise<void>((resolve) => {
        const img = new Image();
        img.src = getPhase14FrameUrl(index);

        const onFinished = () => {
          loadingQueueRef.current.delete(index);
          imagesRef.current.set(index, img);

          if (index === 1 && !isInitialFrameReady) {
            setIsInitialFrameReady(true);
            drawFrame(1);
          }
          resolve();
        };

        img.onload = onFinished;
        img.onerror = () => {
          loadingQueueRef.current.delete(index);
          if (index === 1) {
            setLoadError(`Failed to load initial frame at ${getPhase14FrameUrl(1)}`);
          }
          resolve();
        };
      });
    },
    [drawFrame, isInitialFrameReady]
  );

  // Setup Canvas size with Device Pixel Ratio
  const updateCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);

    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);

    const frameToDraw = Math.round(currentFrameRef.current) || 1;
    drawFrame(frameToDraw);
  }, [drawFrame]);

  // Progressive Preloading Pipeline
  useEffect(() => {
    let isCancelled = false;

    const runPreloader = async () => {
      // 1. Immediately load Frame 1
      await loadSingleFrame(1, true);
      if (isCancelled) return;

      // 2. Preload sparse keyframes across the 211 sequence (every 8th frame)
      const sparseKeyframes: number[] = [];
      for (let i = 1; i <= phase14Config.totalFrames; i += 8) {
        if (i !== 1) sparseKeyframes.push(i);
      }
      if (!sparseKeyframes.includes(phase14Config.totalFrames)) {
        sparseKeyframes.push(phase14Config.totalFrames);
      }

      for (const kf of sparseKeyframes) {
        if (isCancelled) return;
        await loadSingleFrame(kf, false);
      }

      // 3. Sequentially load initial frames (2 to 35) for smooth opening scroll
      for (let i = 2; i <= Math.min(35, phase14Config.totalFrames); i++) {
        if (isCancelled) return;
        await loadSingleFrame(i, false);
      }

      // 4. Load remaining frames sequentially in background
      for (let i = 36; i <= phase14Config.totalFrames; i++) {
        if (isCancelled) return;
        if (!imagesRef.current.has(i)) {
          await loadSingleFrame(i, false);
        }
      }
    };

    runPreloader();

    return () => {
      isCancelled = true;
    };
  }, [loadSingleFrame]);

  // Window resize observer
  useEffect(() => {
    updateCanvasDimensions();
    window.addEventListener('resize', updateCanvasDimensions);
    return () => {
      window.removeEventListener('resize', updateCanvasDimensions);
    };
  }, [updateCanvasDimensions]);

  // Animation render loop with LERP smoothing
  useEffect(() => {
    const loop = () => {
      const target = targetFrameRef.current;
      const current = currentFrameRef.current;

      if (prefersReducedMotionRef.current) {
        currentFrameRef.current = target;
        drawFrame(Math.round(target));
      } else {
        const diff = target - current;
        if (Math.abs(diff) > 0.04) {
          currentFrameRef.current = current + diff * 0.28;
          const frameToDraw = Math.round(currentFrameRef.current);
          if (frameToDraw !== lastDrawnFrameRef.current) {
            drawFrame(frameToDraw);
          }
        }
      }

      animFrameIdRef.current = requestAnimationFrame(loop);
    };

    animFrameIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [drawFrame]);

  // Scroll handler synchronizing scroll position with frame index & scene detection
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const maxScroll = container.scrollHeight - container.clientHeight;
    if (maxScroll <= 0) return;

    const rawProgress = container.scrollTop / maxScroll;
    const progress = Math.max(0, Math.min(1, rawProgress));
    setScrollProgress(progress);

    // Map progress directly to frame index 1..211
    // 0% -> 1, 25% -> 54, 50% -> 106, 75% -> 159, 100% -> 211
    const targetFrame = 1 + progress * (phase14Config.totalFrames - 1);
    targetFrameRef.current = targetFrame;

    // Window buffering: priority load nearby frames around current scroll position
    const currentIntFrame = Math.round(targetFrame);
    for (let offset = -8; offset <= 12; offset++) {
      const nearby = currentIntFrame + offset;
      if (nearby >= 1 && nearby <= phase14Config.totalFrames) {
        if (!imagesRef.current.has(nearby)) {
          loadSingleFrame(nearby, false);
        }
      }
    }

    // Determine active scene based on scroll ranges
    let activeIdx = 0;
    for (let i = 0; i < PHASE14_SCENES.length; i++) {
      const scene = PHASE14_SCENES[i];
      if (progress >= scene.scrollRange[0] && progress <= scene.scrollRange[1]) {
        activeIdx = i;
        break;
      } else if (progress > scene.scrollRange[1]) {
        activeIdx = i;
      }
    }
    setCurrentSceneIndex(activeIdx);
  }, [loadSingleFrame]);

  // Jump to specific scene from drawer
  const handleJumpToScene = (sceneIndex: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scene = PHASE14_SCENES[sceneIndex];
    if (!scene) return;

    setIsSceneDrawerOpen(false);
    const maxScroll = container.scrollHeight - container.clientHeight;
    const targetScroll = scene.scrollRange[0] * maxScroll;
    container.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  // Revisit story: scroll smoothly to top
  const handleRevisitStory = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentScene: Phase14Scene =
    PHASE14_SCENES[currentSceneIndex] || PHASE14_SCENES[0];
  const displayedFrameNumber = Math.min(
    phase14Config.totalFrames,
    Math.max(1, Math.floor(scrollProgress * (phase14Config.totalFrames - 1)) + 1)
  );

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#030407',
        color: '#F8FAFC',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-y',
        overscrollBehaviorY: 'contain',
        boxSizing: 'border-box',
      }}
    >
      {/* ========================================================= */}
      {/* PERSISTENT HEADER BAR */}
      {/* ========================================================= */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'max(12px, env(safe-area-inset-top, 12px)) 16px 12px 16px',
          background: 'rgba(3, 4, 7, 0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Back to Phase 13 & Home */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onBackToPhase13}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(148, 163, 184, 0.22)',
              color: '#CBD5E1',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Return to Phase 13"
          >
            <ArrowLeft size={13} />
            <span>PHASE 13</span>
          </button>

          <button
            onClick={onBackToLotus}
            style={{
              background: 'transparent',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              color: '#64748B',
              borderRadius: '8px',
              padding: '7px 10px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Return to Lotus"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">HOME</span>
          </button>
        </div>

        {/* Center: Phase Title & Progress */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: currentScene.accentColor,
              textTransform: 'uppercase',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            <Sparkles size={11} color={currentScene.accentColor} />
            <span>PHASE 14 // THE LITTLE WORLD</span>
          </div>

          {/* Tiny Progress Track */}
          <div
            style={{
              width: '120px',
              height: '3px',
              background: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.round(scrollProgress * 100)}%`,
                height: '100%',
                background: `linear-gradient(90deg, ${currentScene.accentColor}, #38BDF8)`,
                transition: 'width 0.1s linear',
              }}
            />
          </div>
        </div>

        {/* Right: Scene Drawer Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setIsSceneDrawerOpen(true)}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(148, 163, 184, 0.22)',
              color: '#CBD5E1',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Open Scenes Menu"
          >
            <BookOpen size={13} color="#CBD5E1" />
            <span className="hidden sm:inline">SCENES</span>
          </button>
        </div>
      </header>

      {/* ========================================================= */}
      {/* TALL SCROLL TRACK WITH STICKY CANVAS VIEWPORT */}
      {/* ========================================================= */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: `${phase14Config.trackHeightMultiplier * 100}vh`,
        }}
      >
        {/* Sticky Canvas Viewport */}
        <div
          style={{
            position: 'sticky',
            top: 0,
            left: 0,
            width: '100%',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            pointerEvents: 'none',
            zIndex: 1,
            backgroundColor: '#030407',
          }}
        >
          {/* Dynamic Ambient Background Glow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: currentScene.ambientGlow,
              transition: 'background 0.8s ease',
              opacity: 0.95,
              pointerEvents: 'none',
            }}
          />

          {/* HTML5 Canvas Rendering 211 Frame Cinematic Sequence */}
          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              objectFit: 'contain',
              opacity: isInitialFrameReady ? 1 : 0,
              transition: 'opacity 0.4s ease',
            }}
          />

          {/* Initial Loading Indicator */}
          {!isInitialFrameReady && !loadError && (
            <div
              style={{
                position: 'absolute',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
                color: '#94A3B8',
                fontSize: '12px',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  border: '2px solid rgba(56, 189, 248, 0.25)',
                  borderTopColor: '#38BDF8',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <span>INITIALIZING PHASE 14 SEQUENCE...</span>
            </div>
          )}

          {/* Load Error Fallback Message */}
          {loadError && (
            <div
              style={{
                position: 'absolute',
                padding: '24px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '12px',
                color: '#FCA5A5',
                fontSize: '13px',
                textAlign: 'center',
                maxWidth: '480px',
              }}
            >
              {loadError}
            </div>
          )}

          {/* Top & Bottom Fog for Cinematic Editorial Contrast */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '160px',
              background:
                'linear-gradient(180deg, rgba(3, 4, 7, 0.95) 0%, rgba(3, 4, 7, 0) 100%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '180px',
              background:
                'linear-gradient(0deg, rgba(3, 4, 7, 0.96) 0%, rgba(3, 4, 7, 0) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* ========================================================= */}
          {/* STICKY TEXT OVERLAYS: CONTROLLED BY SCROLL PROGRESS */}
          {/* ========================================================= */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              pointerEvents: 'none',
              zIndex: 20,
            }}
          >
            {PHASE14_SCENES.map((scene, idx) => {
              const [startPct, endPct] = scene.scrollRange;
              const span = endPct - startPct;

              // Check if within scene scroll window
              const isActive =
                scrollProgress >= startPct - 0.03 &&
                scrollProgress <= (idx === PHASE14_SCENES.length - 1 ? 1.05 : endPct + 0.03);

              if (!isActive) return null;

              // Progress within this scene [0..1]
              const sceneProgress = Math.max(0, Math.min(1, (scrollProgress - startPct) / span));

              // Fade in interval: 0% to 22%
              // Hold interval: 22% to 78% (or 100% for final scene)
              // Fade out interval: 78% to 100%
              let opacity = 0;
              const isLastScene = idx === PHASE14_SCENES.length - 1;

              if (sceneProgress < 0.22) {
                opacity = sceneProgress / 0.22;
              } else if (isLastScene || sceneProgress <= 0.78) {
                opacity = 1;
              } else {
                opacity = Math.max(0, 1 - (sceneProgress - 0.78) / 0.22);
              }

              // Subtle, gentle translateY for an editorial feel
              const translateY = (1 - opacity) * 12;

              // Secondary line progressive reveal threshold
              const isSecondaryVisible = sceneProgress >= 0.25 || isLastScene;
              const secondaryOpacity = Math.min(
                1,
                Math.max(0, (sceneProgress - 0.25) / 0.18)
              );

              // Closing line reveal for Scene 6
              const isClosingVisible = isLastScene && sceneProgress >= 0.65;
              const closingOpacity = isLastScene
                ? Math.min(1, Math.max(0, (sceneProgress - 0.65) / 0.2))
                : 0;

              return (
                <div
                  key={scene.id}
                  style={{
                    position: 'absolute',
                    top: scene.textPosition === 'top' ? 'clamp(72px, 11vh, 108px)' : 'auto',
                    bottom: scene.textPosition === 'bottom' ? 'clamp(40px, 9vh, 90px)' : 'auto',
                    left: '50%',
                    transform: `translateX(-50%) translateY(${translateY}px)`,
                    width: '92%',
                    maxWidth: '680px',
                    opacity,
                    transition: 'opacity 0.2s ease-out, transform 0.2s ease-out',
                    pointerEvents: opacity > 0.6 ? 'auto' : 'none',
                    boxSizing: 'border-box',
                    textAlign: 'center',
                  }}
                >
                  <article
                    style={{
                      background: 'rgba(5, 7, 14, 0.78)',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      border: `1px solid ${scene.accentColor}33`,
                      borderRadius: '24px',
                      padding: 'clamp(20px, 4vw, 32px)',
                      boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    {/* Badge */}
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '5px 14px',
                        borderRadius: '999px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: `1px solid ${scene.accentColor}40`,
                        color: scene.accentColor,
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        marginBottom: '16px',
                        fontFamily: "'Space Grotesk', monospace",
                      }}
                    >
                      <Sparkles size={11} color={scene.accentColor} />
                      <span>{scene.badge}</span>
                    </div>

                    {/* Primary Headline */}
                    <h2
                      style={{
                        fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                        fontSize: 'clamp(24px, 4.5vw, 36px)',
                        fontWeight: 700,
                        lineHeight: 1.25,
                        letterSpacing: '-0.01em',
                        color: '#F8FAFC',
                        margin: '0 0 14px 0',
                        textShadow: '0 2px 20px rgba(0, 0, 0, 0.8)',
                      }}
                    >
                      {scene.primaryText}
                    </h2>

                    {/* Secondary Text (reveals gently after primary) */}
                    <p
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: 'clamp(14px, 2.2vw, 17px)',
                        color: '#CBD5E1',
                        lineHeight: 1.6,
                        margin: 0,
                        opacity: isLastScene ? 1 : isSecondaryVisible ? secondaryOpacity : 0,
                        transform: `translateY(${isSecondaryVisible ? 0 : 8}px)`,
                        transition: 'opacity 0.4s ease, transform 0.4s ease',
                      }}
                    >
                      {scene.secondaryText}
                    </p>

                    {/* Scene 6: Final Closing Reflection */}
                    {scene.closingText && (
                      <div
                        style={{
                          marginTop: '20px',
                          paddingTop: '18px',
                          borderTop: '1px solid rgba(148, 163, 184, 0.18)',
                          opacity: isClosingVisible ? closingOpacity : 0,
                          transform: `translateY(${isClosingVisible ? 0 : 8}px)`,
                          transition: 'opacity 0.5s ease, transform 0.5s ease',
                          width: '100%',
                        }}
                      >
                        <p
                          style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            fontStyle: 'italic',
                            fontSize: 'clamp(15px, 2.4vw, 19px)',
                            color: '#F0F9FF',
                            lineHeight: 1.6,
                            margin: '0 0 24px 0',
                            textShadow: '0 2px 16px rgba(56, 189, 248, 0.3)',
                          }}
                        >
                          {scene.closingText}
                        </p>

                        {/* Navigation Actions at Scene 6 End */}
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px',
                            marginTop: '8px',
                          }}
                        >
                          {onProceedToPhase15 && (
                            <button
                              onClick={onProceedToPhase15}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '12px 24px',
                                borderRadius: '12px',
                                background:
                                  'linear-gradient(135deg, rgba(56, 189, 248, 0.3) 0%, rgba(56, 189, 248, 0.1) 100%)',
                                border: '1px solid rgba(56, 189, 248, 0.5)',
                                color: '#F0F9FF',
                                fontSize: '12px',
                                fontWeight: 700,
                                letterSpacing: '0.08em',
                                textTransform: 'uppercase',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: '0 8px 24px rgba(56, 189, 248, 0.25)',
                                fontFamily: "'Space Grotesk', sans-serif",
                              }}
                            >
                              <span>Continue to the next part</span>
                              <ArrowRight size={14} />
                            </button>
                          )}

                          <button
                            onClick={handleRevisitStory}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '12px 18px',
                              borderRadius: '12px',
                              background: 'rgba(255, 255, 255, 0.04)',
                              border: '1px solid rgba(148, 163, 184, 0.25)',
                              color: '#CBD5E1',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              fontFamily: "'Space Grotesk', sans-serif",
                            }}
                          >
                            <RotateCcw size={13} />
                            <span>Revisit this story ↺</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                </div>
              );
            })}
          </div>

          {/* Floating Minimalist HUD (Bottom-Right) */}
          <div
            style={{
              position: 'absolute',
              bottom: '18px',
              right: '18px',
              zIndex: 30,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              background: 'rgba(3, 4, 7, 0.8)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              borderRadius: '999px',
              fontSize: '11px',
              fontFamily: "'Space Grotesk', monospace",
              color: '#94A3B8',
              pointerEvents: 'auto',
            }}
          >
            <Compass size={12} color={currentScene.accentColor} />
            <span>Frame {displayedFrameNumber}/211</span>
            <span style={{ color: 'rgba(148, 163, 184, 0.3)' }}>•</span>
            <span style={{ color: '#F8FAFC', fontWeight: 700 }}>
              {Math.round(scrollProgress * 100)}%
            </span>
          </div>

          {/* Initial Scroll Prompt (Fades as soon as user scrolls past 3%) */}
          <div
            style={{
              position: 'absolute',
              bottom: '24px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              color: '#94A3B8',
              fontSize: '11px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              opacity: scrollProgress < 0.04 ? 0.9 : 0,
              transition: 'opacity 0.4s ease',
              pointerEvents: 'none',
              zIndex: 25,
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            <span>SCROLL TO EXPLORE THE LITTLE WORLD</span>
            <ChevronDown size={14} color="#38BDF8" style={{ animation: 'bounce 1.5s infinite' }} />
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* SCENE QUICK-SELECTOR DRAWER */}
      {/* ========================================================= */}
      {isSceneDrawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 90,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            animation: 'fadeIn 0.2s ease',
          }}
          onClick={() => setIsSceneDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '80vh',
              overflowY: 'auto',
              background: '#080C14',
              borderTop: '1px solid rgba(148, 163, 184, 0.2)',
              borderRadius: '24px 24px 0 0',
              padding: '24px 20px 32px 20px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '12px',
                borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={16} color="#38BDF8" />
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    color: '#F8FAFC',
                    textTransform: 'uppercase',
                  }}
                >
                  PHASE 14 NARRATIVE SCENES
                </span>
              </div>
              <button
                onClick={() => setIsSceneDrawerOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Scenes List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {PHASE14_SCENES.map((scene, idx) => {
                const isSelected = currentSceneIndex === idx;
                return (
                  <button
                    key={scene.id}
                    onClick={() => handleJumpToScene(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      background: isSelected
                        ? 'rgba(56, 189, 248, 0.12)'
                        : 'rgba(255, 255, 255, 0.03)',
                      border: `1px solid ${
                        isSelected ? 'rgba(56, 189, 248, 0.4)' : 'rgba(148, 163, 184, 0.1)'
                      }`,
                      color: isSelected ? '#F0F9FF' : '#CBD5E1',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          letterSpacing: '0.1em',
                          color: scene.accentColor,
                          textTransform: 'uppercase',
                        }}
                      >
                        {scene.badge}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 600 }}>
                        {scene.theme}
                      </span>
                    </div>

                    <span
                      style={{
                        fontSize: '11px',
                        color: '#64748B',
                        fontFamily: "'Space Grotesk', monospace",
                      }}
                    >
                      {Math.round(scene.scrollRange[0] * 100)}% -{' '}
                      {Math.round(scene.scrollRange[1] * 100)}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
