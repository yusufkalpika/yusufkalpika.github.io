/* Ruang Main: simpan aset game di perangkat supaya buka ulang lebih cepat.
   Halaman: ambil dari jaringan dulu (cadangan: simpanan). Aset: pakai simpanan, perbarui diam-diam.
   Saat mengubah file game, naikkan ?v= di index.html seperti biasa. */
var V='ruangmain-v10';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(V).then(function(c){return c.addAll(['/','/luring.html','/core/font/nunito.css?v=1','/core/font/nunito.woff2'])}).catch(function(){}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function put(c,req,res){if(!res||!res.ok)return;var u=new URL(req.url);c.put(req,res.clone());
  if(u.origin===location.origin&&u.search)c.keys().then(function(ks){ks.forEach(function(k){var ku=new URL(k.url);if(ku.pathname===u.pathname&&k.url!==req.url)c.delete(k)})})}
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  var u=new URL(r.url),same=u.origin===location.origin;
  if(!same)return;
  if(same&&/\/sw\.js$/.test(u.pathname))return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(function(res){var cl=res.clone();caches.open(V).then(function(c){if(cl.ok)c.put(r,cl)});return res}).catch(function(){return caches.match(r,{ignoreSearch:true}).then(function(h){return h||caches.match('/luring.html')}).then(function(h){return h||Response.error()})}));return}
  e.respondWith(caches.open(V).then(function(c){return c.match(r).then(function(hit){
    var net=fetch(r).then(function(res){put(c,r,res);return res});
    if(hit){e.waitUntil(net.catch(function(){}));return hit}
    return net})}));
});
