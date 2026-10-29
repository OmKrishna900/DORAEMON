import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  BookOpen,
  X,
  Compass,
  Sliders,
} from 'lucide-react';
import {
  PHASE13_CONFIG,
  SATURATION_ZONES,
  getPhase13FrameUrl,
} from '../data/saturationData';

interface SaturationPointScreenProps {
  onBackToPhase12: () => void;
  onBackToLotus: () => void;
  onProceedToPhase14: () => void;
}

export const SaturationPointScreen: React.FC<SaturationPointScreenProps> = ({
  onBackToPhase12,
  onBackToLotus,
  onProceedToPhase14,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Scroll & animation progress (0.0 to 1.0)
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [currentZoneIndex, setCurrentZoneIndex] = useState<number>(0);
  const [isZoneDrawerOpen, setIsZoneDrawerOpen] = useState<boolean>(false);
  const [isInitialFrameReady, setIsInitialFrameReady] = useState<boolean>(false);

  // Frame animation refs
  const imagesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const loadingQueueRef = useRef<Set<number>>(new Set());
  const currentFrameRef = useRef<number>(1);
  const targetFrameRef = useRef<number>(1);
  const animFrameIdRef = useRef<number | null>(null);
  const lastDrawnFrameRef = useRef<number>(-1);

  // Motion preference
  const prefersReducedMotionRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      prefersReducedMotionRef.current = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
    }
  }, []);

  // Helper to find closest loaded frame to eliminate any blank canvas
  const findClosestLoadedFrame = useCallback(
    (target: number): HTMLImageElement | null => {
      const map = imagesRef.current;
      if (map.has(target)) {
        const img = map.get(target)!;
        if (img.complete && img.naturalWidth > 0) return img;
      }

      // Search outward from target
      for (let offset = 1; offset <= PHASE13_CONFIG.totalFrames; offset++) {
        const down = target - offset;
        if (down >= 1 && map.has(down)) {
          const img = map.get(down)!;
          if (img.complete && img.naturalWidth > 0) return img;
        }
        const up = target + offset;
        if (up <= PHASE13_CONFIG.totalFrames && map.has(up)) {
          const img = map.get(up)!;
          if (img.complete && img.naturalWidth > 0) return img;
        }
      }
      return null;
    },
    []
  );

  // Canvas drawing function with crisp aspect-ratio handling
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

      const imgAspect = PHASE13_CONFIG.aspectRatio;
      const canvasAspect = cWidth / cHeight;

      let drawWidth = cWidth;
      let drawHeight = cHeight;
      let offsetX = 0;
      let offsetY = 0;

      // 'contain' fit mode to ensure neither character nor detail is cropped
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
      ctx.fillStyle = '#05070A';
      ctx.fillRect(0, 0, cWidth, cHeight);

      // Render the animation frame
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

      // Subtle edge vignette
      const vignette = ctx.createRadialGradient(
        cWidth / 2,
        cHeight / 2,
        Math.min(cWidth, cHeight) * 0.45,
        cWidth / 2,
        cHeight / 2,
        Math.max(cWidth, cHeight) * 0.75
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(5, 7, 10, 0.75)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, cWidth, cHeight);

      lastDrawnFrameRef.current = frameIndex;
    },
    [findClosestLoadedFrame]
  );

  // Load a single frame by index
  const loadSingleFrame = useCallback(
    (index: number, priority: boolean = false): Promise<void> => {
      if (index < 1 || index > PHASE13_CONFIG.totalFrames) {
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
        img.src = getPhase13FrameUrl(index);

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

  // Progressive Preloading Strategy
  useEffect(() => {
    let isCancelled = false;

    const runPreloader = async () => {
      // 1. Load initial frame 1 immediately for instant visibility
      await loadSingleFrame(1, true);
      if (isCancelled) return;

      // 2. Preload sparse keyframes across the 211 sequence (every 8th frame)
      const sparseKeyframes: number[] = [];
      for (let i = 1; i <= PHASE13_CONFIG.totalFrames; i += 8) {
        if (i !== 1) sparseKeyframes.push(i);
      }
      if (!sparseKeyframes.includes(PHASE13_CONFIG.totalFrames)) {
        sparseKeyframes.push(PHASE13_CONFIG.totalFrames);
      }

      for (const kf of sparseKeyframes) {
        if (isCancelled) return;
        await loadSingleFrame(kf, false);
      }

      // 3. Sequentially load opening frames (1 to 35) for smooth initial scroll
      for (let i = 2; i <= Math.min(35, PHASE13_CONFIG.totalFrames); i++) {
        if (isCancelled) return;
        await loadSingleFrame(i, false);
      }

      // 4. Fill in remaining frames in background idle chunks
      for (let i = 36; i <= PHASE13_CONFIG.totalFrames; i++) {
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

  // Animation render loop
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

  // Scroll handler synchronizing scroll position with frame index & zones
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const maxScroll = container.scrollHeight - container.clientHeight;
    if (maxScroll <= 0) return;

    const rawProgress = container.scrollTop / maxScroll;
    const progress = Math.max(0, Math.min(1, rawProgress));
    setScrollProgress(progress);

    // Map progress directly to frame index 1..211
    const frameIndex = Math.min(
      PHASE13_CONFIG.totalFrames,
      Math.max(1, Math.floor(progress * (PHASE13_CONFIG.totalFrames - 1)) + 1)
    );
    targetFrameRef.current = frameIndex;

    // Priority load frames surrounding the current position
    for (let offset = -8; offset <= 12; offset++) {
      const nearby = frameIndex + offset;
      if (nearby >= 1 && nearby <= PHASE13_CONFIG.totalFrames) {
        if (!imagesRef.current.has(nearby)) {
          loadSingleFrame(nearby, false);
        }
      }
    }

    // Determine active zone
    let activeIdx = 0;
    for (let i = 0; i < SATURATION_ZONES.length; i++) {
      const zone = SATURATION_ZONES[i];
      if (progress >= zone.scrollRange[0] && progress <= zone.scrollRange[1]) {
        activeIdx = i;
        break;
      } else if (progress > zone.scrollRange[1]) {
        activeIdx = i;
      }
    }
    setCurrentZoneIndex(activeIdx);
  }, [loadSingleFrame]);

  // Jump to specific zone from drawer
  const handleJumpToZone = (zoneIndex: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const zone = SATURATION_ZONES[zoneIndex];
    if (!zone) return;

    setIsZoneDrawerOpen(false);

    const maxScroll = container.scrollHeight - container.clientHeight;
    const targetPct = (zone.scrollRange[0] + zone.scrollRange[1]) / 2;
    container.scrollTo({
      top: maxScroll * targetPct,
      behavior: 'smooth',
    });
  };

  // Revisit story: scroll smoothly to top
  const handleRevisitStory = () => {
    const container = scrollContainerRef.current;
    if (!container) return;
    container.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentZone =
    SATURATION_ZONES[currentZoneIndex] || SATURATION_ZONES[0];
  const displayedFrameNumber = Math.min(
    PHASE13_CONFIG.totalFrames,
    Math.max(1, Math.floor(scrollProgress * (PHASE13_CONFIG.totalFrames - 1)) + 1)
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
        backgroundColor: '#05070A',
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
          background: 'rgba(5, 7, 10, 0.9)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Back to Phase 12 & Home */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onBackToPhase12}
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
            title="Return to Phase 12"
          >
            <ArrowLeft size={13} />
            <span>PHASE 12</span>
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

        {/* Center: Current Zone Progress Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 14px',
            borderRadius: '999px',
            background: 'rgba(15, 23, 42, 0.75)',
            border: `1px solid ${currentZone.accentColor}40`,
            boxShadow: `0 0 16px ${currentZone.accentColor}20`,
            transition: 'all 0.4s ease',
          }}
        >
          <Compass size={12} color={currentZone.accentColor} />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#F8FAFC',
              letterSpacing: '0.08em',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            ZONE {currentZoneIndex + 1} OF {SATURATION_ZONES.length} •{' '}
            {Math.round(scrollProgress * 100)}%
          </span>
        </div>

        {/* Right: Frame Counter & Directory Drawer */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              padding: '5px 10px',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              fontSize: '10px',
              fontWeight: 700,
              color: '#94A3B8',
              letterSpacing: '0.08em',
              fontFamily: "'Space Grotesk', monospace",
            }}
            title="Current animation frame"
          >
            FRAME {String(displayedFrameNumber).padStart(3, '0')} /{' '}
            {PHASE13_CONFIG.totalFrames}
          </div>

          <button
            onClick={() => setIsZoneDrawerOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 12px',
              borderRadius: '8px',
              background: 'rgba(30, 41, 59, 0.65)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              color: '#E2E8F0',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Browse all 6 narrative zones"
          >
            <BookOpen size={13} color="#CBD5E1" />
            <span className="hidden sm:inline">ZONES</span>
          </button>
        </div>
      </header>

      {/* ========================================================= */}
      {/* TALL SCROLL TRACK WITH STICKY CANVAS BACKGROUND */}
      {/* ========================================================= */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: `${PHASE13_CONFIG.trackHeightMultiplier * 100}vh`,
        }}
      >
        {/* Sticky Canvas Viewport (stays fixed as user scrolls through track) */}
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
            backgroundColor: '#05070A',
          }}
        >
          {/* Dynamic Ambient Background Glow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: currentZone.ambientGlow,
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

          {/* Initial Loading Indicator (fades out once frame 1 is ready) */}
          {!isInitialFrameReady && (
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
                  border: '2px solid rgba(215, 165, 109, 0.25)',
                  borderTopColor: '#D7A56D',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <span>INITIALIZING PHASE 13 SEQUENCE...</span>
            </div>
          )}

          {/* Top & Bottom Gradient Fog for Maximum Narrative Contrast */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '170px',
              background:
                'linear-gradient(180deg, rgba(5, 7, 10, 0.96) 0%, rgba(5, 7, 10, 0) 100%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '210px',
              background:
                'linear-gradient(0deg, rgba(5, 7, 10, 0.98) 0%, rgba(5, 7, 10, 0) 100%)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* ========================================================= */}
        {/* NARRATIVE STORY OVERLAYS (Positioned along scroll track) */}
        {/* ========================================================= */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {SATURATION_ZONES.map((zone, idx) => {
            const rangeMid = (zone.scrollRange[0] + zone.scrollRange[1]) / 2;
            const rangeSpan = zone.scrollRange[1] - zone.scrollRange[0];
            const distFromMid = Math.abs(scrollProgress - rangeMid);

            const isInRange =
              scrollProgress >= zone.scrollRange[0] - 0.05 &&
              scrollProgress <= zone.scrollRange[1] + 0.05;

            const normalizedDist = Math.min(1, distFromMid / (rangeSpan * 0.75));
            const opacity = isInRange ? Math.max(0, 1 - Math.pow(normalizedDist, 2)) : 0;
            const translateY = (scrollProgress - rangeMid) * 60;

            const topPct = rangeMid * 100;

            return (
              <div
                key={zone.id}
                style={{
                  position: 'absolute',
                  top: `${topPct}%`,
                  left: '50%',
                  transform: `translate(-50%, -50%) translateY(${translateY}px)`,
                  width: '92%',
                  maxWidth: '700px',
                  opacity,
                  transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
                  pointerEvents: opacity > 0.4 ? 'auto' : 'none',
                  boxSizing: 'border-box',
                }}
              >
                <article
                  style={{
                    background: 'rgba(8, 11, 18, 0.84)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: `1px solid ${zone.accentColor}33`,
                    borderRadius: '24px',
                    padding: 'clamp(20px, 4.5vw, 32px)',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.8)',
                    textAlign: 'center',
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
                      border: `1px solid ${zone.accentColor}40`,
                      color: zone.accentColor,
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      marginBottom: '16px',
                      fontFamily: "'Space Grotesk', monospace",
                    }}
                  >
                    <Sparkles size={11} color={zone.accentColor} />
                    <span>{zone.badge}</span>
                  </div>

                  {/* Zone Title */}
                  <h2
                    style={{
                      fontFamily: "'Cinzel', serif",
                      fontSize: 'clamp(20px, 4.8vw, 30px)',
                      fontWeight: 800,
                      letterSpacing: '0.04em',
                      lineHeight: 1.25,
                      margin: '0 0 16px 0',
                      color: '#F8FAFC',
                    }}
                  >
                    {zone.title}
                  </h2>

                  {/* Passages of Narration */}
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      width: '100%',
                    }}
                  >
                    {zone.passages.map((text, pIdx) => {
                      const isQuote = text.startsWith('“');
                      return (
                        <p
                          key={pIdx}
                          style={{
                            fontFamily: isQuote ? "'Space Grotesk', sans-serif" : "'Sora', sans-serif",
                            fontSize: isQuote
                              ? 'clamp(15px, 3.8vw, 17px)'
                              : 'clamp(13.5px, 3.4vw, 15px)',
                            fontWeight: isQuote ? 600 : 400,
                            lineHeight: 1.7,
                            color: isQuote ? '#F8FAFC' : '#CBD5E1',
                            margin: 0,
                            fontStyle: isQuote ? 'italic' : 'normal',
                            letterSpacing: '0.01em',
                          }}
                        >
                          {text}
                        </p>
                      );
                    })}
                  </div>

                  {/* Zone 4 Special Feature: The Saturation Point Threshold Indicator */}
                  {zone.isCentralZone && (
                    <div
                      style={{
                        width: '100%',
                        marginTop: '22px',
                        marginBottom: '10px',
                        padding: '16px 18px',
                        borderRadius: '16px',
                        background: 'rgba(73, 43, 53, 0.25)',
                        border: '1px solid rgba(251, 113, 133, 0.3)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        textAlign: 'left',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '11px',
                          color: '#FB7185',
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          fontFamily: "'Space Grotesk', monospace",
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Sliders size={13} color="#FB7185" />
                          <span>THE THRESHOLD METRIC</span>
                        </div>
                        <span>LIMIT vs EXTRA CARE</span>
                      </div>

                      {/* Interactive visual gauge representing the Saturation Point */}
                      <div
                        style={{
                          position: 'relative',
                          width: '100%',
                          height: '8px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '999px',
                          overflow: 'hidden',
                        }}
                      >
                        {/* Left Region: Average / Measured care */}
                        <div
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: '50%',
                            background: 'rgba(148, 163, 184, 0.4)',
                          }}
                        />
                        {/* Right Region: Extra effort & genuine care */}
                        <div
                          style={{
                            position: 'absolute',
                            left: '50%',
                            top: 0,
                            bottom: 0,
                            width: '50%',
                            background:
                              'linear-gradient(90deg, rgba(251, 113, 133, 0.8) 0%, rgba(244, 63, 94, 1) 100%)',
                          }}
                        />
                        {/* Saturation Threshold Marker */}
                        <div
                          style={{
                            position: 'absolute',
                            left: '50%',
                            top: '-2px',
                            bottom: '-2px',
                            width: '4px',
                            background: '#FFFFFF',
                            boxShadow: '0 0 10px #FFFFFF',
                            transform: 'translateX(-50%)',
                          }}
                        />
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '10px',
                          color: '#94A3B8',
                          fontFamily: "'Space Grotesk', monospace",
                        }}
                      >
                        <span>AVERAGE LIMIT // “TOO MUCH”</span>
                        <span style={{ color: '#FDA4AF', fontWeight: 600 }}>
                          EXTRA EFFORT // “SOMETHING SPECIAL”
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Takeaway / Subtitle Note */}
                  {zone.takeaway && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        paddingTop: '14px',
                        borderTop: '1px solid rgba(148, 163, 184, 0.12)',
                        color: '#64748B',
                        fontSize: '12px',
                        fontFamily: "'Space Grotesk', sans-serif",
                        marginTop: '12px',
                      }}
                    >
                      <span>{zone.takeaway}</span>
                    </div>
                  )}

                  {/* Special Final Navigation Controls on Zone 6 */}
                  {idx === SATURATION_ZONES.length - 1 && (
                    <div
                      style={{
                        marginTop: '28px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        width: '100%',
                        maxWidth: '360px',
                      }}
                    >
                      {/* Required Primary Action Button */}
                      <button
                        onClick={onProceedToPhase14}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '10px',
                          padding: '16px 28px',
                          borderRadius: '12px',
                          background:
                            'linear-gradient(135deg, rgba(215, 165, 109, 0.95) 0%, rgba(180, 130, 80, 0.95) 100%)',
                          border: '1px solid rgba(253, 230, 138, 0.6)',
                          color: '#0F172A',
                          fontSize: '14px',
                          fontWeight: 800,
                          letterSpacing: '0.06em',
                          cursor: 'pointer',
                          boxShadow: '0 8px 30px rgba(215, 165, 109, 0.35)',
                          transition: 'all 0.25s ease',
                          fontFamily: "'Space Grotesk', sans-serif",
                        }}
                      >
                        <span>Continue to the next part →</span>
                      </button>

                      {/* Secondary Action: Revisit from top */}
                      <button
                        onClick={handleRevisitStory}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          padding: '12px 20px',
                          borderRadius: '12px',
                          background: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(148, 163, 184, 0.22)',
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
                  )}
                </article>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* CHAPTER DIRECTORY DRAWER */}
      {/* ========================================================= */}
      {isZoneDrawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 3, 6, 0.88)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsZoneDrawerOpen(false);
          }}
        >
          <div
            style={{
              maxWidth: '580px',
              width: '100%',
              maxHeight: '84vh',
              background: '#0B0F19',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              borderRadius: '20px',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.85)',
            }}
          >
            {/* Drawer Header */}
            <div
              style={{
                padding: '18px 22px',
                borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '11px',
                    color: '#D7A56D',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    display: 'block',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  PHASE 13 NARRATIVE DIRECTORY
                </span>
                <h3
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: '17px',
                    fontWeight: 700,
                    color: '#F8FAFC',
                    margin: 0,
                  }}
                >
                  THE SATURATION POINT
                </h3>
              </div>
              <button
                onClick={() => setIsZoneDrawerOpen(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  color: '#CBD5E1',
                  borderRadius: '8px',
                  padding: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* List of 6 Zones */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              {SATURATION_ZONES.map((zone, idx) => {
                const isActive = idx === currentZoneIndex;
                return (
                  <button
                    key={zone.id}
                    onClick={() => handleJumpToZone(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '14px',
                      padding: '14px 16px',
                      borderRadius: '12px',
                      background: isActive
                        ? 'rgba(30, 41, 59, 0.7)'
                        : 'rgba(255, 255, 255, 0.03)',
                      border: isActive
                        ? `1px solid ${zone.accentColor}66`
                        : '1px solid rgba(148, 163, 184, 0.12)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        background: `${zone.accentColor}20`,
                        color: zone.accentColor,
                        fontSize: '11px',
                        fontWeight: 700,
                        fontFamily: "'Space Grotesk', monospace",
                        flexShrink: 0,
                      }}
                    >
                      0{zone.id}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4
                        style={{
                          fontFamily: "'Cinzel', serif",
                          fontSize: '14px',
                          fontWeight: 700,
                          color: '#F8FAFC',
                          margin: '0 0 4px 0',
                        }}
                      >
                        {zone.title}
                      </h4>
                      <p
                        style={{
                          fontFamily: "'Sora', sans-serif",
                          fontSize: '12px',
                          color: '#94A3B8',
                          margin: 0,
                          lineHeight: 1.45,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {zone.passages[0]}
                      </p>
                    </div>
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
