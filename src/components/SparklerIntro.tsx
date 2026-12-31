'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Props {
  onComplete: () => void;
}

export default function SparklerIntro({ onComplete }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const W = window.innerWidth;
    const H = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 100);
    camera.position.z = 5;

    // Color palette
    const palette = [
      new THREE.Color('#FF8FA3'),
      new THREE.Color('#FFCBA4'),
      new THREE.Color('#FFD700'),
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#FF69B4'),
      new THREE.Color('#FFB347'),
      new THREE.Color('#FFC0CB'),
    ];

    // 7 staggered burst origins
    const burstOrigins = [
      { x: 0.0,  y: 0.5,  delay: 0.0 },
      { x: -2.8, y: 1.5,  delay: 0.5 },
      { x:  2.8, y: 1.5,  delay: 0.8 },
      { x: -3.5, y: -0.8, delay: 1.2 },
      { x:  3.5, y: -0.8, delay: 1.5 },
      { x: -1.5, y: 2.5,  delay: 1.8 },
      { x:  1.5, y: 2.5,  delay: 2.1 },
    ];

    const PER_BURST = 400;
    const TOTAL = burstOrigins.length * PER_BURST;

    type PData = {
      bx: number; by: number;
      vx: number; vy: number; vz: number;
      delay: number; lifespan: number;
    };

    const particles: PData[] = [];
    const posArr = new Float32Array(TOTAL * 3);
    const colArr = new Float32Array(TOTAL * 3);
    const curX   = new Float32Array(TOTAL);
    const curY   = new Float32Array(TOTAL);
    const curZ   = new Float32Array(TOTAL);

    burstOrigins.forEach((bd, b) => {
      for (let i = 0; i < PER_BURST; i++) {
        const pi = b * PER_BURST + i;
        const theta = Math.random() * Math.PI * 2;
        const phi   = Math.acos(2 * Math.random() - 1);
        const speed = 0.04 + Math.random() * 0.08;
        const col   = palette[Math.floor(Math.random() * palette.length)];

        particles.push({
          bx: bd.x, by: bd.y,
          vx: Math.sin(phi) * Math.cos(theta) * speed,
          vy: Math.abs(Math.sin(phi) * Math.sin(theta)) * speed + 0.012,
          vz: Math.cos(phi) * speed * 0.08,
          delay: bd.delay,
          lifespan: 1.8 + Math.random() * 1.2,
        });

        posArr[pi * 3]     = bd.x;
        posArr[pi * 3 + 1] = bd.y;
        posArr[pi * 3 + 2] = 0;
        colArr[pi * 3]     = col.r;
        colArr[pi * 3 + 1] = col.g;
        colArr[pi * 3 + 2] = col.b;
        curX[pi] = bd.x;
        curY[pi] = bd.y;
        curZ[pi] = 0;
      }
    });

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(colArr, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.07,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    scene.add(new THREE.Points(geo, mat));

    // Ambient floating particles
    const AMB = 400;
    const ambPos = new Float32Array(AMB * 3);
    const ambVX  = new Float32Array(AMB);
    const ambVY  = new Float32Array(AMB);
    for (let i = 0; i < AMB; i++) {
      ambPos[i * 3]     = (Math.random() - 0.5) * 12;
      ambPos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      ambPos[i * 3 + 2] = (Math.random() - 0.5) * 2;
      ambVX[i] = (Math.random() - 0.5) * 0.003;
      ambVY[i] = Math.random() * 0.004 + 0.001;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
    const ambMat = new THREE.PointsMaterial({
      size: 0.04, color: '#FF8FA3', transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    scene.add(new THREE.Points(ambGeo, ambMat));

    const startTime = performance.now();
    let animId: number;
    let notified = false;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = (performance.now() - startTime) / 1000;

      const posAttr = geo.attributes.position as THREE.BufferAttribute;
      const posData = posAttr.array as Float32Array;

      for (let i = 0; i < TOTAL; i++) {
        const p = particles[i];
        const t = elapsed - p.delay;
        if (t < 0) continue;
        const life = t / p.lifespan;
        if (life >= 1) {
          posData[i * 3 + 1] = -100; // hide
          continue;
        }
        p.vy -= 0.0012;
        p.vx *= 0.988;
        p.vz *= 0.988;
        curX[i] += p.vx;
        curY[i] += p.vy;
        curZ[i] += p.vz;
        posData[i * 3]     = curX[i];
        posData[i * 3 + 1] = curY[i];
        posData[i * 3 + 2] = curZ[i];
      }
      posAttr.needsUpdate = true;

      // Fade in then out
      const fadeIn  = Math.min(1, elapsed / 0.3);
      const fadeOut = elapsed > 3.5 ? Math.max(0, 1 - (elapsed - 3.5) / 0.9) : 1;
      mat.opacity = fadeIn * fadeOut;

      // Animate ambient
      const ambAttr = ambGeo.attributes.position as THREE.BufferAttribute;
      const ambData = ambAttr.array as Float32Array;
      for (let i = 0; i < AMB; i++) {
        ambData[i * 3]     += ambVX[i];
        ambData[i * 3 + 1] += ambVY[i];
        if (ambData[i * 3 + 1] > 4.5) ambData[i * 3 + 1] = -4.5;
        if (ambData[i * 3] > 7) ambData[i * 3] = -7;
        if (ambData[i * 3] < -7) ambData[i * 3] = 7;
      }
      ambAttr.needsUpdate = true;

      renderer.render(scene, camera);

      if (elapsed > 4.2 && !notified) {
        notified = true;
        onCompleteRef.current();
      }
    };
    animate();

    const onResize = () => {
      const nW = window.innerWidth, nH = window.innerHeight;
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      geo.dispose(); mat.dispose();
      ambGeo.dispose(); ambMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />;
}
