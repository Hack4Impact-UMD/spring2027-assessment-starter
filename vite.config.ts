import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type ProxyOptions } from "vite";

// Every API the app uses is proxied under a same-origin /api path, in both the
// dev server and `vite preview`. adsb.lol and jetapi.dev don't send CORS
// headers, so the browser couldn't call them directly; the route host does,
// but proxying it too keeps every request on one origin:
//   /api/adsb/*   -> https://api.adsb.lol/*
//   /api/routes/* -> https://vrs-standing-data.adsb.lol/routes/*
//   /api/jetapi/* -> https://www.jetapi.dev/*
const proxy: Record<string, ProxyOptions> = {
  "/api/adsb": {
    target: "https://api.adsb.lol",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/adsb/, ""),
  },
  "/api/routes": {
    target: "https://vrs-standing-data.adsb.lol",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/routes/, "/routes"),
  },
  "/api/jetapi": {
    target: "https://www.jetapi.dev",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api\/jetapi/, ""),
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy },
  preview: { proxy },
});
