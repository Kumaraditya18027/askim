'use client';

import { useEffect, useRef } from 'react';

interface Heart {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  char: string;
  color: string;
}

export default function FloatingHearts() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    const chars = ['♡', '✿', '❀', '·', '°'];
    const colors = [
      'rgba(255,143,163,',
      'rgba(255,203,164,',
      'rgba(245,230,224,',
      'rgba(255,182,193,',
    ];

    const hearts: Heart[] = Array.from({ length: 50 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight + window.innerHeight,
      size: Math.random() * 18 + 8,
      speed: Math.random() * 0.6 + 0.2,
      opacity: Math.random() * 0.4 + 0.1,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.02,
      char: chars[Math.floor(Math.random() * chars.length)],
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      hearts.forEach((h) => {
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rotation);
        ctx.font = `${h.size}px serif`;
        ctx.fillStyle = `${h.color}${h.opacity})`;
        ctx.textAlign = 'center';
        ctx.fillText(h.char, 0, 0);
        ctx.restore();

        h.y -= h.speed;
        h.x += Math.sin(h.y * 0.01) * 0.5;
        h.rotation += h.rotationSpeed;

        if (h.y < -50) {
          h.y = canvas.height + 50;
          h.x = Math.random() * canvas.width;
          h.opacity = Math.random() * 0.4 + 0.1;
        }
      });
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
}
