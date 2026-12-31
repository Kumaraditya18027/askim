'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';

/* ─── Photo data ─────────────────────────────────────────────────────────── */
const PHOTOS = [
  { src: '/images/IMG-20250613-WA0014.jpg',    caption: 'The day my world changed...' },
  { src: '/images/IMG-20260428-WA0001.jpg',    caption: 'Your smile, my sunshine' },
  { src: '/images/IMG_20261030_185312562.jpg', caption: 'Forever in my heart' },
  { src: '/images/IMG_20261030_185319018.jpg', caption: 'Every moment with you' },
  { src: '/images/IMG_20261030_185424695.jpg', caption: 'My favourite memory' },
  { src: '/images/IMG_20261115_144139951.jpg', caption: 'You are my everything' },
  { src: '/images/IMG_20261115_144200496.jpg', caption: 'Captured in time' },
  { src: '/images/IMG_20261115_144251757.jpg', caption: 'Our little world' },
  { src: '/images/IMG_20261115_144314793.jpg', caption: 'Pure happiness' },
  { src: '/images/IMG_20261115_144341756.jpg', caption: 'Written in the stars' },
  { src: '/images/IMG_20261115_152938912.jpg', caption: 'My muse, my love' },
  { src: '/images/IMG_20261116_042033656.jpg', caption: 'Time stands still with you' },
  { src: '/images/IMG_20261119_090042565.jpg', caption: 'Always and forever' },
];

/* ─── Build canvas texture for the finale "Happy Birthday Sakshi ♡" ───────── */
function makeTextTexture(): HTMLCanvasElement {
  const W = 2048, H = 600;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;

  // Warm glow bg
  const bg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.55);
  bg.addColorStop(0, 'rgba(255,143,163,0.12)');
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // "Happy Birthday" – thin serif
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#FFE8E8';
  ctx.shadowColor = '#FF8FA3';
  ctx.shadowBlur = 60;
  ctx.font = `lighter ${Math.floor(H * 0.26)}px Georgia, "Times New Roman", serif`;
  ctx.fillText('Happy Birthday', W / 2, H * 0.38);

  // "Sakshi ♡" – larger, stylised
  ctx.font = `bold ${Math.floor(H * 0.5)}px cursive`;
  ctx.fillStyle = '#FF8FA3';
  ctx.shadowColor = '#FFCBA4';
  ctx.shadowBlur = 80;
  ctx.fillText('Sakshi \u2665', W / 2, H * 0.88);

  return c;
}

/* ─── Component ─────────────────────────────────────────────────────────── */
export default function JourneyScene() {
  const mountRef      = useRef<HTMLDivElement>(null);
  const barRef        = useRef<HTMLDivElement>(null);
  const [caption, setCaption]         = useState('');
  const [showCaption, setShowCaption] = useState(false);
  const [showFinale, setShowFinale]   = useState(false);
  const [loaded, setLoaded]           = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let W = window.innerWidth, H = window.innerHeight;

    /* ── Renderer ─────────────────────────────────────── */
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x07020c, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    /* ── Scene ────────────────────────────────────────── */
    const scene = new THREE.Scene();
    scene.fog   = new THREE.FogExp2(0x07020c, 0.009);

    const camera = new THREE.PerspectiveCamera(72, W / H, 0.1, 500);
    camera.position.set(0, 0, 2);

    /* ── Bloom postprocessing (async, non-blocking) ───── */
    let composer: { render: () => void; setSize: (w: number, h: number) => void } | null = null;
    (async () => {
      try {
        const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js');
        const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js');
        const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js');
        const c = new EffectComposer(renderer);
        c.addPass(new RenderPass(scene, camera));
        c.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 1.6, 0.5, 0.72));
        composer = c;
      } catch { /* bloom unavailable – fall back to plain renderer */ }
    })();

    /* ── Path ─────────────────────────────────────────── */
    const PATH = new THREE.CatmullRomCurve3([
      new THREE.Vector3(  0,  0,    0),
      new THREE.Vector3(  5,  2,  -28),
      new THREE.Vector3( -6, -1,  -55),
      new THREE.Vector3(  5,  3,  -82),
      new THREE.Vector3( -4,  0, -108),
      new THREE.Vector3(  6,  1, -135),
      new THREE.Vector3( -5,  2, -162),
      new THREE.Vector3(  3, -1, -188),
      new THREE.Vector3(  0,  0, -215),
    ], false, 'catmullrom', 0.5);

    // Thin glowing path spine
    const spineGeo = new THREE.TubeGeometry(PATH, 300, 0.04, 8, false);
    const spineMat = new THREE.MeshBasicMaterial({ color: '#FF8FA3', transparent: true, opacity: 0.55 });
    scene.add(new THREE.Mesh(spineGeo, spineMat));

    /* ── Glowing rings along path ─────────────────────── */
    const ringGeo = new THREE.TorusGeometry(2.1, 0.028, 8, 64);
    const NUM_RINGS = 30;
    for (let i = 0; i < NUM_RINGS; i++) {
      const t   = (i + 0.5) / NUM_RINGS;
      const pt  = PATH.getPoint(t);
      const tan = PATH.getTangent(t).normalize();
      const col = i % 3 === 0 ? '#FF8FA3' : i % 3 === 1 ? '#FFCBA4' : '#FF69B4';
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.38 });
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.copy(pt);
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
      scene.add(ring);
    }

    /* ── Star field ───────────────────────────────────── */
    const NSTARS = 3500;
    const sPosArr = new Float32Array(NSTARS * 3);
    const sColArr = new Float32Array(NSTARS * 3);
    const sCols   = [new THREE.Color('#FFFFFF'), new THREE.Color('#FF8FA3'), new THREE.Color('#FFCBA4'), new THREE.Color('#FFE8E8')];
    for (let i = 0; i < NSTARS; i++) {
      const t  = Math.random();
      const pt = PATH.getPoint(t);
      const a  = Math.random() * Math.PI * 2;
      const r  = 20 + Math.random() * 60;
      sPosArr[i*3]   = pt.x + Math.cos(a) * r;
      sPosArr[i*3+1] = pt.y + (Math.random() - 0.5) * 60;
      sPosArr[i*3+2] = pt.z + Math.sin(a) * r * 0.25;
      const sc = sCols[Math.floor(Math.random() * sCols.length)];
      sColArr[i*3]=sc.r; sColArr[i*3+1]=sc.g; sColArr[i*3+2]=sc.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(sPosArr, 3));
    starGeo.setAttribute('color',    new THREE.BufferAttribute(sColArr, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
      size: 0.14, vertexColors: true, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    })));

    /* ── Floating petals ─────────────────────────────── */
    const NPETALS = 700;
    const pPosArr = new Float32Array(NPETALS * 3);
    const pPhase  = new Float32Array(NPETALS);
    const pVX     = new Float32Array(NPETALS);
    const pVY     = new Float32Array(NPETALS);
    for (let i = 0; i < NPETALS; i++) {
      const t  = Math.random();
      const pt = PATH.getPoint(t);
      pPosArr[i*3]   = pt.x + (Math.random() - 0.5) * 24;
      pPosArr[i*3+1] = pt.y + (Math.random() - 0.5) * 14;
      pPosArr[i*3+2] = pt.z + (Math.random() - 0.5) * 14;
      pPhase[i] = Math.random() * Math.PI * 2;
      pVX[i]    = (Math.random() - 0.5) * 0.007;
      pVY[i]    = (Math.random() - 0.5) * 0.005;
    }
    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute('position', new THREE.BufferAttribute(pPosArr, 3));
    scene.add(new THREE.Points(petalGeo, new THREE.PointsMaterial({
      size: 0.13, color: '#FFB6C1', transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false,
    })));

    /* ── Sparkler bursts (opening) ───────────────────── */
    const BURST_ORIGINS = [
      { x:  0,  y: 0,  delay: 0.0 },
      { x: -3,  y: 2,  delay: 0.5 },
      { x:  3,  y: 2,  delay: 0.9 },
      { x: -4,  y:-1,  delay: 1.3 },
      { x:  4,  y:-1,  delay: 1.7 },
      { x:  0,  y: 3,  delay: 2.1 },
    ];
    const PER_BURST = 400, NTOTAL = BURST_ORIGINS.length * PER_BURST;
    const bkPosArr = new Float32Array(NTOTAL * 3);
    const bkColArr = new Float32Array(NTOTAL * 3);
    type BkP = { bx:number;by:number;vx:number;vy:number;vz:number;delay:number;life:number };
    const bkParticles: BkP[] = [];
    const bkCurX = new Float32Array(NTOTAL);
    const bkCurY = new Float32Array(NTOTAL);
    const bkCurZ = new Float32Array(NTOTAL);
    const bkPalette = ['#FF8FA3','#FFCBA4','#FFD700','#FFFFFF','#FF69B4','#FFB347'];

    BURST_ORIGINS.forEach((o, bi) => {
      for (let i = 0; i < PER_BURST; i++) {
        const pi  = bi * PER_BURST + i;
        const th  = Math.random() * Math.PI * 2;
        const ph  = Math.acos(2 * Math.random() - 1);
        const spd = 0.04 + Math.random() * 0.09;
        bkParticles.push({
          bx: o.x, by: o.y,
          vx: Math.sin(ph)*Math.cos(th)*spd,
          vy: Math.abs(Math.sin(ph)*Math.sin(th))*spd + 0.015,
          vz: Math.cos(ph)*spd*0.08,
          delay: o.delay, life: 1.8 + Math.random() * 1.2,
        });
        bkPosArr[pi*3]=o.x; bkPosArr[pi*3+1]=o.y; bkPosArr[pi*3+2]=1;
        bkCurX[pi]=o.x; bkCurY[pi]=o.y; bkCurZ[pi]=1;
        const hex = bkPalette[Math.floor(Math.random()*bkPalette.length)];
        const col = new THREE.Color(hex);
        bkColArr[pi*3]=col.r; bkColArr[pi*3+1]=col.g; bkColArr[pi*3+2]=col.b;
      }
    });
    const bkGeo = new THREE.BufferGeometry();
    bkGeo.setAttribute('position', new THREE.BufferAttribute(bkPosArr, 3));
    bkGeo.setAttribute('color',    new THREE.BufferAttribute(bkColArr, 3));
    const bkMat = new THREE.PointsMaterial({
      size: 0.09, vertexColors: true, transparent: true, opacity: 1,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    scene.add(new THREE.Points(bkGeo, bkMat));

    /* ── Photo frames along path ─────────────────────── */
    const loader        = new THREE.TextureLoader();
    const frameOuter    = new THREE.BoxGeometry(2.0, 2.8, 0.09);
    const frameInner    = new THREE.BoxGeometry(1.78, 2.58, 0.04);
    const photoPlaneGeo = new THREE.PlaneGeometry(1.6, 2.3);
    const glowPlaneGeo  = new THREE.PlaneGeometry(3.2, 4.0);
    const outerMat      = new THREE.MeshStandardMaterial({ color:'#2D0A18', metalness:0.5, roughness:0.5, emissive:'#1A0510', emissiveIntensity:0.4 });
    const innerMat      = new THREE.MeshStandardMaterial({ color:'#8B4A6B', metalness:0.7, roughness:0.3, emissive:'#4D1A30', emissiveIntensity:0.5 });
    const glowMat       = new THREE.MeshBasicMaterial({ color:'#FF8FA3', transparent:true, opacity:0.08, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide });

    const photoGroups: THREE.Group[] = [];
    const PHOTO_T_START = 0.1, PHOTO_T_END = 0.78;

    PHOTOS.forEach((ph, i) => {
      const t     = PHOTO_T_START + (i / (PHOTOS.length - 1)) * (PHOTO_T_END - PHOTO_T_START);
      const pt    = PATH.getPoint(t);
      const side  = i % 2 === 0 ? -1 : 1;
      const yOff  = [0.4, -0.4, 0.8][i % 3];
      const tiltX = [-0.06, 0.06, -0.03][i % 3];
      const tiltZ = side * 0.04;

      const g = new THREE.Group();
      g.position.set(pt.x + side * 3.6, pt.y + yOff, pt.z);
      g.rotation.set(tiltX, side * 0.28, tiltZ);

      g.add(new THREE.Mesh(frameOuter, outerMat));
      g.add(new THREE.Mesh(frameInner, innerMat));

      const glow = new THREE.Mesh(glowPlaneGeo, glowMat.clone());
      glow.position.z = -0.12;
      g.add(glow);

      // Point light near each photo
      const pl = new THREE.PointLight('#FF8FA3', 1.5, 8);
      pl.position.set(0, 0, 1);
      g.add(pl);

      const photoMat  = new THREE.MeshBasicMaterial({ color:'#1A0510', transparent:true, opacity:0 });
      const photoMesh = new THREE.Mesh(photoPlaneGeo, photoMat);
      g.add(photoMesh);

      loader.load(ph.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        (photoMesh.material as THREE.MeshBasicMaterial).map = tex;
        (photoMesh.material as THREE.MeshBasicMaterial).color = new THREE.Color('#FFFFFF');
        (photoMesh.material as THREE.MeshBasicMaterial).opacity = 1;
        (photoMesh.material as THREE.MeshBasicMaterial).needsUpdate = true;
      });

      g.userData = { t, caption: ph.caption };
      photoGroups.push(g);
      scene.add(g);
    });

    /* ── Birthday finale ─────────────────────────────── */
    const endPt = PATH.getPoint(1);

    // Giant text mesh
    const textTex  = new THREE.CanvasTexture(makeTextTexture());
    const textMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 5.3),
      new THREE.MeshBasicMaterial({ map: textTex, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    textMesh.position.set(endPt.x, endPt.y + 1.2, endPt.z - 6);
    scene.add(textMesh);

    // Pulsing ring behind text
    const finaleRingGeo = new THREE.TorusGeometry(8, 0.06, 8, 128);
    const finaleRingMat = new THREE.MeshBasicMaterial({ color:'#FF8FA3', transparent:true, opacity:0, blending:THREE.AdditiveBlending });
    const finaleRing    = new THREE.Mesh(finaleRingGeo, finaleRingMat);
    finaleRing.position.copy(textMesh.position);
    finaleRing.position.z -= 1;
    scene.add(finaleRing);

    // Explosion particles
    const NEXP  = 2500;
    const ePosArr = new Float32Array(NEXP * 3);
    const eColArr = new Float32Array(NEXP * 3);
    type ExpP = { vx:number;vy:number;vz:number };
    const eVel: ExpP[] = [];
    const eCurX = new Float32Array(NEXP);
    const eCurY = new Float32Array(NEXP);
    const eCurZ = new Float32Array(NEXP);
    const ePalette = [new THREE.Color('#FF8FA3'),new THREE.Color('#FFCBA4'),new THREE.Color('#FFD700'),new THREE.Color('#FFFFFF'),new THREE.Color('#FF69B4')];

    for (let i = 0; i < NEXP; i++) {
      const th  = Math.random() * Math.PI * 2;
      const ph  = Math.acos(2 * Math.random() - 1);
      const spd = 0.025 + Math.random() * 0.065;
      const ec  = ePalette[Math.floor(Math.random() * ePalette.length)];
      ePosArr[i*3]=endPt.x; ePosArr[i*3+1]=endPt.y; ePosArr[i*3+2]=endPt.z-6;
      eCurX[i]=endPt.x; eCurY[i]=endPt.y; eCurZ[i]=endPt.z-6;
      eColArr[i*3]=ec.r; eColArr[i*3+1]=ec.g; eColArr[i*3+2]=ec.b;
      eVel.push({ vx:Math.sin(ph)*Math.cos(th)*spd, vy:Math.sin(ph)*Math.sin(th)*spd*0.6+0.012, vz:Math.cos(ph)*spd*0.3 });
    }
    const expGeo = new THREE.BufferGeometry();
    expGeo.setAttribute('position', new THREE.BufferAttribute(ePosArr, 3));
    expGeo.setAttribute('color',    new THREE.BufferAttribute(eColArr, 3));
    const expMat = new THREE.PointsMaterial({
      size:0.09, vertexColors:true, transparent:true, opacity:0,
      blending:THREE.AdditiveBlending, depthWrite:false, sizeAttenuation:true,
    });
    scene.add(new THREE.Points(expGeo, expMat));

    /* ── Lighting ────────────────────────────────────── */
    scene.add(new THREE.AmbientLight('#FF8FA3', 0.35));
    const camLight1 = new THREE.PointLight('#FF8FA3', 4, 22);
    const camLight2 = new THREE.PointLight('#FFCBA4', 2.5, 16);
    scene.add(camLight1, camLight2);

    /* ── State ───────────────────────────────────────── */
    let journeyStarted  = false;
    let journeyStart    = 0;
    let sparkleStart    = performance.now();
    let scrollAccum     = 0;
    let currentProg     = 0;
    let finaleTriggered = false;
    let finaleStart     = 0;
    let expPhaseStart   = 0;
    let lastCapIdx      = -1;
    let captionTimer: ReturnType<typeof setTimeout> | null = null;
    const JOURNEY_S     = 55; // seconds for full journey

    setLoaded(true);

    /* ── Scroll / touch ──────────────────────────────── */
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      scrollAccum = THREE.MathUtils.clamp(scrollAccum + e.deltaY * 0.00022, -0.05, 0.9);
    };
    let lastTY = 0;
    const onTStart = (e: TouchEvent) => { lastTY = e.touches[0].clientY; };
    const onTMove  = (e: TouchEvent) => {
      scrollAccum = THREE.MathUtils.clamp(scrollAccum + (lastTY - e.touches[0].clientY)*0.0007, -0.05, 0.9);
      lastTY = e.touches[0].clientY;
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTStart, { passive: true });
    window.addEventListener('touchmove',  onTMove,  { passive: true });

    /* ── Main render loop ────────────────────────────── */
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now     = performance.now();
      const spkElap = (now - sparkleStart) / 1000;

      /* ═══ PHASE 1 — SPARKLER OPENING (0–4.8 s) ═════════════════════ */
      if (spkElap < 4.8) {
        const posAttr = bkGeo.attributes.position as THREE.BufferAttribute;
        const posData = posAttr.array as Float32Array;
        for (let i = 0; i < NTOTAL; i++) {
          const p = bkParticles[i];
          const t = spkElap - p.delay;
          if (t < 0) continue;
          if (t / p.life >= 1) { posData[i*3+1] = -300; continue; }
          p.vy -= 0.0012; p.vx *= 0.989; p.vz *= 0.989;
          bkCurX[i]+=p.vx; bkCurY[i]+=p.vy; bkCurZ[i]+=p.vz;
          posData[i*3]=bkCurX[i]; posData[i*3+1]=bkCurY[i]; posData[i*3+2]=bkCurZ[i];
        }
        posAttr.needsUpdate = true;
        bkMat.opacity = Math.min(1, spkElap / 0.35) * (spkElap > 3.6 ? Math.max(0, 1-(spkElap-3.6)/1.2) : 1);

        // Camera static during sparklers
        camera.position.set(0, 0, 2);
        camera.lookAt(0, 0, -6);

      /* ═══ PHASE 2 — JOURNEY ══════════════════════════════════════════ */
      } else {
        bkMat.opacity = 0;

        if (!journeyStarted) { journeyStarted = true; journeyStart = now; }

        const jElap  = (now - journeyStart) / 1000;
        const autoP  = Math.min(0.985, jElap / JOURNEY_S);
        const targetP = THREE.MathUtils.clamp(autoP + scrollAccum, 0, 1);
        currentProg  += (targetP - currentProg) * 0.014;

        // ── Camera follows path ──
        const camT   = THREE.MathUtils.clamp(currentProg, 0, 0.999);
        const camPt  = PATH.getPoint(camT);
        const lookPt = PATH.getPoint(THREE.MathUtils.clamp(camT + 0.013, 0, 1));
        const bob    = Math.sin(now * 0.0009) * 0.09;
        const sway   = Math.cos(now * 0.00055) * 0.04;
        camera.position.set(camPt.x + sway, camPt.y + bob, camPt.z);
        camera.lookAt(lookPt);
        camLight1.position.set(camPt.x + 2, camPt.y + 1,  camPt.z);
        camLight2.position.set(camPt.x - 2, camPt.y - 1,  camPt.z - 4);

        // Progress bar (direct DOM, no React re-render)
        if (barRef.current) barRef.current.style.transform = `scaleX(${currentProg})`;

        // ── Caption proximity ──
        const nearest = photoGroups.findIndex(pg => Math.abs(pg.position.z - camPt.z) < 4.5);
        if (nearest >= 0 && nearest !== lastCapIdx) {
          lastCapIdx = nearest;
          setCaption(photoGroups[nearest].userData.caption as string);
          setShowCaption(true);
          if (captionTimer) clearTimeout(captionTimer);
          captionTimer = setTimeout(() => setShowCaption(false), 2800);
        }

        // ── Photo float ──
        const ft = now * 0.00045;
        photoGroups.forEach((pg, i) => {
          pg.position.y += Math.sin(ft + i * 1.4) * 0.0007;
          pg.rotation.y += Math.sin(ft * 0.6 + i) * 0.0002;
        });

        // ── Finale trigger ──
        if (currentProg > 0.87 && !finaleTriggered) {
          finaleTriggered = true; finaleStart = now; expPhaseStart = now;
          setShowFinale(true);
        }

        if (finaleTriggered) {
          const fT = (now - finaleStart) / 1000;
          (textMesh.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(fT / 2.5, 0, 1);
          finaleRingMat.opacity = THREE.MathUtils.clamp(fT / 2, 0, 0.5);

          // Pulsing ring scale
          const rPulse = 1 + Math.sin(now * 0.0018) * 0.05;
          finaleRing.scale.set(rPulse, rPulse, 1);

          // Explosion particles – loop every 7s
          const eT = (now - expPhaseStart) / 1000;
          if (eT < 7) {
            expMat.opacity = Math.min(1, eT * 2) * Math.max(0, 1 - (eT - 4.5) / 2.5);
            const epAttr = expGeo.attributes.position as THREE.BufferAttribute;
            const epData = epAttr.array as Float32Array;
            for (let i = 0; i < NEXP; i++) {
              const v = eVel[i]; v.vy -= 0.0005; v.vx *= 0.998; v.vz *= 0.998;
              eCurX[i]+=v.vx; eCurY[i]+=v.vy; eCurZ[i]+=v.vz;
              epData[i*3]=eCurX[i]; epData[i*3+1]=eCurY[i]; epData[i*3+2]=eCurZ[i];
            }
            epAttr.needsUpdate = true;
          } else {
            // Reset burst
            expPhaseStart = now;
            for (let i = 0; i < NEXP; i++) {
              eCurX[i]=endPt.x+(Math.random()-0.5)*1.5;
              eCurY[i]=endPt.y+(Math.random()-0.5)*1.5;
              eCurZ[i]=endPt.z-6;
              const th=Math.random()*Math.PI*2, ph=Math.acos(2*Math.random()-1), spd=0.025+Math.random()*0.065;
              eVel[i].vx=Math.sin(ph)*Math.cos(th)*spd;
              eVel[i].vy=Math.sin(ph)*Math.sin(th)*spd*0.6+0.012;
              eVel[i].vz=Math.cos(ph)*spd*0.3;
            }
          }

          // Text pulse
          const tPulse = 1 + Math.sin(now * 0.002) * 0.025;
          textMesh.scale.set(tPulse, tPulse, 1);
        }
      }

      /* ── Petal drift ── */
      const petalAttr = petalGeo.attributes.position as THREE.BufferAttribute;
      const petalData = petalAttr.array as Float32Array;
      const pt2 = now * 0.00038;
      for (let i = 0; i < NPETALS; i++) {
        petalData[i*3]   += pVX[i] + Math.sin(pt2 + pPhase[i]) * 0.004;
        petalData[i*3+1] +=          Math.sin(pt2*0.7+pPhase[i]) * 0.003;
      }
      petalAttr.needsUpdate = true;

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    /* ── Resize ──────────────────────────────────────── */
    const onResize = () => {
      W = window.innerWidth; H = window.innerHeight;
      camera.aspect = W / H; camera.updateProjectionMatrix();
      renderer.setSize(W, H);
      if (composer) (composer as any).setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTStart);
      window.removeEventListener('touchmove', onTMove);
      if (captionTimer) clearTimeout(captionTimer);
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div ref={mountRef} style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>

      {/* Loading veil */}
      <AnimatePresence>
        {!loaded && (
          <motion.div key="load" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}
            style={{ position: 'absolute', inset: 0, background: '#07020c', zIndex: 100,
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: '#FF8FA3', fontFamily: 'var(--font-dancing)', fontSize: '2.2rem',
              textShadow: '0 0 30px rgba(255,143,163,0.6)' }}>
              ✿ Loading...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top progress bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', zIndex: 30, background: 'rgba(255,143,163,0.1)' }}>
        <div ref={barRef} style={{ height: '100%', background: 'linear-gradient(90deg,#FF8FA3,#FFCBA4)', transformOrigin: 'left', transform: 'scaleX(0)', transition: 'none' }} />
      </div>

      {/* Sparkler text overlay (first ~4s) */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <motion.p initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 1.4, ease: [0.16,1,0.3,1] }}
          style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(2rem,5.5vw,4.2rem)',
            fontWeight: 300, color: '#FFE8E8', letterSpacing: '0.1em', textAlign: 'center',
            textShadow: '0 0 60px rgba(255,143,163,0.9), 0 0 120px rgba(255,143,163,0.5)' }}>
          Happy Birthday
        </motion.p>
        <motion.p initial={{ opacity: 0, y: 50, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 2.2, duration: 1.5, ease: [0.16,1,0.3,1] }}
          style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(4rem,12vw,9rem)',
            background: 'linear-gradient(135deg,#FF8FA3 0%,#FFCBA4 50%,#FF8FA3 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 40px rgba(255,143,163,0.6))', textAlign: 'center', lineHeight: 1.1 }}>
          Sakshi ♡
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3.3, duration: 1 }}
          style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(0.9rem,2vw,1.3rem)',
            fontStyle: 'italic', color: 'rgba(255,203,164,0.7)', letterSpacing: '0.2em',
            marginTop: '10px', textAlign: 'center' }}>
          ✿ &nbsp; a journey made just for you &nbsp; ✿
        </motion.p>
      </div>

      {/* Photo caption */}
      <AnimatePresence>
        {showCaption && (
          <motion.div key={caption} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.5 }}
            style={{ position: 'absolute', bottom: '18%', left: '50%', transform: 'translateX(-50%)',
              zIndex: 25, textAlign: 'center', pointerEvents: 'none' }}>
            <p style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(1.3rem,3.5vw,2.1rem)',
              color: '#FFCBA4', textShadow: '0 0 24px rgba(255,203,164,0.5)', fontStyle: 'italic' }}>
              {caption}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Finale "with all my love" */}
      <AnimatePresence>
        {showFinale && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3, duration: 2 }}
            style={{ position: 'absolute', bottom: '7%', left: '50%', transform: 'translateX(-50%)',
              zIndex: 25, textAlign: 'center', pointerEvents: 'none' }}>
            <p style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(1rem,2.5vw,1.4rem)',
              fontStyle: 'italic', color: 'rgba(255,232,232,0.65)', letterSpacing: '0.3em' }}>
              with all my love ♡
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll hint (fades in after sparklers) */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 6, duration: 1 }}
        style={{ position: 'absolute', bottom: '5%', right: '5%', zIndex: 20,
          color: 'rgba(255,143,163,0.45)', fontFamily: 'var(--font-cormorant)',
          fontSize: '0.72rem', letterSpacing: '0.3em', textAlign: 'center', pointerEvents: 'none' }}>
        <p>SCROLL</p>
        <motion.p animate={{ y: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>↓</motion.p>
      </motion.div>

      {/* Nav links (top-left) */}
      <div style={{ position: 'absolute', top: '16px', left: '20px', zIndex: 30, display: 'flex', gap: '20px' }}>
        {[
          { href: '/gallery',   label: 'Gallery'     },
          { href: '/letter',    label: 'Love Letter'  },
          { href: '/memories',  label: 'Memories'    },
          { href: '/wish',      label: 'Birthday Wish' },
        ].map(l => (
          <a key={l.href} href={l.href}
            style={{ color: 'rgba(255,143,163,0.5)', fontFamily: 'var(--font-cormorant)',
              fontSize: '0.85rem', letterSpacing: '0.1em', textDecoration: 'none',
              transition: 'color 0.3s', padding: '4px 0' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#FF8FA3')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,143,163,0.5)')}
          >
            {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}
