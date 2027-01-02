import type { NextConfig } from "next";

// BASE_PATH is "/<repo>" for a GitHub Pages project site and empty for a root domain.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.BASE_PATH ?? "",
  // Client code needs the prefix to fetch the 3D models.
  // Pages named *.lab.tsx hold internal test fixtures and exist only when LAB=1, never in a normal build.
  pageExtensions: process.env.LAB ? ["lab.tsx", "tsx", "ts"] : ["tsx", "ts"],
  env: { NEXT_PUBLIC_BASE_PATH: process.env.BASE_PATH ?? "", NEXT_PUBLIC_LAB: process.env.LAB ? "1" : "" },
  images: { unoptimized: true },
};

export default nextConfig;
