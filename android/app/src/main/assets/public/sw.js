/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-43e44e5a'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "24117769a4bab06bf9336c08addfaa51"
  }, {
    "url": "pwa-512x512.png",
    "revision": "17ca0aa4cbd63c0d27b794da07b8da5e"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8b0ea6b40200c0a93928a40b7313f58c"
  }, {
    "url": "index.html",
    "revision": "3481b5a59c78afc713455a39187c13d4"
  }, {
    "url": "icon.svg",
    "revision": "7aaff365e97f04f4e450068d747c0c10"
  }, {
    "url": "favicon.ico",
    "revision": "0c47563a65ac40aebffa3514ba3002a2"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1d16090216bb05d54a7c191f3c1d8e53"
  }, {
    "url": "src/assets/images/program_strength_1796400097797.jpg",
    "revision": "1e53d525c9898a47e8f05a791371fa7a"
  }, {
    "url": "src/assets/images/program_mobility_1796400098260.jpg",
    "revision": "e93a4f5ba625f19ea0436649f9ede321"
  }, {
    "url": "src/assets/images/program_cardio_1796400097705.jpg",
    "revision": "860ea2201464afd7ff3f3d0e757e2a21"
  }, {
    "url": "src/assets/images/program_calisthenics_1796400096666.jpg",
    "revision": "82218db2d91b93a61c716ec357b5af2c"
  }, {
    "url": "src/assets/images/hero_athletic_training_1796400097708.jpg",
    "revision": "48b21bd355da35b490f7c8bcce40f9a6"
  }, {
    "url": "assets/workbox-window.prod.es5-Bd17z0YL.js",
    "revision": null
  }, {
    "url": "assets/web-DrU6aKIJ.js",
    "revision": null
  }, {
    "url": "assets/index-KMt-rxvb.css",
    "revision": null
  }, {
    "url": "assets/index-DOlMgYQa.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "1d16090216bb05d54a7c191f3c1d8e53"
  }, {
    "url": "favicon.ico",
    "revision": "0c47563a65ac40aebffa3514ba3002a2"
  }, {
    "url": "icon.svg",
    "revision": "7aaff365e97f04f4e450068d747c0c10"
  }, {
    "url": "pwa-192x192.png",
    "revision": "8b0ea6b40200c0a93928a40b7313f58c"
  }, {
    "url": "pwa-512x512.png",
    "revision": "17ca0aa4cbd63c0d27b794da07b8da5e"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "24117769a4bab06bf9336c08addfaa51"
  }, {
    "url": "manifest.webmanifest",
    "revision": "7c23ebb60696addb87b756e13c6e27fb"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/api\//, /^\/version\.json$/]
  }));
  workbox.registerRoute(/\/(version\.json|api\/.*)/i, new workbox.NetworkOnly(), 'GET');
  workbox.registerRoute(/\/mediapipe\/.*/i, new workbox.CacheFirst({
    "cacheName": "mediapipe-assets-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 20,
      maxAgeSeconds: 5184000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/raw\.githubusercontent\.com\/yuhonas\/free-exercise-db\/.*/i, new workbox.CacheFirst({
    "cacheName": "fitbro-exercise-media-v1",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 500,
      maxAgeSeconds: 7776000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/.*/i, new workbox.CacheFirst({
    "cacheName": "fitbro-exercise-media-v1",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 80,
      maxAgeSeconds: 7776000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/wger\.de\/media\/exercise-video\/.*/i, new workbox.CacheFirst({
    "cacheName": "fitbro-exercise-media-v1",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 120,
      maxAgeSeconds: 7776000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
