// Ground Truth service worker: caches core studio shell and hero artwork for offline use. Never caches /api/ or /health.
const CACHE = "ground-truth-v14";
const ASSETS = [
  "./index.html",
  "./styles.css?v=14",
  "./app.js?v=14",
  "./manifest.webmanifest",
  "./favicon-32.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./assets/firebase-sync.js?v=14",
  "./assets/react-bits-islands.css?v=14",
  "./assets/react-bits-islands.js?v=14",
  "./assets/sunlit-hero.jpg",
  "./assets/sunlit-fp2-hero.jpg",
  "./assets/sunlit-second-order-hero.jpg",
  "./assets/sunlit-so2-hero.jpg",
  "./assets/sunlit-systems-hero.jpg",
  "./assets/sunlit-sys2-hero.jpg",
  "./assets/sunlit-gt-hero.jpg",
  "./assets/sunlit-gt2-hero.jpg",
  "./assets/sunlit-apply.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(ASSETS.map((asset) => cache.add(new Request(asset, { cache: "reload" }))))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (
    req.method !== "GET" ||
    url.origin !== location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname === "/health"
  ) {
    return;
  }

  const isHtmlRequest =
    req.mode === "navigate" || url.pathname === "/" || url.pathname.endsWith(".html");

  if (isHtmlRequest) {
    // Network-first for HTML navigations with offline cache fallback.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put("./index.html", copy)));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(req)
            .then((hit) => hit || caches.match("./index.html"))
            .then((hit) => hit || new Response("Offline", { status: 503, statusText: "Offline" }))
        )
    );
    return;
  }

  // Stale-while-revalidate for static assets and hero artwork with safe 503 offline fallback.
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            event.waitUntil(caches.open(CACHE).then((cache) => cache.put(req, copy)));
          }
          return res;
        })
        .catch(() => cached || new Response("", { status: 503, statusText: "Offline" }));

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }
      return networkFetch;
    })
  );
});
