import { resolve } from 'node:path';
import { copyFileSync, existsSync, renameSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function finalizeLandingDist(): Plugin {
  return {
    name: 'finalize-landing-dist',
    closeBundle() {
      const rootDir = import.meta.dirname;
      const outDir = resolve(rootDir, 'dist-landing');
      const srcHtml = resolve(outDir, 'landing.html');
      const dstHtml = resolve(outDir, 'index.html');
      if (existsSync(srcHtml)) {
        renameSync(srcHtml, dstHtml);
      }

      for (const deployFile of ['_headers', '_redirects']) {
        const src = resolve(rootDir, 'src/landing/deploy', deployFile);
        const dst = resolve(outDir, deployFile);
        if (existsSync(src)) {
          copyFileSync(src, dst);
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), finalizeLandingDist()],
  build: {
    outDir: 'dist-landing',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: resolve(import.meta.dirname, 'landing.html'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
