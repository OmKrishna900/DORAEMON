import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  BookOpen,
  X,
  Compass,
} from 'lucide-react';
import {
  FEELINGS_CONFIG,
  FEELING_SECTIONS,
  getFrameUrl,
} from '../data/feelingsData';

interface FeelingsUnexplainedScreenProps {
  onBackToPhase11: () => void;
  onBackToLotus: () => void;
  onProceedToPhase13: () => void;
}

export const FeelingsUnexplainedScreen: React.FC<
  FeelingsUnexplainedScreenProps
> = ({ onBackToPhase11, onBackToLotus, onProceedToPhase13 }) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Scroll & animation progress (0.0 to 1.0)
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState<number>(0);
  const [isChapterDrawerOpen, setIsChapterDrawerOpen] = useState<boolean>(false);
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

  // Check reduced motion
  useEffect(() => {
    if (typeof window !== 'undefined') {
      prefersReducedMotionRef.current = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
    }
  }, []);

  // Helper to find the closest loaded frame to prevent any blank canvas
  const findClosestLoadedFrame = useCallback(
    (target: number): HTMLImageElement | null => {
      const map = imagesRef.current;
      if (map.has(target)) {
        const img = map.get(target)!;
        if (img.complete && img.naturalWidth > 0) return img;
      }

      // Search outward from target
      for (let offset = 1; offset <= FEELINGS_CONFIG.totalFrames; offset++) {
        const down = target - offset;
        if (down >= 1 && map.has(down)) {
          const img = map.get(down)!;
          if (img.complete && img.naturalWidth > 0) return img;
        }
        const up = target + offset;
        if (up <= FEELINGS_CONFIG.totalFrames && map.has(up)) {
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

      const imgAspect = FEELINGS_CONFIG.aspectRatio;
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
      ctx.fillStyle = '#030407';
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
      vignette.addColorStop(1, 'rgba(3, 4, 7, 0.7)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, cWidth, cHeight);

      lastDrawnFrameRef.current = frameIndex;
    },
    [findClosestLoadedFrame]
  );

  // Load a single frame by index
  const loadSingleFrame = useCallback(
    (index: number, priority: boolean = false): Promise<void> => {
      if (index < 1 || index > FEELINGS_CONFIG.totalFrames) {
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
        img.src = getFrameUrl(index);

        const onFinished = () => {
          loadingQueueRef.current.delete(index);
          imagesRef.current.set(index, img);

          // If this is the initial frame, render it immediately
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

      // 2. Preload sparse keyframes across the 241 sequence (every 8th frame)
      const sparseKeyframes: number[] = [];
      for (let i = 1; i <= FEELINGS_CONFIG.totalFrames; i += 8) {
        if (i !== 1) sparseKeyframes.push(i);
      }
      if (!sparseKeyframes.includes(FEELINGS_CONFIG.totalFrames)) {
        sparseKeyframes.push(FEELINGS_CONFIG.totalFrames);
      }

      for (const kf of sparseKeyframes) {
        if (isCancelled) return;
        await loadSingleFrame(kf, false);
      }

      // 3. Sequentially load opening frames (1 to 35) for smooth initial scroll
      for (let i = 2; i <= Math.min(35, FEELINGS_CONFIG.totalFrames); i++) {
        if (isCancelled) return;
        await loadSingleFrame(i, false);
      }

      // 4. Fill in remaining frames in background idle chunks
      for (let i = 36; i <= FEELINGS_CONFIG.totalFrames; i++) {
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

  // Scroll handler synchronizing scroll position with frame index & section
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const maxScroll = container.scrollHeight - container.clientHeight;
    if (maxScroll <= 0) return;

    const rawProgress = container.scrollTop / maxScroll;
    const progress = Math.max(0, Math.min(1, rawProgress));
    setScrollProgress(progress);

    // Map progress to frame index 1..241
    const frameIndex = Math.min(
      FEELINGS_CONFIG.totalFrames,
      Math.max(1, Math.floor(progress * (FEELINGS_CONFIG.totalFrames - 1)) + 1)
    );
    targetFrameRef.current = frameIndex;

    // Priority load frames surrounding the current position
    for (let offset = -8; offset <= 12; offset++) {
      const nearby = frameIndex + offset;
      if (nearby >= 1 && nearby <= FEELINGS_CONFIG.totalFrames) {
        if (!imagesRef.current.has(nearby)) {
          loadSingleFrame(nearby, false);
        }
      }
    }

    // Determine active section
    let activeIdx = 0;
    for (let i = 0; i < FEELING_SECTIONS.length; i++) {
      const sec = FEELING_SECTIONS[i];
      if (progress >= sec.scrollRange[0] && progress <= sec.scrollRange[1]) {
        activeIdx = i;
        break;
      } else if (progress > sec.scrollRange[1]) {
        activeIdx = i;
      }
    }
    setCurrentSectionIndex(activeIdx);
  }, [loadSingleFrame]);

  // Jump to specific section from drawer
  const handleJumpToSection = (sectionIndex: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const sec = FEELING_SECTIONS[sectionIndex];
    if (!sec) return;

    setIsChapterDrawerOpen(false);

    const maxScroll = container.scrollHeight - container.clientHeight;
    // Scroll to the midpoint of the section's range
    const targetPct = (sec.scrollRange[0] + sec.scrollRange[1]) / 2;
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

  const currentSection =
    FEELING_SECTIONS[currentSectionIndex] || FEELING_SECTIONS[0];
  const displayedFrameNumber = Math.min(
    FEELINGS_CONFIG.totalFrames,
    Math.max(1, Math.floor(scrollProgress * (FEELINGS_CONFIG.totalFrames - 1)) + 1)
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
          padding:
            'max(12px, env(safe-area-inset-top, 12px)) 16px 12px 16px',
          background: 'rgba(3, 4, 7, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.12)',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Back to Phase 11 & Home */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onBackToPhase11}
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
            title="Return to Phase 11"
          >
            <ArrowLeft size={13} />
            <span>PHASE 11</span>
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

        {/* Center: Current Section Progress Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '5px 14px',
            borderRadius: '999px',
            background: 'rgba(15, 23, 42, 0.75)',
            border: `1px solid ${currentSection.accentColor}40`,
            boxShadow: `0 0 16px ${currentSection.accentColor}20`,
            transition: 'all 0.4s ease',
          }}
        >
          <Compass size={12} color={currentSection.accentColor} />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#F8FAFC',
              letterSpacing: '0.08em',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            PART {currentSectionIndex + 1} OF {FEELING_SECTIONS.length} •{' '}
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
            {FEELINGS_CONFIG.totalFrames}
          </div>

          <button
            onClick={() => setIsChapterDrawerOpen(true)}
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
            title="Browse all 7 sections"
          >
            <BookOpen size={13} color="#CBD5E1" />
            <span className="hidden sm:inline">SECTIONS</span>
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
          height: `${FEELINGS_CONFIG.trackHeightMultiplier * 100}vh`,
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
            backgroundColor: '#030407',
          }}
        >
          {/* Dynamic Ambient Background Glow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: currentSection.ambientGlow,
              transition: 'background 0.8s ease',
              opacity: 0.9,
              pointerEvents: 'none',
            }}
          />

          {/* HTML5 Canvas Rendering 241 Frame Cinematic Sequence */}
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
                  border: '2px solid rgba(251, 191, 36, 0.2)',
                  borderTopColor: '#FDE68A',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }}
              />
              <span>INITIALIZING CINEMATIC SEQUENCE...</span>
            </div>
          )}

          {/* Subtle Top & Bottom Gradient Fog for Smooth Text Readability */}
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
              height: '200px',
              background:
                'linear-gradient(0deg, rgba(3, 4, 7, 0.98) 0%, rgba(3, 4, 7, 0) 100%)',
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
          {FEELING_SECTIONS.map((section, idx) => {
            // Calculate how centered this section currently is
            const rangeMid = (section.scrollRange[0] + section.scrollRange[1]) / 2;
            const rangeSpan = section.scrollRange[1] - section.scrollRange[0];
            const distFromMid = Math.abs(scrollProgress - rangeMid);

            // Compute smooth opacity and transform curve
            const isInRange =
              scrollProgress >= section.scrollRange[0] - 0.05 &&
              scrollProgress <= section.scrollRange[1] + 0.05;

            // Opacity: 1 at center, drops to 0 at edges
            const normalizedDist = Math.min(1, distFromMid / (rangeSpan * 0.75));
            const opacity = isInRange ? Math.max(0, 1 - Math.pow(normalizedDist, 2)) : 0;
            const translateY = (scrollProgress - rangeMid) * 60;

            // Position card along the track height
            const topPct = rangeMid * 100;

            return (
              <div
                key={section.id}
                style={{
                  position: 'absolute',
                  top: `${topPct}%`,
                  left: '50%',
                  transform: `translate(-50%, -50%) translateY(${translateY}px)`,
                  width: '92%',
                  maxWidth: '680px',
                  opacity,
                  transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
                  pointerEvents: opacity > 0.4 ? 'auto' : 'none',
                  boxSizing: 'border-box',
                }}
              >
                <article
                  style={{
                    background: 'rgba(7, 10, 18, 0.82)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: `1px solid ${section.accentColor}33`,
                    borderRadius: '24px',
                    padding: 'clamp(20px, 4.5vw, 32px)',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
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
                      border: `1px solid ${section.accentColor}40`,
                      color: section.accentColor,
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      marginBottom: '16px',
                      fontFamily: "'Space Grotesk', monospace",
                    }}
                  >
                    <Sparkles size={11} color={section.accentColor} />
                    <span>{section.badge}</span>
                  </div>

                  {/* Section Title */}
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
                    {section.title}
                  </h2>

                  {/* Primary Narrative Message */}
                  <p
                    style={{
                      fontFamily: "'Sora', sans-serif",
                      fontSize: 'clamp(15px, 3.8vw, 18px)',
                      fontWeight: 500,
                      lineHeight: 1.7,
                      color: '#F1F5F9',
                      margin: '0 0 14px 0',
                      letterSpacing: '0.01em',
                    }}
                  >
                    {section.primaryMessage}
                  </p>

                  {/* Secondary Message (if present) */}
                  {section.secondaryMessage && (
                    <p
                      style={{
                        fontFamily: "'Sora', sans-serif",
                        fontSize: 'clamp(13px, 3.4vw, 15px)',
                        color: '#94A3B8',
                        lineHeight: 1.65,
                        margin: '0 0 16px 0',
                        fontStyle: 'italic',
                      }}
                    >
                      {section.secondaryMessage}
                    </p>
                  )}

                  {/* Closing Tag / Note */}
                  {section.closingTag && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        paddingTop: '12px',
                        borderTop: '1px solid rgba(148, 163, 184, 0.12)',
                        color: '#64748B',
                        fontSize: '12px',
                        fontFamily: "'Space Grotesk', sans-serif",
                      }}
                    >
                      <span>{section.closingTag}</span>
                    </div>
                  )}

                  {/* Special Final Navigation Controls on Section 7 */}
                  {idx === FEELING_SECTIONS.length - 1 && (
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
                        onClick={onProceedToPhase13}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '10px',
                          padding: '16px 28px',
                          borderRadius: '12px',
                          background:
                            'linear-gradient(135deg, rgba(251, 191, 36, 0.9) 0%, rgba(245, 158, 11, 0.9) 100%)',
                          border: '1px solid rgba(254, 240, 138, 0.6)',
                          color: '#0F172A',
                          fontSize: '14px',
                          fontWeight: 800,
                          letterSpacing: '0.06em',
                          cursor: 'pointer',
                          boxShadow:
                            '0 8px 30px rgba(245, 158, 11, 0.35)',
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
      {isChapterDrawerOpen && (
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
            if (e.target === e.currentTarget) setIsChapterDrawerOpen(false);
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
                    color: '#FDE68A',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    display: 'block',
                    fontFamily: "'Space Grotesk', monospace",
                  }}
                >
                  PHASE 12 CHAPTER DIRECTORY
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
                  THE FEELINGS I NEVER KNEW HOW TO EXPLAIN
                </h3>
              </div>
              <button
                onClick={() => setIsChapterDrawerOpen(false)}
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

            {/* List of 7 Sections */}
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
              {FEELING_SECTIONS.map((sec, idx) => {
                const isActive = idx === currentSectionIndex;
                return (
                  <button
                    key={sec.id}
                    onClick={() => handleJumpToSection(idx)}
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
                        ? `1px solid ${sec.accentColor}66`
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
                        background: `${sec.accentColor}20`,
                        color: sec.accentColor,
                        fontSize: '11px',
                        fontWeight: 700,
                        fontFamily: "'Space Grotesk', monospace",
                        flexShrink: 0,
                      }}
                    >
                      0{sec.id}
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
                        {sec.title}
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
                        {sec.primaryMessage}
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
