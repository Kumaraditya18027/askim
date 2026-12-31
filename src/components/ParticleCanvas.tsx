'use client';

import { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number; y: number;
  tx: number; ty: number;
  r: number; g: number; b: number;
  size: number;
  speed: number;
}

interface Props {
  imageSrc: string;
  width?: number;
  height?: number;
}

export default function ParticleCanvas({ imageSrc, width = 380, height = 460 }: Props) {
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const animRef    = useRef<number>(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cancel any previous animation
    cancelAnimationFrame(animRef.current);

    const img = new Image();
    // No crossOrigin needed — images are same-origin from /public
    img.src = imageSrc;

    img.onload = () => {
      // Sample the image on an offscreen canvas
      const scale  = Math.min(width / img.naturalWidth, height / img.naturalHeight);
      const dw     = Math.round(img.naturalWidth  * scale);
      const dh     = Math.round(img.naturalHeight * scale);
      const offX   = Math.round((width  - dw) / 2);
      const offY   = Math.round((height - dh) / 2);

      const off    = document.createElement('canvas');
      off.width    = dw;
      off.height   = dh;
      const offCtx = off.getContext('2d')!;
      offCtx.drawImage(img, 0, 0, dw, dh);

      const data = offCtx.getImageData(0, 0, dw, dh).data;

      const particles: Particle[] = [];
      const GAP = 7; // sample every 7px for good performance

      for (let y = 0; y < dh; y += GAP) {
        for (let x = 0; x < dw; x += GAP) {
          const i = (y * dw + x) * 4;
          const a = data[i + 3];
          if (a < 40) continue;
          const r = data[i], g = data[i + 1], b = data[i + 2];
          if (r + g + b < 60) continue; // skip very dark pixels

          particles.push({
            // Start from random exploded position
            x: Math.random() * width,
            y: Math.random() * height,
            tx: x + offX,
            ty: y + offY,
            r, g, b,
            size: Math.random() * 1.8 + 0.6,
            speed: 0.04 + Math.random() * 0.04,
          });
        }
      }

      setLoaded(true);

      let settled = false;

      const draw = () => {
        ctx.clearRect(0, 0, width, height);

        if (!settled) {
          let allDone = true;
          for (const p of particles) {
            // Spring toward target
            p.x += (p.tx - p.x) * p.speed;
            p.y += (p.ty - p.y) * p.speed;
            if (Math.abs(p.tx - p.x) > 0.8 || Math.abs(p.ty - p.y) > 0.8) allDone = false;
            ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }
          if (allDone) settled = true;
        } else {
          // Idle: gentle breathing wave
          const t = Date.now() * 0.0008;
          for (const p of particles) {
            const wx = p.tx + Math.sin(t + p.ty * 0.03) * 2;
            const wy = p.ty + Math.cos(t + p.tx * 0.03) * 2;
            ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
            ctx.fillRect(wx, wy, p.size, p.size);
          }
        }

        // Dark vignette
        const vg = ctx.createRadialGradient(width / 2, height / 2, height * 0.15, width / 2, height / 2, height * 0.75);
        vg.addColorStop(0, 'transparent');
        vg.addColorStop(1, 'rgba(26,5,16,0.55)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, width, height);

        animRef.current = requestAnimationFrame(draw);
      };

      draw();
    };

    img.onerror = () => {
      // Fallback: show pulsing pink dots
      const dots: { x: number; y: number; r: number; phase: number }[] = [];
      for (let i = 0; i < 200; i++) {
        dots.push({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 3 + 1, phase: Math.random() * Math.PI * 2 });
      }
      setLoaded(true);
      const draw = () => {
        ctx.clearRect(0, 0, width, height);
        const t = Date.now() * 0.001;
        for (const d of dots) {
          const alpha = 0.3 + 0.4 * Math.sin(t + d.phase);
          ctx.fillStyle = `rgba(255,143,163,${alpha})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
        animRef.current = requestAnimationFrame(draw);
      };
      draw();
    };

    return () => { cancelAnimationFrame(animRef.current); };
  }, [imageSrc, width, height]);

  return (
    <div style={{ position: 'relative', width, height }}>
      {!loaded && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(255,143,163,0.5)', fontFamily: 'var(--font-cormorant)', fontSize: '1.1rem',
        }}>
          ✿
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ display: 'block', opacity: loaded ? 1 : 0, transition: 'opacity 0.8s ease' }}
      />
    </div>
  );
}
