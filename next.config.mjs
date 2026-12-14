/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'lggxpnawteyhybfbnujw.supabase.co',
      },
    ],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ];
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'na-coaching.com',
          },
        ],
        destination: 'https://www.na-coaching.com/:path*',
        permanent: true,
      },
      {
        source: '/images/blog/:name.png',
        destination: '/images/blog/:name.webp',
        permanent: true,
      },
      {
        source: '/images/tools/:name.png',
        destination: '/images/tools/:name.webp',
        permanent: true,
      },
      {
        source: '/calculateur-calories',
        destination: '/outils/besoins-caloriques/',
        permanent: true,
      },
      {
        source: '/calculateur-calories/',
        destination: '/outils/besoins-caloriques/',
        permanent: true,
      },
      {
        source: '/boutique/2',
        destination: '/boutique/',
        permanent: true,
      },
      {
        source: '/boutique/2/',
        destination: '/boutique/',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
