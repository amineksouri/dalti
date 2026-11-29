// Imported by the app service worker: shows DALTI queue alerts and opens the live ticket on tap.
self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data && event.data.text() }; }
  event.waitUntil(self.registration.showNotification(data.title || 'DALTI', {
    body: data.body || '',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: data.tag,
    renotify: true,
    silent: false,
    vibrate: [200, 100, 200],
    data: { url: data.url || '/my-ticket' },
  }));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/my-ticket', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const client of list) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        return client.focus().then((c) => (c && 'navigate' in c ? c.navigate(url) : undefined));
      }
    }
    return self.clients.openWindow(url);
  }));
});
