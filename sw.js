var CACHE='tjfp-v222';
var FILES=['./index.html','./app.js','./idioms.js','./affairs.js','./sync.js','./sync-config.js','./course-links.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./vendor/pdf.min.js','./vendor/pdf.worker.min.js','./vendor/xlsx.full.min.js','./vendor/jspdf.umd.min.js','./vendor/html2canvas.min.js','./vendor/pdf-lib.min.js','./vendor/fontkit.umd.min.js','./vendor/fonts/DroidSansFallbackFull.ttf','./vendor/fonts/DroidSansFallbackLite.ttf','./pdf-tool.html'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)})}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request).then(function(hit){
  var net=fetch(e.request).then(function(res){if(res&&res.status===200){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)})}return res}).catch(function(){return hit});
  return hit||net
 }))
});
