import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: dirname(fileURLToPath(import.meta.url)) },
  // Resumes go up to 5 MB, plus room for the form around them.
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
};

export default nextConfig;
