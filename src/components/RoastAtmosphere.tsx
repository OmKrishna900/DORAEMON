import React, { useEffect, useRef } from 'react';

interface ArchiveParticle {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  alphaSpeed: number;
  vx: number;
  vy: number;
  color: string;
}

export const RoastAtmosphere: React.FC = () => {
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

    const count = 45;
    const colors = ['#8B5CFF', '#315BFF', '#FF43D7', '#FFD98A', '#00F0FF'];
    const particles: ArchiveParticle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.8 + Math.random() * 2,
      alpha: 0.15 + Math.random() * 0.65,
      alphaSpeed: 0.006 + Math.random() * 0.012,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Deep cyber violet nebula
      const neb1 = ctx.createRadialGradient(
        width * 0.5,
        height * 0.4,
        30,
        width * 0.5,
        height * 0.4,
        width * 0.5
      );
      neb1.addColorStop(0, 'rgba(139, 92, 255, 0.14)');
      neb1.addColorStop(0.5, 'rgba(49, 91, 255, 0.06)');
      neb1.addColorStop(1, 'rgba(2, 2, 4, 0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, width, height);

      // Electric magenta aura
      const neb2 = ctx.createRadialGradient(
        width * 0.5,
        height * 0.6,
        20,
        width * 0.5,
        height * 0.6,
        width * 0.35
      );
      neb2.addColorStop(0, 'rgba(255, 67, 215, 0.08)');
      neb2.addColorStop(0.6, 'rgba(0, 240, 255, 0.04)');
      neb2.addColorStop(1, 'rgba(2, 2, 4, 0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, width, height);

      // Draw drifting particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha += p.alphaSpeed;

        if (p.alpha > 0.8 || p.alpha < 0.15) {
          p.alphaSpeed = -p.alphaSpeed;
        }

        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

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
