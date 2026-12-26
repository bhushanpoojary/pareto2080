/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allows a build to run next to a live `next dev` (which locks `.next`): NEXT_DIST_DIR=.next-verify npm run build
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Node server build (route handlers for assessments and certificates); `standalone` makes a small deployable folder.
  output: "standalone",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      // One canonical host: https://pareto2080.com (matches canonical URLs and the sitemap).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.pareto2080.com" }],
        destination: "https://pareto2080.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
