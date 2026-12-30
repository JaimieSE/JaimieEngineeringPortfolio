import type { NextConfig } from "next";

// BASE_PATH is "/<repo>" for a GitHub Pages project site and empty for a root domain.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.BASE_PATH ?? "",
  // Client code needs the prefix to fetch the 3D models.
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH ?? "" },
  images: { unoptimized: true },
};

export default nextConfig;
