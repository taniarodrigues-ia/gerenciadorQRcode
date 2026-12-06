import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Redireciona antes da renderização, sem executar nenhuma página.
  // A raiz "/" não redireciona: app/page.tsx já mostra o formulário.
  async redirects() {
    return [
      { source: "/links/novo", destination: "/links/new", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
