import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  eslint: {
    ignoreDuringBuilds: true
  },
  experimental: {
    viewTransition: true,
    authInterrupts: true
  }
}

export default nextConfig
