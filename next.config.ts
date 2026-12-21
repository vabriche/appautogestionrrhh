import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Solo para `next dev` detrás de Caddy (https://autogestion.local); el build no lo usa.
  allowedDevOrigins: ["autogestion.local"],
  experimental: {
    serverActions: {
      // Comprobantes de justificaciones: el backend acepta hasta 10 MB; el default de 1 MB cortaba
      // los PDF escaneados con un error 500. Se deja margen para el overhead de multipart.
      bodySizeLimit: "11mb",
    },
  },
};

export default nextConfig;
