var CACHE='tjfp-v288';
var FILES=['./index.html','./app.js','./fenbi-bridge.js','./kindle-display.js','./idioms.js','./affairs.js','./sync.js','./sync-config.js','./course-links.js','./mdcard-data.js','./mdcard.js','./mdpaper-catalog.js','./mdpaper-bank.js','./mdpaper-data.js','./mdpaper-img.js','./mdpaper.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./vendor/pdf.min.js','./vendor/pdf.worker.min.js','./vendor/xlsx.full.min.js','./vendor/jspdf.umd.min.js','./vendor/html2canvas.min.js','./vendor/pdf-lib.min.js','./vendor/fontkit.umd.min.js','./vendor/fonts/DroidSansFallbackFull.ttf','./vendor/fonts/DroidSansFallbackLite.ttf','./vendor/fonts/SimSunLite.ttf','./pdf-tool.html'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
 if(e.request.method!=='GET')return;
 /* v232：核心代码(尤其 app.js/sync.js/index.html)必须网络优先，
    否则重启浏览器时旧 SW 缓存优先会先跑起旧版 sync.js，把旧本地反推覆盖云端。 */
 var core=/\/(index\.html|app\.js|fenbi-bridge\.js|kindle-display\.js|sync\.js|sw\.js|sync-config\.js|(mdcard|mdpaper)(\-data|\-img|\-catalog|\-bank)?\.js)(\?|$)/.test(e.request.url);
 if(core){
  e.respondWith(fetch(e.request).then(function(res){
   if(res&&res.status===200){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)})}
   return res
  }).catch(function(){return caches.match(e.request)}));
  return;
 }
 e.respondWith(caches.match(e.request).then(function(hit){
  var net=fetch(e.request).then(function(res){if(res&&res.status===200){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)})}return res}).catch(function(){return hit});
  return hit||net
 }))
});
