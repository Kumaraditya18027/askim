/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Keep Next.js image optimization enabled (Vercel handles this for free on Hobby plan)
    formats: ['image/avif', 'image/webp'],
    // Large photos — allow generous sizes
    deviceSizes: [640, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 64, 128, 256, 384, 640],
  },
  webpack: (config) => {
    config.externals = [...(config.externals || [])];
    return config;
  },
  // Compress responses
  compress: true,
};

export default nextConfig;
