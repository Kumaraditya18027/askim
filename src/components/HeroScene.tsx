'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    let W = window.innerWidth, H = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x07020c, 1);
    el.appendChild(renderer.domElement);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 200);
    camera.position.set(0, 0, 5);

    // ── Bloom (async) ───────────────────────────────────────────────
    let composer: { render: () => void; setSize: (a: number, b: number) => void } | null = null;
    (async () => {
      try {
        const { EffectComposer }  = await import('three/examples/jsm/postprocessing/EffectComposer.js');
        const { RenderPass }      = await import('three/examples/jsm/postprocessing/RenderPass.js');
        const { UnrealBloomPass } = await import('three/examples/jsm/postprocessing/UnrealBloomPass.js');
        const c = new EffectComposer(renderer);
        c.addPass(new RenderPass(scene, camera));
        c.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 1.4, 0.5, 0.78));
        composer = c;
      } catch { /* plain renderer fallback */ }
    })();

    // ── 3-D heart particle formation ────────────────────────────────
    const N = 5000;
    const hPos = new Float32Array(N * 3);  // current
    const hTgt = new Float32Array(N * 3);  // target (heart shape)
    const hCol = new Float32Array(N * 3);
    const palette = ['#FF8FA3','#FFCBA4','#FF69B4','#FFE8E8','#FF4D7E'];

    for (let i = 0; i < N; i++) {
      const t     = (i / N) * Math.PI * 2;
      const noise = (Math.random() - 0.5) * 0.18;
      // 2-D heart parametric
      const hx = 16 * Math.pow(Math.sin(t + noise), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
      // Add Z-depth: thicker in the center, thin at edges
      const edgeDist = Math.sqrt(hx*hx + hy*hy) / 20;
      const hz       = (Math.random() - 0.5) * (1 - edgeDist) * 1.6;

      const s = 0.050;
      hTgt[i*3]   = hx * s;
      hTgt[i*3+1] = hy * s - 0.1;
      hTgt[i*3+2] = hz;

      // Start scattered
      hPos[i*3]   = (Math.random() - 0.5) * 12;
      hPos[i*3+1] = (Math.random() - 0.5) * 12;
      hPos[i*3+2] = (Math.random() - 0.5) * 6;

      const c = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
      hCol[i*3]=c.r; hCol[i*3+1]=c.g; hCol[i*3+2]=c.b;
    }

    const heartGeo = new THREE.BufferGeometry();
    heartGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
    heartGeo.setAttribute('color',    new THREE.BufferAttribute(hCol, 3));
    const heartMat = new THREE.PointsMaterial({
      size: 0.028, vertexColors: true, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    const heartPoints = new THREE.Points(heartGeo, heartMat);
    scene.add(heartPoints);

    // ── Ambient floating particles ───────────────────────────────────
    const NA = 2000;
    const aPos   = new Float32Array(NA * 3);
    const aPhase = new Float32Array(NA);
    const aVX    = new Float32Array(NA);
    const aVY    = new Float32Array(NA);

    for (let i = 0; i < NA; i++) {
      aPos[i*3]   = (Math.random() - 0.5) * 16;
      aPos[i*3+1] = (Math.random() - 0.5) * 10;
      aPos[i*3+2] = (Math.random() - 0.5) * 8;
      aPhase[i]   = Math.random() * Math.PI * 2;
      aVX[i]      = (Math.random() - 0.5) * 0.005;
      aVY[i]      = (Math.random() - 0.5) * 0.004;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
    const ambMat = new THREE.PointsMaterial({
      size: 0.055, color: '#FF8FA3', transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    scene.add(new THREE.Points(ambGeo, ambMat));

    // ── Sparkler bursts (opening, 5 s) ──────────────────────────────
    const BURSTS = [
      {x:0,y:0,d:0},{x:-3,y:2,d:.4},{x:3,y:2,d:.75},
      {x:-4,y:-1.5,d:1.1},{x:4,y:-1.5,d:1.45},{x:0,y:3,d:1.8},{x:-2,y:-0.5,d:2.1},{x:2,y:-0.5,d:2.4},
    ];
    const PB = 450, ST = BURSTS.length * PB;
    const sPosArr = new Float32Array(ST * 3);
    const sColArr = new Float32Array(ST * 3);
    type SP = {bx:number;by:number;vx:number;vy:number;vz:number;delay:number;life:number};
    const sParticles: SP[] = [];
    const sCX = new Float32Array(ST), sCY = new Float32Array(ST), sCZ = new Float32Array(ST);
    // Gold + silver cracker palette — bright, metallic
    const sPal = ['#FFD700','#FFF5B0','#FFCBA4','#FF8FA3','#FFFFFF','#FFE066','#FF69B4','#C0FF80'];

    BURSTS.forEach((o, bi) => {
      for (let i = 0; i < PB; i++) {
        const pi  = bi * PB + i;
        const th  = Math.random() * Math.PI * 2;
        const ph  = Math.acos(2 * Math.random() - 1);
        // Much faster — cracker-like
        const spd = 0.1 + Math.random() * 0.16;
        const col = new THREE.Color(sPal[Math.floor(Math.random() * sPal.length)]);
        sPosArr[pi*3]=o.x; sPosArr[pi*3+1]=o.y; sPosArr[pi*3+2]=1;
        sCX[pi]=o.x; sCY[pi]=o.y; sCZ[pi]=1;
        sColArr[pi*3]=col.r; sColArr[pi*3+1]=col.g; sColArr[pi*3+2]=col.b;
        sParticles.push({
          bx:o.x, by:o.y,
          vx:Math.sin(ph)*Math.cos(th)*spd,
          vy:Math.abs(Math.sin(ph)*Math.sin(th))*spd+0.016,
          vz:Math.cos(ph)*spd*0.08,
          delay:o.d, life:1.9+Math.random()*1.1,
        });
      }
    });
    const spkGeo = new THREE.BufferGeometry();
    spkGeo.setAttribute('position', new THREE.BufferAttribute(sPosArr, 3));
    spkGeo.setAttribute('color',    new THREE.BufferAttribute(sColArr, 3));
    const spkMat = new THREE.PointsMaterial({
      size:0.14, vertexColors:true, transparent:true, opacity:1,
      blending:THREE.AdditiveBlending, depthWrite:false, sizeAttenuation:true,
    });
    scene.add(new THREE.Points(spkGeo, spkMat));

    // ── Repeating cracker system (fires every 2.5 s after opening) ───
    const RC = 500; // particles per repeat burst
    const rcPosArr = new Float32Array(RC * 3);
    const rcColArr = new Float32Array(RC * 3);
    type RP = {vx:number;vy:number;vz:number;life:number};
    let rcParticles: RP[] = [];
    const rcCX = new Float32Array(RC), rcCY = new Float32Array(RC), rcCZ = new Float32Array(RC);
    for (let i = 0; i < RC; i++) { rcPosArr[i*3+1] = -300; }
    const rcGeo = new THREE.BufferGeometry();
    rcGeo.setAttribute('position', new THREE.BufferAttribute(rcPosArr, 3));
    rcGeo.setAttribute('color',    new THREE.BufferAttribute(rcColArr, 3));
    const rcMat = new THREE.PointsMaterial({
      size:0.14, vertexColors:true, transparent:true, opacity:0,
      blending:THREE.AdditiveBlending, depthWrite:false, sizeAttenuation:true,
    });
    scene.add(new THREE.Points(rcGeo, rcMat));

    let rcPhaseStart = -1; // -1 = not started yet

    const spawnRepeatBurst = () => {
      // Random origin somewhere on screen
      const ox = (Math.random() - 0.5) * 7;
      const oy = (Math.random() - 0.5) * 4;
      rcParticles = [];
      for (let i = 0; i < RC; i++) {
        const th  = Math.random() * Math.PI * 2;
        const ph  = Math.acos(2 * Math.random() - 1);
        const spd = 0.09 + Math.random() * 0.18;
        const col = new THREE.Color(sPal[Math.floor(Math.random() * sPal.length)]);
        rcCX[i] = ox; rcCY[i] = oy; rcCZ[i] = 0;
        rcPosArr[i*3]=ox; rcPosArr[i*3+1]=oy; rcPosArr[i*3+2]=0;
        rcColArr[i*3]=col.r; rcColArr[i*3+1]=col.g; rcColArr[i*3+2]=col.b;
        rcParticles.push({
          vx:Math.sin(ph)*Math.cos(th)*spd,
          vy:Math.abs(Math.sin(ph)*Math.sin(th))*spd+0.015,
          vz:Math.cos(ph)*spd*0.05,
          life:1.5+Math.random()*0.8,
        });
      }
      (rcGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (rcGeo.attributes.color    as THREE.BufferAttribute).needsUpdate = true;
      rcPhaseStart = performance.now();
    };

    // ── Mouse parallax ───────────────────────────────────────────────
    let mx = 0, my = 0;
    const onMM = (e: MouseEvent) => {
      mx = (e.clientX / W - 0.5) * 2;
      my = -(e.clientY / H - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMM);

    // ── Main loop ────────────────────────────────────────────────────
    const t0 = performance.now();
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const now     = performance.now();
      const elapsed = (now - t0) / 1000;

      // — Opening crackers (0–5 s) —
      if (elapsed < 5.5) {
        const pAttr = spkGeo.attributes.position as THREE.BufferAttribute;
        const pData = pAttr.array as Float32Array;
        for (let i = 0; i < ST; i++) {
          const p = sParticles[i];
          const t = elapsed - p.delay;
          if (t < 0) continue;
          if (t / p.life >= 1) { pData[i*3+1] = -300; continue; }
          p.vy -= 0.0018; p.vx *= 0.988; p.vz *= 0.988;
          sCX[i]+=p.vx; sCY[i]+=p.vy; sCZ[i]+=p.vz;
          pData[i*3]=sCX[i]; pData[i*3+1]=sCY[i]; pData[i*3+2]=sCZ[i];
        }
        pAttr.needsUpdate = true;
        spkMat.opacity = Math.min(1, elapsed/0.25) * (elapsed > 3.8 ? Math.max(0,1-(elapsed-3.8)/1.7) : 1);
      } else {
        spkMat.opacity = 0;
      }

      // — Repeating crackers (after opening, every 2.5 s) —
      if (elapsed > 5.5) {
        if (rcPhaseStart < 0 || (now - rcPhaseStart) > 2500) spawnRepeatBurst();
        if (rcPhaseStart >= 0 && rcParticles.length === RC) {
          const rT = (now - rcPhaseStart) / 1000;
          const rcAttr = rcGeo.attributes.position as THREE.BufferAttribute;
          const rcData = rcAttr.array as Float32Array;
          for (let i = 0; i < RC; i++) {
            const rp = rcParticles[i];
            if (rT / rp.life >= 1) { rcData[i*3+1] = -300; continue; }
            rp.vy -= 0.0018; rp.vx *= 0.988; rp.vz *= 0.988;
            rcCX[i]+=rp.vx; rcCY[i]+=rp.vy; rcCZ[i]+=rp.vz;
            rcData[i*3]=rcCX[i]; rcData[i*3+1]=rcCY[i]; rcData[i*3+2]=rcCZ[i];
          }
          rcAttr.needsUpdate = true;
          rcMat.opacity = Math.min(1, rT/0.15) * Math.max(0, 1-(rT-0.8)/0.9);
        }
      }

      // — Heart formation (starts at 1.5 s) — kept subtle so text is readable
      const heartElapsed = Math.max(0, elapsed - 1.5);
      heartMat.opacity   = Math.min(0.38, heartElapsed * 0.12);
      const hAttr = heartGeo.attributes.position as THREE.BufferAttribute;
      const hData = hAttr.array as Float32Array;
      const ease  = 0.018 + Math.min(0.04, heartElapsed * 0.005);
      for (let i = 0; i < N; i++) {
        hData[i*3]   += (hTgt[i*3]   - hData[i*3])   * ease;
        hData[i*3+1] += (hTgt[i*3+1] - hData[i*3+1]) * ease;
        hData[i*3+2] += (hTgt[i*3+2] - hData[i*3+2]) * ease;
      }
      hAttr.needsUpdate = true;

      // — Heart rotation + mouse —
      heartPoints.rotation.y = elapsed * 0.18 + mx * 0.35;
      heartPoints.rotation.x = my * 0.18;

      // — Camera parallax —
      camera.position.x += (mx * 0.4 - camera.position.x) * 0.04;
      camera.position.y += (my * 0.25 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      // — Ambient drift —
      const aAttr = ambGeo.attributes.position as THREE.BufferAttribute;
      const aData = aAttr.array as Float32Array;
      const tA    = now * 0.00035;
      for (let i = 0; i < NA; i++) {
        aData[i*3]   += aVX[i] + Math.sin(tA + aPhase[i]) * 0.003;
        aData[i*3+1] += aVY[i] + Math.cos(tA*0.7 + aPhase[i]) * 0.0025;
        if (aData[i*3]   >  9) aData[i*3]   = -9;
        if (aData[i*3]   < -9) aData[i*3]   =  9;
        if (aData[i*3+1] >  6) aData[i*3+1] = -6;
        if (aData[i*3+1] < -6) aData[i*3+1] =  6;
      }
      aAttr.needsUpdate = true;

      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      W = window.innerWidth; H = window.innerHeight;
      camera.aspect = W / H; camera.updateProjectionMatrix();
      renderer.setSize(W, H);
      if (composer) (composer as any).setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMM);
      window.removeEventListener('resize', onResize);
      heartGeo.dispose(); heartMat.dispose();
      ambGeo.dispose(); ambMat.dispose();
      spkGeo.dispose(); spkMat.dispose();
      rcGeo.dispose(); rcMat.dispose();
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ position: 'fixed', inset: 0, zIndex: 0 }} />;
}
