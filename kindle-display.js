/* kindle-display.js
 * 工作台「今日安排」↔ Kindle 常亮显示屏双向同步。
 * - 工作台改动 → kindle-display.json 快照 → Kindle 定时拉取（离线看缓存）
 * - Kindle 点方框打卡 → kindle-display-checks.json → 工作台按「最后改动时间」合并
 * 冲突规则：同一条目以最后改动时间为准（ISO8601 UTC 时间戳比较）。
 */
(function(){
'use strict';
var PATH='kindle-display.json';
var CHECKS_PATH='kindle-display-checks.json';
var HASH_KEY='kg-kindle-display-hash';
var PREVIEW_KEY='kg-kindle-display-preview';
var SCHEMA='kaogong.kindle.display/1';
var lastHash='',timer=null,debounce=null,busy=false,pendingForce=false,lastErr='',pulling=false,applyingRemote=false;

function safe(fn,fallback){try{return fn()}catch(e){return fallback}}
function hhmm(m){
 m=Math.max(0,Math.min(1439,Math.round(Number(m)||0)));
 return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+(m%60)).slice(-2);
}
function hash(s){
 var h=2166136261;
 for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=(h*16777619)>>>0}
 return h.toString(36);
}
function b64(s){
 var bytes=new TextEncoder().encode(s),bin='';
 for(var i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);
 return btoa(bin);
}
function unb64(s){
 var bin=atob(s),bytes=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return new TextDecoder().decode(bytes);
}
function cfg(){
 var c=(window.SYNC&&window.SYNC.cfg)||null;
 return (c&&c.token)?c:null;
}
function stampNow(){return new Date().toISOString()}
function checkTsMap(d){
 ST.kindleCheckTs=ST.kindleCheckTs||{};
 ST.kindleCheckTs[d]=ST.kindleCheckTs[d]||{};
 return ST.kindleCheckTs[d];
}
function rowKey(r){return String(r.start||'')+'|'+String(r.label||'')}
/* 与工作台「今日安排」一致：任务行、以及 study=true 的固定学习段可打卡；
   起床/吃饭/休息/睡觉等固定时段只作时间锚点，没有打卡方框。 */
function isCheckable(r){
 return !!(r && r.kind!=='hub' && (r.kind==='task' || (r.kind==='fixed' && r.study===true)));
}
function markLocal(t,k){
 if(applyingRemote)return;
 try{
  var snap=safe(buildSnapshot,null);
  if(!snap)return;
  var row=(snap.rows||[]).find(function(r){return r.id===k});
  if(isCheckable(row))checkTsMap(snap.date)[rowKey(row)]=stampNow();
 }catch(e){}
}

function fmtMin(m){
 m=Math.max(0,Math.min(1439,Math.round(Number(m)||0)));
 return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+(m%60)).slice(-2);
}
function fmtSpan(m){
 m=Math.max(1,Math.round(Number(m)||0));
 return m>=60?(Math.floor(m/60)+' 小时'+(m%60?' '+('0'+(m%60)).slice(-2)+' 分钟':'')):(m+' 分钟');
}
function minOf(s){var p=String(s||'0:0').split(':');return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0);}

/* 与工作台「今日安排」严格同源：buildPlan + wakeShiftFixed(currentFixed) + 跨午夜合并
   + 闪卡/知识点聚合，不筛选非学习固定时段、不截断条目。 */
function buildSnapshot(){
 var t=(typeof today==='function')?today():new Date().toISOString().slice(0,10);
 var d=new Date(t+'T00:00:00');
 var wk=['日','一','二','三','四','五','六'][d.getDay()];
 var plan=safe(function(){return (typeof buildPlan==='function')?buildPlan(t):{assigned:[],overflow:[]}},{assigned:[],overflow:[]});
 var fixed2=safe(function(){
  return (typeof wakeShiftFixed==='function'&&typeof currentFixed==='function')?wakeShiftFixed(currentFixed(t),t):[];
 },[]);
 var fdone=safe(function(){return (typeof fixedDoneMap==='function')?fixedDoneMap(t):{}},{});
 var rows=[];

 function add(r){if(r&&r.label){r.checkable=isCheckable(r);rows.push(r)}}
 (plan.assigned||[]).forEach(function(a){
  var task=a.task||{},rc=task.custom||{};
  var showReal=rc.type==='recite'&&rc.start!=null&&rc.end!=null;
  var st=showReal?rc.start:a.start,en=showReal?rc.end:a.end;
  if(st==null)return;
  var key=task.key||'';
  var dn=(typeof isDone==='function')?safe(function(){return isDone(t,key)},false):false;
  var est=task.dispEst!=null?task.dispEst:task.est;
  add({start:hhmm(st),end:hhmm(en==null?st+30:en),label:String(task.label||a.label||''),
   sub:fmtMin(st)+' – '+fmtMin(en==null?st+30:en)+' · '+fmtSpan(est),
   done:!!dn,kind:'task',id:key,source:task.source||'',_m:st});
 });
 var fixedRows=[],skipMate={},mateEnd={};
 fixed2.forEach(function(f){
  var en=minOf(f.end),late=en>=1440||(en>0&&en<minOf(f.start));
  if(!late)return;
  var mate=fixed2.find(function(x){return x.id!==f.id&&x.label===f.label&&minOf(x.start)===0&&minOf(x.end)>0&&minOf(x.end)<1440});
  if(mate){skipMate[mate.id]=1;mateEnd[f.id]=minOf(mate.end)}
 });
 fixed2.forEach(function(f){
  if(skipMate[f.id])return;
  var st=minOf(f.start),en=minOf(f.end),late=en>=1440||(en>0&&en<st);
  if(late){
   var endMin=mateEnd[f.id]!=null?mateEnd[f.id]:en;
   fixedRows.push({startMin:st,label:f.label,endHint:fmtMin(endMin),est:Math.max(1,1440-st+endMin),study:!!f.study,id:f.id});
   return;
  }
  fixedRows.push({startMin:st,label:f.label,endHint:'',est:Math.max(1,en-st),study:!!f.study,id:f.id});
 });
 fixedRows.forEach(function(f){
  var st=f.startMin,en=st+f.est;
  add({start:hhmm(st),end:hhmm(en),label:String(f.label),
   sub:fmtMin(st)+' – '+(f.endHint?'次日 '+f.endHint:fmtMin(en))+' · '+fmtSpan(f.est),
   done:!!fdone[f.id],kind:'fixed',id:String(f.id),study:!!f.study,source:'固定时段',_m:st});
 });
 rows.sort(function(a,b){return a._m-b._m});
 function hubRow(title,kind,list){
  var dn=list.filter(function(r){return !!r.done}).length;
  var st=Math.min.apply(null,list.map(function(r){return minOf(r.start)}));
  return {start:hhmm(st),end:hhmm(st),label:title,
   sub:fmtMin(st)+' · '+list.length+(kind==='flash'?'道':'条')+' · '+dn+'✓',
   done:dn===list.length,kind:'hub',id:'hub-'+kind,source:'背诵',_m:st};
 }
 var flashRows=rows.filter(function(r){return r.source==='闪卡'||r.source==='到期闪卡'}),
     noteRows=rows.filter(function(r){return r.source==='知识点'||r.source==='到期知识点'});
 var out=[],flashDone=false,noteDone=false;
 rows.forEach(function(r){
  if(r.source==='闪卡'||r.source==='到期闪卡'){if(!flashDone){flashDone=true;out.push(hubRow('今日闪卡','flash',flashRows))}return}
  if(r.source==='知识点'||r.source==='到期知识点'){if(!noteDone){noteDone=true;out.push(hubRow('今日知识点','note',noteRows))}return}
  out.push(r);
 });
 rows=out.slice(0,60);
 rows.forEach(function(r){delete r._m});
 /* 进度只统计可打卡项，与工作台「今日安排」的完成率口径一致 */
 var doneN=0,totalN=0;rows.forEach(function(r){if(r.checkable){totalN++;if(r.done)doneN++}});

 var nc=null;
 var list=safe(function(){return (ST.countdowns||[]).slice().sort(function(a,b){return a.date<b.date?-1:1})},[]);
 for(var i=0;i<list.length;i++){
  if(list[i].date>=t){
   var diff=Math.round((new Date(list[i].date+'T00:00:00')-d)/86400000);
   nc={name:String(list[i].name||'考试'),date:list[i].date,days:Math.max(0,diff)};
   break;
  }
 }
 return {
  schema:SCHEMA,
  date:t,
  dateLabel:(d.getMonth()+1)+'月'+d.getDate()+'日 周'+wk,
  streak:safe(function(){return streak()},0),
  countdown:nc,
  done:doneN,
  total:totalN,
  rows:rows,
  generatedAt:new Date().toISOString()
 };
}

function api(path,token,method,body){
 var h={'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','User-Agent':'kg-kindle-display','X-GitHub-Api-Version':'2022-11-28'};
 if(body)h['Content-Type']='application/json';
 return fetch('https://api.github.com'+path,{method:method||'GET',headers:h,body:body?JSON.stringify(body):undefined,cache:'no-store'})
  .then(function(r){
   if(r.status===404&&(method||'GET')==='GET')return null;
   if(!r.ok)return r.text().then(function(x){throw new Error('HTTP '+r.status+' '+x.slice(0,120))});
   return r.json();
  });
}

function push(force){
 if(busy){if(force)pendingForce=true;return Promise.resolve(false)}
 var snap=buildSnapshot(),txt=JSON.stringify(snap,null,2),h=hash(txt);
 try{localStorage.setItem(PREVIEW_KEY,txt)}catch(e){}
 if(!force&&h===lastHash)return Promise.resolve(false);
 var c=cfg();
 if(!c)return Promise.resolve(false);
 busy=true;
 var repo='/repos/'+c.owner+'/'+c.repo+'/contents/'+PATH;
 return api(repo,c.token,'GET').then(function(cur){
  var body={message:'kindle display '+snap.date+' '+snap.generatedAt,content:b64(txt)};
  if(cur&&cur.sha)body.sha=cur.sha;
  return api(repo,c.token,'PUT',body);
 }).then(function(){
  lastHash=h;
  try{localStorage.setItem(HASH_KEY,h)}catch(e){}
  return true;
 }).catch(function(e){lastErr=String(e.message||e||'网络异常');console.warn('[kindle-display] 推送失败',lastErr);return false})
  .then(function(v){busy=false;if(pendingForce){pendingForce=false;return push(true)}return v});
}

/* 拉取 Kindle 勾选回传，按「最后改动时间」合并；只在云端时间晚于本地时应用 */
function pullChecks(){
 if(pulling)return Promise.resolve(false);
 var c=cfg();
 if(!c)return Promise.resolve(false);
 pulling=true;
 var repo='/repos/'+c.owner+'/'+c.repo+'/contents/'+CHECKS_PATH;
 return api(repo,c.token,'GET').then(function(obj){
  if(!obj||!obj.content)return false;
  var payload;
  try{payload=JSON.parse(unb64(obj.content.replace(/\s+/g,'')))}catch(e){return false}
  if(!payload||typeof payload.checks!=='object')return false;
  var snap=safe(buildSnapshot,null);
  if(!snap)return false;
  var ts=checkTsMap(snap.date),changed=false;
  applyingRemote=true;
  try{
   Object.keys(payload.checks||{}).forEach(function(key){
    var v=payload.checks[key],at=v&&v.at;
    if(!at||(ts[key]&&ts[key]>=at))return;
    var row=(snap.rows||[]).find(function(r){return rowKey(r)===key});
    if(!isCheckable(row))return;
    ts[key]=at;
    var curDone=false;
    if(row.kind==='task'&&typeof isDone==='function')curDone=isDone(snap.date,row.id);
    else if(row.kind==='fixed')curDone=!!fixedDoneMap(snap.date)[row.id];
    if(!!curDone!==!!v.done){
     if(row.kind==='task'&&typeof toggleDone==='function')toggleDone(snap.date,row.id);
     else if(row.kind==='fixed'&&typeof toggleFixedDone==='function')toggleFixedDone(row.id);
     changed=true;
    }
   });
  }finally{applyingRemote=false}
  if(changed){
   try{save()}catch(e){}
   if(typeof renderWork==='function')safe(renderWork);
   schedule();
  }
  return changed;
 }).catch(function(e){console.warn('[kindle-display] 拉取勾选失败',e.message||e);return false})
  .then(function(v){pulling=false;return v});
}

function schedule(){
 clearTimeout(debounce);
 debounce=setTimeout(function(){push(false)},1200);
}

function init(){
 try{lastHash=localStorage.getItem(HASH_KEY)||''}catch(e){}
 /* 记录工作台本地打勾时间，保证不被 Kindle 的旧勾选覆盖 */
 if(typeof window.toggleDone==='function'){
  var _td=window.toggleDone;
  window.toggleDone=function(t,k){var r=_td.apply(this,arguments);markLocal(t,k);return r};
 }
 if(typeof window.toggleFixedDone==='function'){
  var _tfd=window.toggleFixedDone;
  window.toggleFixedDone=function(id){var r=_tfd.apply(this,arguments);var t=(typeof viewDay==='function')?viewDay():today();markLocal(t,String(id));return r};
 }
 setTimeout(function(){push(false)},2500);
 timer=setInterval(function(){push(false)},60000);
 pullTimer=setInterval(pullChecks,30000);
 setTimeout(pullChecks,3000);
 if(window.SYNC&&typeof window.SYNC.on==='function'){
  window.SYNC.on(function(ev){if(ev&&(ev.type==='push-ok'||ev.type==='pull-changed'))schedule()});
 }
 /* 兜底：工作台任意本地改动（打勾、重排、导入）60 秒内也会反映到快照 */
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){schedule();pullChecks()}});
}
var pullTimer=null;

window.KINDLE_DISPLAY={build:buildSnapshot,push:push,pullChecks:pullChecks,schema:SCHEMA,get lastError(){return lastErr}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
