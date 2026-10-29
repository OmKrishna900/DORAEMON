import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  alphaSpeed: number;
  vx: number;
  vy: number;
  color: string;
  twinkle: boolean;
}

export const GarbaAtmosphere: React.FC = () => {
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

    // Festive warm gold palette with subtle violet/amber embers
    const festiveColors = [
      '#FFD700', // Gold
      '#F5BA42', // Warm amber gold
      '#FFA726', // Marigold amber
      '#FFE082', // Soft champagne gold
      '#8B5CF6', // Electric violet accent
      '#EC4899', // Festive magenta touch
    ];

    const count = 38;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.8 + Math.random() * 2.2,
      alpha: 0.15 + Math.random() * 0.55,
      alphaSpeed: 0.005 + Math.random() * 0.012,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35, // Drifting softly upwards like embers
      color: festiveColors[Math.floor(Math.random() * festiveColors.length)],
      twinkle: Math.random() > 0.4,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Deep graphite base with warm golden diya glow
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.65,
        10,
        width * 0.5,
        height * 0.65,
        width * 0.65
      );
      grad.addColorStop(0, 'rgba(245, 186, 66, 0.08)'); // Warm gold center
      grad.addColorStop(0.45, 'rgba(139, 92, 246, 0.04)'); // Indigo-violet ring
      grad.addColorStop(1, 'rgba(3, 2, 5, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Render drifting festive particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.twinkle) {
          p.alpha += p.alphaSpeed;
          if (p.alpha > 0.75 || p.alpha < 0.15) {
            p.alphaSpeed = -p.alphaSpeed;
          }
        }

        // Wrap around boundaries
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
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

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
};
