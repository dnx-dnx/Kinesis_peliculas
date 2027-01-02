const CACHE_NAME = "kynesis-shell-v35";
const APP_SHELL = [
  "./", "./index.html", "./radio.html", "./en-vivo.html",
  "./listas.html", "./listas2.html", "./tv2.html", "./metal-tv.html", "./metal.m3u", "./ver.html", "./serie.html", "./novelas.html", "./novela.html",
  "./style.css", "./app.js", "./analytics.js?v=5",
  "./catalogos/catalogo.json", "./catalogos/series.json", "./catalogos/novelas.json",
  "./icons/kynesis.svg"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL.map(path => new Request(path, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("kynesis-shell-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const path = url.pathname;
  const isAnalytics = path.endsWith("/analytics.js");
  const isLiveData =
    path.endsWith("/app.js") ||
    path.endsWith("/sentinel-guard.js") ||
    path.endsWith("/library-tracker.js") ||
    path.endsWith("/library-premium.css") ||
    path.endsWith("/library-premium.js") ||
    path.endsWith("/recommendations.js") ||
    path.endsWith("/smart-posters.js") ||
    path.endsWith("/library-search.js") ||
    path.endsWith("/library-theme.js") ||
    path.endsWith("/library-display.js") ||
    path.endsWith("/library-backup.js") ||
    path.endsWith("/catalogos/catalogo.json") ||
    path.endsWith("/catalogos/series.json") ||
    path.endsWith("/catalogos/novelas.json") ||
    path.endsWith("/metal.m3u");

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return (await caches.match(request, { ignoreSearch: true })) ||
               (await caches.match("./index.html"));
      }
    })());
    return;
  }

  if (isAnalytics) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response && response.ok) return response;
        throw new Error("Analytics fetch failed");
      } catch {
        return new Response("/* KYNESIS analytics temporarily unavailable */", {
          headers: { "Content-Type": "application/javascript; charset=utf-8" }
        });
      }
    })());
    return;
  }

  if (isLiveData) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        return (await caches.match(request, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      const cacheable = [".css",".js",".json",".svg",".png",".webp",".jpg",".jpeg",".woff",".woff2"]
        .some(ext => url.pathname.toLowerCase().endsWith(ext));
      if (response && response.ok && cacheable) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});
