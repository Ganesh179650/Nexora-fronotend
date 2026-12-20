/** @type {import('next').NextConfig} */
const backendApiUrl = new URL(
  process.env.NEXT_PUBLIC_API_URL ?? 'https://nexora-backend-x7dv.onrender.com/api/v1',
);
const backendApiBase = `${backendApiUrl.origin}${backendApiUrl.pathname.replace(/\/+$/, '')}`;

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${backendApiBase}/:path*`,
      },
    ];
  },
};

export default nextConfig;
