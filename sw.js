// Permette di giocare senza internet. A ogni versione nuova cambiare V (e i ?v= in index.html).
const V='rvc-10',F=["./", "manifest.webmanifest", "icone/icona-192.png", "three.min.js?v=160", "sim.js?v=10", "campaign.js?v=10", "models.js?v=10", "castra.js?v=10", "score.js?v=10", "audio.js?v=10", "main.js?v=10", "sounds.js?v=10", "caratteri/caratteri.css", "caratteri/alegreya-sans-latin-400-normal.woff2", "caratteri/alegreya-sans-latin-500-normal.woff2", "caratteri/alegreya-sans-latin-700-normal.woff2", "caratteri/alegreya-sans-latin-800-normal.woff2", "caratteri/cinzel-latin-600-normal.woff2", "caratteri/cinzel-latin-800-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n.startsWith('rvc-')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 // la pagina: prima la rete, così gli aggiornamenti arrivano subito; se manca, la copia salvata
 if(r.mode==='navigate'){const home=u.pathname.endsWith('/')||u.pathname.endsWith('/index.html');e.respondWith(fetch(r).then(x=>{if(home&&x.ok){const y=x.clone();e.waitUntil(caches.open(V).then(c=>c.put('./',y)))}return x}).catch(()=>caches.match(home?'./':r).then(x=>x||caches.match('./'))));return}
 e.respondWith(caches.match(r).then(x=>x||fetch(r)))});
