import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const pkg = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')
) as { version?: string };

export default defineConfig(() => {
  const appVersion = pkg.version || '2.5.0';
  const builtAt = new Date().toISOString();
  const buildId = `${appVersion}+${builtAt.replace(/[-:TZ.]/g, '').slice(0, 12)}`;

  const versionManifestPayload = JSON.stringify(
    {
      appName: 'FitPlanner AI',
      packageId: 'com.fitplanner.ai',
      version: appVersion,
      buildId,
      builtAt,
      minNativeVersionCode: 1,
    },
    null,
    2
  );

  return {
    define: {
      __APP_VERSION__: JSON.stringify(appVersion),
      __BUILD_ID__: JSON.stringify(buildId),
      __BUILD_TIME__: JSON.stringify(builtAt),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'fitplanner-version-manifest',
        configureServer(server) {
          server.middlewares.use('/version.json', (_req, res) => {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
            res.end(versionManifestPayload);
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.join(distDir, 'version.json'), versionManifestPayload, 'utf8');
          }
          const publicDir = path.resolve(__dirname, 'public');
          if (fs.existsSync(publicDir)) {
            fs.writeFileSync(path.join(publicDir, 'version.json'), versionManifestPayload, 'utf8');
          }
        },
      },
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg'],
        manifest: {
          id: '/',
          name: 'FitPlanner AI',
          short_name: 'FitPlanner',
          description:
            'Personal Fitness Planner, Workout Tracker & AI Fitness Coach with offline device storage.',
          theme_color: '#1769FF',
          background_color: '#F5F7FA',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,jpg,woff,woff2}'],
          globIgnores: ['**/mediapipe/**', '**/version.json'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/version\.json$/],
          runtimeCaching: [
            {
              urlPattern: /\/(version\.json|api\/.*)/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /\/mediapipe\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'mediapipe-assets-cache',
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 60,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'fitbro-exercise-media-v1',
                expiration: {
                  maxEntries: 500,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'fitbro-exercise-media-v1',
                expiration: {
                  maxEntries: 80,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/wger\.de\/media\/exercise-video\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'fitbro-exercise-media-v1',
                expiration: {
                  maxEntries: 120,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      // Serves MediaPipe Vision WASM locally in dev and copies it into dist/mediapipe/wasm on build
      // so both PWA and Capacitor Android APK run pose estimation fully on-device offline.
      {
        name: 'mediapipe-wasm-assets',
        configureServer(server) {
          const wasmDir = path.resolve(__dirname, 'node_modules/@mediapipe/tasks-vision/wasm');
          server.middlewares.use('/mediapipe/wasm', (req, res, next) => {
            const reqUrl = (req.url || '').split('?')[0].replace(/^\/+/, '');
            if (!reqUrl || reqUrl.includes('..')) {
              next();
              return;
            }
            const filePath = path.join(wasmDir, reqUrl);
            if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
              next();
              return;
            }
            if (filePath.endsWith('.wasm')) {
              res.setHeader('Content-Type', 'application/wasm');
            } else if (filePath.endsWith('.js')) {
              res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            }
            res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
            fs.createReadStream(filePath).pipe(res);
          });
        },
        closeBundle(error?: Error): void {
          if (error) return;
          const wasmSrc = path.resolve(__dirname, 'node_modules/@mediapipe/tasks-vision/wasm');
          const wasmDest = path.resolve(__dirname, 'dist/mediapipe/wasm');
          if (fs.existsSync(wasmSrc)) {
            fs.mkdirSync(wasmDest, {recursive: true});
            fs.cpSync(wasmSrc, wasmDest, {recursive: true, force: true});
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
