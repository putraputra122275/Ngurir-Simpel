'use strict';

self.addEventListener('push', event => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch (error) {
    data = {
      body: event.data
        ? event.data.text()
        : 'Kamu menerima pesan baru.'
    };
  }

  const title = String(data.title || 'Chat Saya');

  const options = {
    body: String(data.body || 'Kamu menerima pesan baru.'),
    tag: String(data.tag || 'chat-saya-push'),
    renotify: true,
    silent: false,
    data: {
      url: String(data.url || './')
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil((async () => {
    const raw =
      event.notification.data &&
      event.notification.data.url
        ? event.notification.data.url
        : './';

    const target = new URL(
      raw,
      self.registration.scope
    ).href;

    const windows = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    for (const client of windows) {
      if (new URL(client.url).origin === new URL(target).origin) {
        await client.navigate(target);
        return client.focus();
      }
    }

    return self.clients.openWindow(target);
  })());
});
