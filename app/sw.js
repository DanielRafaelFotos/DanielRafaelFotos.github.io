// Guarda o app no aparelho para abrir sem internet e mostra os avisos.
const C='drfilms-app-v2',ARQ=['./','manifest.webmanifest','../favicon-daniel.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(ARQ)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('drfilms-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!(u.origin===location.origin||/^(fonts\.g\w+\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./'):Response.error()))))});
// Cor e nome de cada tipo de aviso. O tipo vem do meio da chave (id:tipo:data).
const TIPOS={v:['🟡','#efe6bd','TRABALHO AMANHÃ'],h:['🟡','#efe6bd','TRABALHO HOJE'],2:['🟡','#efe6bd','EM BREVE'],e3:['🔵','#8fb8e8','ENTREGA EM 3 DIAS'],e0:['🔵','#8fb8e8','ENTREGAR HOJE'],'e-':['🔴','#f08a80','ENTREGA ATRASADA'],p:['🟢','#8ed4a0','RECEBER HOJE'],q:['🔴','#f08a80','PARCELA VENCIDA'],r:['🟣','#c3a6ea','RETORNAR ORÇAMENTO'],d:['🟠','#f0b27a','CONTA VENCE HOJE']};
const tipoDe=c=>{const t=(/:([a-z0-9-]+):\d{4}-/.exec(c||'')||[])[1]||'';return TIPOS[t]||TIPOS[/^[pq]\d+$/.test(t)?t[0]:'']||['🟡','#efe6bd',c==='teste'?'TUDO CERTO':'SEUS AVISOS']};
async function cartao(d,[,cor,nome]){
  const W=728,H=364,c=new OffscreenCanvas(W,H),x=c.getContext('2d'),g=x.createRadialGradient(W,0,0,W,0,W*.8),F='"Segoe UI",Montserrat,Arial,sans-serif';
  x.fillStyle='#0a0a0a';x.fillRect(0,0,W,H);g.addColorStop(0,cor+'38');g.addColorStop(1,cor+'00');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle=cor;x.fillRect(0,0,10,H);
  x.drawImage(await createImageBitmap(await(await caches.match('../favicon-daniel.png')||await fetch('../favicon-daniel.png')).blob()),44,34,64,64);
  x.textBaseline='middle';x.fillStyle='#f6f3e8';x.font='600 24px '+F;x.fillText('Daniel Rafael Films',124,67);
  x.fillStyle=cor;x.font='700 22px '+F;x.letterSpacing='3px';x.fillText(nome,46,150);x.letterSpacing='0px';
  const cabe=(t,w)=>{if(x.measureText(t).width<=w)return t;while(t&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t.trim()+'…'};
  const linhas=(t,w)=>{const o=[''];for(const p of t.split(/\s+/)){const n=o.length-1,z=(o[n]+' '+p).trim();if(o[n]&&x.measureText(z).width>w&&o.length<2)o.push(p);else o[n]=z}return o.map(l=>cabe(l,w))};
  const t=String(d.titulo||'').replace(/^[^:]{3,22}: /,'');let tam=46;x.font='700 46px '+F;if(x.measureText(t).width>636){tam=38;x.font='700 38px '+F}
  x.fillStyle='#fff';const l=linhas(t,636);l.forEach((s,i)=>x.fillText(s,46,206+i*(tam+8)));
  x.fillStyle='#c9c5b6';x.font='400 25px '+F;x.fillText(cabe(String(d.texto||'').split('\n')[0],636),46,l.length>1?314:270);
  const b=new Uint8Array(await(await c.convertToBlob({type:'image/png'})).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
  return'data:image/png;base64,'+btoa(s)}
async function mostra(d){const t=tipoDe(d.chave),o={body:d.texto||'',icon:'../favicon-daniel.png',badge:'../favicon-daniel.png',tag:d.chave||'aviso',lang:'pt-BR',data:{ir:d.ir||'v:inicio'}};
  // O iPhone não mostra imagem no aviso; nos outros, o cartão nunca pode segurar o aviso.
  if(!/iPhone|iPad/.test(navigator.userAgent)&&self.OffscreenCanvas)try{o.image=await Promise.race([cartao(d,t),new Promise((_,n)=>setTimeout(n,3000))])}catch(x){}
  if(!o.image)delete o.image;
  return self.registration.showNotification(t[0]+' '+(d.titulo||'Daniel Rafael Films'),o)}
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(mostra(d))});
self.addEventListener('notificationclick',e=>{e.notification.close();const ir=e.notification.data?.ir||'v:inicio';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){c.postMessage({ir});return c.focus()}return self.clients.openWindow('./?ir='+encodeURIComponent(ir))}))});
