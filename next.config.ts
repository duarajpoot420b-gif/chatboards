import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',          // ✅ Netlify ke liye zaroori hai
  trailingSlash: true,       // ✅ Netlify ke liye better hai
  images: {
    unoptimized: true        // ✅ Netlify par images ke liye
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  }
}

export default nextConfig