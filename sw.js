// Retire the obsolete Aura worker on the holding domain.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await caches.delete('aura-v3');
  await self.registration.unregister();
})()));