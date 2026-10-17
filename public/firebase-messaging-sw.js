importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyAb77CaagNScI4jcImWZEEg7tQ2chU8YH0",
  projectId: "gen-lang-client-0934233443",
  messagingSenderId: "1055549850537",
  appId: "1:1055549850537:web:991ab316cb0f3b48f47ab8",
  authDomain: "gen-lang-client-0934233443.firebaseapp.com",
  storageBucket: "gen-lang-client-0934233443.firebasestorage.app"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification?.title || 'New Order Received — Marudhar Fashion Point';
  const notificationOptions = {
    body: payload.notification?.body || 'A new customer order has been placed.',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    data: payload.data
  };
  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/admin?tab=orders';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.includes('/admin') && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
