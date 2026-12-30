import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Redirect legacy /writing/* URLs to /notes/* and route /notes* requests to
 * the SPA shell (/index.html) so dev/preview matches production rewrites.
 */
const notesRoutePlugin = () => {
  const middleware = (req, res, next) => {
    const rawUrl = req.url ?? '';
    const qIdx = rawUrl.indexOf('?');
    const pathname = qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx);
    const search = qIdx === -1 ? '' : rawUrl.slice(qIdx);

    if (pathname === '/writing' || pathname === '/writing/') {
      res.statusCode = 308;
      res.setHeader('Location', `/notes${search}`);
      res.end();
      return;
    }
    if (pathname.startsWith('/writing/')) {
      const rest = pathname
        .slice('/writing/'.length)
        .replace(/\.html$/i, '')
        .replace(/\/+$/, '');
      const dest = !rest || rest === 'index' ? '/notes' : `/notes/${rest}`;
      res.statusCode = 308;
      res.setHeader('Location', `${dest}${search}`);
      res.end();
      return;
    }
    if (pathname === '/notes' || pathname === '/notes/' || pathname.startsWith('/notes/')) {
      req.url = `/index.html${search}`;
    }
    next();
  };
  return {
    name: 'notes-route-rewrite',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
};

export default defineConfig({
  plugins: [react(), notesRoutePlugin()],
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
          // Use the package name after the last node_modules/: pnpm folder
          // names can contain "react" for packages that aren't React.
          const pkgPath = id.slice(id.lastIndexOf('node_modules/') + 13);
          const pkg = pkgPath.startsWith('@')
            ? pkgPath.split('/').slice(0, 2).join('/')
            : pkgPath.split('/')[0];

          if (['react', 'react-dom', 'scheduler'].includes(pkg)) {
            return 'react-core';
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
