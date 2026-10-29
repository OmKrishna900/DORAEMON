import React, { useEffect, useState, useRef } from 'react';
import { TIMING, SENTENCE_TEXT } from '../constants/timing';

interface TypingSentenceProps {
  onComplete: () => void;
  onDissolveStart?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  targetX: number;
  targetY: number;
  decay: number;
}

export const TypingSentence: React.FC<TypingSentenceProps> = ({ onComplete, onDissolveStart }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTypingDone, setIsTypingDone] = useState(false);
  const [isDissolving, setIsDissolving] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    let charIndex = 0;
    let typeTimer: ReturnType<typeof setInterval> | null = null;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;

    const startTimer = setTimeout(() => {
      typeTimer = setInterval(() => {
        charIndex++;
        setDisplayedText(SENTENCE_TEXT.slice(0, charIndex));

        if (charIndex >= SENTENCE_TEXT.length) {
          if (typeTimer) clearInterval(typeTimer);
          setIsTypingDone(true);

          // Hold sentence for specified duration
          holdTimer = setTimeout(() => {
            setIsDissolving(true);
            if (onDissolveStart) onDissolveStart();
          }, TIMING.TEXT_HOLD_MS);
        }
      }, TIMING.CHAR_TYPING_SPEED_MS);
    }, TIMING.INITIAL_DARKNESS_MS);

    return () => {
      clearTimeout(startTimer);
      if (typeTimer) clearInterval(typeTimer);
      if (holdTimer) clearTimeout(holdTimer);
    };
  }, [onDissolveStart]);

  // Particle dissolve effect
  useEffect(() => {
    if (!isDissolving) return;

    const canvas = canvasRef.current;
    const textEl = textRef.current;
    if (!canvas || !textEl) {
      setTimeout(onComplete, TIMING.TEXT_DISSOLVE_MS);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setTimeout(onComplete, TIMING.TEXT_DISSOLVE_MS);
      return;
    }

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const rect = textEl.getBoundingClientRect();
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    const particles: Particle[] = [];
    const colors = ['#8B5CFF', '#A78BFA', '#C084FC', '#FF43D7', '#FFD98A', '#FFFFFF'];
    const particleCount = 280;

    for (let i = 0; i < particleCount; i++) {
      // Spawn within text bounding box
      const spawnX = rect.left + Math.random() * rect.width;
      const spawnY = rect.top + Math.random() * rect.height;

      const angle = Math.atan2(centerY - spawnY, centerX - spawnX);
      const speed = 1.2 + Math.random() * 2.8;

      particles.push({
        x: spawnX,
        y: spawnY,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 1.5,
        vy: Math.sin(angle) * speed + (Math.random() - 0.5) * 1.5,
        size: 1.2 + Math.random() * 2.6,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        targetX: centerX,
        targetY: centerY,
        decay: 0.007 + Math.random() * 0.009,
      });
    }

    const startTime = performance.now();

    const animateParticles = (now: number) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let aliveCount = 0;

      for (const p of particles) {
        // Gravitate toward center
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 5) {
          p.vx += (dx / dist) * 0.12;
          p.vy += (dy / dist) * 0.12;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha > 0) {
          aliveCount++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (aliveCount > 0 && elapsed < TIMING.TEXT_DISSOLVE_MS) {
        animationFrameRef.current = requestAnimationFrame(animateParticles);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        onComplete();
      }
    };

    animationFrameRef.current = requestAnimationFrame(animateParticles);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isDissolving, onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
        pointerEvents: 'none',
        padding: '0 24px',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      />

      <div
        ref={textRef}
        style={{
          maxWidth: '920px',
          textAlign: 'center',
          fontFamily: "'Space Grotesk', 'Sora', sans-serif",
          fontWeight: 800,
          fontSize: 'clamp(1.2rem, 3.8vw, 2.35rem)',
          lineHeight: 1.45,
          letterSpacing: '0.18em',
          color: '#FFFFFF',
          textTransform: 'uppercase',
          textShadow:
            '0 0 10px rgba(139, 92, 255, 0.8), 0 0 25px rgba(139, 92, 255, 0.45), 0 0 45px rgba(255, 67, 215, 0.25)',
          opacity: isDissolving ? 0 : 1,
          filter: isDissolving ? 'blur(10px)' : 'none',
          transform: isDissolving ? 'scale(0.96)' : 'scale(1)',
          transition: `opacity ${TIMING.TEXT_DISSOLVE_MS * 0.45}ms cubic-bezier(0.16, 1, 0.3, 1), filter ${TIMING.TEXT_DISSOLVE_MS * 0.45}ms ease, transform ${TIMING.TEXT_DISSOLVE_MS}ms ease`,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          userSelect: 'none',
        }}
      >
        <span>{displayedText}</span>
        {/* Luminous violet cursor */}
        {!isTypingDone && (
          <span
            style={{
              display: 'inline-block',
              width: '3px',
              height: '1.2em',
              marginLeft: '6px',
              backgroundColor: '#8B5CFF',
              boxShadow: '0 0 8px #8B5CFF, 0 0 18px #8B5CFF',
              animation: 'cursorBlink 0.85s ease-in-out infinite',
              verticalAlign: 'middle',
            }}
          />
        )}
      </div>
    </div>
  );
};
