import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDirectory = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: configDirectory,
  },
  images: {
    qualities: [75, 90, 100],
    formats: ["image/webp", "image/avif"],
  },
};

export default nextConfig;
