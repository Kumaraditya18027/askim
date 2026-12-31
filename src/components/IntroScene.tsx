'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';

type UiState = 'waiting' | 'exploding' | 'forming' | 'birthday' | 'done';

interface Props {
  onDone: () => void;
}

export default function IntroScene({ onDone }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [uiState, setUiState] = useState<UiState>('waiting');
  const [showScroll, setShowScroll] = useState(false);
  const stateRef = useRef<UiState>('waiting');

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let W = window.innerWidth;
    let H = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x07020c, 1);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 100);
    camera.position.set(0, 0, 4.5);

    // ── Bloom (async, non-blocking) ────────────────────────────────────
    let composer: { render: () => void; setSize: (a: number, b: number) => void } | null = null;
    (async () => {
      try {
        const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js');
        const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js');
        const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js');
        const c = new EffectComposer(renderer);
        c.addPass(new RenderPass(scene, camera));
        c.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 1.8, 0.5, 0.7));
        composer = c;
      } catch {}
    })();

    // ── Ambient particles ──────────────────────────────────────────────
    const ambCount = 1200;
    const ambPos = new Float32Array(ambCount * 3);
    const ambCol = new Float32Array(ambCount * 3);
    const ambVel = new Float32Array(ambCount * 3);
    const pinkPeach = [[1, 0.56, 0.64], [1, 0.79, 0.64], [1, 0.86, 0.87]];
    for (let i = 0; i < ambCount; i++) {
      ambPos[i * 3]     = (Math.random() - 0.5) * 14;
      ambPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      ambPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      ambVel[i * 3]     = (Math.random() - 0.5) * 0.002;
      ambVel[i * 3 + 1] = (Math.random() - 0.5) * 0.002;
      ambVel[i * 3 + 2] = 0;
      const c = pinkPeach[Math.floor(Math.random() * pinkPeach.length)];
      ambCol[i * 3] = c[0]; ambCol[i * 3 + 1] = c[1]; ambCol[i * 3 + 2] = c[2];
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3));
    ambGeo.setAttribute('color',    new THREE.BufferAttribute(ambCol, 3));
    const ambMat = new THREE.PointsMaterial({ size: 0.04, vertexColors: true, transparent: true, opacity: 0.4, sizeAttenuation: true, depthWrite: false });
    const ambPoints = new THREE.Points(ambGeo, ambMat);
    scene.add(ambPoints);

    // ── Portrait particles ─────────────────────────────────────────────
    let portraitPoints: THREE.Points | null = null;
    let portraitTargets: Float32Array | null = null;
    let portraitCount = 0;
    let portraitReady = false;

    const img = new Image();
    img.src = '/images/IMG_20261211_092954907.jpg';
    img.onload = () => {
      const oCanvas = document.createElement('canvas');
      oCanvas.width = 200; oCanvas.height = 266;
      const ctx = oCanvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, 200, 266);
      const data = ctx.getImageData(0, 0, 200, 266).data;

      const positions: number[] = [];
      const colors: number[] = [];
      const targets: number[] = [];

      for (let py = 0; py < 266; py += 4) {
        for (let px = 0; px < 200; px += 4) {
          const idx = (py * 200 + px) * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
          const brightness = (r + g + b) / 3;
          if (a > 40 && brightness > 40) {
            const wx = (px / 200 - 0.5) * 2.4;
            const wy = -(py / 266 - 0.5) * 3.2;
            targets.push(wx, wy, 0);
            // Start scattered
            positions.push((Math.random() - 0.5) * 0.01, (Math.random() - 0.5) * 0.01, (Math.random() - 0.5) * 0.01);
            colors.push(r / 255, g / 255, b / 255);
          }
        }
      }

      portraitCount = targets.length / 3;
      portraitTargets = new Float32Array(targets);
      const posArr = new Float32Array(positions);
      const colArr = new Float32Array(colors);

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      geo.setAttribute('color',    new THREE.BufferAttribute(colArr, 3));
      const mat = new THREE.PointsMaterial({
        size: 0.025, vertexColors: true, transparent: true, opacity: 0,
        depthWrite: false, sizeAttenuation: true,
        blending: THREE.NormalBlending,
      });
      portraitPoints = new THREE.Points(geo, mat);
      scene.add(portraitPoints);
      portraitReady = true;
    };

    // ── Cracker burst system ───────────────────────────────────────────
    const crackerPalette = [0xFFD700, 0xFFF5B0, 0xFF8FA3, 0xFFCBA4, 0xFFFFFF, 0xFF69B4, 0xC0FF80];

    interface CrackerParticle {
      x: number; y: number; z: number;
      vx: number; vy: number; vz: number;
      life: number; maxLife: number;
      colorIdx: number;
    }

    const crackers: CrackerParticle[] = [];
    const MAX_CRACKERS = 3600;
    const crackerGeo = new THREE.BufferGeometry();
    const crackerPos = new Float32Array(MAX_CRACKERS * 3);
    const crackerCol = new Float32Array(MAX_CRACKERS * 3);
    crackerGeo.setAttribute('position', new THREE.BufferAttribute(crackerPos, 3));
    crackerGeo.setAttribute('color',    new THREE.BufferAttribute(crackerCol, 3));
    const crackerMat = new THREE.PointsMaterial({
      size: 0.12, vertexColors: true, transparent: true, opacity: 1,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const crackerPoints = new THREE.Points(crackerGeo, crackerMat);
    scene.add(crackerPoints);

    function spawnBurst(wx: number, wy: number, count: number) {
      for (let i = 0; i < count; i++) {
        if (crackers.length >= MAX_CRACKERS) break;
        const angle = Math.random() * Math.PI * 2;
        const elevation = (Math.random() - 0.5) * Math.PI;
        const speed = 0.1 + Math.random() * 0.12;
        crackers.push({
          x: wx, y: wy, z: 0,
          vx: Math.cos(angle) * Math.cos(elevation) * speed,
          vy: Math.sin(elevation) * speed,
          vz: Math.sin(angle) * Math.cos(elevation) * speed * 0.3,
          life: 1, maxLife: 1,
          colorIdx: Math.floor(Math.random() * crackerPalette.length),
        });
      }
    }

    // ── State refs ─────────────────────────────────────────────────────
    let clickTime = 0;
    let birthdayFired = false;

    function getClickWorldPos(e: MouseEvent): { x: number; y: number } {
      const rect = renderer.domElement.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const vec = new THREE.Vector3(ndcX, ndcY, 0);
      vec.unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      const wp = camera.position.clone().add(dir.multiplyScalar(dist));
      return { x: wp.x, y: wp.y };
    }

    function handleClick(e: MouseEvent) {
      if (stateRef.current !== 'waiting') return;
      stateRef.current = 'exploding';
      setUiState('exploding');
      clickTime = performance.now();

      const { x, y } = getClickWorldPos(e);
      spawnBurst(x, y, 600);

      // Set portrait particles to burst from click position
      if (portraitPoints && portraitTargets) {
        const posAttr = portraitPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < portraitCount; i++) {
          arr[i * 3]     = x + (Math.random() - 0.5) * 0.2;
          arr[i * 3 + 1] = y + (Math.random() - 0.5) * 0.2;
          arr[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
        }
        posAttr.needsUpdate = true;
        (portraitPoints.material as THREE.PointsMaterial).opacity = 0;
      }

      // Transition to 'forming' after short delay
      setTimeout(() => {
        if (stateRef.current === 'exploding') {
          stateRef.current = 'forming';
          setUiState('forming');
        }
      }, 400);
    }

    window.addEventListener('click', handleClick);

    // ── Animation loop ─────────────────────────────────────────────────
    let animId: number;
    const DECAY = 1 / 120; // fade over ~2s at 60fps

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now = performance.now();

      // Ambient drift
      for (let i = 0; i < ambCount; i++) {
        ambPos[i * 3]     += ambVel[i * 3];
        ambPos[i * 3 + 1] += ambVel[i * 3 + 1];
        // Wrap
        if (ambPos[i * 3] > 7) ambPos[i * 3] = -7;
        if (ambPos[i * 3] < -7) ambPos[i * 3] = 7;
        if (ambPos[i * 3 + 1] > 5) ambPos[i * 3 + 1] = -5;
        if (ambPos[i * 3 + 1] < -5) ambPos[i * 3 + 1] = 5;
      }
      (ambGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;

      const st = stateRef.current;

      // Crackers
      if (st === 'exploding' || st === 'forming' || st === 'birthday') {
        for (let i = crackers.length - 1; i >= 0; i--) {
          const p = crackers[i];
          p.x += p.vx; p.y += p.vy; p.z += p.vz;
          p.vy -= 0.002;
          p.vx *= 0.986; p.vy *= 0.986; p.vz *= 0.986;
          p.life -= DECAY;
          if (p.life <= 0) { crackers.splice(i, 1); }
        }
        const n = Math.min(crackers.length, MAX_CRACKERS);
        for (let i = 0; i < n; i++) {
          const p = crackers[i];
          crackerPos[i * 3] = p.x; crackerPos[i * 3 + 1] = p.y; crackerPos[i * 3 + 2] = p.z;
          const hex = crackerPalette[p.colorIdx];
          crackerCol[i * 3]     = ((hex >> 16) & 0xff) / 255;
          crackerCol[i * 3 + 1] = ((hex >> 8)  & 0xff) / 255;
          crackerCol[i * 3 + 2] = (hex & 0xff)         / 255;
        }
        // Zero out unused slots
        for (let i = n; i < MAX_CRACKERS; i++) {
          crackerPos[i * 3] = 0; crackerPos[i * 3 + 1] = -1000; crackerPos[i * 3 + 2] = 0;
        }
        (crackerGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
        (crackerGeo.getAttribute('color')    as THREE.BufferAttribute).needsUpdate = true;
        crackerGeo.setDrawRange(0, Math.max(n, 1));
      }

      // Portrait forming
      if ((st === 'forming' || st === 'birthday') && portraitPoints && portraitTargets) {
        const posAttr = portraitPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const mat = portraitPoints.material as THREE.PointsMaterial;

        // Increase opacity
        if (mat.opacity < 0.95) mat.opacity = Math.min(0.95, mat.opacity + 0.012);

        let totalDist = 0;
        for (let i = 0; i < portraitCount; i++) {
          const tx = portraitTargets[i * 3], ty = portraitTargets[i * 3 + 1], tz = portraitTargets[i * 3 + 2];
          const cx = arr[i * 3], cy = arr[i * 3 + 1], cz = arr[i * 3 + 2];
          arr[i * 3]     = cx + (tx - cx) * 0.025;
          arr[i * 3 + 1] = cy + (ty - cy) * 0.025;
          arr[i * 3 + 2] = cz + (tz - cz) * 0.025;
          const dx = tx - arr[i * 3], dy = ty - arr[i * 3 + 1];
          totalDist += Math.sqrt(dx * dx + dy * dy);
        }
        posAttr.needsUpdate = true;

        const avgDist = totalDist / portraitCount;
        if (avgDist < 0.05 && st === 'forming') {
          stateRef.current = 'birthday';
          setUiState('birthday');
        }
      }

      // Birthday corner bursts
      if (st === 'birthday' && !birthdayFired) {
        birthdayFired = true;
        const corners = [[-4, 2.5], [4, 2.5], [-4, -2.5], [4, -2.5]];
        corners.forEach(([cx, cy]) => spawnBurst(cx, cy, 200));
        // Schedule onDone 6s after click
        const elapsed = now - clickTime;
        const remaining = Math.max(0, 6000 - elapsed);
        setTimeout(() => {
          stateRef.current = 'done';
          setUiState('done');
          setTimeout(() => onDone(), 800);
        }, remaining);
        // Show scroll hint after 2s
        setTimeout(() => setShowScroll(true), 2000);
      }

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    // ── Resize ─────────────────────────────────────────────────────────
    const onResize = () => {
      W = window.innerWidth; H = window.innerHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
      if (composer) composer.setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('resize', onResize);
      ambGeo.dispose(); ambMat.dispose();
      crackerGeo.dispose(); crackerMat.dispose();
      if (portraitPoints) {
        portraitPoints.geometry.dispose();
        (portraitPoints.material as THREE.PointsMaterial).dispose();
      }
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [onDone]);

  return (
    <AnimatePresence>
      {uiState !== 'done' && (
        <motion.div
          key="intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: '#07020c' }}
        >
          {/* Three.js canvas mount */}
          <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

          {/* Waiting overlay */}
          <AnimatePresence>
            {uiState === 'waiting' && (
              <motion.div
                key="waiting-ui"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                  position: 'absolute', inset: 0, display: 'flex',
                  flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  pointerEvents: 'none', zIndex: 10,
                }}
              >
                <motion.p
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)',
                    color: 'rgba(255,232,232,0.18)',
                    letterSpacing: '0.3em',
                    textTransform: 'uppercase',
                    marginBottom: '20px',
                  }}
                >
                  Happy Birthday Aşkım
                </motion.p>
                <motion.p
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{
                    fontFamily: 'var(--font-dancing)',
                    fontSize: 'clamp(1.4rem, 3vw, 1.9rem)',
                    color: 'rgba(255,203,164,0.75)',
                    letterSpacing: '0.05em',
                  }}
                >
                  ✿ Click anywhere to begin
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Birthday overlay */}
          <AnimatePresence>
            {(uiState === 'birthday') && (
              <motion.div
                key="birthday-ui"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                style={{
                  position: 'absolute', inset: 0, display: 'flex',
                  flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
                  paddingBottom: 'clamp(60px, 12vh, 120px)',
                  pointerEvents: 'none', zIndex: 10,
                }}
              >
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1 }}
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: 'clamp(1.8rem, 4vw, 3rem)',
                    fontWeight: 300,
                    color: '#FFE8E8',
                    letterSpacing: '0.15em',
                    textShadow: '0 0 40px rgba(255,143,163,0.6)',
                    marginBottom: '4px',
                  }}
                >
                  Happy Birthday Aşkım
                </motion.p>
                <motion.p
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    fontFamily: 'var(--font-dancing)',
                    fontSize: 'clamp(4rem, 10vw, 7rem)',
                    background: 'linear-gradient(135deg,#FF8FA3 0%,#FFCBA4 50%,#FF8FA3 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 0 40px rgba(255,143,163,0.7))',
                    lineHeight: 1.1,
                    marginBottom: '20px',
                  }}
                >
                  Sakshi ♡
                </motion.p>
                <AnimatePresence>
                  {showScroll && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8 }}
                      style={{
                        fontFamily: 'var(--font-cormorant)',
                        fontSize: '0.85rem',
                        letterSpacing: '0.3em',
                        color: 'rgba(255,143,163,0.6)',
                        textTransform: 'uppercase',
                      }}
                    >
                      Scroll to explore ↓
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
