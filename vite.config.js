import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Two versions of the portfolio live in one site:
//   /          — the forest walk: a static page served as-is from public/
//                (index.html, points-data.js, lib/, fonts/, img/)
//   /classic/  — this Vue app, shown by the forest page inside an iframe
//                when the visitor switches "Прогулка" off (or WebGL is missing)
// So the only build entry is classic/index.html; base './' keeps its asset
// URLs relative, which the nested path needs.
export default defineConfig({
  base: './',
  plugins: [vue()],
  build: {
    rollupOptions: {
      input: { classic: fileURLToPath(new URL('./classic/index.html', import.meta.url)) },
    },
  },
})
