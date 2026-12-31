'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Navigation from '@/components/Navigation';
import FloatingHearts from '@/components/FloatingHearts';

const Gallery3D = dynamic(() => import('@/components/Gallery3D'), { ssr: false, loading: () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'rgba(255,143,163,0.5)', fontFamily: 'var(--font-cormorant)', fontSize: '1.5rem' }}>
    ✿ Loading 3D Gallery...
  </div>
) });

const photos = [
  { src: '/images/IMG-20250613-WA0014.jpg', caption: 'The day my world changed...' },
  { src: '/images/IMG-20260428-WA0001.jpg', caption: 'Your smile, my sunshine' },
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

export default function GalleryPage() {
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const [viewMode, setViewMode] = useState<'3d' | 'grid'>('3d');

  const selectedPhoto = selectedIdx >= 0 ? photos[selectedIdx] : null;

  return (
    <main
      className="min-h-screen relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at top, #2D0A18 0%, #1A0510 50%, #0A0208 100%)' }}
    >
      <FloatingHearts />
      <Navigation />

      {/* Page title */}
      <div className="relative z-10 pt-28 pb-4 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{ fontFamily: 'var(--font-dancing)', fontSize: '1.2rem', color: 'rgba(255,203,164,0.7)' }}
        >
          A collection of beautiful moments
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
          Our Gallery
        </motion.h1>
        <div className="rose-divider" style={{ maxWidth: '300px', margin: '12px auto' }}>
          <span style={{ color: 'rgba(255,143,163,0.6)' }}>✿</span>
        </div>

        {/* View toggle */}
        <div className="flex justify-center gap-4 mt-4">
          {(['3d', 'grid'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                padding: '6px 20px',
                background: viewMode === mode ? 'rgba(255,143,163,0.2)' : 'transparent',
                border: `1px solid ${viewMode === mode ? 'rgba(255,143,163,0.5)' : 'rgba(255,143,163,0.2)'}`,
                color: viewMode === mode ? '#FF8FA3' : 'rgba(255,232,232,0.5)',
                fontFamily: 'var(--font-cormorant)',
                fontSize: '1rem',
                letterSpacing: '0.1em',
                cursor: 'pointer',
                transition: 'all 0.3s',
                borderRadius: '2px',
              }}
            >
              {mode === '3d' ? '✦ 3D Carousel' : '◫ Grid View'}
            </button>
          ))}
        </div>
      </div>

      {/* 3D View */}
      {viewMode === '3d' && (
        <motion.div
          key="3d"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="relative z-10"
          style={{ height: 'calc(100vh - 240px)', minHeight: '400px' }}
        >
            <Gallery3D onPhotoSelect={setSelectedIdx} />
          <p
            className="text-center mt-2 pb-4"
            style={{ fontFamily: 'var(--font-cormorant)', fontSize: '0.9rem', color: 'rgba(255,143,163,0.5)', letterSpacing: '0.1em' }}
          >
            Click a photo to highlight · Drag to rotate
          </p>
        </motion.div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <motion.div
          key="grid"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="relative z-10 px-6 pb-16 pt-6 max-w-6xl mx-auto"
        >
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo, i) => (
              <motion.div
                key={photo.src}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.03, y: -4 }}
                onClick={() => setSelectedIdx(i)}
                className="cursor-pointer glass-card overflow-hidden"
                style={{ aspectRatio: '3/4' }}
              >
                <div className="relative w-full h-full">
                  <Image
                    src={photo.src}
                    alt={photo.caption}
                    fill
                    style={{ objectFit: 'cover' }}
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  <div
                    className="absolute inset-0 flex items-end p-3"
                    style={{
                      background: 'linear-gradient(to top, rgba(26,5,16,0.8) 0%, transparent 60%)',
                      opacity: 0,
                      transition: 'opacity 0.3s',
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0'; }}
                  >
                    <p style={{ fontFamily: 'var(--font-dancing)', fontSize: '1rem', color: '#FFE8E8', fontStyle: 'italic' }}>
                      {photo.caption}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-6"
            style={{ background: 'rgba(10,2,8,0.92)', backdropFilter: 'blur(10px)' }}
            onClick={() => setSelectedIdx(-1)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 30 }}
              className="relative max-w-2xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  border: '1px solid rgba(255,143,163,0.3)',
                  boxShadow: '0 0 60px rgba(255,143,163,0.2)',
                  overflow: 'hidden',
                }}
              >
                <div className="relative w-full" style={{ aspectRatio: '3/4', maxHeight: '70vh' }}>
                  <Image
                    src={selectedPhoto.src}
                    alt={selectedPhoto.caption}
                    fill
                    style={{ objectFit: 'contain' }}
                    sizes="80vw"
                  />
                </div>
              </div>
              <div className="text-center mt-4">
                <p
                  style={{
                    fontFamily: 'var(--font-dancing)',
                    fontSize: '1.6rem',
                    color: '#FFCBA4',
                    fontStyle: 'italic',
                  }}
                >
                  {selectedPhoto.caption}
                </p>
              </div>
              <button
                onClick={() => setSelectedIdx(-1)}
                className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full"
                style={{
                  background: 'rgba(26,5,16,0.8)',
                  border: '1px solid rgba(255,143,163,0.3)',
                  color: '#FF8FA3',
                  fontSize: '1rem',
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
              <div className="flex justify-center gap-6 mt-4">
                <button
                  onClick={() => setSelectedIdx(Math.max(0, selectedIdx - 1))}
                  disabled={selectedIdx === 0}
                  className="btn-romantic"
                  style={{ padding: '8px 24px', fontSize: '0.9rem', opacity: selectedIdx === 0 ? 0.3 : 1 }}
                >
                  ← Prev
                </button>
                <button
                  onClick={() => setSelectedIdx(Math.min(photos.length - 1, selectedIdx + 1))}
                  disabled={selectedIdx === photos.length - 1}
                  className="btn-romantic"
                  style={{ padding: '8px 24px', fontSize: '0.9rem', opacity: selectedIdx === photos.length - 1 ? 0.3 : 1 }}
                >
                  Next →
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
