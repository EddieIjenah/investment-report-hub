import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Previous caching model: fetch(..., { next: { revalidate: 3600 } }) で株価を1時間キャッシュする */
};

export default nextConfig;
