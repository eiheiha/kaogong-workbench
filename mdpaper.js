/* 打印试卷 + 通用A4答题卡 + 拍照识别涂卡 → 判分分析。独立模块，不触碰原打印代码。 */
(function(){
/* 统一坐标（mm，A4 210×297）：打印与识别共用同一套常量，保证严格对齐
   v277 按官方《公务员考试答题卡》样张重排：1–140题、7行×4组×5题、粉红线框、右侧定位条 */
var CARD={W:210,H:297,mark:6,marks:[[2,3],[202,3],[2,288],[202,288]],
 top:91.49,rowH:26.84,numH:5.73,optH:4.59,left:8.90,grpW:48.03,slotW:7.65,boxW:5.2,boxH:4.59,rows:7,perRow:20};
var SCALE=4; /* 识别标准画布 840×1188 px */
function boxCenter(n,li){
 var row=Math.floor((n-1)/CARD.perRow),col=(n-1)%CARD.perRow;
 var grp=Math.floor(col/5),inG=col%5;
 return [CARD.left+grp*CARD.grpW+inG*CARD.slotW+CARD.slotW/2,
         CARD.top+row*CARD.rowH+CARD.numH+li*CARD.optH+CARD.optH/2];
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

/* ---------- 1. Markdown 真题 → A4 试卷（隐藏答案与解析） ---------- */
function mdToPaper(md,title){
 var s=String(md||'').replace(/\r\n/g,'\n');
 s=s.replace(/^---\n[\s\S]*?\n---\n/,'');
 s=s.replace(/<!-- gwy:overview:start -->[\s\S]*?<!-- gwy:overview:end -->/g,'');
 s=s.replace(/<details>[\s\S]*?<\/details>/g,'');
 s=s.replace(/^>\s*候选采集稿.*$/gm,'');
 var lines=s.split('\n'),out=[],inQ=false,cur=null,titleLine=title||'',skip=false;
 function fmt(t){
  var x=esc(t);
  x=x.replace(/&lt;ins&gt;((?:&amp;nbsp;|&nbsp;|\s| )+)&lt;\/ins&gt;/g,'<span class="blank"></span>');
  x=x.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
  return x;
 }
 function flush(){if(cur){out.push('<div class="q"><div class="qn">'+cur.n+'.</div><div class="qb">'+cur.body.join('')+'</div></div>');cur=null}}
 for(var i=0;i<lines.length;i++){
  var l=lines[i].trim();if(!l)continue;
  if(/^#\s+/.test(l)){titleLine=titleLine||l.replace(/^#\s+/,'');continue}
  if(/^##\s+题型与作答说明/.test(l)){skip=true;continue}
  if(skip){if(/^##\s+/.test(l)){skip=false}else continue}
  if(/^##\s+题目\s*$/.test(l)){flush();inQ=false;continue}
  if(/^##\s+材料\s*\d+/.test(l)){flush();inQ=false;out.push('<div class="mat">'+esc(l.replace(/^##\s+/,''))+'</div>');continue}
  if(/^##\s+/.test(l)){flush();inQ=false;out.push('<div class="sec">'+esc(l.replace(/^##\s+/,''))+'</div>');continue}
  var qm=l.match(/^###\s+第\s*(\d+)\s*题/);
  if(qm){flush();inQ=true;cur={n:+qm[1],body:[]};continue}
  var im=l.match(/^!\[[^\]]*\]\(([^)]+)\)$/);
  if(im){
   var fn=im[1].split('/').pop(),src=(window.MDPAPER_IMG||{})[fn];
   var html=src?'<img class="fig" src="'+src+'">':'<div class="figmiss">[图表见原题库，可在线下载该卷后重试]</div>';
   if(cur)cur.body.push(html);else out.push(html);
   continue;
  }
  if(/^\|/.test(l)){
   var tb=[],j=i;
   while(j<lines.length&&/^\|/.test(lines[j].trim())){tb.push(lines[j].trim());j++}
   i=j-1;
   var rows=tb.filter(function(r){return !/^\|[\s\-:|]+\|$/.test(r)}).map(function(r){
    return '<tr>'+r.replace(/^\||\|$/g,'').split('|').map(function(c){return '<td>'+fmt(c.trim())+'</td>'}).join('')+'</tr>';
   });
   var tbl='<table class="tab">'+rows.join('')+'</table>';
   if(cur)cur.body.push(tbl);else out.push(tbl);
   continue;
  }
  var om=l.match(/^([A-D])[\.、]\s*(.*)$/);
  if(om&&inQ&&cur){cur.body.push('<div class="opt"><b>'+om[1]+'.</b> '+fmt(om[2])+'</div>');continue}
  var p='<p>'+fmt(l)+'</p>';
  if(cur)cur.body.push(p);else out.push(p);
 }
 flush();
 return {title:titleLine,html:out.join('')};
}
var BAR_CSS='';
function paperHTML(md,title){
 var r=mdToPaper(md,title);
 return '<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>'+esc(r.title)+'</title><style>'
 +'@page{size:A4;margin:14mm 13mm 13mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.62 "SimSun","Songti SC",serif;color:#111;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+BAR_CSS
 +'.hd{text-align:center;border-bottom:2px solid #222;padding-bottom:7px;margin-bottom:10px}.hd h1{font-size:15pt;margin:0 0 4px;letter-spacing:1px}.hd .sub{font-size:8.5pt;color:#555}'
 +'.notice{font-size:8.5pt;color:#444;border:1px solid #ccc;padding:6px 9px;margin-bottom:12px;line-height:1.5}'
 +'.sec{font-size:12pt;font-weight:700;border-left:4px solid #333;padding-left:8px;margin:14px 0 8px;break-after:avoid}'
 +'.mat{font-size:9.2pt;color:#333;background:#fafafa;border:1px solid #e2e2e2;padding:6px 9px;margin:8px 0;break-inside:avoid}'
 +'.q{display:flex;gap:6px;margin:0 0 9px;break-inside:avoid;page-break-inside:avoid}.qn{font-weight:700;min-width:24px}.qb{flex:1}'
 +'.blank{display:inline-block;border-bottom:1px solid #333;min-width:24px;height:1em;vertical-align:-.15em}'
 +'.tab{border-collapse:collapse;width:100%;font-size:9pt;margin:5px 0}.tab td{border:1px solid #888;padding:3px 6px}'
 +'.qb p{margin:0 0 3px}.opt{margin:1px 0 1px 10px}.fig{display:block;max-width:100%;margin:5px auto}.figmiss{font-size:8.5pt;color:#888;text-align:center;border:1px dashed #bbb;padding:8px;margin:4px 0}'
 +'</style></head><body><div class="hd"><h1>'+esc(r.title)+'</h1><div class="sub">姓名 ____________　准考证号 ____________________　考场纪律：独立作答，限时训练</div></div>'
 +'<div class="notice"><b>注意事项：</b>1. 本试卷仅用于限时刷题训练，答案与解析已隐去；2. 用 2B 铅笔在配套《通用答题卡》上填涂，不要直接在试卷上作答；3. 到点立即停笔，对答案后把错题错因写进错题本。</div>'
 +r.html+'</body></html>';
}

/* ---------- 2. 官方版 A4 行测答题卡（1–140 题，按样张重排；坐标与识别严格一致） ---------- */
function cardHTML(){
 var c=CARD,pos=function(x,y){return 'left:'+x+'mm;top:'+y+'mm'};
 var h='<div class="sheet">';
 c.marks.forEach(function(m){h+='<div class="mk" style="'+pos(m[0],m[1])+'"></div>'});
 h+='<div class="ttl" style="left:10mm;top:5.5mm">公务员考试答题卡</div>';
 h+='<div class="nm" style="left:10mm;top:21mm">姓 名：<span class="ul"></span></div>';
 h+='<div class="notice"><div class="nh">注 意 事 项</div>'
  +'<div class="nt">1. 用蓝、黑墨水笔分别在“姓名”，“准考证号”栏填写自己的姓名和准考证号。</div>'
  +'<div class="nt">2. 用2B铅笔按“涂写要求”涂写“准考证号”栏及各题的所选项（其它项不得作任何记号）。黑度以盖住框内字母或数字为准。</div>'
  +'<div class="nt">3. 修改时用塑料橡皮擦干净！必须保持卷面整洁！</div>'
  +'<div class="nt">4. 禁止折叠！</div></div>';
 h+='<div class="zkz"><div class="zh">准 考 证 号</div>';
 for(var k=0;k<10;k++)h+='<div class="zcell" style="left:'+(k*7.16)+'mm;top:7.5mm"></div>';
 for(var d=0;d<10;d++)for(var k2=0;k2<10;k2++)
  h+='<div class="znum" style="left:'+(k2*7.16)+'mm;top:'+(19.1+d*4.03)+'mm">['+d+']</div>';
 h+='</div>';
 h+='<div class="req"><span class="rl">涂写要求</span><span class="rc">正确填涂</span><span class="fill"></span>'
  +'<span class="rc">错误填涂</span><span class="bad">×</span><span class="bad">▽</span><span class="bad half"><i></i></span></div>';
 /* 右侧读卡机定位条：与官方样张一致，避开四角黑块 */
 for(var b=0;b<32;b++)h+='<div class="bar" style="left:194mm;top:'+(38.2+b*7.7)+'mm"></div>';
 h+='<div class="mainbox"></div>';
 for(var row=0;row<c.rows;row++){
  var start=row*c.perRow+1;
  for(var col=0;col<c.perRow;col++){
   var n=start+col,grp=Math.floor(col/5),inG=col%5;
   var cx=c.left+grp*c.grpW+inG*c.slotW+c.slotW/2;
   h+='<div class="num" style="left:'+(cx-2.2)+'mm;top:'+(c.top+row*c.rowH)+'mm">'+n+'</div>';
   for(var li=0;li<4;li++){
    var cy=c.top+row*c.rowH+c.numH+li*c.optH;
    h+='<div class="box" style="left:'+(cx-c.boxW/2)+'mm;top:'+cy+'mm">['+"ABCD"[li]+']</div>';
   }
  }
 }
 h+='<div class="bline"></div><div class="nofold">禁 止 折 叠</div>'
  +'<div class="cross" style="left:17mm;top:291mm">+</div><div class="cross" style="left:180mm;top:291mm">+</div>';
 h+='</div>';
 return '<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>公务员考试答题卡</title><style>'
 +'@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;width:210mm;height:297mm;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+BAR_CSS
 +'.sheet{position:relative;width:210mm;height:297mm;background:#fff;overflow:hidden;font-family:"SimSun","Songti SC",serif;color:#1a1a1a}'
 +'.mk{position:absolute;width:6mm;height:6mm;background:#111}'
 +'.ttl{position:absolute;width:190mm;text-align:center;font:700 17pt/1.3 "SimSun",serif;letter-spacing:2px;color:#111}'
 +'.nm{position:absolute;width:96mm;font:700 11.5pt/1.3 "SimSun",serif;letter-spacing:1px}'
 +'.ul{display:inline-block;width:62mm;border-bottom:.25mm solid #E23E74;height:3.6mm;vertical-align:-.6mm}'
 +'.notice{position:absolute;left:7.8mm;top:27.1mm;width:103.8mm;height:41.5mm;border:.3mm solid #E23E74;color:#222}'
 +'.nh{text-align:center;font:700 10pt/7mm "SimSun",serif;letter-spacing:2px}'
 +'.nt{font:9pt/1.5 "SimSun",serif;padding:0 2.5mm;margin:0 0 .6mm;text-align:justify}'
 +'.zkz{position:absolute;left:118.6mm;top:21mm;width:71.6mm;height:62.7mm;border:.3mm solid #E23E74}'
 +'.zh{text-align:center;font:700 10pt/7.5mm "SimSun",serif;letter-spacing:3px;border-bottom:.3mm solid #E23E74}'
 +'.zcell{position:absolute;width:7.16mm;height:9.7mm;border-right:.25mm solid #E23E74;border-bottom:.3mm solid #E23E74}'
 +'.znum{position:absolute;width:7.16mm;text-align:center;font:400 7pt/4.03mm "SimSun",serif;color:#E23E74}'
 +'.req{position:absolute;left:10.1mm;top:70.1mm;width:101.5mm;height:13.6mm;border:.3mm solid #E23E74;display:flex;align-items:center;gap:2.2mm;padding:0 2.5mm;font:8.5pt/1 "SimSun",serif;color:#1a1a1a}'
 +'.rl{font-weight:700;margin-right:1mm}.rc{margin-left:1.2mm}'
 +'.fill{display:inline-block;width:3.4mm;height:3.2mm;background:#111}'
 +'.bad{font:8pt/3.4mm "SimSun",serif;border:.2mm solid #555;width:3.4mm;height:3.4mm;text-align:center;color:#333}'
 +'.bad.half{position:relative}.bad.half i{position:absolute;left:0;top:0;width:50%;height:100%;background:#111}'
 +'.bar{position:absolute;width:5mm;height:2.5mm;background:#111}'
 +'.mainbox{position:absolute;left:7.8mm;top:90.34mm;width:182.4mm;height:189.26mm;border:.35mm solid #E23E74}'
 +'.num{position:absolute;width:4.4mm;text-align:center;font:400 9.5pt/5.73mm "SimSun",serif;color:#1a1a1a}'
 +'.box{position:absolute;width:5.2mm;height:4.59mm;text-align:center;font:400 9pt/4.59mm "SimSun",serif;color:#E23E74}'
 +'.bline{position:absolute;left:12mm;top:282.7mm;width:178mm;height:1.8mm;background:#111}'
 +'.nofold{position:absolute;left:10mm;top:288mm;width:190mm;text-align:center;font:700 10pt/1.3 "SimSun",serif;letter-spacing:2px}'
 +'.cross{position:absolute;font:400 9pt/4mm "SimSun",serif;color:#111}'
 +'</style></head><body>'+h+'</body></html>';
}
/* 同页全屏预览：自带返回键与导出 PDF，不新开窗口，手机返回键不会退出 APP */
function preview(html,name,toast,pad){
 var old=document.getElementById('mdp-preview');if(old)old.remove();
 var tip=toast||function(){};
 var box=document.createElement('div');box.id='mdp-preview';
 box.style.cssText='position:fixed;inset:0;z-index:99999;background:#F5F3FF;display:flex;flex-direction:column';
 box.innerHTML='<div id="mdp-bar" style="flex:none;background:#F5F3FF;border-bottom:1px solid #D8D4EC;padding:calc(env(safe-area-inset-top,0px) + 9px) 10px 9px;display:flex;gap:6px;align-items:center;font:12px/1.3 \"Microsoft YaHei\",sans-serif;color:#534AB7">'
  +'<button id="mdp-back" style="border:1px solid #D8D4EC;background:#fff;color:#534AB7;border-radius:9px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;flex:none">← 返回</button>'
  +'<b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px">🖨 '+esc(name||'A4 打印页')+'</b>'
  +'<button id="mdp-pdf" style="border:1px solid #534AB7;background:#534AB7;color:#fff;border-radius:9px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;flex:none">📥 导出 PDF</button>'
  +'</div><div id="mdp-tip" style="flex:none;background:#fff;border-bottom:1px solid #E8E8E2;padding:6px 10px;font:10.5px/1.4 \"Microsoft YaHei\",sans-serif;color:#6B6B7B">A4 版式已按 100% 排好；点「导出 PDF」保存后可直接打印。</div>'
  +'<div id="mdp-prog" style="display:none;flex:none;height:4px;background:#E8E8E2"><div id="mdp-progbar" style="height:100%;width:0;background:#534AB7;transition:width .3s"></div></div>'
  +'<iframe id="mdp-frame" title="A4预览" style="flex:1;width:100%;border:0;background:#fff"></iframe>';
 document.body.appendChild(box);
 function back(){document.removeEventListener('keydown',onKey);clearInterval(pg);box.remove()}
 function onKey(e){if(e.key==='Escape')back()}
 document.addEventListener('keydown',onKey);
 var pg=null;
 box.querySelector('#mdp-back').onclick=back;
 box.querySelector('#mdp-pdf').onclick=function(){
  var btn=box.querySelector('#mdp-pdf'),tipEl=box.querySelector('#mdp-tip'),pr=box.querySelector('#mdp-prog'),bar=box.querySelector('#mdp-progbar');
  var pct=0;pr.style.display='';bar.style.width='0%';
  tipEl.style.background='#EEEDFE';tipEl.style.color='#534AB7';tipEl.style.fontWeight='600';
  tipEl.textContent='⏳ 正在生成「'+(name||'打印页')+'」PDF…请勿退出，约需 10 秒';
  clearInterval(pg);pg=setInterval(function(){pct=Math.min(90,pct+7);bar.style.width=pct+'%'},350);
  btn.disabled=true;btn.textContent='生成中…';
  exportPDF(html,String(name||'打印页').replace(/[\\/:*?"<>|]/g,''),!!pad)
   .then(function(r){
    clearInterval(pg);bar.style.width='100%';setTimeout(function(){pr.style.display='none'},600);
    btn.disabled=false;btn.textContent='📥 导出 PDF';
    tipEl.style.background='#E1F5EE';tipEl.style.color='#0F6E56';
    tipEl.textContent='✅ 已导出「'+String(name||'打印页')+'」PDF（'+r.pages+' 页）→ 文件管理 / Download / 考公罗盘';
    tip('已导出 PDF：'+r.pages+' 页');
   })
   .catch(function(e){
    clearInterval(pg);pr.style.display='none';
    btn.disabled=false;btn.textContent='📥 导出 PDF';
    tipEl.style.background='#FCE8E6';tipEl.style.color='#A32D2D';
    tipEl.textContent='❌ 导出失败：'+e.message+'（请重试或换用电脑端）';
    tip('导出失败：'+e.message);
   });
 };
 box.querySelector('#mdp-frame').srcdoc=html;
 return true;
}
function openPrintDoc(html,title){return preview(html,title)}
/* v275：优先矢量 PDF（复用 app.js 的 pdf-lib + DroidSans 引擎），文字可选中、无截图噪点；
   清晰度与打印机测试页同级。旧截图版仅作降级备用。 */
function exportPDF(html,name,pad){
 var vec=window.KG_VECTOR_PDF;
 if(vec&&vec.renderPapers)return exportPDFVector(html,name,pad,vec);
 return exportPDFRaster(html,name,pad);
}
function paginateA4(fr,pad){
 var doc=fr.contentDocument;
 var mt=pad?Math.round(14/25.4*96):0,mb=pad?Math.round(13/25.4*96):0,mx=pad?Math.round(13/25.4*96):0;
 var avail=1123-mt-mb;
 var nodes=Array.prototype.filter.call(doc.body.childNodes,function(n){return n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.nodeName)});
 /* 固定 A4 单页答题卡：坐标严格不变 */
 if(!pad&&nodes.length===1&&/sheet/.test(nodes[0].className||'')){
  var one=doc.createElement('div');one.className='paper';
  one.style.cssText='position:relative;width:794px;height:1123px;box-sizing:border-box;overflow:hidden;background:#fff';
  one.appendChild(nodes[0].cloneNode(true));
  doc.body.innerHTML='';doc.body.style.cssText='margin:0;padding:0;width:794px;background:#fff';
  doc.body.appendChild(one);
  return [one];
 }
 var groups=[],cur=[],pageTop=mt;
 nodes.forEach(function(el){
  var r=el.getBoundingClientRect();if(!r.height)return;
  if(cur.length&&r.bottom-pageTop>avail+1){groups.push(cur);cur=[];pageTop=r.top}
  cur.push(el);
 });
 if(cur.length)groups.push(cur);
 if(!groups.length)groups.push([]);
 var papers=groups.map(function(g){
  var p=doc.createElement('div');p.className='paper';
  p.style.cssText='position:relative;width:794px;height:1123px;box-sizing:border-box;overflow:hidden;background:#fff;padding:'+mt+'px '+mx+'px '+mb+'px';
  g.forEach(function(el){
   var c=el.cloneNode(true),h=el.getBoundingClientRect().height;
   if(h>avail){var sc=Math.max(.55,avail/h);c.style.zoom=sc}
   p.appendChild(c);
  });
  return p;
 });
 /* 必须挂进 DOM，矢量引擎要用真实 getBoundingClientRect 坐标 */
 doc.body.innerHTML='';doc.body.style.cssText='margin:0;padding:0;width:794px;background:#fff';
 papers.forEach(function(p){doc.body.appendChild(p)});
 return papers;
}
function exportPDFVector(html,name,pad,vec){
 return new Promise(function(res,rej){
  var fr=document.createElement('iframe');
  fr.style.cssText='position:fixed;left:-99999px;top:0;width:794px;height:1123px;border:0';
  var mt=pad?Math.round(14/25.4*96):0,mb=pad?Math.round(13/25.4*96):0,mx=pad?Math.round(13/25.4*96):0;
  var ov='<style id="mdp-vec-override">html,body{margin:0!important;width:794px!important;min-height:0!important;background:#fff!important}'
   +'body{padding:'+mt+'px '+mx+'px '+mb+'px!important;overflow:visible!important}</style>';
  fr.srcdoc=String(html).replace(/<\/head>/i,ov+'</head>');
  var tm=setTimeout(function(){try{fr.remove()}catch(e){};rej(new Error('矢量 PDF 渲染超时'))},120000);
  fr.onload=function(){setTimeout(function(){
   try{
    var papers=paginateA4(fr,pad),win=fr.contentWindow;
    vec.renderPapers(papers,win,null,{font:'simsun'}).then(function(r){
     return Promise.resolve(vec.deliver(r.blob,name+'.pdf')).then(function(){return r});
    }).then(function(r){clearTimeout(tm);fr.remove();res(r)})
      .catch(function(e){clearTimeout(tm);try{fr.remove()}catch(x){};rej(e)});
   }catch(e){clearTimeout(tm);try{fr.remove()}catch(x){};rej(e)}
  },220)};
  fr.onerror=function(){clearTimeout(tm);fr.remove();rej(new Error('打印页加载失败'))};
  document.body.appendChild(fr);
 });
}
/* 降级：隐藏 iframe 按 A4 高度分片截图 → jsPDF 逐页 → 走 APP 的 deliverBlob 落地 */
function exportPDFRaster(html,name,pad){
 function load(src,chk){return new Promise(function(res,rej){
  if(chk())return res();
  var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=function(){rej(new Error('加载 '+src+' 失败'))};document.head.appendChild(s);
 })}
 return load('vendor/html2canvas.min.js',function(){return !!window.html2canvas})
 .then(function(){return load('vendor/jspdf.umd.min.js',function(){return !!(window.jspdf&&window.jspdf.jsPDF)})})
 .then(function(){
  return new Promise(function(res,rej){
   var S=1.25,cw=pad?Math.round(794-2*13/25.4*96):794;
   var fr=document.createElement('iframe');
   fr.style.cssText='position:fixed;left:-99999px;top:0;width:'+cw+'px;height:1123px;border:0';
   fr.srcdoc=html;
   fr.onload=function(){setTimeout(function(){
    try{
     var doc=fr.contentDocument,bar=doc.querySelector('.bar');if(bar)bar.remove();
     return window.html2canvas(doc.body,{scale:S,useCORS:true,backgroundColor:'#fff',width:cw,windowWidth:cw})
     .then(function(cv){
      var pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
      var pageW=Math.round(794*S),pageH=Math.round(1123*S);
      var marX=pad?Math.round(13/25.4*96*S):0,marY=pad?Math.round(14/25.4*96*S):0;
      var seg=pageH-2*marY,off=0,first=true;
      while(off<cv.height){
       var sh=Math.min(seg,cv.height-off),pc=document.createElement('canvas');
       pc.width=pageW;pc.height=pageH;
       var ctx=pc.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,pageW,pageH);
       ctx.drawImage(cv,0,off,cv.width,sh,marX,marY,cv.width,sh);
       if(!first)pdf.addPage();first=false;
       pdf.addImage(pc.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297);
       off+=sh;
      }
      var blob=pdf.output('blob');
      if(typeof deliverBlob==='function')deliverBlob(blob,name+'.pdf','application/pdf');
      else{var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
      fr.remove();res({pages:pdf.getNumberOfPages()});
     }).catch(function(e){fr.remove();rej(e)});
    }catch(e){fr.remove();rej(e)}
   },300)};
   fr.onerror=function(){fr.remove();rej(new Error('打印页加载失败'))};
   document.body.appendChild(fr);
  });
 });
}

/* ---------- 3. 拍照识别：四角定位 → 透视校正 → 网格采样 ---------- */
function grayOf(img){
 var w=Math.min(1200,Math.max(600,img.width||800)),sc=w/img.width,h=Math.round(img.height*sc);
 var cv=document.createElement('canvas');cv.width=w;cv.height=h;
 var ctx=cv.getContext('2d');ctx.drawImage(img,0,0,w,h);
 var d=ctx.getImageData(0,0,w,h).data,g=new Uint8ClampedArray(w*h);
 for(var i=0,p=0;i<d.length;i+=4,p++)g[p]=(d[i]*299+d[i+1]*587+d[i+2]*114)/1000;
 return {g:g,w:w,h:h};
}
function findMarks(gray){
 var g=gray.g,w=gray.w,h=gray.h,S=600,sc=S/w,H=Math.max(1,Math.round(h*sc));
 var sm=new Uint8Array(S*H);
 for(var y=0;y<H;y++)for(var x=0;x<S;x++){
  var sx=Math.min(w-1,Math.round(x/sc)),sy=Math.min(h-1,Math.round(y/sc));
  sm[y*S+x]=g[sy*w+sx]<95?1:0;
 }
 var seen=new Uint8Array(S*H),blobs=[],q=new Int32Array(S*H);
 for(var p=0;p<sm.length;p++){
  if(!sm[p]||seen[p])continue;
  var head=0,tail=0,n=0,minx=S,maxx=0,miny=H,maxy=0;
  q[tail++]=p;seen[p]=1;
  while(head<tail){
   var z=q[head++],zx=z%S,zy=(z/S)|0;n++;
   if(zx<minx)minx=zx;if(zx>maxx)maxx=zx;if(zy<miny)miny=zy;if(zy>maxy)maxy=zy;
   if(zx>0&&sm[z-1]&&!seen[z-1]){seen[z-1]=1;q[tail++]=z-1}
   if(zx<S-1&&sm[z+1]&&!seen[z+1]){seen[z+1]=1;q[tail++]=z+1}
   if(zy>0&&sm[z-S]&&!seen[z-S]){seen[z-S]=1;q[tail++]=z-S}
   if(zy<H-1&&sm[z+S]&&!seen[z+S]){seen[z+S]=1;q[tail++]=z+S}
  }
  var bw=maxx-minx+1,bh=maxy-miny+1,ar=bw*bh;
  if(n>90&&n/ar>0.55&&bw>=8&&bw<=60&&bh>=8&&bh<=60&&Math.abs(bw-bh)<=10)
   blobs.push({x:(minx+maxx)/2/sc,y:(miny+maxy)/2/sc,n:n});
 }
 if(blobs.length<4)return null;
 blobs.sort(function(a,b){return b.n-a.n});blobs=blobs.slice(0,4);
 /* 按象限分配 TL/TR/BL/BR */
 var cx=blobs.reduce(function(a,b){return a+b.x},0)/4,cy=blobs.reduce(function(a,b){return a+b.y},0)/4;
 var out={};
 blobs.forEach(function(b){
  var k=(b.y<cy?'t':'b')+(b.x<cx?'l':'r');out[k]=[b.x,b.y];
 });
 return (out.tl&&out.tr&&out.bl&&out.br)?[out.tl,out.tr,out.bl,out.br]:null;
}
function solve8(A,b){
 for(var i=0;i<8;i++){
  var mx=i;for(var r=i+1;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[mx][i]))mx=r;
  if(Math.abs(A[mx][i])<1e-10)return null;
  var t=A[i];A[i]=A[mx];A[mx]=t;t=b[i];b[i]=b[mx];b[mx]=t;
  for(var r=i+1;r<8;r++){
   var f=A[r][i]/A[i][i];for(var c=i;c<8;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];
  }
 }
 var x=new Array(8);
 for(var i=7;i>=0;i--){var v=b[i];for(var c=i+1;c<8;c++)v-=A[i][c]*x[c];x[i]=v/A[i][i]}
 return x;
}
function homography(src,dst){
 var A=[],b=[];
 for(var i=0;i<4;i++){
  var x=src[i][0],y=src[i][1],u=dst[i][0],v=dst[i][1];
  A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);
  A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);
 }
 return solve8(A,b);
}
function warp(gray,src){
 var dst=[[CARD.marks[0][0]+CARD.mark/2,CARD.marks[0][1]+CARD.mark/2],
          [CARD.marks[1][0]+CARD.mark/2,CARD.marks[1][1]+CARD.mark/2],
          [CARD.marks[2][0]+CARD.mark/2,CARD.marks[2][1]+CARD.mark/2],
          [CARD.marks[3][0]+CARD.mark/2,CARD.marks[3][1]+CARD.mark/2]];
 var H=homography(src,dst);
 if(!H)return null;
 /* 逆变换：标准坐标 → 源图坐标 */
 var Hi=homography(dst,src);if(!Hi)return null;
 var W=Math.round(CARD.W*SCALE),HH=Math.round(CARD.H*SCALE),out=new Uint8ClampedArray(W*HH),g=gray.g,gw=gray.w,gh=gray.h;
 function ap(px,py){var d=Hi[6]*px+Hi[7]*py+1;return [(Hi[0]*px+Hi[1]*py+Hi[2])/d,(Hi[3]*px+Hi[4]*py+Hi[5])/d]}
 for(var y=0;y<HH;y++)for(var x=0;x<W;x++){
  var pt=ap(x/SCALE,y/SCALE),u=pt[0],v=pt[1];
  if(u<0||v<0||u>=gw-1||v>=gh-1){out[y*W+x]=255;continue}
  var x0=u|0,y0=v|0,fx=u-x0,fy=v-y0,a=g[y0*gw+x0],b=g[y0*gw+x0+1],c=g[(y0+1)*gw+x0],d=g[(y0+1)*gw+x0+1];
  out[y*W+x]=(a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;
 }
 return {g:out,w:W,h:HH};
}
function recognize(img,maxN){
 var gray=grayOf(img),mk=findMarks(gray);
 if(!mk)return {ok:false,err:'没找到四角定位黑块，请重新拍：铺平卡纸、四角黑方块完整入镜、光线均匀'};
 var std=warp(gray,mk);if(!std)return {ok:false,err:'透视校正失败，请正对卡纸重拍'};
 var W=std.w,g=std.g,pick={},conf={},empty=0;
 for(var n=1;n<=maxN;n++){
  var vals=[];
  for(var li=0;li<4;li++){
   var cc=boxCenter(n,li),cx=cc[0]*SCALE,cy=cc[1]*SCALE;
   var hw=CARD.boxW*SCALE*0.32,hh=CARD.boxH*SCALE*0.32,dark=0,tot=0;
   for(var y=Math.round(cy-hh);y<=Math.round(cy+hh);y++)for(var x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){
    if(x<0||y<0||x>=W||y>=std.h)continue;
    tot++;if(g[y*W+x]<115)dark++;
   }
   vals.push(tot?dark/tot:0);
  }
  var bi=0;for(var i=1;i<4;i++)if(vals[i]>vals[bi])bi=i;
  var second=0;for(var i=0;i<4;i++)if(i!==bi&&vals[i]>second)second=vals[i];
  if(vals[bi]>0.20&&vals[bi]>second*1.35){pick[n]='ABCD'[bi];conf[n]=Math.round(Math.min(99,vals[bi]*100))}
  else{empty++;conf[n]=0}
 }
 return {ok:true,pick:pick,conf:conf,empty:empty,marks:mk};
}

/* ---------- 4. 判分与分析 ---------- */
function analyze(paper,pick){
 var by={},done=0,right=0,wrong=[];
 (paper.mods||[]).forEach(function(m){by[m[0]]={name:m[1],t:0,c:0,d:0}});
 paper.qs.forEach(function(q){
  var b=by[q.m]||(by[q.m]={name:q.m,t:0,c:0,d:0});b.t++;
  if(pick[q.n]){done++;b.d++;if(pick[q.n]===q.a){right++;b.c++}else wrong.push(q)}
 });
 return {done:done,right:right,rate:done?Math.round(right/done*100):0,by:by,wrong:wrong,total:paper.qs.length};
}
window.MDPAPER={CARD:CARD,boxCenter:boxCenter,mdToPaper:mdToPaper,paperHTML:paperHTML,cardHTML:cardHTML,
 openPrintDoc:openPrintDoc,preview:preview,exportPDF:exportPDF,recognize:recognize,analyze:analyze,_gray:grayOf,_marks:findMarks,_warp:warp};
})();
