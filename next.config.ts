import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Multiple compressed photos (still Files, not just URLs) travel through
      // the "propose a lot" / admin lot Server Actions - keep headroom above
      // Vercel's own ~4.5MB request-body ceiling for the whole payload.
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
