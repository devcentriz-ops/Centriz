/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // Keep these Node-only packages out of the bundle so they load straight from node_modules.
  serverExternalPackages: ['mongoose', 'sharp', 'nodemailer', 'sanitize-html', 'bcryptjs'],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
