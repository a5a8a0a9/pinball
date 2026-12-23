import { defineConfig } from 'vite';

export default defineConfig({
  // 相對路徑，確保本地開發與 GitHub Pages (/<repo-name>/) 皆無 404
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: false
  }
});

