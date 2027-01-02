/* 考公罗盘 · GitHub 私有仓库双向同步
 * 独立文件：token 由各端单独配置，不写死在公开源码里。
 * 配置方式：window.KG_SYNC_CFG = {token, owner, repo, device} 在 sync.js 之前注入；
 * 或本机 localStorage.setItem('kg-sync-cfg', JSON.stringify({...}))。
 * 暴露 window.SYNC：{available, status, push, pull, autoOn, autoOff, lastResult}
 */
(function(){
'use strict';
var API='https://api.github.com';
var CFG=null, DEVICE='phone';
var STATE={available:false,enabled:false,dirty:false,bootSynced:false,queue:[],busy:false,lastPush:0,lastPull:0,lastResult:null,timer:null,listeners:[],pushTimer:null,syncedSnapshot:null,dirtyBase:null};

function readCfg(){
 var c=window.KG_SYNC_CFG||null;
 if(!c){try{c=JSON.parse(localStorage.getItem('kg-sync-cfg')||'null')}catch(e){}}
 if(c&&c.token){CFG={token:c.token,owner:c.owner||'eiheiha',repo:c.repo||'kaogong-sync',device:c.device||DEVICE};DEVICE=CFG.device;STATE.available=true}
 return CFG;
}
readCfg();

function emit(ev){STATE.listeners.forEach(function(f){try{f(ev,STATE)}catch(e){}})}
function on(f){STATE.listeners.push(f);return function(){STATE.listeners=STATE.listeners.filter(function(x){return x!==f})}}
function status(){return {available:STATE.available,enabled:STATE.enabled,busy:STATE.busy,dirty:STATE.dirty,lastPush:STATE.lastPush,lastPull:STATE.lastPull,lastResult:STATE.lastResult,device:DEVICE,remoteTs:+(localStorage.getItem('kg-sync-remote-ts')||0),localTs:+(localStorage.getItem('kg-sync-local-ts')||0)}}

function req(path,opt){
 opt=opt||{};
 var h={'Accept':'application/vnd.github+json','Authorization':'Bearer '+CFG.token,'User-Agent':'kg-sync','X-GitHub-Api-Version':'2022-11-28'};
 if(opt.body)h['Content-Type']='application/json';
 return fetch(API+path,{method:opt.method||'GET',headers:h,body:opt.body?JSON.stringify(opt.body):undefined,cache:'no-store'})
  .then(function(r){if(!r.ok)return r.text().then(function(t){throw new Error('HTTP '+r.status+' '+t.slice(0,120))});return r.status===204?null:r.json()});
}
/* gzip 压缩：821KB 中文 JSON 压缩后约 150KB，base64 后远低于 GitHub Contents API 1MB 限制 */
function gzipBytes(s){return new Promise(function(res,rej){
 if(typeof CompressionStream==='undefined'){rej(new Error('浏览器不支持压缩'));return}
 var cs=new CompressionStream('gzip'),w=cs.writable.getWriter();
 w.write(new TextEncoder().encode(s)).then(function(){return w.close()}).catch(rej);
 var chunks=[],rd=cs.readable.getReader();
 (function pump(){rd.read().then(function(r){if(r.done){res(new Blob(chunks));return}chunks.push(r.value);pump()}).catch(rej)})();
})}
function gunzipText(blob){return new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text()}
function bytesToB64(bytes){return new Promise(function(res){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1])};r.readAsDataURL(new Blob([bytes]))})}
function b64ToBytes(b64){var bin=atob(b64.replace(/\s/g,'')),a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a}

/* getFile 返回解压后的明文；putFile 把明文 gzip 后写入 */
function getFile(path){
 return req('/repos/'+CFG.owner+'/'+CFG.repo+'/contents/'+encodeURIComponent(path))
  .then(function(o){
   var sha=o.sha,raw=o.content||'';
   if(!raw)return {content:null,sha:sha};
   var bytes=b64ToBytes(raw.replace(/\s/g,''));
   /* 先试明文 UTF-8；解不开或不是 JSON 就按 gzip 解 */
   var plain;
   try{plain=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch(e){plain=null}
   if(plain&&/^\s*\{/.test(plain))return {content:plain,sha:sha};
   return gunzipText(new Blob([bytes])).then(function(t){return {content:t,sha:sha}});
  })
  .catch(function(e){if(/404/.test(e.message))return null;throw e});
}
function putFile(path,text,msg){
 return gzipBytes(text).then(bytesToB64).then(function(payload){
  return getFile(path).then(function(cur){
   var body={message:msg||'sync '+Date.now(),content:payload};
   if(cur&&cur.sha)body.sha=cur.sha;
   return req('/repos/'+CFG.owner+'/'+CFG.repo+'/contents/'+encodeURIComponent(path),{method:'PUT',body:body});
  });
 });
}
/* 明文镜像：给 Kindle 端直接读取错题（无需在 Lua 侧解 gzip），仍由工作台同源生成 */
function utf8ToB64(s){var bytes=new TextEncoder().encode(s),bin='';for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);return btoa(bin)}
function putPlainFile(path,text,msg){
 return getFile(path).then(function(cur){
  var body={message:msg||'sync '+Date.now(),content:utf8ToB64(text)};
  if(cur&&cur.sha)body.sha=cur.sha;
  return req('/repos/'+CFG.owner+'/'+CFG.repo+'/contents/'+encodeURIComponent(path),{method:'PUT',body:body});
 });
}
var KINDLE_MISTAKE_KEYS=['id','examType','sourceType','sourceName','sourceDetail','module','subModule','qNo','content','answer','ocrText','ocrAnswer','category','reasonCode','reasonDetail','fixMethod','concrete','baseDate','due','srs','rounds','difficulty','stemLabel','imgId','answerImgId','stemImgId','understandImgId','noteTerms','createdAt'];
function kindleMistakesPayload(d){
 var items=(d&&Array.isArray(d.mistakes)?d.mistakes:[]).map(function(m){
  var o={};KINDLE_MISTAKE_KEYS.forEach(function(k){if(m[k]!==undefined)o[k]=m[k]});return o;
 });
 items.sort(function(a,b){return String(a.due||a.baseDate||'9999').localeCompare(String(b.due||b.baseDate||'9999'))});
 return JSON.stringify({schema:'kindle.mistakes/2',generatedAt:new Date().toISOString(),count:items.length,items:items});
}
var KINDLE_NOTE_KEYS=['id','fcId','cardType','module','term','meaning','source','page','pitfall','orange','mistakeId','due','srs','rounds','links','createdAt'];
function kindleNotesPayload(d){
 var items=(d&&Array.isArray(d.notes)?d.notes:[]).map(function(n){
  var o={};KINDLE_NOTE_KEYS.forEach(function(k){if(n[k]!==undefined)o[k]=n[k]});return o;
 });
 return JSON.stringify({schema:'kindle.notes/1',generatedAt:new Date().toISOString(),count:items.length,items:items});
}
/* v303 图片双向同步：云端 kindle-imgs/ 既供 Kindle 读，也作手机/电脑/平板题图仓库。
 * push 上传本机独有图；pull 按 imgId 回补本机缺失图。每轮限量，多轮直到补齐。 */
var KINDLE_IMG_BATCH=10,IMG_PULL_BATCH=10,IMG_B64_LIMIT=950000;
var IMG_MISTAKE_FIELDS=['imgId','answerImgId','stemImgId','understandImgId'];
var IMG_NOTE_FIELDS=['imgId','answerImgId'];
function imageKeysOf(d){
 var need={};
 (d&&Array.isArray(d.mistakes)?d.mistakes:[]).forEach(function(m){
  IMG_MISTAKE_FIELDS.forEach(function(k){if(m[k])need[m[k]]=1});
 });
 (d&&Array.isArray(d.notes)?d.notes:[]).forEach(function(n){
  IMG_NOTE_FIELDS.forEach(function(k){if(n[k])need[n[k]]=1});
 });
 return Object.keys(need);
}
function idbAllImgs(){
 /* v303 修复：原外层 new Promise 从不调用 res()，导致图库读取永远挂起、图片从未真正上云 */
 if(typeof idbOpen!=='function')return Promise.reject(new Error('idbOpen 不可用'));
 return idbOpen().then(function(db){return new Promise(function(resolve,reject){
  var tx=db.transaction('imgs','readonly'),out={},cur=tx.objectStore('imgs').openCursor();
  cur.onsuccess=function(){var c=cur.result;if(c){out[c.key]=c.value;c.continue()}else{db.close();resolve(out)}};
  cur.onerror=function(){try{db.close()}catch(e){}reject(cur.error)};
 })});
}
function putRawImg(path,b64,msg){
 var url='/repos/'+CFG.owner+'/'+CFG.repo+'/contents/'+encodeURIComponent(path);
 return req(url).then(function(cur){
  var body={message:msg,content:b64};if(cur&&cur.sha)body.sha=cur.sha;
  return req(url,{method:'PUT',body:body});
 }).catch(function(e){
  if(/404/.test(e.message))return req(url,{method:'PUT',body:{message:msg,content:b64}});
  throw e;
 });
}
function getImgIndex(){
 return getFile('kindle-imgs/index.json').then(function(f){
  var index={};try{index=f&&f.content?JSON.parse(f.content):{}}catch(e){}
  return index;
 }).catch(function(){return {}});
}
/* 超大图压缩后上传，避免超过 GitHub Contents API 1MB 限制 */
function shrinkDataUrl(src){
 return new Promise(function(res){
  var img=new Image();
  img.onload=function(){
   var w=img.width,h=img.height,max=1400;
   if(w>max||h>max){var s=max/Math.max(w,h);w=Math.round(w*s);h=Math.round(h*s)}
   var c=document.createElement('canvas');c.width=w;c.height=h;
   c.getContext('2d').drawImage(img,0,0,w,h);
   res(c.toDataURL('image/jpeg',.78));
  };
  img.onerror=function(){res('')};
  img.src=src;
 });
}
function imgUploadPayload(src){
 return Promise.resolve().then(function(){
  var m=/^data:image\/(png|jpeg|jpg|webp|gif);base64,([\s\S]+)$/i.exec(src||'');
  if(!m)return null;
  var ext=m[1].toLowerCase()==='jpeg'?'jpg':m[1].toLowerCase();
  var b64=m[2].replace(/\s/g,'');
  if(b64.length>IMG_B64_LIMIT)return shrinkDataUrl(src).then(function(small){
   var sm=/^data:image\/(\w+);base64,([\s\S]+)$/i.exec(small||'');
   return sm&&sm[2].length<=IMG_B64_LIMIT?{ext:'jpg',b64:sm[2].replace(/\s/g,'')}:null;
  });
  return {ext:ext,b64:b64};
 });
}
function kindleImgSync(d){
 var keys=imageKeysOf(d);
 if(!keys.length)return Promise.resolve(0);
 return Promise.all([getImgIndex(),idbAllImgs()]).then(function(r){
  var index=r[0],all=r[1];
  var todo=keys.filter(function(k){return !index[k]&&typeof all[k]==='string'&&all[k].indexOf('data:image/')===0}).slice(0,KINDLE_IMG_BATCH);
  if(!todo.length)return 0;
  var chain=Promise.resolve(),changed=0;
  todo.forEach(function(k){
   chain=chain.then(function(){
    return imgUploadPayload(all[k]).then(function(p){
     if(!p)return;
     return putRawImg('kindle-imgs/'+k+'.'+p.ext,p.b64,'img sync '+k)
      .then(function(){index[k]=k+'.'+p.ext;changed++}).catch(function(){});
    });
   });
  });
  return chain.then(function(){
   return changed?putPlainFile('kindle-imgs/index.json',JSON.stringify(index),'kindle-imgs index +'+changed).then(function(){return changed}):0;
  });
 });
}
/* 拉取远端图片文件：Contents API 对 >1MB 返回 encoding=none，回退 Git Blob API */
function getPlainRaw(path){
 return req('/repos/'+CFG.owner+'/'+CFG.repo+'/contents/'+encodeURIComponent(path)).then(function(o){
  if(o&&o.content)return o.content.replace(/\s/g,'');
  if(o&&o.sha)return req('/git/blobs/'+o.sha).then(function(b){return (b.content||'').replace(/\s/g,'')});
  return '';
 }).catch(function(e){if(/404/.test(e.message))return '';throw e});
}
function imgSyncPull(d){
 var keys=imageKeysOf(d);
 if(!keys.length||typeof idbPut!=='function')return Promise.resolve(0);
 /* v304：一次同步自动多轮回补，直到补齐或达到单次上限，避免只补 10 张就停 */
 var total=0;
 return getImgIndex().then(function(index){
  function round(all){
   var todo=keys.filter(function(k){return index[k]&&!all[k]}).slice(0,IMG_PULL_BATCH);
   if(!todo.length)return Promise.resolve(0);
   var chain=Promise.resolve(),changed=0;
   todo.forEach(function(k){
    chain=chain.then(function(){
     var file=String(index[k]||''),ext=(file.split('.').pop()||'jpg').toLowerCase();
     if(!/^(png|jpe?g|webp|gif)$/.test(ext))ext='jpg';
     return getPlainRaw('kindle-imgs/'+file).then(function(b64){
      if(!b64)return;
      return idbPut(k,'data:image/'+(ext==='jpg'?'jpeg':ext)+';base64,'+b64).then(function(){changed++});
     }).catch(function(){});
    });
   });
   return chain.then(function(){
    if(changed)emit({type:'img-pull',count:changed});
    return changed;
   });
  }
  function loop(){
   if(total>=100)return Promise.resolve(total);
   return idbAllImgs().then(function(all){
    return round(all).then(function(n){
     if(!n)return total;
     total+=n;
     return n<IMG_PULL_BATCH?total:loop();
    });
   });
  }
  return loop();
 });
}

function getData(){try{return JSON.parse(localStorage.getItem('tjfp_v5')||'{}')}catch(e){return {}}}
function setData(o){localStorage.setItem('tjfp_v5',JSON.stringify(o))}

/* 串行队列：保证 push/pull 不撞车，后到的排队 */
function enqueue(job){
 return new Promise(function(resolve,reject){
  STATE.queue.push({job:job,resolve:resolve,reject:reject});
  pump();
 });
}
function pump(){
 if(STATE.busy||!STATE.queue.length)return;
 STATE.busy=true;
 var item=STATE.queue.shift();
 Promise.resolve().then(item.job).then(function(v){item.resolve(v)},function(e){item.reject(e)})
  .then(function(){STATE.busy=false;pump()});
}

/* v257 推前核对：以云端为底，只把本机「上次同步后」改过的条目重放上去，
   两端几乎同时改动不同条目时不再整包覆盖对方。 */
function mergeReplay(base,local,remote){
 var out=JSON.parse(JSON.stringify(remote||{})),baseObj=null;
 try{baseObj=JSON.parse(base||'{}')}catch(e){}
 Object.keys(local||{}).forEach(function(k){
  var lv=local[k],bv=baseObj?baseObj[k]:undefined;
  if(JSON.stringify(lv)===JSON.stringify(bv))return; /* 本机没改这个键，完整保留云端 */
  var rv=out[k];
  if(Array.isArray(lv)&&Array.isArray(rv)&&lv.length&&lv[0]&&typeof lv[0]==='object'&&lv[0].id!=null){
   var idx={},bIdx={};
   rv.forEach(function(x,i){if(x&&x.id!=null)idx[x.id]=i});
   if(Array.isArray(bv))bv.forEach(function(x,i){if(x&&x.id!=null)bIdx[x.id]=i});
   lv.forEach(function(x){
    if(!x||x.id==null)return;
    if(bIdx[x.id]!=null&&JSON.stringify(x)===JSON.stringify(bv[bIdx[x.id]]))return;
    if(idx[x.id]!=null)out[k][idx[x.id]]=x;else out[k].push(x);
   });
   if(Array.isArray(bv))bv.forEach(function(x){
    if(x&&x.id!=null&&bIdx[x.id]!=null&&idx[x.id]!=null&&!lv.some(function(y){return y&&y.id===x.id})){
     var ri=-1;out[k].forEach(function(y,i){if(y&&y.id===x.id)ri=i});
     if(ri>=0)out[k].splice(ri,1);
    }
   });
  }else if(lv&&typeof lv==='object'&&!Array.isArray(lv)&&rv&&typeof rv==='object'&&!Array.isArray(rv)){
   Object.keys(lv).forEach(function(sk){
    var bsk=(bv&&typeof bv==='object')?bv[sk]:undefined;
    if(JSON.stringify(lv[sk])!==JSON.stringify(bsk))out[k][sk]=lv[sk];
   });
  }else out[k]=lv;
 });
 return out;
}
/* 上传实现（队列内执行）；v257 推前先核对云端 _ts */
function doPush(reason){
 var st=getData(),base=STATE.dirtyBase;
 var commit=function(data,ts){
  var payload={_ts:ts,_device:DEVICE,_app:window.APP_VER||'',data:data};
  return putFile('data.json',JSON.stringify(payload),'sync push '+DEVICE+' '+new Date(ts).toISOString())
   .then(function(){
    return Promise.all([
     putPlainFile('kindle-mistakes.json',kindleMistakesPayload(data),'kindle mistakes '+DEVICE),
     putPlainFile('kindle-notes.json',kindleNotesPayload(data),'kindle notes '+DEVICE)
    ]).catch(function(){});
   })
   .then(function(){
    return kindleImgSync(data).catch(function(){});
   })
   .then(function(){
    clearTimeout(STATE.pushTimer);STATE.pushTimer=null;
    localStorage.setItem('kg-sync-local-ts',String(ts));
    localStorage.setItem('kg-sync-remote-ts',String(ts));
    STATE.dirty=false;STATE.dirtyBase=null;STATE.syncedSnapshot=localStorage.getItem('tjfp_v5');
    STATE.lastPush=ts;STATE.lastResult={ok:true,at:ts,dir:'push',reason:reason};emit({type:'push-ok',ts:ts});
    return ts;
   });
 };
 if(!base)return commit(st,Date.now());
 return getFile('data.json').catch(function(){return null}).then(function(f){
  if(!f||!f.content)return commit(st,Date.now());
  var remote;try{remote=JSON.parse(f.content)}catch(e){return commit(st,Date.now())}
  var rts=+(remote._ts||0),lts=+(localStorage.getItem('kg-sync-remote-ts')||0);
  if(!(rts>lts)||!remote.data)return commit(st,Date.now());
  /* 另一端刚推过：先合成「云端 + 本机未推改动」，绝不整包盖掉另一端 */
  var merged=mergeReplay(base,st,remote.data);
  try{localStorage.setItem('kg-sync-backup',JSON.stringify({at:Date.now(),data:st}))}catch(e){}
  setData(merged);
  localStorage.setItem('kg-sync-remote-ts',String(rts));
  localStorage.setItem('kg-sync-local-ts',String(rts));
  STATE.dirtyBase=null;STATE.syncedSnapshot=localStorage.getItem('tjfp_v5');
  emit({type:'pull-changed',rts:rts,from:remote._device,merged:true});
  return commit(merged,Date.now());
 }).catch(function(e){STATE.lastResult={ok:false,at:Date.now(),dir:'push',error:String(e.message||e)};emit({type:'error',error:e.message||e,dir:'push'});throw e});
}
/* 拉取实现（队列内执行）；force=true 忽略时间戳强制覆盖
 * v256：opts.overwriteDirty=true 仅用于「启动首次拉取」和「用户手动强制拉取」；
 * 定时轮询 / 切回前台的 pull 绝不允许覆盖本机尚未推送的改动（打勾、批量移动被还原的根因）。 */
function doPull(force,opts){
 opts=opts||{};
 return getFile('data.json').then(function(f){
  STATE.lastPull=Date.now();
  if(!f||!f.content){emit({type:'pull-empty'});return {changed:false}}
  var remote;try{remote=JSON.parse(f.content)}catch(e){throw new Error('云端数据格式错误')}
  var rts=+(remote._ts||0),lts=+(localStorage.getItem('kg-sync-remote-ts')||0);
  if(!force&&rts<=lts){
   /* v230：不再在云端无更新时立刻补传，避免启动假 dirty 抢先覆盖云端 */
   STATE.lastResult={ok:true,at:Date.now(),dir:'pull',changed:false};emit({type:'pull-same'});
   /* v303：数据版本未变时继续双向补齐题图（本机独有上传、本机缺失回补），每轮各限 10 张 */
   return kindleImgSync(remote.data).catch(function(){return 0})
    .then(function(){return imgSyncPull(remote.data)})
    .catch(function(){return 0})
    .then(function(n){return {changed:false,imgs:n}});
  }
  localStorage.setItem('kg-sync-remote-ts',String(rts));
  /* v256 pull-guard：本机还有未推送改动时，先把本机改动推上云，再用新时间戳决定是否继续拉取 */
  if(!opts.overwriteDirty&&(STATE.dirty||STATE.pushTimer)){
   clearTimeout(STATE.pushTimer);STATE.pushTimer=null;
   return doPush('pull-guard').then(function(pushedTs){
    if(rts>pushedTs)return doPull(force,opts);
    STATE.lastResult={ok:true,at:Date.now(),dir:'pull',changed:false,guarded:true};
    emit({type:'pull-guarded',rts:rts});
    return {changed:false,guarded:true};
   });
  }
  /* 完整性校验：云端缺关键字段就拒绝覆盖，防止坏数据毁掉本机 */
  var rd=remote.data;
  if(!rd||!Array.isArray(rd.tasks)||!Array.isArray(rd.papers)||!rd.settings){
   STATE.lastResult={ok:false,at:Date.now(),dir:'pull',error:'云端数据不完整，已跳过'};emit({type:'error',error:'云端数据不完整，已跳过',dir:'pull'});
   return {changed:false,error:'数据不完整'};
  }
  try{localStorage.setItem('kg-sync-backup',JSON.stringify({at:Date.now(),data:getData()}))}catch(e){}
  setData(rd);
  localStorage.setItem('kg-sync-local-ts',String(rts));
  STATE.dirty=false;STATE.dirtyBase=null;STATE.syncedSnapshot=localStorage.getItem('tjfp_v5');
  STATE.lastResult={ok:true,at:Date.now(),dir:'pull',changed:true,rts:rts};
  emit({type:'pull-changed',rts:rts,from:remote._device});
  return imgSyncPull(rd).catch(function(){return 0}).then(function(n){return {changed:true,data:rd,imgs:n}});
 });
}

function push(reason){if(!STATE.available)return Promise.resolve(null);return enqueue(function(){return doPush(reason)})}
function pull(force){if(!STATE.available)return Promise.resolve(null);return enqueue(function(){return doPull(force,{overwriteDirty:!!force})})}

/* 本地改动标记：save() 后调用；v257 即时推 300ms + 记录未推改动基线 */
function schedulePush(){
 if(!STATE.enabled)return;
 if(!STATE.dirty)STATE.dirtyBase=STATE.syncedSnapshot||localStorage.getItem('tjfp_v5');
 STATE.dirty=true;emit({type:'dirty'});
 clearTimeout(STATE.pushTimer);
 /* v230：启动首次 pull 完成前禁止自动 push，防止 normalize 假 dirty 用旧本地覆盖云端 */
 if(!STATE.bootSynced)return;
 STATE.pushTimer=setTimeout(function(){push('auto-save').catch(function(){})},300);
}
function autoOn(){
 if(!STATE.available)return false;
 STATE.enabled=true;
 clearInterval(STATE.timer);
 STATE.timer=setInterval(function(){pull(false).catch(function(){})},30000);
 if(!STATE._visBound){STATE._visBound=true;document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')pull(false).catch(function(){})})}
 emit({type:'enabled'});
 /* v230：启动先拉一次云端，确认谁更新后再允许自动上传 */
 STATE.bootSynced=false;
 enqueue(function(){return doPull(false,{overwriteDirty:true})}).then(function(r){
  STATE.bootSynced=true;
  if(!STATE.syncedSnapshot)STATE.syncedSnapshot=localStorage.getItem('tjfp_v5');
  /* v258：pull-changed 触发 load()/normalize() 可能在 bootSynced 置真前留下 dirty，统一补推 */
  if(STATE.dirty)return push('boot-dirty');
  return imgSyncPull(getData()).catch(function(){return 0});
 }).catch(function(){STATE.bootSynced=true});
 return true;
}
function autoOff(){STATE.enabled=false;clearInterval(STATE.timer);clearTimeout(STATE.pushTimer);emit({type:'disabled'})}

window.SYNC={available:STATE.available,status:status,on:on,push:push,pull:pull,schedulePush:schedulePush,autoOn:autoOn,autoOff:autoOff,kindleImgSync:function(){return kindleImgSync(getData())},imgSyncPush:function(){return kindleImgSync(getData())},imgSyncPull:function(){return imgSyncPull(getData())},imageKeysOf:imageKeysOf,get enabled(){return STATE.enabled},get cfg(){return CFG}};
})();

/* kindle-display-autoload: 发版重写 index.html 也不会漏掉今日安排推送 */
(function(){
 if(window.KINDLE_DISPLAY)return;
 if(document.querySelector('script[data-kg="display"]'))return;
 var ex=document.querySelector('script[src*="kindle-display.js"]');
 var s=document.createElement('script');
 s.src=ex?ex.getAttribute('src'):'kindle-display.js';
 s.async=false;
 s.setAttribute('data-kg','display');
 (document.head||document.body).appendChild(s);
})();
