import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  // GitHub Pages supplies /repository/; a user site or custom domain uses /.
  const configuredBase = env.VITE_BASE_PATH || "/";
  const basePath = configuredBase.split("/").filter(Boolean).join("/");
  const base = basePath ? `/${basePath}/` : "/";

  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: "prompt",
        injectRegister: false,
        includeAssets: ["favicon.svg", "icons/apple-touch-icon.png"],
        manifest: {
          id: base,
          name: "Foundry — Business District SIM",
          short_name: "Foundry",
          description:
            "Build a district, manage a business. A turn-based entrepreneurship strategy and simulation game you can play offline.",
          lang: "en",
          start_url: base,
          scope: base,
          display: "standalone",
          orientation: "any",
          theme_color: "#1c3c32",
          background_color: "#f8f9f5",
          categories: ["education", "games", "business"],
          icons: [
            {
              src: `${base}icons/icon-192.png`,
              sizes: "192x192",
              type: "image/png",
              purpose: "any",
            },
            {
              src: `${base}icons/icon-512.png`,
              sizes: "512x512",
              type: "image/png",
              purpose: "any",
            },
            {
              src: `${base}icons/maskable-512.png`,
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },
        workbox: {
          globPatterns: [
            "**/*.{html,js,css,svg,png,webmanifest,ttf,woff,woff2,txt}",
          ],
          navigateFallback: `${base}index.html`,
          cleanupOutdatedCaches: true,
          // An update waits for the player to finish their current decision.
          skipWaiting: false,
          clientsClaim: true,
        },
        devOptions: { enabled: false },
      }),
    ],
  };
});
