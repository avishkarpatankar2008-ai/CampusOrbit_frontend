/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Set to false in production — errors are now fixed.
    // Keep true only during active development if needed.
    ignoreBuildErrors: false,
  },
  images: {
    // Allow images from any external host (needed for avatar_url and item images)
    unoptimized: true,
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: '**' },
    ],
  },
}

export default nextConfig
