/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'n.f-a-k.workers.dev' },
    ],
  },
}
module.exports = nextConfig
