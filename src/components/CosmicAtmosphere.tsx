import React, { useEffect, useRef } from 'react';
import type { IntroPhase } from '../types/intro';

interface CosmicAtmosphereProps {
  phase: IntroPhase;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  alphaSpeed: number;
  vx: number;
  vy: number;
  color: string;
}

interface FloatingPetal {
  x: number;
  y: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  vx: number;
  vy: number;
  opacity: number;
  hue: number; // 280-330 for violet/magenta
}

export const CosmicAtmosphere: React.FC<CosmicAtmosphereProps> = ({ phase }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    // Cosmic star particles
    const starCount = 110;
    const colors = ['#8B5CFF', '#A78BFA', '#FF43D7', '#FFD98A', '#E0E7FF', '#FFFFFF'];
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.8,
      alpha: 0.2 + Math.random() * 0.7,
      alphaSpeed: 0.008 + Math.random() * 0.015,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -0.15 - Math.random() * 0.35, // slowly drifting upward
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    // Floating detached lotus petals (like in the reference image)
    const petalCount = 9;
    const petals: FloatingPetal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 14 + Math.random() * 18,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.01,
      vx: (Math.random() - 0.5) * 0.4,
      vy: 0.25 + Math.random() * 0.5, // drifting downward toward water
      opacity: 0.25 + Math.random() * 0.45,
      hue: 290 + Math.random() * 40,
    }));

    const drawPetal = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      rotation: number,
      opacity: number,
      hue: number
    ) => {
      c.save();
      c.translate(x, y);
      c.rotate(rotation);
      c.globalAlpha = opacity;

      // Draw a graceful pointed petal shape
      c.beginPath();
      c.moveTo(0, -size);
      c.bezierCurveTo(size * 0.55, -size * 0.4, size * 0.6, size * 0.5, 0, size * 0.9);
      c.bezierCurveTo(-size * 0.6, size * 0.5, -size * 0.55, -size * 0.4, 0, -size);
      c.closePath();

      // Translucent glowing gradient
      const grad = c.createLinearGradient(0, -size, 0, size);
      grad.addColorStop(0, `hsla(${hue}, 95%, 72%, 0.85)`);
      grad.addColorStop(0.5, `hsla(${hue + 15}, 90%, 60%, 0.5)`);
      grad.addColorStop(1, `hsla(260, 80%, 45%, 0.15)`);
      c.fillStyle = grad;
      c.shadowColor = `hsla(${hue}, 90%, 70%, 0.8)`;
      c.shadowBlur = 12;
      c.fill();

      // Petal luminous edge
      c.lineWidth = 0.8;
      c.strokeStyle = `hsla(${hue}, 100%, 85%, 0.7)`;
      c.stroke();

      // Central vein
      c.beginPath();
      c.moveTo(0, size * 0.8);
      c.lineTo(0, -size * 0.7);
      c.strokeStyle = `rgba(255, 217, 138, 0.45)`;
      c.lineWidth = 0.6;
      c.stroke();

      c.restore();
    };

    let step = 0;

    const render = () => {
      step++;
      ctx.clearRect(0, 0, width, height);

      // Draw subtle ambient cosmic nebula clouds
      const isLotusActive =
        phase === 'LOTUS_AWAKENING' ||
        phase === 'LOTUS_FORMATION' ||
        phase === 'LOTUS_REVEAL' ||
        phase === 'LOTUS_MASTERPIECE' ||
        phase === 'COMPLETED';

      if (isLotusActive) {
        // Deep purple nebula
        const neb1 = ctx.createRadialGradient(
          width * 0.5,
          height * 0.48,
          50,
          width * 0.5,
          height * 0.48,
          width * 0.45
        );
        neb1.addColorStop(0, 'rgba(85, 25, 140, 0.18)');
        neb1.addColorStop(0.4, 'rgba(40, 10, 80, 0.12)');
        neb1.addColorStop(1, 'rgba(2, 2, 4, 0)');
        ctx.fillStyle = neb1;
        ctx.fillRect(0, 0, width, height);

        // Luminous magenta aura behind lotus
        const neb2 = ctx.createRadialGradient(
          width * 0.5,
          height * 0.52,
          20,
          width * 0.5,
          height * 0.52,
          width * 0.28
        );
        neb2.addColorStop(0, 'rgba(255, 67, 215, 0.12)');
        neb2.addColorStop(0.6, 'rgba(139, 92, 255, 0.08)');
        neb2.addColorStop(1, 'rgba(2, 2, 4, 0)');
        ctx.fillStyle = neb2;
        ctx.fillRect(0, 0, width, height);
      }

      // Draw stars
      for (const s of stars) {
        s.y += s.vy;
        s.x += s.vx;
        s.alpha += s.alphaSpeed;

        if (s.alpha > 0.95 || s.alpha < 0.15) {
          s.alphaSpeed = -s.alphaSpeed;
        }

        // Wrap around boundaries
        if (s.y < 0) s.y = height;
        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = s.radius > 1.2 ? 8 : 3;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw floating petals when lotus is active
      if (isLotusActive) {
        for (const p of petals) {
          p.x += p.vx + Math.sin(step * 0.02 + p.y * 0.01) * 0.35;
          p.y += p.vy;
          p.rotation += p.rotationSpeed;

          // Recycle petal when falling past screen bottom
          if (p.y > height + 40) {
            p.y = -30;
            p.x = Math.random() * width;
          }

          drawPetal(ctx, p.x, p.y, p.size, p.rotation, p.opacity, p.hue);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [phase]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
};
