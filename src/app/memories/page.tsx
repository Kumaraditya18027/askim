'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Image from 'next/image';
import Navigation from '@/components/Navigation';
import FloatingHearts from '@/components/FloatingHearts';

const memories = [
  {
    photo: '/images/IMG-20250613-WA0014.jpg',
    date: 'June 2025',
    title: 'Where It All Began',
    text: 'Some beginnings are quiet and small, and you only recognise them later as the moment everything changed. This was ours.',
    side: 'left',
  },
  {
    photo: '/images/IMG-20260428-WA0001.jpg',
    date: 'April 2026',
    title: 'A Day in the Light',
    text: 'You were laughing about something — I cannot remember what — and I remember thinking: I want to hear this sound for the rest of my life.',
    side: 'right',
  },
  {
    photo: '/images/IMG_20261030_185312562.jpg',
    date: 'October 2026',
    title: 'Golden October',
    text: 'The world was wearing its autumn colours and we were right in the middle of it all, impossibly happy, impossibly lucky.',
    side: 'left',
  },
  {
    photo: '/images/IMG_20261030_185319018.jpg',
    date: 'October 2026',
    title: 'Still October',
    text: 'Three photographs from the same afternoon — and each one looks like a painting. That is just what happens when you are the subject.',
    side: 'right',
  },
  {
    photo: '/images/IMG_20261030_185424695.jpg',
    date: 'October 2026',
    title: 'The Last Light',
    text: 'We stayed until the sun went down, and then a little longer. Neither of us wanted the day to end.',
    side: 'left',
  },
  {
    photo: '/images/IMG_20261115_144139951.jpg',
    date: 'November 2026',
    title: 'November Warmth',
    text: 'November should feel cold. With you, it never does.',
    side: 'right',
  },
  {
    photo: '/images/IMG_20261115_144200496.jpg',
    date: 'November 2026',
    title: 'You, in Every Light',
    text: 'I have tried to understand what it is about you that makes every photograph look like a portrait. I think it is simply that you are entirely yourself.',
    side: 'left',
  },
  {
    photo: '/images/IMG_20261115_152938912.jpg',
    date: 'November 2026',
    title: 'My Favourite Hour',
    text: 'The late afternoon light was coming through the window and you were just sitting there, quietly, and I thought: this is what peace feels like.',
    side: 'right',
  },
  {
    photo: '/images/IMG_20261116_042033656.jpg',
    date: 'November 2026',
    title: 'A Night to Remember',
    text: 'We were supposed to leave early. We stayed until the very end. Some nights are just made to be extended.',
    side: 'left',
  },
  {
    photo: '/images/IMG_20261119_090042565.jpg',
    date: 'November 2026',
    title: 'Morning Light',
    text: 'You in the morning light. The whole world in a single frame.',
    side: 'right',
  },
];

function MemoryCard({ memory, index }: { memory: typeof memories[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);
  const x = useTransform(
    scrollYProgress,
    [0, 0.5],
    [memory.side === 'left' ? -60 : 60, 0]
  );

  return (
    <div ref={ref} className={`relative flex items-center gap-8 md:gap-12 ${memory.side === 'right' ? 'flex-row-reverse' : ''}`}>
      {/* Timeline dot */}
      <div
        className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full z-10"
        style={{
          background: '#FF8FA3',
          boxShadow: '0 0 20px rgba(255,143,163,0.6)',
          border: '2px solid rgba(255,143,163,0.3)',
        }}
      />

      {/* Photo side */}
      <motion.div
        style={{ opacity, x }}
        className={`flex-1 ${memory.side === 'right' ? 'flex justify-end' : ''}`}
      >
        <div
          className="relative overflow-hidden"
          style={{
            width: '280px',
            height: '360px',
            border: '1px solid rgba(255,143,163,0.2)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 0 30px rgba(255,143,163,0.1)',
          }}
        >
          <Image
            src={memory.photo}
            alt={memory.title}
            fill
            style={{ objectFit: 'cover', transition: 'transform 0.6s ease' }}
            sizes="280px"
            className="hover:scale-105"
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(26,5,16,0.5) 0%, transparent 50%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              fontFamily: 'var(--font-dancing)',
              fontSize: '1.1rem',
              color: 'rgba(255,232,232,0.8)',
              fontStyle: 'italic',
            }}
          >
            {memory.date}
          </div>
        </div>
      </motion.div>

      {/* Text side */}
      <motion.div
        style={{ opacity }}
        className={`flex-1 ${memory.side === 'right' ? 'text-right pr-8' : 'pl-8'}`}
      >
        <div className="hidden md:block">
          <p
            style={{
              fontFamily: 'var(--font-dancing)',
              fontSize: '1rem',
              color: 'rgba(255,203,164,0.6)',
              marginBottom: '8px',
              letterSpacing: '0.05em',
            }}
          >
            {memory.date}
          </p>
          <h3
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: '2rem',
              fontWeight: 300,
              color: '#FFE8E8',
              marginBottom: '12px',
            }}
          >
            {memory.title}
          </h3>
          <div
            style={{
              width: '40px',
              height: '1px',
              background: 'rgba(255,143,163,0.5)',
              marginBottom: '16px',
              marginLeft: memory.side === 'right' ? 'auto' : '0',
            }}
          />
          <p
            style={{
              fontFamily: 'var(--font-cormorant)',
              fontSize: '1.2rem',
              fontStyle: 'italic',
              lineHeight: 1.8,
              color: 'rgba(245,230,224,0.75)',
              maxWidth: '340px',
              marginLeft: memory.side === 'right' ? 'auto' : '0',
            }}
          >
            {memory.text}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function MemoriesPage() {
  return (
    <main
      className="min-h-screen relative"
      style={{ background: 'radial-gradient(ellipse at top right, #2D0A18 0%, #1A0510 50%, #0A0208 100%)' }}
    >
      <FloatingHearts />
      <Navigation />

      {/* Page heading */}
      <div className="relative z-10 pt-28 pb-8 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ fontFamily: 'var(--font-dancing)', fontSize: '1.3rem', color: 'rgba(255,203,164,0.7)' }}
        >
          Collected with care
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: 'clamp(2.5rem, 6vw, 4rem)',
            fontWeight: 300,
            color: '#FFE8E8',
          }}
        >
          Our Memories
        </motion.h1>
        <div className="rose-divider" style={{ maxWidth: '240px', margin: '12px auto' }}>
          <span style={{ color: 'rgba(255,143,163,0.6)' }}>♡</span>
        </div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          style={{
            fontFamily: 'var(--font-cormorant)',
            fontSize: '1.2rem',
            fontStyle: 'italic',
            color: 'rgba(245,230,224,0.6)',
          }}
        >
          Every photograph is a love letter to a moment we lived together
        </motion.p>
      </div>

      {/* Timeline */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 pb-32">
        {/* Vertical line */}
        <div
          className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 hidden md:block"
          style={{ background: 'linear-gradient(to bottom, transparent, rgba(255,143,163,0.3) 10%, rgba(255,143,163,0.3) 90%, transparent)' }}
        />

        <div className="space-y-24 md:space-y-32">
          {memories.map((memory, i) => (
            <MemoryCard key={i} memory={memory} index={i} />
          ))}
        </div>

        {/* End ornament */}
        <div className="text-center mt-24">
          <p
            style={{
              fontFamily: 'var(--font-dancing)',
              fontSize: '1.8rem',
              color: 'rgba(255,143,163,0.7)',
              fontStyle: 'italic',
            }}
          >
            And so many more to come ♡
          </p>
        </div>
      </div>
    </main>
  );
}
