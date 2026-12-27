/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    // AVIF first: about a fifth smaller than WebP for these photographs.
    formats: ['image/avif', 'image/webp'],
    // Keep resized photographs for a month, so visitors rarely wait for one to be
    // made. To replace a photo sooner, give the new file a new name.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' }],
  },
}

module.exports = nextConfig
