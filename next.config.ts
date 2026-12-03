// Configuration de Next.js pour le VTT.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Options de départ de create-next-app ; réglages propres au VTT à venir par ADR.
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
