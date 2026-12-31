'use client';

import { useEffect, useRef, useCallback } from 'react';

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
}

interface Firework {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
  exploded: boolean;
  particles: FireworkParticle[];
}

export default function Fireworks({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fireworksRef = useRef<Firework[]>([]);
  const animRef = useRef<number>(0);
  const activeRef = useRef(active);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const createFirework = useCallback((canvas: HTMLCanvasElement) => {
    const colors = [
      '#FF8FA3', '#FFCBA4', '#F5E6E0', '#FFD6E0',
      '#FF69B4', '#FFB347', '#FF6B9D', '#FFC0CB',
    ];
    const color = colors[Math.floor(Math.random() * colors.length)];
    fireworksRef.current.push({
      x: Math.random() * canvas.width * 0.8 + canvas.width * 0.1,
      y: canvas.height,
      targetY: Math.random() * canvas.height * 0.5 + canvas.height * 0.1,
      vy: -(Math.random() * 8 + 10),
      color,
      exploded: false,
      particles: [],
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let lastLaunch = 0;
    const animate = (ts: number) => {
      ctx.fillStyle = 'rgba(26,5,16,0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (activeRef.current && ts - lastLaunch > 400) {
        createFirework(canvas);
        if (Math.random() > 0.6) createFirework(canvas);
        lastLaunch = ts;
      }

      fireworksRef.current = fireworksRef.current.filter((fw) => {
        if (!fw.exploded) {
          fw.y += fw.vy;
          fw.vy += 0.3;

          // Draw rocket trail
          ctx.beginPath();
          ctx.arc(fw.x, fw.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = fw.color;
          ctx.fill();

          if (fw.y <= fw.targetY) {
            fw.exploded = true;
            const count = Math.floor(Math.random() * 60 + 80);
            for (let i = 0; i < count; i++) {
              const angle = (i / count) * Math.PI * 2;
              const speed = Math.random() * 6 + 2;
              fw.particles.push({
                x: fw.x,
                y: fw.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1,
                alpha: 1,
                color: fw.color,
                size: Math.random() * 3 + 1,
                decay: Math.random() * 0.02 + 0.01,
              });
            }
          }
          return true;
        }

        // Update particles
        fw.particles = fw.particles.filter((p) => p.alpha > 0.01);
        fw.particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.1;
          p.vx *= 0.98;
          p.vy *= 0.98;
          p.alpha -= p.decay;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
          ctx.globalAlpha = 1;
        });

        return fw.particles.length > 0;
      });

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animRef.current);
    };
  }, [createFirework]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 2 }}
    />
  );
}
