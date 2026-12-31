'use client';

import { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import Image from 'next/image';

const IntroScene = dynamic(() => import('@/components/IntroScene'), { ssr: false });
const HeroScene  = dynamic(() => import('@/components/HeroScene'),  { ssr: false });

/* ─── Photos ─────────────────────────────────────────────────────────── */
const PHOTOS = [
  { src: '/images/IMG-20250613-WA0014.jpg',        cap: 'The day my world changed...',   landscape: false },
  { src: '/images/IMG_20261030_185312562.jpg',     cap: 'Forever in my heart',           landscape: false },
  { src: '/images/IMG_20261030_185319018.jpg',     cap: 'Every moment with you',         landscape: false },
  { src: '/images/IMG_20261030_185424695.jpg',     cap: 'My favourite memory',           landscape: false },
  { src: '/images/IMG_20261115_144139951.jpg',     cap: 'You are my everything',         landscape: false },
  { src: '/images/IMG_20261115_144200496.jpg',     cap: 'Captured in time',              landscape: false },
  { src: '/images/IMG_20261115_144251757.jpg',     cap: 'Our little world',              landscape: false },
  { src: '/images/IMG_20261115_144314793.jpg',     cap: 'Pure happiness',                landscape: false },
  { src: '/images/IMG_20261115_144341756.jpg',     cap: 'Written in the stars',          landscape: false },
  { src: '/images/IMG_20261115_152938912.jpg',     cap: 'My muse, my love',              landscape: true  },
  { src: '/images/IMG_20261116_042033656.jpg',     cap: 'Time stands still with you',   landscape: false },
  { src: '/images/IMG_20261119_090042565.jpg',     cap: 'Always and forever',            landscape: false },
  { src: '/images/IMG_20261126_115609_014.webp',   cap: 'A moment in time',              landscape: false },
  { src: '/images/IMG_20261205_090518_927.png',    cap: 'Golden hour with you',          landscape: true  },
  { src: '/images/IMG_20261205_090858250.jpg',     cap: 'Every laugh, every smile',      landscape: false },
  { src: '/images/IMG_20261205_092006532.jpg',     cap: 'Us, always',                    landscape: true  },
  { src: '/images/IMG_20261205_092537053.jpg',     cap: 'My favourite person',           landscape: false },
  { src: '/images/IMG_20261211_092954907.jpg',     cap: 'You light up my world',         landscape: false },
  { src: '/images/IMG_20261227_105600143.jpg',     cap: 'The beginning of forever',      landscape: true  },
];

const ROTATIONS = [-6, 4, -3, 7, -5, 2, -8, 5, -4, 6, -2, 7, -6, 3, -4, 8, -5, 3, -7, 4];

/* ─── Love letter stanzas ────────────────────────────────────────────── */
const STANZAS = [
  ['Hai dagar mushkil badi, ek aag ka bawandar bhi hai,', 'Par uss paar ek pyara sa ghar bhi hai.'],
  ['Dar hai tujhe aisa na ho ki sapne saare toot jaayein,', 'Saath aane se hamaare, yaar apne rooth jaayein.'],
  ['Apne agar roothe bhi toh, hans ke unhe mana lenge,', 'Rakh bharosa pyaar pe, hum woh pyara sa ghar bana lenge.'],
  ['Agar waqt ne aazmaaya, toh sabr ka daaman thaam lenge,', 'Agar raaste bichhadne lage, toh ek duje ko pukaar lenge.'],
  ['Yeh faasle, yeh bandishein, ek roz guzar hi jaayengi,', 'Jo lakeerein aaj rok rahi hain, kal khud simat jaayengi.'],
  ['Na chaand ki khwahish hai, na falak pe hukoomat chahiye,', 'Tere saath do pal sukoon ke, bas itni si jannat chahiye.'],
  ['Jo khwaab teri aankhon mein hain, unhein apna bana lenge,', 'Teri har adhuri khwahish ko, apni dua bana lenge.'],
  ['Na vaada hai ki har mod par, phoolon ki raah bichha denge,', 'Par kaanton ke darmiyaan bhi, tera haath na chhodenge.'],
  ['Aur jab kabhi mudkar dekhenge, toh faasle na yaad aayenge,', 'Bas ek safar yaad hoga, jismein hum ek ghar banaayenge.'],
];

/* ─── Fireworks canvas ───────────────────────────────────────────────── */
function FireworksCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let W = canvas.width  = window.innerWidth;
    let H = canvas.height = canvas.parentElement?.offsetHeight ?? window.innerHeight;

    type Particle = { x: number; y: number; vx: number; vy: number; alpha: number; color: string };
    const bursts: Particle[][] = [];
    const palette = ['#FF8FA3','#FFCBA4','#FFD700','#FFFFFF','#FF69B4','#FFB347','#FFC0CB'];

    const spawnBurst = () => {
      const x = 0.1 * W + Math.random() * 0.8 * W;
      const y = 0.1 * H + Math.random() * 0.5 * H;
      const particles: Particle[] = [];
      const n = 90 + Math.floor(Math.random() * 70);
      for (let i = 0; i < n; i++) {
        const angle = (i / n) * Math.PI * 2;
        const spd   = 1.5 + Math.random() * 3;
        particles.push({ x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd,
          alpha: 1, color: palette[Math.floor(Math.random() * palette.length)] });
      }
      bursts.push(particles);
    };

    spawnBurst();
    const interval = setInterval(spawnBurst, 1500);
    let animId: number;

    const draw = () => {
      animId = requestAnimationFrame(draw);
      ctx.fillStyle = 'rgba(7,2,12,0.18)';
      ctx.fillRect(0, 0, W, H);
      for (let b = bursts.length - 1; b >= 0; b--) {
        const burst = bursts[b];
        let alive = false;
        for (const p of burst) {
          if (p.alpha <= 0) continue;
          alive = true;
          p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.vx *= 0.97; p.alpha -= 0.013;
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle   = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
        }
        if (!alive) bursts.splice(b, 1);
      }
      ctx.globalAlpha = 1;
    };
    draw();

    const onResize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = canvas.parentElement?.offsetHeight ?? window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(interval);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
}

/* ─── Page ───────────────────────────────────────────────────────────── */
export default function HomePage() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <>
      {/* Intro overlay */}
      <AnimatePresence>
        {!introDone && (
          <IntroScene onDone={() => setIntroDone(true)} />
        )}
      </AnimatePresence>

      {/* Main content fades in after intro */}
      <AnimatePresence>
        {introDone && (
          <motion.main
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
            style={{ background: '#07020c', minHeight: '100vh', overflowX: 'hidden' }}
          >
            {/* Fixed Three.js heart + sparklers */}
            <HeroScene />

            {/* Vignette overlay */}
            <div style={{
              position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
              background: 'radial-gradient(ellipse at 50% 40%, rgba(7,2,12,0.2) 0%, rgba(7,2,12,0.68) 100%)',
            }} />

            {/* ── HERO ───────────────────────────────────────────────── */}
            <section style={{
              position: 'relative', zIndex: 10, height: '100vh',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            }}>
              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 1.2, ease: [0.16,1,0.3,1] }}
                style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(1.1rem,3vw,1.6rem)',
                  color: 'rgba(255,203,164,0.8)', letterSpacing: '0.08em', marginBottom: '8px' }}
              >
                with all my love, for you
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 1.4, ease: [0.16,1,0.3,1] }}
                style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(2.8rem,7vw,5.5rem)',
                  fontWeight: 300, color: '#FFE8E8', letterSpacing: '0.12em', textAlign: 'center',
                  textShadow: '0 0 60px rgba(255,143,163,0.5)', marginBottom: '4px' }}
              >
                Happy Birthday Aşkım
              </motion.h1>

              <motion.h2
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.4, duration: 1.4, ease: [0.16,1,0.3,1] }}
                style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(4.5rem,13vw,10rem)',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg,#FF8FA3 0%,#FFCBA4 50%,#FF8FA3 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 50px rgba(255,143,163,0.6))',
                  textAlign: 'center', lineHeight: 1.05, marginBottom: '32px' }}
              >
                Sakshi ♡
              </motion.h2>

              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 2.2, duration: 1 }}
                style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', justifyContent: 'center',
                  fontFamily: 'var(--font-cormorant)', fontSize: '0.85rem',
                  letterSpacing: '0.25em', color: 'rgba(255,143,163,0.5)' }}
              >
                {(['Just reminding how beautiful you are', 'A love letter for you', 'Birthday wish'] as const).map((l, i) => (
                  <a key={l}
                    href={i === 0 ? '#gallery' : i === 1 ? '#letter' : '#finale'}
                    style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.3s' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#FF8FA3')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,143,163,0.5)')}
                  >
                    {l}
                  </a>
                ))}
              </motion.div>

            </section>

            {/* ── GALLERY ────────────────────────────────────────────── */}
            <section id="gallery" style={{ position: 'relative', zIndex: 10, padding: 'clamp(60px,10vw,120px) clamp(16px,5vw,60px)' }}>
              <div style={{ position: 'absolute', inset: 0, zIndex: -1,
                background: 'linear-gradient(180deg, rgba(7,2,12,0.6) 0%, rgba(7,2,12,0.75) 100%)' }} />

              <div style={{ textAlign: 'center', marginBottom: 'clamp(32px,6vw,64px)' }}>
                <motion.p
                  initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.7 }}
                  style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(1rem,2.5vw,1.5rem)',
                    color: 'rgba(255,203,164,0.75)', marginBottom: '6px' }}
                >
                  because you deserve to know ✿
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.1 }}
                  style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(2rem,5vw,3.8rem)',
                    fontWeight: 300, color: '#FFE8E8', letterSpacing: '0.08em' }}
                >
                  Just reminding how beautiful you are
                </motion.h2>
                <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  style={{ width: '200px', height: '1px', background: 'linear-gradient(90deg,transparent,rgba(255,143,163,0.5),transparent)',
                    margin: '16px auto 0' }} />
              </div>

              {/* Polaroid grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '28px',
                maxWidth: '1200px',
                margin: '0 auto',
              }}>
                {PHOTOS.map((photo, i) => {
                  const rot = ROTATIONS[i];
                  return (
                    <motion.div
                      key={photo.src}
                      style={{
                        gridColumn: photo.landscape ? 'span 2' : 'span 1',
                        cursor: 'pointer',
                        position: 'relative',
                        zIndex: 0,
                      }}
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-60px' }}
                      transition={{ duration: 0.7, delay: (i % 3) * 0.1 }}
                      onMouseEnter={e => {
                        e.currentTarget.style.transform = 'rotate(0deg) scale(1.05)';
                        e.currentTarget.style.zIndex = '10';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.transform = `rotate(${rot}deg)`;
                        e.currentTarget.style.zIndex = '0';
                      }}
                    >
                      {/* Polaroid frame */}
                      <div style={{
                        background: '#FFF8F5',
                        padding: '10px 10px 10px',
                        boxShadow: '0 12px 40px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.3)',
                        borderRadius: '1px',
                        transform: `rotate(${rot}deg)`,
                        transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1), box-shadow 0.35s',
                      }}>
                        <div style={{
                          position: 'relative',
                          aspectRatio: photo.landscape ? '4/3' : '3/4',
                          overflow: 'hidden',
                        }}>
                          <Image
                            src={photo.src}
                            alt={photo.cap}
                            fill
                            style={{ objectFit: 'cover' }}
                            sizes="(max-width:768px) 90vw, 33vw"
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* ── LOVE LETTER ────────────────────────────────────────── */}
            <section id="letter" style={{ position: 'relative', zIndex: 10, padding: 'clamp(60px,10vw,120px) clamp(16px,6vw,80px)' }}>
              <div style={{ maxWidth: '720px', margin: '0 auto' }}>

                <motion.div style={{ textAlign: 'center', marginBottom: '56px' }}
                  initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.8 }}
                >
                  <p style={{ fontFamily: 'var(--font-dancing)', fontSize: '1.3rem', color: 'rgba(255,203,164,0.75)', marginBottom: '8px' }}>
                    a letter from the heart
                  </p>
                  <h2 style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(2rem,5vw,3.5rem)', fontWeight: 300, color: '#FFE8E8' }}>
                    Kuch likha hai tumhare liye ....
                  </h2>
                  <div style={{ width: '200px', height: '1px', background: 'linear-gradient(90deg,transparent,rgba(255,143,163,0.5),transparent)', margin: '16px auto 0' }} />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 1 }}
                  style={{
                    background: 'linear-gradient(135deg, #2D0A18 0%, #1A0510 100%)',
                    border: '1px solid rgba(255,143,163,0.2)',
                    borderRadius: '2px',
                    padding: 'clamp(32px,6vw,64px)',
                    boxShadow: '0 20px 80px rgba(0,0,0,0.5), inset 0 0 60px rgba(255,143,163,0.03)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* Corner decorations */}
                  {['top-left','top-right','bottom-left','bottom-right'].map((pos) => (
                    <div key={pos} style={{
                      position: 'absolute',
                      top: pos.startsWith('top') ? '16px' : undefined,
                      bottom: pos.startsWith('bottom') ? '16px' : undefined,
                      left: pos.endsWith('left') ? '16px' : undefined,
                      right: pos.endsWith('right') ? '16px' : undefined,
                      color: 'rgba(255,143,163,0.3)', fontSize: '1.2rem',
                    }}>✿</div>
                  ))}

                  <div style={{ fontFamily: 'var(--font-cormorant)', lineHeight: 2.2, color: 'rgba(245,230,224,0.9)', fontSize: 'clamp(1rem,2.2vw,1.2rem)', fontStyle: 'italic' }}>
                    {STANZAS.map((stanza, si) => (
                      <motion.div key={si}
                        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }} transition={{ duration: 0.8, delay: si * 0.12 }}
                        style={{ marginBottom: si < STANZAS.length - 1 ? '32px' : 0 }}
                      >
                        {stanza.map((line, li) => (
                          <p key={li} style={{ margin: 0, textAlign: 'center' }}>{line}</p>
                        ))}
                      </motion.div>
                    ))}

                    <motion.p
                      initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
                      viewport={{ once: true }} transition={{ delay: STANZAS.length * 0.12 + 0.5 }}
                      style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(1.4rem,3vw,2rem)', color: '#FF8FA3', textAlign: 'right', marginTop: '40px', fontStyle: 'normal', marginBottom: 0 }}
                    >
                      — Aşkım ♡
                    </motion.p>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* ── FINALE ─────────────────────────────────────────────── */}
            <section id="finale" style={{
              position: 'relative', zIndex: 10,
              minHeight: '100vh', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
            }}>
              <FireworksCanvas />
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(7,2,12,0.3) 0%, rgba(7,2,12,0.6) 100%)', zIndex: 1 }} />

              <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 24px' }}>
                <motion.p
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 1, delay: 0.3 }}
                  style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(1.1rem,3vw,1.6rem)',
                    color: 'rgba(255,203,164,0.8)', marginBottom: '8px' }}
                >
                  on this special day
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.5 }}
                  style={{ fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(2.5rem,7vw,5.5rem)',
                    fontWeight: 300, color: '#FFE8E8', letterSpacing: '0.1em',
                    textShadow: '0 0 80px rgba(255,143,163,0.6)', marginBottom: '4px' }}
                >
                  Happy Birthday Aşkım
                </motion.h2>
                <motion.h1
                  initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.8, ease: [0.16,1,0.3,1] }}
                  style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(5rem,15vw,11rem)',
                    background: 'linear-gradient(135deg,#FF8FA3,#FFCBA4,#FF8FA3)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 0 60px rgba(255,143,163,0.7))',
                    lineHeight: 1.05, marginBottom: '32px' }}
                >
                  Sakshi ♡
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
                  viewport={{ once: true }} transition={{ duration: 1.2, delay: 1.4 }}
                  style={{ maxWidth: '560px', margin: '0 auto',
                    fontFamily: 'var(--font-cormorant)', fontSize: 'clamp(1.1rem,2.5vw,1.4rem)',
                    fontStyle: 'italic', color: 'rgba(245,230,224,0.75)', lineHeight: 1.9,
                    borderTop: '1px solid rgba(255,143,163,0.2)',
                    borderBottom: '1px solid rgba(255,143,163,0.2)', padding: '24px 0' }}
                >
                  <p style={{ margin: 0 }}>Every star in the sky shines a little brighter today,</p>
                  <p style={{ margin: 0 }}>because you are in this world.</p>
                  <p style={{ marginTop: '16px', color: 'rgba(255,203,164,0.8)', marginBottom: 0 }}>
                    I love you more than words can say. ✿
                  </p>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
                  viewport={{ once: true }} transition={{ duration: 1, delay: 2 }}
                  style={{ fontFamily: 'var(--font-dancing)', fontSize: 'clamp(1.4rem,3.5vw,2rem)',
                    color: '#FF8FA3', marginTop: '24px', letterSpacing: '0.05em' }}
                >
                  — with all my love ♡
                </motion.p>
              </div>
            </section>

          </motion.main>
        )}
      </AnimatePresence>
    </>
  );
}
