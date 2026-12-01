/* Elflympics notification-only service worker. No cache or fetch interception. */
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("push",event=>{
 let p={};try{p=event.data?.json()||{}}catch{}
 event.waitUntil(self.registration.showNotification(String(p.title||"Elflympics"),{
  body:String(p.body||"Visit the Clubhouse for the latest event."),
  icon:"./icon-192.png?v=3",tag:String(p.tag||"elflympics"),renotify:false,data:{url:self.registration.scope}
 }));
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const list=await self.clients.matchAll({type:"window",includeUncontrolled:true});
  const app=list.find(c=>c.url.startsWith(self.registration.scope)&&!c.url.includes("/games/")&&!c.url.includes("/assets/"));
  if(app){await app.focus();return}
  await self.clients.openWindow(self.registration.scope);
 })());
});
