'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

const navItems = [
  { href: '/', label: 'Home', icon: '🌸' },
  { href: '/gallery', label: 'Gallery', icon: '🖼️' },
  { href: '/letter', label: 'Letter', icon: '💌' },
  { href: '/memories', label: 'Memories', icon: '✨' },
  { href: '/wish', label: 'Birthday Wish', icon: '🎂' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-6"
    >
      <div
        className="flex items-center gap-1 px-4 py-2 rounded-full"
        style={{
          background: 'rgba(26,5,16,0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,143,163,0.2)',
          boxShadow: '0 4px 30px rgba(255,143,163,0.1)',
        }}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative px-3 py-1.5 rounded-full text-sm transition-all duration-300"
                style={{
                  background: isActive ? 'rgba(255,143,163,0.2)' : 'transparent',
                  color: isActive ? '#FF8FA3' : 'rgba(255,232,232,0.6)',
                  fontFamily: 'var(--font-cormorant)',
                  letterSpacing: '0.08em',
                }}
              >
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden text-base">{item.icon}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: 'rgba(255,143,163,0.1)',
                      border: '1px solid rgba(255,143,163,0.3)',
                    }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
