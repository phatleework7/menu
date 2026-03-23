const CACHE_NAME = "tuv-menu-pwa-v2";
const CORE_ASSETS = ["/", "/favicon.ico", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.map((k) => (k === CACHE_NAME ? null : caches.delete(k))))
      )
      .catch(() => {})
      .then(() => {
        // Claim control so updated SW applies immediately.
        return self.clients.claim();
      })
  );
});

function isSameOrigin(requestUrl) {
  return requestUrl.origin === self.location.origin;
}

function wantsCache(request) {
  // Only cache GET requests; never cache API responses.
  return request.method === "GET" && !request.url.includes("/api/");
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (!isSameOrigin(requestUrl)) return;
  if (!wantsCache(request)) return;

  // For HTML navigation, network-first (so fresh menu state is served).
  if (request.headers.get("accept")?.includes("text/html")) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, resClone).catch(() => {});
          });
          return res;
        })
        .catch(() => caches.match(request).then((r) => r || caches.match("/")))
    );
    return;
  }

  // For other static assets, cache-first.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        const resClone = res.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, resClone).catch(() => {});
        });
        return res;
      });
    })
  );
});

