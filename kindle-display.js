/* kindle-display.js
 * 把工作台「今日安排」导出成轻量明文快照，供 Kindle 常亮显示屏读取。
 * 复用现有私有仓库（SYNC.cfg 指向 kaogong-sync），只读单向：Kindle 永不写回，
 * 不会与手机/电脑的 mergeReplay 冲突。token 仍由各端单独配置，不写死在源码里。
 */
(function(){
'use strict';
var PATH='kindle-display.json';
var HASH_KEY='kg-kindle-display-hash';
var PREVIEW_KEY='kg-kindle-display-preview';
var SCHEMA='kaogong.kindle.display/1';
var lastHash='',timer=null,debounce=null,busy=false;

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
function cfg(){
 var c=(window.SYNC&&window.SYNC.cfg)||null;
 return (c&&c.token)?c:null;
}

function buildSnapshot(){
 var t=(typeof today==='function')?today():new Date().toISOString().slice(0,10);
 var d=new Date(t+'T00:00:00');
 var wk=['日','一','二','三','四','五','六'][d.getDay()];
 var plan=safe(function(){return (typeof buildPlan==='function')?buildPlan(t):{assigned:[]}},{assigned:[]});
 var fixed=safe(function(){
  return (typeof wakeShiftFixed==='function'&&typeof currentFixed==='function')?wakeShiftFixed(currentFixed(t),t):[];
 },[]);
 var fdone=safe(function(){return (typeof fixedDoneMap==='function')?fixedDoneMap(t):{}},{});
 var rows=[],seen={};

 function add(r){
  if(!r||!r.label)return;
  var k=r.start+'|'+r.label;
  if(seen[k])return;
  seen[k]=1;
  rows.push(r);
 }
 (plan.assigned||[]).forEach(function(a){
  var task=a.task||{},rc=task.custom||{};
  var showReal=rc.type==='recite'&&rc.start!=null&&rc.end!=null;
  var st=showReal?rc.start:a.start,en=showReal?rc.end:a.end;
  if(st==null)return;
  var key=task.key||'';
  var done=(typeof doneScore==='function')?safe(function(){return doneScore(t,key)>=1},false):false;
  var sub=task.source||'AI 备考计划';
  if(task.dispEst||task.est)sub+=' · '+Math.round(Number(task.dispEst||task.est))+' 分钟';
  add({start:hhmm(st),end:hhmm(en==null?st+30:en),label:String(task.label||a.label||''),sub:sub,done:!!done});
 });
 (fixed||[]).forEach(function(f){
  if(!f||!f.label||f.start==null||!f.study)return;
  var st=(typeof minOf==='function')?minOf(f.start):0;
  var en=(typeof minOf==='function')?minOf(f.end||f.start):st+30;
  if(en>=1440)en=1440;
  add({start:hhmm(st),end:hhmm(en),label:String(f.label),sub:f.study?'固定时段 · 计入学习':'固定时段',done:!!fdone[f.id]});
 });
 rows.sort(function(a,b){return a.start<b.start?-1:a.start>b.start?1:0});
 if(rows.length>9)rows=rows.slice(0,9);
 var doneN=0;rows.forEach(function(r){if(r.done)doneN++});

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
  total:rows.length,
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
 if(busy)return Promise.resolve(false);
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
 }).catch(function(e){console.warn('[kindle-display] 推送失败',e.message||e);return false})
  .then(function(v){busy=false;return v});
}

function schedule(){
 clearTimeout(debounce);
 debounce=setTimeout(function(){push(false)},1200);
}

function init(){
 try{lastHash=localStorage.getItem(HASH_KEY)||''}catch(e){}
 setTimeout(function(){push(false)},2500);
 timer=setInterval(function(){push(false)},60000);
 if(window.SYNC&&typeof window.SYNC.on==='function'){
  window.SYNC.on(function(ev){if(ev&&(ev.type==='push-ok'||ev.type==='pull-changed'))schedule()});
 }
 /* 兜底：工作台任意本地改动（打勾、重排、导入）60 秒内也会反映到快照 */
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')schedule()});
}

window.KINDLE_DISPLAY={build:buildSnapshot,push:push,schema:SCHEMA};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
