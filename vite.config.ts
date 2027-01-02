import tailwindcss from '@tailwindcss/vite';
import {tanstackStart} from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import fs from 'fs';
import {nitro} from 'nitro/vite';
import path from 'path';
import {defineConfig} from 'vite';

const siteHost = process.env.APP_URL || 'https://scace.io';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    dedupe: [
      'react',
      'react-dom',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'motion',
      'framer-motion',
      '@tanstack/react-start',
      '@tanstack/react-router',
    ],
  },
  optimizeDeps: {
    include: [
      'react',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-dom',
      'react-dom/client',
      'motion/react',
      'framer-motion',
      '@sentry/react',
      'posthog-js',
      'lucide-react',
      '@sanity/client',
      '@sanity/image-url',
      'zod',
      'sanity',
      'sanity/structure',
      '@sanity/vision',
      'styled-components',
    ],
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      sitemap: {
        enabled: true,
        host: siteHost,
        outputPath: 'sitemap.xml',
      },
      pages: [
        {path: '/', sitemap: {priority: 1.0, changefreq: 'weekly'}},
        {path: '/solutions', sitemap: {priority: 0.9, changefreq: 'weekly'}},
        {path: '/downloads', sitemap: {priority: 0.9, changefreq: 'weekly'}},
        {path: '/integrations', sitemap: {priority: 0.85, changefreq: 'weekly'}},
        {path: '/pricing', sitemap: {priority: 0.9, changefreq: 'weekly'}},
        {path: '/blogs', sitemap: {priority: 0.85, changefreq: 'weekly'}},
        {
          path: '/blogs/eliminating-end-of-day-mpesa-etims-reconciliation-gaps',
          sitemap: {priority: 0.75, changefreq: 'monthly'},
        },
        {
          path: '/blogs/zero-variance-inter-branch-stock-transfers-nairobi-mombasa',
          sitemap: {priority: 0.75, changefreq: 'monthly'},
        },
        {
          path: '/blogs/automating-bakery-raw-material-deduction-with-multi-level-boms',
          sitemap: {priority: 0.75, changefreq: 'monthly'},
        },
        {
          path: '/blogs/mobile-first-shift-handoffs-and-biometric-clock-ins-on-android',
          sitemap: {priority: 0.75, changefreq: 'monthly'},
        },
        {path: '/demo', sitemap: {priority: 0.85, changefreq: 'monthly'}},
        {path: '/erp', sitemap: {priority: 0.7, changefreq: 'weekly'}},
        {path: '/pos', sitemap: {priority: 0.7, changefreq: 'weekly'}},
        {path: '/production', sitemap: {priority: 0.7, changefreq: 'weekly'}},
        {path: '/workforce', sitemap: {priority: 0.7, changefreq: 'weekly'}},
        {path: '/privacy', sitemap: {priority: 0.6, changefreq: 'monthly'}},
        {path: '/studio', sitemap: {exclude: true}},
      ],
    }),
    nitro(),
    viteReact(),
    {
      name: 'copy-unbundled-src-assets',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) {
          return;
        }
        const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
        if (!fs.existsSync(srcAssets)) {
          return;
        }
        for (const outRoot of ['dist', '.output/public']) {
          const outDir = path.resolve(import.meta.dirname, outRoot);
          if (fs.existsSync(outDir)) {
            fs.cpSync(srcAssets, path.resolve(outDir, 'src/assets'), {
              recursive: true,
              force: true,
            });
          }
        }
      },
    },
    {
      name: 'serve-pos-dist',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const rawUrl = req.url || '';
          const [pathname, search] = rawUrl.split('?');
          const params = new URLSearchParams(search || '');
          const posDemoDir = path.resolve(import.meta.dirname, 'public/pos-demo');
          const serveIndex = () => {
            const htmlPath = path.resolve(posDemoDir, 'index.html');
            if (fs.existsSync(htmlPath)) {
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.setHeader('Cache-Control', 'no-cache');
              res.end(fs.readFileSync(htmlPath, 'utf8'));
              return true;
            }
            return false;
          };

          if (
            pathname === '/pos-demo' ||
            pathname === '/pos-demo/' ||
            pathname === '/pos-demo/index.html' ||
            ((pathname === '/pos' || pathname === '/pos/') && params.get('demo') === 'true')
          ) {
            if (serveIndex()) {
              return;
            }
          }

          if (pathname.startsWith('/pos-demo/')) {
            const rel = pathname.slice('/pos-demo/'.length);
            const filePath = path.resolve(posDemoDir, rel);
            if (
              filePath.startsWith(posDemoDir + path.sep) &&
              fs.existsSync(filePath) &&
              fs.statSync(filePath).isFile()
            ) {
              const ext = path.extname(filePath).toLowerCase();
              const mimeTypes: Record<string, string> = {
                '.js': 'application/javascript; charset=utf-8',
                '.css': 'text/css; charset=utf-8',
                '.html': 'text/html; charset=utf-8',
                '.png': 'image/png',
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.svg': 'image/svg+xml',
                '.ico': 'image/x-icon',
                '.json': 'application/json; charset=utf-8',
                '.webmanifest': 'application/manifest+json; charset=utf-8',
                '.woff': 'font/woff',
                '.woff2': 'font/woff2',
              };
              res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
              res.setHeader('Cache-Control', 'public, max-age=3600');
              res.end(fs.readFileSync(filePath));
              return;
            }
          }
          next();
        });
      },
    },
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
