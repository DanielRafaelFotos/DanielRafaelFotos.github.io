// Guarda o app no aparelho para abrir sem internet e mostra os avisos.
const C='drfilms-app-v2',ARQ=['./','manifest.webmanifest','../favicon-daniel.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(ARQ)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('drfilms-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!(u.origin===location.origin||/^(fonts\.g\w+\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.titulo||'Daniel Rafael Films',{body:d.texto||'',icon:'../favicon-daniel.png',badge:'../favicon-daniel.png',tag:d.chave||'aviso',lang:'pt-BR',data:{ir:d.ir||'v:inicio'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const ir=e.notification.data?.ir||'v:inicio';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){c.postMessage({ir});return c.focus()}return self.clients.openWindow('./?ir='+encodeURIComponent(ir))}))});
