// DSİ 22 Saha — uygulama dosyalarını telefonda saklar; böylece sinyal yokken de açılır.
// Yeni sürüm yayınlanınca SURUM değişir, eski dosyalar silinir.
const SURUM='dsi22-saha-2.14';
const DOSYALAR=['./','index.html','ayar.js','manifest.webmanifest','simge-192.png','simge-512.png','simge-180.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(SURUM).then(c=>c.addAll(DOSYALAR)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SURUM).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET' || u.origin!==self.location.origin) return;          // Google'a giden istekler saklanmaz
  // Önce internetten dene (güncel sürüm); sinyal yoksa ya da 4 saniyede gelmezse telefondaki kopya
  const kopya=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
  const ag=fetch(e.request).then(r=>{ if(r && r.ok){ const k=r.clone(); caches.open(SURUM).then(c=>c.put(e.request,k)); } return r; });
  e.respondWith(new Promise(res=>{
    let bitti=false; const bitir=r=>{ if(!bitti && r){ bitti=true; res(r); } };
    const t=setTimeout(()=>kopya().then(r=>{ if(r) bitir(r); }),4000);
    ag.then(r=>{ clearTimeout(t); bitir(r); }).catch(()=>{ clearTimeout(t); kopya().then(r=>bitir(r||Response.error())); });
  }));
});
