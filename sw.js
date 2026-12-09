// Service worker do painel Vellut: mostra o aviso de novo pedido mesmo com o app fechado ou a tela bloqueada.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { title: "Novo pedido", body: e.data ? e.data.text() : "" }; }
  const title = d.title || "Novo pedido na Vellut";
  e.waitUntil((async () => {
    await self.registration.showNotification(title, {
      body: d.body || "Abra o painel para ver o pedido.",
      tag: d.tag || "pedido",
      renotify: true,
      requireInteraction: true,
      icon: "icon-192.png",
      badge: "icon-192.png",
      data: { url: d.url || "/" },
    });
    // Se o painel estiver aberto, avisa a página para tocar o som dela também.
    const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    cs.forEach((c) => c.postMessage({ type: "novo-pedido" }));
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of cs) { if ("focus" in c) { await c.focus(); return; } }
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
