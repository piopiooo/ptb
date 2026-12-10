import { useEffect, useRef } from 'react';
import type { PhotoboothTheme } from '../types/photobooth';

interface Particle {
  e: string;
  x: number;
  y: number;
  s: number;
  v: number;
  a: number;
  w: number;
}

interface AmbientCanvasProps {
  theme: PhotoboothTheme;
  enabled: boolean;
}

export function AmbientCanvas({ theme, enabled }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!enabled || prefersReduced) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const createParticle = (init: boolean): Particle => ({
      e: theme.ambientFx[Math.floor(Math.random() * theme.ambientFx.length)],
      x: Math.random() * window.innerWidth,
      y: init ? Math.random() * window.innerHeight : -30,
      s: 14 + Math.random() * 18,
      v: 0.35 + Math.random() * 0.8,
      a: Math.random() * Math.PI * 2,
      w: 0.008 + Math.random() * 0.016,
    });

    const particles: Particle[] = Array.from({ length: 24 }, () => createParticle(true));
    let rafId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = theme.ui.on;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y += p.v;
        p.a += p.w;
        p.x += Math.sin(p.a) * 0.65;

        if (p.y > canvas.height + 30) {
          particles[i] = createParticle(false);
        }

        ctx.globalAlpha = 0.48;
        ctx.font = `${p.s}px serif`;
        ctx.fillText(p.e, p.x, p.y);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theme, enabled]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 h-full w-full pointer-events-none z-0"
    />
  );
}
