'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Navigation from '@/components/Navigation';
import FloatingHearts from '@/components/FloatingHearts';

const letterContent = [
  { type: 'greeting', text: 'My Dearest Sakshi,' },
  { type: 'para', text: 'As the sun rises on this beautiful day that belongs entirely to you, I find myself overwhelmed with the most tender and grateful feeling — that I get to know you, love you, and call you mine. Happy Birthday, my darling.' },
  { type: 'para', text: 'You came into my life like a soft and golden light that you never quite knew the world had been missing. And now that you are here, everything is different. Everything is better. You have this rare gift of making ordinary moments feel like scenes from the most beautiful story ever written.' },
  { type: 'ornament', text: '✿  ·  ✿  ·  ✿' },
  { type: 'para', text: 'I still think about those quiet moments we have shared — the laughter that caught us both by surprise, the conversations that stretched long past midnight, the way your eyes light up when something truly delights you. I collect these memories like precious things, and I revisit them whenever I need to feel joy.' },
  { type: 'para', text: 'I love the way you are curious about the world, the way your kindness is not a performance but simply who you are. I love how you laugh — full and unguarded — and the way you make everyone around you feel seen. I love you in all the small, unspectacular ways that slowly, quietly, become the whole of my world.' },
  { type: 'ornament', text: '♡  ·  ♡  ·  ♡' },
  { type: 'para', text: 'On this birthday, I want to promise you something: I promise to keep choosing you, in all your seasons. In the golden days when everything feels easy, and in the grey ones when you need a hand to hold. I want to be the person who shows up, who listens, who stays.' },
  { type: 'para', text: 'You deserve every beautiful thing this world has to offer — adventure and stillness, laughter and peace, dreams that keep you reaching and arms that keep you safe. I want to help give you all of it, as much as I am able, for as many years as we are given.' },
  { type: 'ornament', text: '✦  ·  ✦  ·  ✦' },
  { type: 'para', text: 'So today, let the world celebrate you as you deserve. Let the flowers bloom a little brighter, let the stars shine in your honour, let every small beautiful thing remind you that you are loved beyond measure — not just by me, but by everyone whose life you have touched with yours.' },
  { type: 'closing', text: 'With every heartbeat, now and always,' },
  { type: 'signature', text: 'Yours ♡' },
];

function PetalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const petals = Array.from({ length: 30 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight - window.innerHeight,
      size: Math.random() * 12 + 6,
      speed: Math.random() * 1 + 0.5,
      drift: Math.random() * 1 - 0.5,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      alpha: Math.random() * 0.4 + 0.2,
    }));

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.font = `${p.size}px serif`;
        ctx.fillStyle = '#FF8FA3';
        ctx.fillText('✿', -p.size / 2, p.size / 2);
        ctx.restore();

        p.y += p.speed;
        p.x += p.drift + Math.sin(p.y * 0.02) * 0.3;
        p.rotation += p.rotSpeed;

        if (p.y > window.innerHeight + 20) {
          p.y = -20;
          p.x = Math.random() * window.innerWidth;
        }
      });
      animId = requestAnimationFrame(animate);
    };
    animate();

    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 1 }} />;
}

export default function LetterPage() {
  const [visibleParagraphs, setVisibleParagraphs] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    setIsTyping(true);
    const reveal = () => {
      setVisibleParagraphs((v) => {
        if (v < letterContent.length) {
          setTimeout(reveal, 800 + Math.random() * 400);
          return v + 1;
        }
        setIsTyping(false);
        return v;
      });
    };
    setTimeout(reveal, 600);
  }, [started]);

  return (
    <main
      className="min-h-screen relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at center, #2D0A18 0%, #1A0510 60%, #0A0208 100%)' }}
    >
      <PetalCanvas />
      <Navigation />

      <div className="relative z-10 max-w-3xl mx-auto px-6 pt-28 pb-24">
        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <p style={{ fontFamily: 'var(--font-dancing)', fontSize: '1.3rem', color: 'rgba(255,203,164,0.7)' }}>
            Words from the heart
          </p>
          <h1
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(2.5rem, 6vw, 4rem)',
              fontWeight: 300,
              color: '#FFE8E8',
            }}
          >
            A Love Letter
          </h1>
          <div className="rose-divider" style={{ maxWidth: '240px', margin: '12px auto' }}>
            <span style={{ color: 'rgba(255,143,163,0.6)' }}>✦</span>
          </div>
        </motion.div>

        {/* Letter card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="glass-card p-8 md:p-12 relative"
          style={{
            background: 'rgba(45,10,24,0.6)',
            border: '1px solid rgba(255,143,163,0.15)',
            boxShadow: '0 0 60px rgba(255,143,163,0.08)',
          }}
        >
          {/* Decorative corner */}
          {['top-4 left-4', 'top-4 right-4', 'bottom-4 left-4', 'bottom-4 right-4'].map((pos) => (
            <div
              key={pos}
              className={`absolute ${pos}`}
              style={{ color: 'rgba(255,143,163,0.3)', fontSize: '1.2rem' }}
            >
              ✿
            </div>
          ))}

          {!started ? (
            <div className="text-center py-12">
              <p
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '1.4rem',
                  fontStyle: 'italic',
                  color: 'rgba(245,230,224,0.6)',
                  marginBottom: '32px',
                }}
              >
                A letter written with all the love in my heart...
              </p>
              <button
                className="btn-romantic"
                onClick={() => setStarted(true)}
                style={{ fontSize: '1.1rem', padding: '14px 40px' }}
              >
                Read the Letter ♡
              </button>
            </div>
          ) : (
            <div>
              {letterContent.slice(0, visibleParagraphs).map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className={`${i > 0 ? 'mt-5' : ''}`}
                >
                  {item.type === 'greeting' && (
                    <p
                      style={{
                        fontFamily: 'var(--font-dancing)',
                        fontSize: '2rem',
                        color: '#FF8FA3',
                        marginBottom: '16px',
                      }}
                    >
                      {item.text}
                    </p>
                  )}
                  {item.type === 'para' && (
                    <p
                      style={{
                        fontFamily: 'var(--font-cormorant)',
                        fontSize: '1.25rem',
                        lineHeight: 1.9,
                        color: 'rgba(245,230,224,0.9)',
                        textIndent: '2em',
                      }}
                    >
                      {item.text}
                    </p>
                  )}
                  {item.type === 'ornament' && (
                    <p
                      style={{
                        textAlign: 'center',
                        color: 'rgba(255,143,163,0.5)',
                        fontSize: '1.2rem',
                        letterSpacing: '0.4em',
                        margin: '12px 0',
                      }}
                    >
                      {item.text}
                    </p>
                  )}
                  {item.type === 'closing' && (
                    <p
                      style={{
                        fontFamily: 'var(--font-cormorant)',
                        fontSize: '1.2rem',
                        fontStyle: 'italic',
                        color: 'rgba(245,230,224,0.75)',
                        marginTop: '28px',
                      }}
                    >
                      {item.text}
                    </p>
                  )}
                  {item.type === 'signature' && (
                    <p
                      style={{
                        fontFamily: 'var(--font-dancing)',
                        fontSize: '2.4rem',
                        color: '#FF8FA3',
                        marginTop: '8px',
                      }}
                    >
                      {item.text}
                    </p>
                  )}
                </motion.div>
              ))}
              {isTyping && (
                <span className="typewriter-cursor" style={{ marginTop: '8px', display: 'inline-block' }} />
              )}
            </div>
          )}
        </motion.div>

        {/* Post-letter note */}
        {visibleParagraphs >= letterContent.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center mt-10"
          >
            <p
              style={{
                fontFamily: 'var(--font-dancing)',
                fontSize: '1.5rem',
                color: 'rgba(255,203,164,0.7)',
                fontStyle: 'italic',
              }}
            >
              With every word, with every breath — Happy Birthday, Sakshi ♡
            </p>
          </motion.div>
        )}
      </div>
    </main>
  );
}
