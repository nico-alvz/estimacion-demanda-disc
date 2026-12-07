// Sitio estático para GitHub Pages: `next build` deja todo en out/. Pages lo sirve bajo /<repositorio>, por eso la ruta base;
// en local se deja vacía con RUTA_BASE= npm run dev.
const RUTA_BASE = process.env.RUTA_BASE ?? "/estimacion-demanda-disc";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: RUTA_BASE,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { RUTA_BASE },
};

export default nextConfig;
