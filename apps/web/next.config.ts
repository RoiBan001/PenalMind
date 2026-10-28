import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El sistema de diseño se consume como fuente TypeScript desde el monorepo.
  transpilePackages: ["@penalmind/ui"],
  // Solo en desarrollo; separado del boton de React Query Devtools (izquierda).
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
