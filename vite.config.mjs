import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
// @ts-expect-error - no types for local script
import { createGitHubActivityDevMiddleware, createGitHubStatsDevMiddleware } from './scripts/dev-github-api.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  assetsInclude: ['**/*.glb'],
  plugins: [
    react(),
    tailwindcss(),
    visualizer({
      filename: 'dist/stats.html',
      open: false,
      template: 'treemap',
    }),
    {
      name: 'github-stats-api',
      configureServer(server) {
        server.middlewares.use(
          createGitHubStatsDevMiddleware(server.config.mode),
        );
        server.middlewares.use(
          createGitHubActivityDevMiddleware(server.config.mode),
        );
      },
    },
  ],
  resolve: {
    tsconfigPaths: true,
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    extensions: ['.jsx', '.js', '.ts', '.tsx', '.json'],
  },
  server: {
    open: true,
    port: 3000,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          // Use the real package name (after the LAST node_modules/), not the
          // whole path: pnpm folders such as
          // .pnpm/framer-motion@12_react-dom@19_react@19/ contain "react".
          const pkgPath = id.slice(id.lastIndexOf('node_modules/') + 13);
          const pkg = pkgPath.startsWith('@')
            ? pkgPath.split('/').slice(0, 2).join('/')
            : pkgPath.split('/')[0];

          if (
            pkg.includes('three') || // three, three-stdlib, troika-three-*
            pkg.startsWith('@react-three/') ||
            pkg === 'meshline' ||
            pkg.startsWith('@dimforge/')
          ) {
            return '3d-engine';
          }
          if (
            pkg === 'framer-motion' ||
            pkg === 'motion-dom' ||
            pkg === 'motion-utils'
          ) {
            return 'motion';
          }
          if (
            ['react', 'react-dom', 'scheduler', 'react-router', 'react-router-dom'].includes(pkg)
          ) {
            return 'react-core';
          }
          if (pkg === 'gsap' || pkg === 'lenis' || pkg === 'tinycolor2') {
            return 'libs';
          }
          return 'vendor';
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
});
