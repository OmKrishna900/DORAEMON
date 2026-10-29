import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  speedY: number;
  speedX: number;
  colorType: 'silver' | 'indigo' | 'warm';
  pulseSpeed: number;
  pulsePhase: number;
}

export const SilenceAtmosphere: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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

    // Initialize subtle, slow-drifting dust/particle system
    const particleCount = Math.min(35, Math.floor((width * height) / 30000));
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const typeRand = Math.random();
      const colorType: 'silver' | 'indigo' | 'warm' =
        typeRand < 0.65 ? 'silver' : typeRand < 0.9 ? 'indigo' : 'warm';

      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.4 + 0.5,
        alpha: Math.random() * 0.35 + 0.1,
        speedY: -(Math.random() * 0.18 + 0.04), // Gentle upward drift
        speedX: (Math.random() - 0.5) * 0.08,
        colorType,
        pulseSpeed: Math.random() * 0.015 + 0.005,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    let lightSweepTime = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Base deep midnight dark gradient
      const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
      baseGrad.addColorStop(0, '#040508');
      baseGrad.addColorStop(0.5, '#07090f');
      baseGrad.addColorStop(1, '#030406');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Slow breathing subtle radial gradients (muted indigo and dim charcoal)
      const breath = Math.sin(Date.now() * 0.0006) * 0.05 + 0.95;
      
      const indigoGrad = ctx.createRadialGradient(
        width * 0.45,
        height * 0.3,
        10,
        width * 0.45,
        height * 0.3,
        Math.max(width, height) * 0.7 * breath
      );
      indigoGrad.addColorStop(0, 'rgba(30, 36, 56, 0.22)');
      indigoGrad.addColorStop(0.5, 'rgba(18, 22, 34, 0.1)');
      indigoGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = indigoGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle lower dim violet aura
      const violetGrad = ctx.createRadialGradient(
        width * 0.6,
        height * 0.8,
        20,
        width * 0.6,
        height * 0.8,
        Math.max(width, height) * 0.6
      );
      violetGrad.addColorStop(0, 'rgba(42, 28, 68, 0.12)');
      violetGrad.addColorStop(0.6, 'rgba(16, 18, 28, 0.06)');
      violetGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = violetGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. Faint slow-moving diagonal ray of light passing through the dark
      lightSweepTime += 0.0008;
      const lightSweepX = (Math.sin(lightSweepTime) * 0.5 + 0.5) * width;
      const rayGrad = ctx.createLinearGradient(
        lightSweepX - 120,
        0,
        lightSweepX + 180,
        height
      );
      rayGrad.addColorStop(0, 'transparent');
      rayGrad.addColorStop(0.5, 'rgba(148, 163, 184, 0.025)');
      rayGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = rayGrad;
      ctx.fillRect(0, 0, width, height);

      // 4. Render particles
      particles.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.pulsePhase += p.pulseSpeed;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const currentAlpha = Math.max(
          0.04,
          p.alpha * (0.7 + 0.3 * Math.sin(p.pulsePhase))
        );

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        if (p.colorType === 'silver') {
          ctx.fillStyle = `rgba(203, 213, 225, ${currentAlpha})`;
        } else if (p.colorType === 'indigo') {
          ctx.fillStyle = `rgba(129, 140, 248, ${currentAlpha * 0.8})`;
        } else {
          // Warm tone for rare hope
          ctx.fillStyle = `rgba(212, 175, 55, ${currentAlpha * 0.7})`;
        }

        ctx.fill();
      });

      // 5. Delicate outer vignette
      const vignette = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.45,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.8
      );
      vignette.addColorStop(0, 'transparent');
      vignette.addColorStop(1, 'rgba(0, 1, 3, 0.7)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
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
