// Service Worker privado para la App PWA de Administración (/admin) — v2
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        .catch(() => undefined),
      self.clients.claim(),
    ])
  );
});

// Red siempre directa sin caché para que la App PWA muestre siempre la última versión desplegada
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (!url.pathname.startsWith("/admin")) return;

  const networkRequest =
    event.request.mode === "navigate"
      ? new Request(event.request, { cache: "no-store" })
      : event.request;

  event.respondWith(
    fetch(networkRequest).catch(
      () =>
        new Response(
          '<!doctype html><html lang="es"><body style="background:#0B0C0E;color:#EBE7DF;font-family:sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px;text-align:center"><div><h1 style="font-size:20px;margin-bottom:8px">Sin conexión</h1><p style="color:#A39E93;font-size:14px">Comprueba tu conexión a internet para consultar la bandeja de entrada.</p></div></body></html>',
          {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          }
        )
    )
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification && event.notification.data && event.notification.data.url) ||
    "/admin?tab=inbox";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client && client.url.includes("/admin")) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
