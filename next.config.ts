import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // habilita exportação estática
  images: {
    unoptimized: true, // desabilita a otimização para export estático
    domains: ["images.unsplash.com"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
    ],
  },
};

export default nextConfig;