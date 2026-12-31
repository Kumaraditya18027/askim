'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import Navigation from '@/components/Navigation';

const Fireworks = dynamic(() => import('@/components/Fireworks'), { ssr: false });

const candleMessages = [
  'Close your eyes...',
  'Take a deep breath...',
  'Make a wish...',
  'Happy Birthday, Sakshi ♡',
];

export default function WishPage() {
  const [fireworksActive, setFireworksActive] = useState(false);
  const [wishMade, setWishMade] = useState(false);
  const [candleBlown, setCandleBlown] = useState(false);
  const [messageIdx, setMessageIdx] = useState(0);
  const [showFinal, setShowFinal] = useState(false);

  const handleWish = () => {
    if (wishMade) return;
    setWishMade(true);

    // Cycle through candle messages
    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      setMessageIdx(idx);
      if (idx >= candleMessages.length - 1) {
        clearInterval(interval);
        setTimeout(() => {
          setCandleBlown(true);
          setFireworksActive(true);
          setTimeout(() => setShowFinal(true), 1500);
        }, 1000);
      }
    }, 1200);
  };

  return (
    <main
      className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center"
      style={{ background: 'radial-gradient(ellipse at center, #2D0A18 0%, #1A0510 50%, #05020A 100%)' }}
    >
      <Fireworks active={fireworksActive} />
      <Navigation />

      {/* Star field background */}
      <StarField />

      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <p
            style={{
              fontFamily: 'var(--font-dancing)',
              fontSize: '1.3rem',
              color: 'rgba(255,203,164,0.7)',
              marginBottom: '8px',
            }}
          >
            On your special day
          </p>
          <h1
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: 'clamp(2.5rem, 7vw, 5rem)',
              fontWeight: 300,
              color: '#FFE8E8',
              lineHeight: 1.2,
            }}
          >
            Birthday Wish
          </h1>
          <div className="rose-divider" style={{ maxWidth: '240px', margin: '16px auto' }}>
            <span style={{ color: 'rgba(255,143,163,0.6)', fontSize: '1.4rem' }}>✦</span>
          </div>
        </motion.div>

        {/* Cake & candle */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="my-10 flex flex-col items-center"
        >
          <div className="relative inline-flex flex-col items-center">
            {/* Candle flame */}
            <AnimatePresence>
              {!candleBlown && (
                <motion.div
                  exit={{ opacity: 0, scale: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="mb-1"
                >
                  <motion.div
                    animate={{
                      scaleX: [1, 1.3, 0.8, 1.2, 1],
                      scaleY: [1, 0.9, 1.1, 0.95, 1],
                    }}
                    transition={{ repeat: Infinity, duration: 0.8, ease: 'easeInOut' }}
                    style={{
                      width: '12px',
                      height: '24px',
                      background: 'radial-gradient(ellipse, #FFCBA4 0%, #FF8FA3 40%, rgba(255,143,163,0) 100%)',
                      borderRadius: '50% 50% 20% 20%',
                      boxShadow: '0 0 20px rgba(255,203,164,0.8), 0 0 40px rgba(255,143,163,0.4)',
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Candle */}
            <div
              style={{
                width: '12px',
                height: '60px',
                background: 'linear-gradient(to bottom, #FFCBA4, #FF8FA3)',
                borderRadius: '2px',
                marginBottom: '-2px',
              }}
            />

            {/* Cake emoji large */}
            <div style={{ fontSize: '5rem', lineHeight: 1 }}>🎂</div>
          </div>

          {/* Candle message */}
          <AnimatePresence mode="wait">
            {wishMade && (
              <motion.p
                key={messageIdx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                style={{
                  fontFamily: 'var(--font-dancing)',
                  fontSize: '1.8rem',
                  color: '#FF8FA3',
                  marginTop: '20px',
                  fontStyle: 'italic',
                }}
              >
                {candleMessages[messageIdx]}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Make a wish button */}
        <AnimatePresence>
          {!wishMade && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ delay: 1 }}
            >
              <p
                style={{
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '1.3rem',
                  fontStyle: 'italic',
                  color: 'rgba(245,230,224,0.7)',
                  marginBottom: '24px',
                  lineHeight: 1.7,
                }}
              >
                Close your eyes, take a deep breath, and make a wish.
                <br />
                On your birthday, the universe is listening.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleWish}
                style={{
                  padding: '18px 48px',
                  background: 'linear-gradient(135deg, rgba(255,143,163,0.2), rgba(255,203,164,0.1))',
                  border: '1px solid rgba(255,143,163,0.5)',
                  color: '#FFE8E8',
                  fontFamily: 'var(--font-cormorant)',
                  fontSize: '1.3rem',
                  letterSpacing: '0.15em',
                  cursor: 'pointer',
                  boxShadow: '0 0 40px rgba(255,143,163,0.2)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <motion.div
                  animate={{
                    boxShadow: [
                      '0 0 20px rgba(255,143,163,0.2)',
                      '0 0 60px rgba(255,143,163,0.5)',
                      '0 0 20px rgba(255,143,163,0.2)',
                    ],
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute inset-0"
                />
                ✦ Make a Wish ✦
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Final message */}
        <AnimatePresence>
          {showFinal && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="mt-8"
            >
              <div
                className="glass-card p-8 md:p-12"
                style={{
                  background: 'rgba(45,10,24,0.5)',
                  border: '1px solid rgba(255,143,163,0.2)',
                  boxShadow: '0 0 80px rgba(255,143,163,0.1)',
                }}
              >
                <p
                  style={{
                    fontFamily: 'var(--font-dancing)',
                    fontSize: '2.2rem',
                    color: '#FF8FA3',
                    marginBottom: '16px',
                  }}
                >
                  Happy Birthday, Sakshi!
                </p>

                <p
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '1.3rem',
                    lineHeight: 1.9,
                    color: 'rgba(245,230,224,0.9)',
                    marginBottom: '20px',
                    fontStyle: 'italic',
                  }}
                >
                  May every wish you whispered tonight come true in the most beautiful way possible.
                  May this year bring you joy that surprises you, love that steadies you,
                  and adventures that expand you.
                </p>

                <p
                  style={{
                    fontFamily: 'var(--font-cormorant)',
                    fontSize: '1.3rem',
                    lineHeight: 1.9,
                    color: 'rgba(245,230,224,0.9)',
                    marginBottom: '24px',
                    fontStyle: 'italic',
                  }}
                >
                  You deserve all the good things — not because you have earned them,
                  but simply because you exist, and your existence makes the world more beautiful.
                </p>

                <div className="rose-divider" style={{ maxWidth: '200px', margin: '20px auto' }}>
                  <span style={{ color: 'rgba(255,143,163,0.6)' }}>♡</span>
                </div>

                <p
                  style={{
                    fontFamily: 'var(--font-dancing)',
                    fontSize: '1.6rem',
                    color: '#FFCBA4',
                    fontStyle: 'italic',
                  }}
                >
                  With all my love, always ✦
                </p>
              </div>

              {/* Emoji celebration */}
              <div
                className="mt-8 flex justify-center gap-4 text-4xl"
                style={{ filter: 'drop-shadow(0 0 10px rgba(255,143,163,0.5))' }}
              >
                {['🌸', '✨', '💕', '🎉', '💫', '🌹', '💝', '✨', '🌸'].map((e, i) => (
                  <motion.span
                    key={i}
                    animate={{ y: [0, -12, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.15 }}
                  >
                    {e}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function StarField() {
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
      {Array.from({ length: 80 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 3 + 1,
            height: Math.random() * 3 + 1,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: i % 3 === 0 ? '#FF8FA3' : i % 3 === 1 ? '#FFCBA4' : '#FFE8E8',
          }}
          animate={{ opacity: [0.1, 0.8, 0.1] }}
          transition={{
            repeat: Infinity,
            duration: Math.random() * 3 + 2,
            delay: Math.random() * 4,
          }}
        />
      ))}
    </div>
  );
}
