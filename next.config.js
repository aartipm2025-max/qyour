/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  experimental: {
    // The chat route reads the approved knowledge files at runtime.
    outputFileTracingIncludes: {
      '/api/chat': ['./lib/knowledge/**/*.md'],
    },
  },
}

module.exports = nextConfig
