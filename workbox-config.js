module.exports = {
  globDirectory: "public/",
  globPatterns: [
    "**/*.{js,css,html,png,svg,ico,json,webp,woff2,ttf}"
  ],
  swDest: "public/sw.js",
  cleanupOutdatedCaches: true,
  globIgnores: ["sw.js", "**/webpack-hmr*"],

  navigateFallback: null,

  runtimeCaching: [
    // 🧭 Rutas de navegación (páginas de tu app)
    {
      urlPattern: ({ request, url }) =>
        request.mode === "navigate" && !url.pathname.startsWith("/_next"),
      handler: "NetworkFirst",
      options: {
        cacheName: "next-pages-cache",
        networkTimeoutSeconds: 3,
        expiration: {
          maxEntries: 30,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 días
        },
        cacheableResponse: {
          statuses: [0, 200],
        },
      },
    },

    // ⚙️ Archivos estáticos generados por Next.js (JS, CSS, etc.)
    {
      urlPattern: ({ url }) => url.pathname.startsWith("/_next/static/"),
      handler: "CacheFirst",
      options: {
        cacheName: "next-static-cache",
        cacheableResponse: { statuses: [0, 200] },
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 días
        },
      },
    },

    // 🎨 Archivos de estilos y scripts externos
    {
      urlPattern: ({ request }) =>
        request.destination === "style" ||
        request.destination === "script" ||
        request.destination === "worker",
      handler: "StaleWhileRevalidate",
      options: {
        cacheName: "assets-cache",
        cacheableResponse: { statuses: [0, 200] },
      },
    },

    // 🖼️ Imágenes
    {
      urlPattern: ({ request }) => request.destination === "image",
      handler: "CacheFirst",
      options: {
        cacheName: "images-cache",
        expiration: {
          maxEntries: 60,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 días
        },
        cacheableResponse: { statuses: [0, 200] },
      },
    },

    // 📜 Manifest y favicon 
    {
      urlPattern: ({ url }) =>
        url.pathname.endsWith("manifest.webmanifest") ||
        url.pathname.endsWith("favicon.ico"),
      handler: "CacheFirst",
      options: {
        cacheName: "pwa-manifest-cache",
        cacheableResponse: { statuses: [0, 200] },
      },
    },
    {
      urlPattern: ({ url }) =>
        url.pathname.includes("_next/webpack-hmr") ||
        url.pathname.includes("webpack-hmr"),
      handler: "NetworkOnly",
      options: { cacheName: "hmr-ignore-cache" },
    },


  ],
};
