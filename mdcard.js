/* v247 Markdown 试卷 → 答题卡 → 判分进「记卷」。独立模块，不改打印/同步代码。 */
(function(){
var MODS=[['politics','政治理论'],['common','常识判断'],['verbal','言语理解'],['math','数量关系'],['judge','判断推理'],['data','资料分析']];
var state=null,CTX=null,timer=null,startAt=0;
var CSS='#mdc-root *{box-sizing:border-box}#mdc-root .mdc-wrap{width:100%;max-width:520px;max-height:94vh;overflow:auto;background:var(--bg,#F7F7F3);color:var(--text,#2C2C2A);border-radius:18px;padding:14px;box-shadow:0 12px 40px rgba(0,0,0,.2);font-size:13px}'
+'#mdc-root .mdc-head{display:flex;justify-content:space-between;align-items:center}#mdc-root .mdc-head b{font-size:16px}#mdc-root .mdc-sub{font-size:11px;color:var(--muted,#888780);margin-top:2px}#mdc-root .mdc-x{border:0;background:var(--card,#fff);border-radius:10px;width:30px;height:30px;font-size:14px;cursor:pointer}'
+'#mdc-root .mdc-bar{display:flex;justify-content:space-between;gap:6px;background:var(--purplebg,#EEEDFE);color:var(--purple,#534AB7);border-radius:12px;padding:8px 11px;margin:10px 0;font-size:11.5px}#mdc-root .mdc-bar b{font-size:13px}'
+'#mdc-root .mdc-tabs{display:flex;gap:6px;margin-bottom:10px}#mdc-root .mdc-tabs button{flex:1;border:1px solid var(--line,#E8E8E2);background:var(--card,#fff);color:var(--muted2,#5F5E5A);border-radius:10px;padding:7px 4px;font-size:11.5px;cursor:pointer}#mdc-root .mdc-tabs button.on{background:var(--tealbg,#E1F5EE);border-color:#9FD9C4;color:var(--teal,#0F6E56);font-weight:600}'
+'#mdc-root .mdc-row{background:#FFF6F7;border:1px solid #F0C9CF;border-radius:8px;padding:5px 6px;margin-bottom:7px}#mdc-root .mdc-nums,#mdc-root .mdc-opts{display:flex;gap:8px}#mdc-root .mdc-opts{margin-top:2px}#mdc-root .mdc-grp{flex:1;display:flex;justify-content:space-between;gap:2px}#mdc-root .mdc-nums span{font-size:9px;color:#555;width:13px;text-align:center}'
+'#mdc-root .mdc-box{width:20px;height:22px;border:1px solid #D98E9A;background:#fff;color:#C46C7B;border-radius:2px;font-size:10px;font-weight:600;cursor:pointer;padding:0}#mdc-root .mdc-box.on{background:#343934;border-color:#343934;color:#fff}'
+'#mdc-root .mdc-tip{font-size:11px;color:var(--muted,#888780);text-align:center;margin:8px 0}#mdc-root .mdc-btn{width:100%;border:1px solid var(--line,#E8E8E2);background:var(--card,#fff);color:var(--text,#2C2C2A);border-radius:11px;padding:10px;font-size:12.5px;font-weight:600;cursor:pointer;margin-bottom:8px}#mdc-root .mdc-btn.primary{background:var(--teal,#0F6E56);border-color:var(--teal,#0F6E56);color:#fff}'
+'#mdc-root .mdc-ta{width:100%;height:150px;border:1px solid var(--line,#E8E8E2);border-radius:11px;padding:9px;font-size:11px;background:var(--card,#fff);color:var(--text,#2C2C2A);margin-bottom:8px}#mdc-root .mdc-err{color:var(--red,#A32D2D);font-size:11px}#mdc-root .mdc-card{background:var(--card,#fff);border:1px solid var(--line,#E8E8E2);border-radius:14px;padding:12px}'
+'#mdc-root .mdc-foot{position:sticky;bottom:0;background:var(--bg,#F7F7F3);padding-top:8px}#mdc-root .mdc-foot .mdc-btn{margin:0}'
+'#mdc-root .mdc-sum{font-size:12px;margin-bottom:8px}#mdc-root .mdc-toggles{display:flex;gap:8px;margin-bottom:10px}#mdc-root .mdc-toggles button{flex:1;border:1px solid var(--line,#E8E8E2);background:var(--card,#fff);border-radius:10px;padding:7px;font-size:11.5px;cursor:pointer}'
+'#mdc-root .mdc-empty{background:var(--tealbg,#E1F5EE);color:var(--teal,#0F6E56);border-radius:12px;padding:14px;text-align:center;font-size:12px}'
+'#mdc-root .mdc-tools{display:flex;gap:6px;margin-bottom:10px}#mdc-root .mdc-tools button{flex:1;border:1px solid #D8D4EC;background:#F5F3FF;color:#534AB7;border-radius:11px;padding:8px 3px;font-size:11px;font-weight:600;cursor:pointer}#mdc-root .mdc-tools button:active{background:#E7E3FA}'
+'#mdc-root .mdc-scaninfo{background:#E1F5EE;color:#0F6E56;border-radius:11px;padding:9px 11px;margin-bottom:9px;font-size:11.5px;line-height:1.5}'
+'#mdc-root .mdc-modrow{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:9px}#mdc-root .mdc-modrow span{font-size:10.5px;background:#F4F4F0;border-radius:7px;padding:3px 6px;color:#5F5E5A}'
+'#mdc-root .mdc-fix{cursor:pointer}#mdc-root .mdc-fix.mine{font-weight:700;color:#0F6E56;background:#E1F5EE;border-radius:4px;padding-left:3px}'
+'#mdc-root .mdc-q{background:var(--card,#fff);border:1px solid var(--line,#E8E8E2);border-radius:12px;padding:10px;margin-bottom:8px}#mdc-root .mdc-qt{font-size:11px;font-weight:700;color:var(--purple,#534AB7)}#mdc-root .mdc-qs{font-size:12px;margin:5px 0;line-height:1.5}#mdc-root .mdc-qo div{font-size:11px;color:var(--muted2,#5F5E5A);padding:2px 0}#mdc-root .mdc-qo .ok{color:var(--teal,#0F6E56);font-weight:600}#mdc-root .mdc-exp{font-size:11px;color:var(--muted2,#5F5E5A);margin-top:6px}#mdc-root .mdc-exp summary{cursor:pointer}';

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mmss(ms){var s=Math.floor(ms/60000),r=Math.floor(ms%60000/1000);return (s<10?'0':'')+s+':'+(r<10?'0':'')+r}

/* 通用解析：适配 gwy-zhenti 仓库的 frontmatter + ### 第 N 题 + <details> 答案块 */
function parseMD(txt){
 var mods=[],mreg=/^\|\s*(政治理论|常识判断|言语理解与表达|言语理解|数量关系|判断推理|资料分析)\s*\|\s*(\d+)\s*\|\s*([\d–\-]+)\s*\|/gm,m;
 while((m=mreg.exec(txt))){
  var rr=m[3].split(/[–\-]/),key={'政治理论':'politics','常识判断':'common','言语理解与表达':'verbal','言语理解':'verbal','数量关系':'math','判断推理':'judge','资料分析':'data'}[m[1]];
  if(key&&rr.length===2)mods.push([key,m[1],+rr[0],+rr[1]]);
 }
 if(!mods.length)mods=[['politics','政治理论',1,15],['common','常识判断',16,25],['verbal','言语理解',26,60],['math','数量关系',61,70],['judge','判断推理',71,100],['data','资料分析',101,120]];
 function modOf(n){for(var i=0;i<mods.length;i++)if(n>=mods[i][2]&&n<=mods[i][3])return mods[i][0];return ''}
 var parts=txt.split(/^### 第 (\d+) 题\s*$/m),qs=[];
 for(var i=1;i<parts.length;i+=2){
  var n=+parts[i],body=parts[i+1],main=body.split('<details>')[0];
  var lines=main.split(/\n/),stem=[],opts={};
  for(var j=0;j<lines.length;j++){
   var l=lines[j].trim(),om=l.match(/^([A-D])\.\s*(.*)$/);
   if(om)opts[om[1]]=om[2];else if(l)stem.push(l);
  }
  var am=body.match(/\*\*参考答案[^*]*\*\*\s*\n\s*([A-D])\b/);
  if(!opts.A||!am)continue;
  var em=body.match(/\*\*解析\*\*\s*\n([\s\S]*?)\n\s*\*\*考点\*\*/);
  qs.push({n:n,m:modOf(n),s:stem.join(' ').slice(0,420),o:['A','B','C','D'].map(function(k){return opts[k]||''}),a:am[1],e:em?em[1].replace(/\s+/g,' ').slice(0,220):''});
 }
 if(!qs.length)throw new Error('没解析出题目：请确认是「### 第 N 题」+「<details> 参考答案」格式的 Markdown');
 var nm=(txt.match(/^#\s*(.+)$/m)||[])[1]||'导入的 Markdown 试卷';
 return {name:nm.replace(/^#\s*/,''),mods:mods,qs:qs,md:txt};
}

function loadBuiltin(){
 var d=window.MDCARD_DATA;
 if(!d)return null;
 return {name:d.name,mods:d.mods,qs:d.qs,md:(window.MDPAPER_DATA&&window.MDPAPER_DATA.md)||''};
}

function stats(){
 var q=state.paper.qs,pick=state.pick,done=0,right=0,by={};
 MODS.forEach(function(k){by[k[0]]={t:0,c:0,d:0}});
 q.forEach(function(x){
  var b=by[x.m]||(by[x.m]={t:0,c:0,d:0});b.t++;
  if(pick[x.n]){done++;b.d++;if(pick[x.n]===x.a){right++;b.c++}}
 });
 return {done:done,right:right,rate:done?Math.round(right/done*100):0,by:by,total:q.length};
}

function render(){
 var root=document.getElementById('mdc-root');if(!root)return;
 var p=state.paper,st=stats(),q=p.qs;
 var h='<div class="mdc-wrap">';
 h+='<div class="mdc-head"><div><b v>📝 Markdown 答题卡</b><div class="mdc-sub">'+esc(p.name)+' · '+q.length+' 题</div></div><button class="mdc-x" id="mdc-close">✕</button></div>';
 h+='<div class="mdc-bar"><span>已答 <b>'+st.done+'</b>/'+st.total+'</span><span>答对 <b>'+st.right+'</b></span><span>正确率 <b>'+st.rate+'%</b></span><span>用时 <b id="mdc-elapsed">'+mmss(state.elapsed)+'</b></span></div>';
 h+='<div class="mdc-tools"><button id="mdc-print-paper">📄 打印试卷 / 导出PDF</button><button id="mdc-print-card">🗂 打印答题卡 / 导出PDF</button><button id="mdc-scan">📷 拍照识别</button></div>';
 h+='<input type="file" id="mdc-file" accept="image/*" capture="environment" style="display:none">';
 h+='<div class="mdc-tabs"><button class="'+(state.tab==='card'?'on':'')+'" id="mdc-tab-card">答题卡</button><button class="'+(state.tab==='check'?'on':'')+'" id="mdc-tab-check">核对 / 解析</button><button class="'+(state.tab==='import'?'on':'')+'" id="mdc-tab-import">换卷 / 导入 MD</button></div>';
 if(state.tab==='card'){
  if(!q.length)h+='<div class="mdc-empty">本卷为「全文打印版」（如申论或非选择题卷），点上方「📄 打印试卷 / 导出PDF」使用；涂卡判分请选行测卷。</div>';
  for(var start=1;start<=q.length;start+=20){
   var end=Math.min(start+19,q.length);
   h+='<div class="mdc-row"><div class="mdc-nums">';
   for(var g=0;g<4;g++){h+='<div class="mdc-grp">';for(var c=0;c<5;c++){var n=start+g*5+c;if(n<=end)h+='<span>'+n+'</span>'}h+='</div>'}
   h+='</div>';
   ['A','B','C','D'].forEach(function(L){
    h+='<div class="mdc-opts">';
    for(var g=0;g<4;g++){h+='<div class="mdc-grp">';for(var c=0;c<5;c++){var n=start+g*5+c;if(n<=end){
     var on=state.pick[n]===L;
     h+='<button class="mdc-box'+(on?' on':'')+'" data-n="'+n+'" data-l="'+L+'">'+L+'</button>'
    }}h+='</div>'}
    h+='</div>';
   });
   h+='</div>';
  }
  h+='<div class="mdc-tip">点矩形信息点填涂；再点同一格取消。按陕西行测 20 题一行 / 4组×5题 近似排布。</div>';
 }else if(state.tab==='check'){
  state.showAll=state.showAll||false;
  var wrong=q.filter(function(x){return state.pick[x.n]&&state.pick[x.n]!==x.a});
  if(state.scanInfo)h+='<div class="mdc-scaninfo">'+esc(state.scanInfo)+'</div>';
  h+='<div class="mdc-modrow">'+MODS.map(function(k){var b=st.by[k[0]];return b&&b.t?'<span>'+k[1]+' '+b.c+'/'+b.t+'</span>':''}).join('')+'</div>';
  h+='<div class="mdc-sum">'+(st.done<st.total?'还有 '+(st.total-st.done)+' 题未答。':'全部已答。')+' 错题 <b>'+wrong.length+'</b> 道'+(state.showAll?'（显示全部 '+q.length+' 题）':'（仅显示错题）')+'</div>';
  h+='<div class="mdc-toggles"><button id="mdc-all">'+(state.showAll?'只看错题':'看全部题')+'</button><button id="mdc-clear">清空填涂</button></div>';
  var list=state.showAll?q:wrong;
  if(!list.length)h+='<div class="mdc-empty">目前没有错题，先去答题卡填涂吧 ✅</div>';
  list.forEach(function(x){
   h+='<div class="mdc-q"><div class="mdc-qt">第 '+x.n+' 题 · '+esc((MODS.filter(function(m){return m[0]===x.m})[0]||['','其他'])[1])+' · 你选 '+(state.pick[x.n]||'未答')+' / 正确 <b>'+x.a+'</b></div>';
   h+='<div class="mdc-qs">'+esc(x.s)+'</div>';
   h+='<div class="mdc-qo">'+x.o.map(function(o,i){var L='ABCD'[i];return '<div class="mdc-fix'+(L===x.a?' ok':'')+(state.pick[x.n]===L?' mine':'')+'" data-fix-n="'+x.n+'" data-fix-l="'+L+'">'+L+'. '+esc(o)+'</div>'}).join('')+'</div>';
   if(x.e)h+='<details class="mdc-exp"><summary>看解析</summary>'+esc(x.e)+'</details>';
   h+='</div>';
  });
 }else{
  h+='<div class="mdc-card"><div class="mdc-tip" style="margin-top:0">选年份/卷种载入真题（首次需联网下载，之后本地缓存）；也可粘贴任意 gwy-zhenti Markdown 解析。</div>';
  var cat=window.MDPAPER_CATALOG||[];
  h+='<select id="mdc-catalog" style="width:100%;border:1px solid var(--line,#E8E8E2);border-radius:10px;padding:9px;font-size:12px;background:var(--card,#fff);color:var(--text,#2C2C2A);margin-bottom:8px">';
  cat.forEach(function(c,i){h+='<option value="'+i+'"'+(c.builtin?' selected':'')+'>'+esc(c.label)+'</option>'});
  h+='</select><button class="mdc-btn primary" id="mdc-cat-load">载入所选试卷</button>';
  h+='<div id="mdc-cat-msg" class="mdc-tip"></div>';
  h+='<textarea id="mdc-md" class="mdc-ta" placeholder="或粘贴 Markdown 试卷全文…"></textarea>';
  h+='<button class="mdc-btn" id="mdc-parse">解析并生成答题卡</button><div id="mdc-err" class="mdc-err"></div></div>';
 }
 h+='<div class="mdc-foot"><button class="mdc-btn" id="mdc-save">写入「记卷」</button></div>';
 h+='</div>';
 root.innerHTML=h;
 root.querySelector('#mdc-close').onclick=close;
 root.querySelector('#mdc-tab-card').onclick=function(){state.tab='card';render()};
 root.querySelector('#mdc-tab-check').onclick=function(){state.tab='check';render()};
 root.querySelector('#mdc-tab-import').onclick=function(){state.tab='import';render()};
 root.querySelectorAll('.mdc-box').forEach(function(b){b.onclick=function(){
  var n=+b.getAttribute('data-n'),L=b.getAttribute('data-l');
  state.pick[n]=state.pick[n]===L?null:L;render();
 }});
 if(state.tab==='check'){
  root.querySelector('#mdc-all').onclick=function(){state.showAll=!state.showAll;render()};
  root.querySelector('#mdc-clear').onclick=function(){if(confirm('清空全部填涂？')){state.pick={};render()}};
  root.querySelectorAll('.mdc-fix').forEach(function(el){el.onclick=function(){
   var n=+el.getAttribute('data-fix-n'),L=el.getAttribute('data-fix-l');
   state.pick[n]=state.pick[n]===L?null:L;render();
  }});
 }
 if(state.tab==='import'){
  root.querySelector('#mdc-cat-load').onclick=function(){
   var cat=window.MDPAPER_CATALOG||[],c=cat[+root.querySelector('#mdc-catalog').value],msg=root.querySelector('#mdc-cat-msg');
   if(!c)return;
   msg.style.color='#0F6E56';
   function apply(txt){
    var p=null;try{p=parseMD(txt)}catch(e){}
    if(!p||!p.qs.length)p={name:c.label,mods:[],qs:[],md:txt};
    else{p.md=txt;p.name=c.label}
    setPaper(p);
    var m2=root.querySelector('#mdc-cat-msg');if(m2){m2.style.color='#0F6E56';
     m2.textContent=p.qs.length?('✅ 已载入：'+c.label+'（'+p.qs.length+' 题，可涂卡判分）'):('✅ 已载入：'+c.label+'（全文打印版，申论/非选择题不涂卡）')}
   }
   if(c.builtin){setPaper(loadBuiltin());var mb=root.querySelector('#mdc-cat-msg');if(mb){mb.style.color='#0F6E56';mb.textContent='✅ 已载入内置真题（含 29 张图表）'}return}
   var bank=window.MDPAPER_BANK||{},key='kg_mdpaper_'+c.id,cached='';
   if(bank[c.id])cached=bank[c.id];
   else try{cached=localStorage.getItem(key)||''}catch(e){}
   if(cached.length>10000){apply(cached);return}
   msg.style.color='#534AB7';msg.textContent='正在联网下载 '+c.label+' …';
   fetch('https://raw.githubusercontent.com/BoGong2000/gwy-zhenti/main/'+encodeURI(c.path))
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text()})
    .then(function(txt){try{localStorage.setItem(key,txt)}catch(e){}apply(txt)})
    .catch(function(e){msg.style.color='#A32D2D';msg.textContent='❌ 下载失败：'+e.message+'（可粘贴 Markdown 导入）';CTX.toast('试卷载入失败：'+e.message)});
  };
  root.querySelector('#mdc-parse').onclick=function(){
   try{setPaper(parseMD(root.querySelector('#mdc-md').value))}
   catch(e){root.querySelector('#mdc-err').textContent=e.message}
  };
 }
 root.querySelector('#mdc-print-paper').onclick=function(){
  if(!window.MDPAPER){CTX.toast('请刷新页面加载打印模块');return}
  var md=state.paper.md||(window.MDPAPER_DATA&&window.MDPAPER_DATA.md)||'';
  MDPAPER.preview(MDPAPER.paperHTML(md,state.paper.name),state.paper.name,CTX.toast,true);
 };
 root.querySelector('#mdc-print-card').onclick=function(){
  if(!window.MDPAPER){CTX.toast('请刷新页面加载打印模块');return}
  MDPAPER.preview(MDPAPER.cardHTML(),'公务员录用考试通用答题卡',CTX.toast);
 };
 root.querySelector('#mdc-scan').onclick=function(){root.querySelector('#mdc-file').click()};
 root.querySelector('#mdc-file').onchange=function(e){
  var f=e.target.files&&e.target.files[0];if(!f)return;
  if(!window.MDPAPER){CTX.toast('请刷新页面加载识别模块');return}
  var img=new Image(),url=URL.createObjectURL(f);
  img.onload=function(){
   try{
    var qs=state.paper.qs,maxN=0;qs.forEach(function(x){if(x.n>maxN)maxN=x.n});
    var r=MDPAPER.recognize(img,maxN);
    if(!r.ok){CTX.toast(r.err);return}
    state.pick={};var picked=0;
    qs.forEach(function(x){if(r.pick[x.n]){state.pick[x.n]=r.pick[x.n];picked++}});
    state.scanInfo='📷 拍照识别完成：识别 '+picked+' 题，未识别 '+(maxN-picked)+' 题（未识别按未作答计）。下方仅列错题，点「看全部题」可逐题核对改选，确认后点「写入记卷」。';
    state.tab='check';state.showAll=false;render();
    CTX.toast('识别 '+picked+' 题，请核对后写入记卷');
   }catch(err){CTX.toast('识别失败：'+err.message)}
   finally{URL.revokeObjectURL(url)}
  };
  img.onerror=function(){URL.revokeObjectURL(url);CTX.toast('图片读取失败')};
  img.src=url;
 };
 root.querySelector('#mdc-save').onclick=savePaper;
}

function setPaper(p){
 if(!p){CTX.toast('没有内置试卷数据');return}
 var prevTab=state&&state.tab;
 state={paper:p,pick:{},tab:prevTab||'card',showAll:false,elapsed:0,scanInfo:''};
 startAt=Date.now();clearInterval(timer);
 timer=setInterval(function(){if(state){state.elapsed=Date.now()-startAt;var b=document.getElementById('mdc-elapsed');if(b)b.textContent=mmss(state.elapsed)}},1000);
 render();
}

function savePaper(){
 var st=stats(),p=state.paper,q=p.qs,ST=CTX.ST;
 var mods={},planTime={'politics':15,'common':10,'verbal':27,'math':8,'judge':35,'data':25};
 MODS.forEach(function(k){
  var b=st.by[k[0]];if(!b||!b.t)return;
  mods[k[0]]={total:b.t,correct:b.c,time:b.d?Math.max(1,Math.round(state.elapsed/60000*b.d/st.done)):null,planTime:planTime[k[0]]||null,planCorrect:null,planRate:null,subs:{}};
 });
 var rec={id:'md_'+Date.now(),type:'xingce',date:CTX.date,name:p.name,source:'Markdown答题卡',
  score:Math.round(st.rate),modules:mods,shenlun:{},
  date:CTX.date,
  note:'Markdown答题卡自动判分：已答 '+st.done+'/'+st.total+'，正确 '+st.right+'，用时 '+mmss(state.elapsed)+'。总分=已答正确率；模块分母含未作答题。',
  tier:String(ST.tier||'70')};
 ST.papers.push(rec);CTX.save();CTX.toast('已写入「记卷」：'+st.right+'/'+st.total+'（'+st.rate+'%）');
 close();CTX.go('analysis');
}

function close(){
 clearInterval(timer);timer=null;state=null;
 var r=document.getElementById('mdc-root');if(r)r.parentNode.removeChild(r);
}

function open(ST,save,toast,go,dateStr){
 CTX={ST:ST,save:save,toast:toast,go:go,date:dateStr||new Date().toISOString().slice(0,10)};
 if(!document.getElementById('mdc-style')){
  var s=document.createElement('style');s.id='mdc-style';s.textContent=CSS;document.head.appendChild(s);
 }
 if(document.getElementById('mdc-root'))close();
 var d=document.createElement('div');d.id='mdc-root';d.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(34,40,36,.45);display:flex;align-items:center;justify-content:center;padding:12px';
 document.body.appendChild(d);
 setPaper(loadBuiltin());
}

window.MDCARD={open:open,parse:parseMD};
})();
