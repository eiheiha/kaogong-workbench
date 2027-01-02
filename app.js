'use strict';
/* 当前版本号：只改这里，「我的」板块底部会同步显示；发布时 sw.js 的 CACHE 也升到对应 tjfp-vNN */
var APP_VER='v318';
var KEY='tjfp_v5',OLDKEY='tjfp_v3';
var XC=[
 {key:'politics',name:'政治理论',total:20,subs:[]},
 {key:'common',name:'常识',total:15,subs:[]},
 {key:'verbal',name:'言语理解',total:30,subs:[{key:'logic',name:'逻辑填空',total:15},{key:'reading',name:'片段阅读',total:15}]},
 {key:'math',name:'数量',total:10,subs:[]},
 {key:'judge',name:'判断推理',total:35,subs:[{key:'graphic',name:'图形推理',total:10},{key:'definition',name:'定义判断',total:10},{key:'analogy',name:'类比推理',total:5},{key:'logicj',name:'逻辑判断',total:5},{key:'group',name:'一拖五',total:5}]},
 {key:'data',name:'资料分析',total:20,subs:[]}
];
var XC_TOTALS={
 guokao:{politics:20,common:15,verbal:30,math:10,judge:35,data:20},
 shaanxi:{politics:15,common:10,verbal:35,math:10,judge:30,data:20}
};
function xingceVariant(){return (ST&&ST.examCfg&&ST.examCfg.xingceVariant)||'guokao'}
function shenlunVariant(){return (ST&&ST.examCfg&&ST.examCfg.shenlunVariant)||'guokao'}
function applyVariantTotals(){var t=XC_TOTALS[xingceVariant()]||XC_TOTALS.guokao;XC.forEach(function(m){if(t[m.key]!=null)m.total=t[m.key]})}
/* v205 全局备考主线：国考 / 陕西省考。只切题量·时长·录音·目标线；资料池(试卷/错题/资料库/网课)共用一个、不随切换隐藏。 */
function activeTrack(){return (ST&&ST.examCfg&&ST.examCfg.activeTrack)||(xingceVariant()==='shaanxi'?'shaanxi':'guokao')}
function trackName(t){return (t||activeTrack())==='shaanxi'?'陕西省考':'国考'}
function switchTrack(tk){
 ST=ST||{};ST.examCfg=ST.examCfg||{};ST.examCfg.activeTrack=tk;
 ST.examCfg.xingceVariant=tk;ST.examCfg.shenlunVariant=tk;
 applyVariantTotals();
}
/* v205 目标分双线：两套考试 × 行测/申论。老 ST.settings.target 作为回退，不丢历史设置。 */
function targetOfType(type,track){
 var tk=track||activeTrack(),tg=ST&&ST.settings&&ST.settings.targets;
 if(tg&&tg[tk]&&tg[tk][type]!=null)return tg[tk][type];
 if(tk==='shaanxi')return type==='xingce'?115:95;
 var old=ST&&ST.settings&&ST.settings.target;
 return old!=null?old:70;
}
function setTargetOfType(type,track,val){
 ST.settings=ST.settings||{};ST.settings.targets=ST.settings.targets||{};
 var tk=track||activeTrack();ST.settings.targets[tk]=ST.settings.targets[tk]||{};
 ST.settings.targets[tk][type]=val;
}
/* v206 申论卷种：A省市级 / B县乡 / C行政执法。陕西申论按职位层级分别命题，
   三卷题型重心不同。只切「练什么题型 / 方法速查 / 练习任务池」；资料池共用不动。 */
var SL_PAPERS={
 A:{name:'省市级',en:'A卷',focus:'综合分析 + 应用文',topics:['综合分析（词句理解）','应用文（发言稿/公开信）','归纳概括','提出对策','文章写作'],
    pool:['申论 · 综合分析（词句理解）真题 1 题 + 拆逻辑','申论 · 应用文（发言稿/公开信）1 题 + 对格式','申论 · 归纳概括真题 1 题（300 字内）','申论 · 提出对策真题 1 题 + 对照要点','申论 · 文章写作提纲 1 篇（列 5 段要点）','申论 · 小题 3 道限时练','申论 · 省市级整卷限时作答 + 批改'],
    method:'申论 A 卷（省市级）：材料宏观、站位要高。重头是综合分析（词句理解，按「解释含义→多角度分析→得出结论」答）和应用文（发言稿/经验交流/公开信，格式 + 身份别写错）；大作文 40 分、800–1200 字。概括找准问题/成效条理写清。'},
 B:{name:'县乡级',en:'B卷',focus:'概括 + 问题对策 + 发言提纲',topics:['概括归纳','概括做法','问题+对策','贯彻执行（发言提纲/简报）','文章写作'],
    pool:['申论 · 概括做法真题 1 题（案例型材料）','申论 · 概括经验真题 1 题 + 标得分点','申论 · 问题+对策真题 1 题 + 对照要点','申论 · 贯彻执行（发言提纲/工作简报）1 题','申论 · 文章写作提纲 1 篇','申论 · 小题 3 道限时练','申论 · 县乡级整卷限时作答 + 批改'],
    method:'申论 B 卷（县乡级）：材料多是鲜活案例（产业/基层治理），重细节提炼。固定五题模式「概括 2 题 + 问题对策 + 发言提纲/简报 + 作文」；概括要逐条摘准做法成效，对策须针对材料里的具体问题，发言提纲重格式和条理，大作文 40–60 分。'},
 C:{name:'行政执法',en:'C卷',focus:'概括 + 问题对策 + 依法办事',topics:['归纳概括','问题+对策','应用文（说明/方案）','文章写作'],
    pool:['申论 · 概括举措真题 1 题（执法材料）','申论 · 问题+建议真题 1 题 + 对照要点','申论 · 应用文（澄清说明/工作方案）1 题','申论 · 文章写作提纲 1 篇','申论 · 小题 3 道限时练','申论 · 执法卷整卷限时作答 + 批改'],
    method:'申论 C 卷（行政执法）：不考词句理解型综合分析，改考依法办事 + 公共服务。材料围绕法治化营商环境、柔性执法、数字执法、执法监督，身份常是执法机关工作人员；作答要有法治视角、措施合法合规。应用文常是澄清说明/案例介绍/监督卡，大作文 40 分、800–1000 字。'}
};
function shenlunPaper(){return (ST&&ST.examCfg&&ST.examCfg.shenlunPaper)||'A'}
function slPaperCfg(){return SL_PAPERS[shenlunPaper()]||SL_PAPERS.A}
function switchShenlunPaper(p){ST=ST||{};ST.examCfg=ST.examCfg||{};ST.examCfg.shenlunPaper=p;if(SL_PAPERS[p])ST.examCfg.shenlunVariant=p==='A'?'guokao':'shaanxi'}
var SL=[{key:'summary',name:'归纳概括'},{key:'analysisq',name:'综合分析'},{key:'proposal',name:'提出对策'},{key:'execute',name:'贯彻执行'},{key:'essay',name:'大作文'}];
/* ===== v193 考试品类配置层：通用框架，科目/模块树可配（考公默认，老数据自动兼容） =====
   XC/SL 继续作为考公默认常量供旧逻辑使用；自定义科目走 subjectModules() 等函数，互不干扰。 */
var BUILTIN_KIND={id:'gongkao',name:'考公',subjects:[
 {key:'xingce',name:'行测',mode:'mcq',examMin:120,modules:XC.map(function(m){return {key:m.key,name:m.name,total:m.total,subs:(m.subs||[]).map(function(s){return {key:s.key,name:s.name,total:s.total}})}})},
 {key:'shenlun',name:'申论',mode:'subjective',examMin:180,modules:SL.map(function(s){return {key:s.key,name:s.name,total:0,subs:[]}})}
]};
/* v194 考研预置骨架：通用四科（政治/英语/数学/专业课），模块 + 计划/行动/方法/档位四张表一起预置。
   所有 key 用固定字符串（不用时间戳），保证计划/档位表能对上；用户可在配置里改名改题量。 */
function makeKaoyanKind(){
 var defs=[
  {key:'politics',name:'政治',examMin:180,mods:[['marx','马克思主义基本原理',10],['mao','毛泽东思想和中国特色理论体系',15],['history','中国近现代史纲要',10],['ethic','思想道德与法治',8],['current','形势与政策',7]]},
  {key:'english',name:'英语',examMin:180,mods:[['reading','阅读理解',40],['cloze','完形填空',20],['newtype','新题型',10],['translation','翻译',5],['writing','写作',2]]},
  {key:'math',name:'数学',examMin:180,mods:[['advanced','高等数学',16],['linear','线性代数',6],['probability','概率论与数理统计',8]]},
  {key:'major',name:'专业课',examMin:180,mods:[['major1','专业课一',0],['major2','专业课二',0]]}
 ];
 var planTpl={base:{},strong:{},sprint:{}},actions={},methods={},tiers={'70':{},'75':{},'80':{}};
 defs.forEach(function(s){
  s.mods.forEach(function(mm){
   var mk=mm[0],mn=mm[1];
   planTpl.base[mk]=mn+'：知识点梳理 + 基础题 15 道';
   planTpl.strong[mk]=mn+'：限时专项 25 题 + 错因归类';
   planTpl.sprint[mk]=mn+'：真题套卷限时 + 错题回炉';
   actions[mk]=[mn+' · 基础题 20 题 + 错题标注',mn+' · 限时 25 题 + 错因归类',mn+' · 真题 15 题限时练'];
   var isWrite=/写作|翻译/.test(mn);
   methods[mk]=isWrite?(mn+'：对照范文搭框架，积累固定表达，写完逐句对照参考答案补漏。'):(mn+'：先过一遍知识点再刷题，错题按考点归类，同类题集中练；限时到点停笔。');
   ['70','75','80'].forEach(function(k){
    var rate=k==='70'?70:k==='75'?75:80,total=mm[2];
    tiers[k][mk]={c:total?Math.round(total*rate/100):null,t:null,rate:total?rate:null,subs:{}};
   });
  });
 });
 return {id:'kaoyan',name:'考研',subjects:defs.map(function(s){return {key:s.key,name:s.name,mode:'mcq',examMin:s.examMin,modules:s.mods.map(function(mm){return {key:mm[0],name:mm[1],total:mm[2],subs:[]}})}}),planTpl:planTpl,actions:actions,methods:methods,tiers:tiers};
}
function ensureKinds(){
 ST.examKinds=ST.examKinds||[];
 if(!ST.examKinds.length)ST.examKinds=[JSON.parse(JSON.stringify(BUILTIN_KIND))];
 if(!ST.activeKind||!ST.examKinds.some(function(k){return k.id===ST.activeKind}))ST.activeKind=ST.examKinds[0].id;
 ST.examKinds.forEach(function(k){
  k.subjects=k.subjects||[];
  k.subjects.forEach(function(s){
   s.modules=s.modules||[];s.examMin=+(s.examMin)||120;s.mode=s.mode||'mcq';
   s.modules.forEach(function(m){m.subs=m.subs||[];m.total=num(m.total)||0});
  });
  if(k.id!=='gongkao'){k.planTpl=k.planTpl||{base:{},strong:{},sprint:{}};k.actions=k.actions||{};k.methods=k.methods||{};k.tiers=k.tiers||{'70':{},'75':{},'80':{}};}
 });
 resetKindTypes();
}
function resetKindTypes(){
 var first=(activeSubjects()[0]||{}).key||'xingce';
 if(!findSubject(UI.examType))UI.examType=first;
 if(!findSubject(UI.anaType))UI.anaType=first;
 if(!findSubject(UI.paperType))UI.paperType=first;
}
function activeKind(){return (ST.examKinds||[]).filter(function(k){return k.id===ST.activeKind})[0]||(ST.examKinds||[])[0]||BUILTIN_KIND}
function activeSubjects(){var k=activeKind();return k.subjects||[]}
function findSubject(key){return activeSubjects().filter(function(s){return s.key===key})[0]||null}
function subjectModules(key){var s=findSubject(key);return s?s.modules:[]}
function subjectMode(key){var s=findSubject(key);return s?s.mode:'mcq'}
function subjectName(key){var s=findSubject(key);return s?s.name:key}
function fallbackSubject(key){return findSubject(key)||BUILTIN_KIND.subjects.filter(function(s){return s.key===key})[0]||{key:key,name:key,mode:'mcq',examMin:120,modules:[]}}
function allModuleNames(){var out=[];activeSubjects().forEach(function(s){s.modules.forEach(function(m){if(out.indexOf(m.name)<0)out.push(m.name)})});return out}
function modulePromptNames(){var a=allModuleNames();a.push('其他');return a.join('、')}
function uidKey(name){return String(name||'').replace(/[^A-Za-z0-9\u4e00-\u9fa5]/g,'').slice(0,12)||('k'+Date.now().toString(36))}
/* v194 四张表按品类取值：考公（gongkao）没有自带表，回退全局常量保持原样；自定义/考研优先读品类自带表。
   kindHasTables() 判断当前品类是否带自己的计划/档位表。 */
function kindHasTables(){var k=activeKind();return !!(k&&k.id!=='gongkao'&&(k.planTpl||k.tiers||k.actions||k.methods))}
function kindTpl(stage){var k=activeKind();return (k.planTpl&&k.planTpl[stage])||PLAN_TPL[stage]||{}}
function kindAction(mod){var k=activeKind();if(mod==='shenlun'&&!(k.actions&&k.actions.shenlun))return slPaperCfg().pool;return (k.actions&&k.actions[mod])||ACTION_POOL[mod]||ACTION_POOL.common||['专项练习 + 错题归因']}
function kindMethod(k){var kk=activeKind();if(k==='shenlun'&&!(kk.methods&&kk.methods.shenlun))return slPaperCfg().method;return (kk.methods&&kk.methods[k])||WHOLE_METHODS[k]||''}
function kindTierGet(tier){var k=activeKind();return (k.tiers&&k.tiers[tier])||ST.tiers[tier]||TIER_DEF[tier]||TIER_DEF['70']}
function planModsFor(subjKey){/* 计划生成用：当前科目模块（考研按科目单独排） */var list=subjectModules(subjKey);return list.length?list:XC}
function kindModuleName(subjKey,modKey){var list=planModsFor(subjKey),f=list.filter(function(m){return m.key===modKey})[0];return f?f.name:(XC.find(function(m){return m.key===modKey})||{}).name||modKey}
/* ===== v193 品类配置界面：草稿制，点保存才写入，避免误改老数据 ===== */
function kindSyncDraft(){
 var d=UI.kindDraft;if(!d)return;
 var el=document.getElementById('kind-name');if(el)d.name=el.value.trim()||d.name;
 d.subjects.forEach(function(s,i){
  var e=document.getElementById('kind-s-name-'+i);if(e)s.name=e.value.trim()||s.name;
  e=document.getElementById('kind-s-mode-'+i);if(e)s.mode=e.value;
  e=document.getElementById('kind-s-min-'+i);if(e)s.examMin=+(e.value)||120;
  s.modules.forEach(function(m,j){
   e=document.getElementById('kind-m-name-'+i+'-'+j);if(e)m.name=e.value.trim()||m.name;
   e=document.getElementById('kind-m-total-'+i+'-'+j);if(e)m.total=+(e.value)||0;
   e=document.getElementById('kind-m-subs-'+i+'-'+j);
   if(e)m.subs=e.value.split(/[、,，]/).map(function(x){return x.trim()}).filter(Boolean).map(function(n,k){return {key:uidKey(n+k),name:n,total:0}});
  });
 });
}
function kindSheet(){UI.kindDraft=JSON.parse(JSON.stringify(activeKind()));kindSheetRender()}
function kindSheetRender(){
 var d=UI.kindDraft;
 var h='<h2>考试品类</h2><div class="note blue" style="margin-bottom:10px;">自定义科目和模块后，模考计时、分析页、AI 导入提示词、每日计划、目标档位都会跟着切换。细分模块用顿号隔开即可。</div>';
 h+='<div class="row" style="gap:6px;margin-bottom:10px"><button class="btn wide" data-act="kind-load-kaoyan">载入考研预置（政治/英语/数学/专业课）</button></div>';
 h+='<div class="chips" style="margin-bottom:10px">'+(ST.examKinds||[]).map(function(k){return '<button class="chip '+(k.id===ST.activeKind?'on':'')+'" data-act="kind-switch" data-id="'+esc(k.id)+'">'+esc(k.name)+'</button>'}).join('')+'<button class="chip" data-act="kind-new">＋ 新品类</button></div>';
 h+='<div class="field"><label>品类名称</label><input id="kind-name" value="'+esc(d.name)+'"></div>';
 d.subjects.forEach(function(s,i){
  h+='<div class="card tight" style="margin-bottom:8px"><div class="row" style="gap:5px"><input id="kind-s-name-'+i+'" value="'+esc(s.name)+'" style="flex:1"><select id="kind-s-mode-'+i+'" style="width:88px"><option value="mcq"'+(s.mode==='mcq'?' selected':'')+'>客观题</option><option value="subjective"'+(s.mode==='subjective'?' selected':'')+'>主观题</option></select><input id="kind-s-min-'+i+'" type="text" inputmode="numeric" value="'+s.examMin+'" style="width:64px;flex:none" title="考试分钟"><button class="btn sm" data-act="kind-del-subject" data-i="'+i+'" style="color:var(--red)">删</button></div>';
  s.modules.forEach(function(m,j){
   h+='<div class="row" style="gap:4px;margin-top:5px"><input id="kind-m-name-'+i+'-'+j+'" value="'+esc(m.name)+'" style="flex:1"><input id="kind-m-total-'+i+'-'+j+'" type="text" inputmode="numeric" value="'+(m.total||0)+'" style="width:64px;flex:none" title="题数"><button class="btn sm" data-act="kind-del-module" data-i="'+i+'" data-j="'+j+'" style="color:var(--red)">×</button></div>';
   h+='<div class="row" style="margin:2px 0 0 4px"><input id="kind-m-subs-'+i+'-'+j+'" value="'+esc((m.subs||[]).map(function(x){return x.name}).join('、'))+'" placeholder="细分（顿号分隔，可空）" style="flex:1;font-size:11px"></div>';
  });
  h+='<button class="btn sm" data-act="kind-add-module" data-i="'+i+'" style="margin-top:6px">＋ 加模块</button></div>';
 });
 h+='<div class="row" style="gap:6px;margin-bottom:8px"><button class="btn wide" data-act="kind-add-subject">＋ 加科目</button>'+((ST.examKinds||[]).length>1?'<button class="btn wide" data-act="kind-delete" style="color:var(--red)">删当前品类</button>':'')+'</div>';
 h+='<button class="btn primary wide" data-act="kind-save">保存配置</button>';
 showSheet(h);
}
function kindAddSubject(){kindSyncDraft();UI.kindDraft.subjects.push({key:uidKey('s'+Date.now()),name:'新科目',mode:'mcq',examMin:120,modules:[]});kindSheetRender()}
function kindAddModule(i){kindSyncDraft();UI.kindDraft.subjects[+i].modules.push({key:uidKey('m'+Date.now()),name:'新模块',total:20,subs:[]});kindSheetRender()}
function kindSave(){
 kindSyncDraft();var d=UI.kindDraft;if(!d.name){toast('请填品类名称');return}
 var idx=(ST.examKinds||[]).map(function(k){return k.id}).indexOf(d.id);
 if(idx<0)ST.examKinds.push(d);else ST.examKinds[idx]=d;
 ST.activeKind=d.id;resetKindTypes();save();hideSheet();UI.kindDraft=null;toast('考试品类已保存');renderMe();
}
function kindNew(){UI.kindDraft={id:'kind'+Date.now().toString(36),name:'新考试',subjects:[{key:uidKey('s'+Date.now()),name:'新科目',mode:'mcq',examMin:120,modules:[]}]};kindSheetRender()}
function kindSwitch(id){kindSyncDraft();ST.activeKind=id;resetKindTypes();save();kindSheet();toast('已切换考试品类')}
function kindDelete(){
 var d=UI.kindDraft;if((ST.examKinds||[]).length<=1){toast('至少保留一个品类');return}
 ST.examKinds=ST.examKinds.filter(function(k){return k.id!==d.id});ST.activeKind=ST.examKinds[0].id;resetKindTypes();save();kindSheet();toast('品类已删除');
}
var CATS=['一、知识盲区类（不会，底层知识点没掌握）','二、审题理解类（会知识点，但读题踩坑）','三、计算操作失误类（知识点懂，题看懂，粗心出错）','四、做题策略和时间类（能力能做出来，受节奏影响丢分）'];
var DICT=[
 ['1.1','公式 / 口诀记混、记错、不会用','整理一页速记卡，每天晨读背诵；错题旁边附对应公式，同考点攒 5 道集中练'],
 ['1.2','考点完全不熟悉，没学过该题型规律','回看超格基础课对应小节，听完立刻做 5 道同考点例题，补齐体系'],
 ['1.3','词语、常识积累不足（言语成语、常识判断）','建立积累本，每日固定背诵 5 个成语 / 常识，滚动复习'],
 ['1.4','规律识别失败（图推、类比找不到对应规律）','按规律分类刷题，做完总结特征图，建立特征图笔记'],
 ['1.5','概念理解不清（定义、逻辑、资料统计术语）','摘抄术语定义，标注关键词，对比易混概念（如比重、平均数）'],
 ['2.1','看错设问：选是 / 选非、不正确 / 符合、前提 / 结论','拿到题第一时间圈出设问词，选非题打 × 标记'],
 ['2.2','漏看限定条件：时间、主体、范围、数量、单位','读题干同步圈画限定要素，资料题优先圈时间、主体'],
 ['2.3','材料信息抓取错误：找错数据、找错文段重点','资料先看题干再回材料定位；言语先抓主题词，再看选项'],
 ['2.4','题干理解偏差，主观脑补信息，过度解读','忠于原文，不额外加条件，选项信息必须在文段找到对应依据'],
 ['2.5','选项陷阱识别不出（无关项、偷换概念、对比陷阱）','错题单独标注陷阱类型，每周集中复盘陷阱选项'],
 ['3.1','基础计算错误：加减乘除、小数点、量级算错','计算不跳步，养成估算、反向验算习惯；每天 5 道速算练习'],
 ['3.2','抄数错误：抄错题干数据、抄错选项数字','抄完数字回头核对一遍，草稿分区，一题一块草稿'],
 ['3.3','步骤跳步，中间过程出错','难题关键步骤写出来，不心算硬扛'],
 ['3.4','单位换算、同比环比、基期现期搞混（不是公式不会，是细节混淆）','题干圈出同比 / 环比，草稿标注基期、现期'],
 ['3.5','涂卡失误（填错题号、串行）','做完一个模块统一涂卡，边涂边对照题号，不要全部做完再涂'],
 ['4.1','耗时过长，会做但没时间做完，被迫蒙题','严格执行单题时间阈值，超过 1.5min 直接标记跳过'],
 ['4.2','难题恋战，在单题纠结太久挤压后面简单题时间','建立取舍意识，优先保简单、高性价比题目'],
 ['4.3','做题顺序不合理，优势模块没优先拿分','固定适合自己的做题顺序，模考全程沿用，不断微调'],
 ['4.4','心态慌乱，紧张导致发挥失常','模考全真模拟，适应限时压力；遇到难题深呼吸，先跳过'],
 ['4.5','蒙题侥幸（蒙对 / 蒙错，本身无解题思路）','蒙题题目标记，复盘时弄懂考点，后续不再靠蒙']
];
var FORMULA_SNIPPETS={
 c:'C(n,m) = n! / (m! × (n−m)!)\n例：C(5,2) = 10 · 从 5 个选 2 个，不看顺序',
 a:'A(n,m) = n! / (n−m)!\n例：A(5,2) = 20 · 从 5 个选 2 个并排顺序',
 frac:'设总量 = （分母的最小公倍数）\n甲:乙 = 3:4 → 甲 = 3份，乙 = 4份，总量 = 7份',
 prob:'【题型】排列组合 · 概率\n【识别】只选人不排顺序 → 用 C\n【列式】总数 = C(n,m)；有利 = ...\n【计算】所求概率 = 有利/总数 = ...\n【答案】\n【易错】',
 eng:'【题型】工程问题\n【设总量】设总量 = ...（时间的最小公倍数）\n【效率】甲 = 总量/时间；乙 = ...\n【列式】合作 = 总量/(甲效+乙效) = ...\n【答案】\n【易错】',
 eq:'设未知数为 x\n列式：... = ...\n解得：x = ...\n答：...',
 gpos:'【图推·定位（刘一恒口诀）】\n元素相同 → 位置（平移/旋转/翻转）\n元素相似 → 样式（加减同异/黑白运算/遍历）\n元素不同 → 属性（对称/曲直/开闭）\n属性无果 → 数量（点/线/面/角/素）\n出现黑白块 → 先数个数：相等看位置/相邻比较/图形关系，不等看数量/部分数/黑白运算\n【本题特征】\n【定位考点】\n【规律】\n【答案】',
 grev:'【图推·考点框架（3+3）】\n位置：平移(方向/步数/轨迹)、旋转(角度/顺逆)、翻转、相邻比较、标记作用\n样式：黑白运算、加减同异(求同/求异/相加)、遍历\n属性：对称性(轴/中心/方向/数量)、曲直性、开闭性\n数量：面、笔画(奇点0或2一笔画)、点(交点/切点)、线(直/曲/平行)、元素(种类/个数/换算)、角(直角)\n图形间关系：相离/相交/包含/重合/公共边/距离\n其他：黑白块、汉字数字字母、复合、空间类\n【本题用的考点】\n【易错】'
};
/* ===== 常用模板自定义（手机版）：与电脑版分开存，避免同域名 localStorage 互相覆盖 ===== */
var BUILTIN_TPL_NAMES={c:'C(n,m)',a:'A(n,m)',frac:'分数比例',prob:'概率模板',eng:'工程模板',eq:'方程模板',gpos:'图推·定位',grev:'图推·考点'};
var M_TPL_KEY='tjfp_formula_tpls',M_TPL_HIDE_KEY='tjfp_formula_hidden',M_TPL_OVR_KEY='tjfp_formula_override',M_TPL_NAME_KEY='tjfp_formula_names';
var M_TPLS=[],M_HIDDEN=[],M_OVR={},M_NAMES={};
function mLoadTpls(){
 try{M_TPLS=JSON.parse(localStorage.getItem(M_TPL_KEY)||'[]');if(!Array.isArray(M_TPLS))M_TPLS=[]}catch(e){M_TPLS=[]}
 try{M_HIDDEN=JSON.parse(localStorage.getItem(M_TPL_HIDE_KEY)||'[]');if(!Array.isArray(M_HIDDEN))M_HIDDEN=[]}catch(e){M_HIDDEN=[]}
 try{M_OVR=JSON.parse(localStorage.getItem(M_TPL_OVR_KEY)||'{}')||{}}catch(e){M_OVR={}}
 try{M_NAMES=JSON.parse(localStorage.getItem(M_TPL_NAME_KEY)||'{}')||{}}catch(e){M_NAMES={}}
}
function mPersistTpls(){try{localStorage.setItem(M_TPL_KEY,JSON.stringify(M_TPLS));localStorage.setItem(M_TPL_HIDE_KEY,JSON.stringify(M_HIDDEN));localStorage.setItem(M_TPL_OVR_KEY,JSON.stringify(M_OVR));localStorage.setItem(M_TPL_NAME_KEY,JSON.stringify(M_NAMES))}catch(e){}}
function mTplName(k){return M_NAMES[k]||BUILTIN_TPL_NAMES[k]||''}
function mSnippet(k){if(Object.prototype.hasOwnProperty.call(M_OVR,k))return String(M_OVR[k]||'');if(Object.prototype.hasOwnProperty.call(FORMULA_SNIPPETS,k))return FORMULA_SNIPPETS[k];var t=M_TPLS.find(function(x){return x.id===k});return t?String(t.text||''):''}
function openTplManager(){openSubSheet('<div id="mtplmgr"></div>');mRenderTplMgr()}
/* v125：模板内容编辑区所见即所得，可直接 Ctrl+V 粘贴截图 / 拖入图片 / 点「插图」 */
function mInsertHtmlAtCaret(box,html){
 if(!box)return;box.focus();var sel=window.getSelection(),range=null;
 try{if(sel&&sel.rangeCount&&box.contains(sel.anchorNode))range=sel.getRangeAt(0)}catch(e){}
 if(!range){range=document.createRange();range.selectNodeContents(box);range.collapse(false)}
 try{range.deleteContents()}catch(e){}
 var node=null;try{var frag=document.createRange().createContextualFragment(html);node=frag.lastChild;range.insertNode(frag)}catch(e){}
 if(node){try{var nr=document.createRange();nr.setStartAfter(node);nr.collapse(true);sel.removeAllRanges();sel.addRange(nr)}catch(e){}}
}
function mInsertImage(box,file){
 if(!box||!file||!/^image\//.test(file.type||'')){toast('请选图片');return}
 compressImage(file).then(function(data){
  var key='tpli-'+uid();idbPut(key,data).catch(function(){});
  mInsertHtmlAtCaret(box,'<img class="ans-inline-img zoomimg" data-inline="'+key+'" data-w="80%" src="'+data+'" alt="模板图片" style="width:80%;max-width:100%;max-height:180px;object-fit:contain;border-radius:10px;background:#F6F7F4;margin:4px 0;cursor:pointer">\u200b');
  box.dispatchEvent(new Event('input',{bubbles:true}));toast('图片已放入编辑区，保存模板后生效');
 }).catch(function(){toast('图片处理失败')});
}
function mBindImageDrop(div){
 if(!div||div._imgDropBound)return;div._imgDropBound=true;
 div.addEventListener('paste',function(e){
  var items=(e.clipboardData&&e.clipboardData.items)||[],files=[];
  for(var i=0;i<items.length;i++)if(items[i].kind==='file'&&/^image\//.test(items[i].type||'')){var f=items[i].getAsFile();if(f)files.push(f)}
  if(files.length){e.preventDefault();mInsertImage(div,files[0]);return}
  setTimeout(function(){normalizeEditorImgs(div)},0);
 });
 div.addEventListener('dragover',function(e){e.preventDefault();div.classList.add('dragover')});
 div.addEventListener('dragleave',function(){div.classList.remove('dragover')});
  div.addEventListener('drop',function(e){e.preventDefault();div.classList.remove('dragover');var fs=(e.dataTransfer&&e.dataTransfer.files)||[];if(fs.length)mInsertImage(div,fs[0])});
  div.addEventListener('click',function(e){var im=e.target.closest?e.target.closest('img.ans-inline-img'):null;if(im&&div.contains(im)){e.preventDefault();openImgResize(im,imgSizeChanged)}});
}
function mPickImage(box){var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.style.display='none';document.body.appendChild(inp);inp.onchange=function(){var f=inp.files[0];if(f)mInsertImage(box,f);setTimeout(function(){inp.remove()},0)};inp.click()}
function mMakeTplEditor(div,markup){
 if(!div||div._tplEditor)return div;
 div._tplEditor=true;div.contentEditable='true';div.innerHTML=ansHTML(markup||'');fillInlineImgs(div);normalizeEditorImgs(div);
 Object.defineProperty(div,'value',{configurable:true,get:function(){return ansDOMToMarkup(div)},set:function(v){div.innerHTML=ansHTML(v||'');fillInlineImgs(div);normalizeEditorImgs(div)}});
 mBindImageDrop(div);return div;
}
function mTplMgrHTML(){
 var built=Object.keys(BUILTIN_TPL_NAMES).map(function(k){
  var hidden=M_HIDDEN.indexOf(k)>=0,edited=Object.prototype.hasOwnProperty.call(M_OVR,k)||!!M_NAMES[k];
  return '<div class="card tight tplcard" data-kind="'+esc(k)+'"><div class="row" style="gap:6px;align-items:center"><input class="tpl-name" value="'+esc(mTplName(k))+'" placeholder="按钮名称" style="flex:1;min-width:0"><span class="tiny muted">'+(hidden?'已隐藏':'显示中')+(edited?' · 已改':'')+'</span></div><div class="ans-editor tpl-editor tpl-text ta" data-markup="'+esc(mSnippet(k))+'" contenteditable="true" data-ph="点按钮时插入的内容（可直接粘贴图片）"></div><div class="row" style="gap:5px;flex-wrap:wrap"><button class="btn sm" data-tpl-act="image">🖼 插图</button><button class="btn sm" data-tpl-act="save">保存</button><button class="btn sm" data-tpl-act="toggle">'+(hidden?'恢复显示':'隐藏按钮')+'</button>'+(edited?'<button class="btn sm" data-tpl-act="reset">恢复默认</button>':'')+'</div></div>';
 }).join('');
 var mine=M_TPLS.map(function(t){
  return '<div class="card tight tplcard" data-kind="'+esc(t.id)+'"><div class="row" style="gap:6px;align-items:center"><input class="tpl-name" value="'+esc(t.name)+'" placeholder="按钮名称" style="flex:1;min-width:0"><span class="tiny muted">我的模板</span></div><div class="ans-editor tpl-editor tpl-text ta" data-markup="'+esc(t.text||'')+'" contenteditable="true" data-ph="点按钮时插入的内容（可直接粘贴图片）"></div><div class="row" style="gap:5px;flex-wrap:wrap"><button class="btn sm" data-tpl-act="image">🖼 插图</button><button class="btn sm" data-tpl-act="save">保存</button><button class="btn sm danger" data-tpl-act="del">删除</button></div></div>';
 }).join('');
 return '<h2>管理常用模板</h2><div class="note blue" style="margin-bottom:10px">改的是错题解析编辑区上面那排按钮。名称随便起，内容就是点按钮后插到光标处的内容（支持多行）。编辑区里可以直接 Ctrl+V 粘贴截图 / 拖入图片 / 点「🖼 插图」，图片会跟着模板一起插入解析。改完点「保存」或最下面「完成」，保存在这台手机上。</div>'
  +'<div class="row" style="gap:6px;margin:0 0 6px"><input id="mtpl-search" placeholder="🔍 搜索模板名称或内容" style="flex:1;min-width:0"><span class="tiny muted" id="mtpl-filter-count"></span></div>'
  +'<div class="row" style="gap:6px;flex-wrap:wrap;margin:0 0 4px"><button class="btn sm" id="mtpl-export" style="flex:1">📤 导出模板包</button><button class="btn sm" id="mtpl-import" style="flex:1">📥 导入模板包</button></div><div class="tiny muted" style="margin:0 0 10px;line-height:1.5">跨设备同步：导出 JSON 发到另一台导入；自定义模板、改名、隐藏设置和图片都会跟着走。</div>'
  +'<div class="small" style="font-weight:600;margin:6px 0">内置模板（可改名、改内容、隐藏）</div>'+built
  +'<div class="divider"></div><div class="small" style="font-weight:600;margin:6px 0">我添加的模板</div>'+(mine||'<div class="tiny muted" style="margin:6px 0">还没有自己的模板，在下面加一个。</div>')
  +'<div class="divider"></div><div class="small" style="font-weight:600;margin:6px 0">＋ 添加新模板</div><div class="card tight"><input id="mtpl-new-name" placeholder="按钮名称，如：数量·容斥" style="margin-bottom:6px"><div class="ans-editor tpl-editor tpl-text" id="mtpl-new-text" contenteditable="true" data-ph="插入的内容，可直接粘贴图片"></div><div class="row" style="gap:5px;margin-top:6px"><button class="btn sm" id="mtpl-new-image">🖼 插图</button><button class="btn primary" id="mtpl-new-add" style="flex:1">添加模板</button></div></div>'
  +'<button class="btn wide" id="mtpl-close" style="margin-top:12px">完成</button>';
}
function mSyncTplMgr(){
 Array.prototype.forEach.call(document.querySelectorAll('#mtplmgr .tplcard'),function(card){
  var k=card.getAttribute('data-kind'),name=((card.querySelector('.tpl-name')||{}).value||'').trim(),text=(card.querySelector('.tpl-text')||{}).value||'';
  if(Object.prototype.hasOwnProperty.call(FORMULA_SNIPPETS,k)){M_NAMES[k]=name||BUILTIN_TPL_NAMES[k];M_OVR[k]=text}
  else{var t=M_TPLS.find(function(x){return x.id===k});if(t){t.name=name||'未命名';t.text=text}}
 });mPersistTpls();
}
function mBindTplMgr(){
 var box=document.getElementById('mtplmgr');if(!box)return;
 Array.prototype.forEach.call(box.querySelectorAll('.tpl-text'),function(el){mMakeTplEditor(el,el.getAttribute('data-markup')||'')});
 var search=box.querySelector('#mtpl-search');
 function rerender(){var term=search?search.value:'';mSyncTplMgr();box._filter=term;box.innerHTML=mTplMgrHTML();mBindTplMgr();mRefreshFormulaBar()}
 if(search){search.value=box._filter||'';search.oninput=function(){box._filter=search.value;mApplyTplFilter(box,search.value)};mApplyTplFilter(box,search.value)}
 Array.prototype.forEach.call(box.querySelectorAll('.tplcard'),function(card){var k=card.getAttribute('data-kind');Array.prototype.forEach.call(card.querySelectorAll('[data-tpl-act]'),function(btn){btn.onclick=function(){
  var act=btn.getAttribute('data-tpl-act');
  if(act==='save'){mSyncTplMgr();mRefreshFormulaBar();toast('模板已保存')}
  else if(act==='image'){mPickImage(card.querySelector('.tpl-text'))}
  else if(act==='toggle'){mSyncTplMgr();var i=M_HIDDEN.indexOf(k);if(i>=0)M_HIDDEN.splice(i,1);else M_HIDDEN.push(k);mPersistTpls();rerender()}
  else if(act==='del'){M_TPLS=M_TPLS.filter(function(x){return x.id!==k});mPersistTpls();rerender()}
  else if(act==='reset'){delete M_OVR[k];delete M_NAMES[k];var j=M_HIDDEN.indexOf(k);if(j>=0)M_HIDDEN.splice(j,1);mPersistTpls();rerender()}
 }})});
 var newImg=box.querySelector('#mtpl-new-image');if(newImg)newImg.onclick=function(){mPickImage(box.querySelector('#mtpl-new-text'))};
 var add=box.querySelector('#mtpl-new-add');if(add)add.onclick=function(){var name=(box.querySelector('#mtpl-new-name').value||'').trim(),text=box.querySelector('#mtpl-new-text').value||'';if(!name||!text)return toast('名称和插入内容都要填');if(name.length>18)return toast('名称太长，18 字以内');M_TPLS.push({id:'u-'+Date.now()+'-'+Math.floor(Math.random()*1000),name:name,text:text});mPersistTpls();rerender();toast('已添加「'+name+'」')};
 var ex=box.querySelector('#mtpl-export');if(ex)ex.onclick=mExportTplPack;
 var im=box.querySelector('#mtpl-import');if(im)im.onclick=mPickTplPack;
 var close=box.querySelector('#mtpl-close');if(close)close.onclick=function(){mSyncTplMgr();closeSubSheet();mRefreshFormulaBar()};
}
function mRenderTplMgr(){var box=document.getElementById('mtplmgr');if(!box)return;box.innerHTML=mTplMgrHTML();mBindTplMgr()}
/* 模板多了以后按名称 + 内容即时筛选 */
function mApplyTplFilter(box,term){
 term=String(term||'').trim().toLowerCase();var n=0;
 Array.prototype.forEach.call(box.querySelectorAll('.tplcard'),function(card){
  var name=(card.querySelector('.tpl-name')||{}).value||'',txt=(card.querySelector('.tpl-text')||{}).value||'';
  var show=!term||(name+' '+txt).toLowerCase().indexOf(term)>=0;
  card.style.display=show?'':'none';if(show)n++;
 });
 var lab=box.querySelector('#mtpl-filter-count');if(lab)lab.textContent=term?('匹配 '+n+' 个'):'';
}
/* 跨设备同步：自定义模板 + 内置改名/覆盖/隐藏 + 模板里的图片 */
function mExportTexts(){
 var a=[];
 Object.keys(BUILTIN_TPL_NAMES).forEach(function(k){if(Object.prototype.hasOwnProperty.call(M_OVR,k))a.push(M_OVR[k]);if(M_NAMES[k])a.push(M_NAMES[k])});
 M_TPLS.forEach(function(t){a.push(t.text||'')});return a.join('\n');
}
function mExportTplPack(){
 mSyncTplMgr();
 var keys=[],texts=mExportTexts();
 texts.replace(/〔图:([^〕]+)〕/g,function(m,tok){var k=imKey(tok);if(k&&keys.indexOf(k)<0)keys.push(k);return m});
 Promise.all(keys.map(function(k){return idbGet(k).catch(function(){return ''})})).then(function(vals){
  var images={};keys.forEach(function(k,i){if(vals[i])images[k]=vals[i]});
  var pack={app:'kaogong-workbench',type:'formula-tpls',version:1,createdAt:new Date().toISOString(),custom:M_TPLS,names:M_NAMES,overrides:M_OVR,hidden:M_HIDDEN,images:images};
  var blob=new Blob([JSON.stringify(pack)],{type:'application/json'}),nm='考公模板包-'+new Date().toISOString().slice(0,10)+'.json';
  deliverBlob(blob,nm).then(function(out){toast((out&&out.native?'已保存到 '+out.path+'：':'已导出 ')+M_TPLS.length+' 个自定义模板、'+Object.keys(images).length+' 张图片，发到另一台设备导入即可')}).catch(function(){toast('导出失败')});
 }).catch(function(){toast('导出失败：图片读取出错')});
}
function mImportTplPack(file){
 if(!file)return;var r=new FileReader();
 r.onload=function(){
  var d;try{d=JSON.parse(r.result)}catch(err){toast('模板包解析失败');return}
  if(!d||d.type!=='formula-tpls'){toast('这不是模板包文件');return}
  if(!confirm('导入模板包？\n\n自定义模板按 ID 合并，同 ID 以导入包为准；内置模板的改名 / 内容 / 隐藏以导入包为准；图片一起带入。本机原有模板不会被删除。'))return;
  var byId={};M_TPLS.forEach(function(t){byId[t.id]=t});
  (Array.isArray(d.custom)?d.custom:[]).forEach(function(t){if(t&&t.id&&t.name)byId[t.id]={id:t.id,name:String(t.name),text:String(t.text||'')}});
  M_TPLS=Object.keys(byId).map(function(k){return byId[k]});
  M_NAMES=Object.assign({},M_NAMES,d.names||{});M_OVR=Object.assign({},M_OVR,d.overrides||{});
  if(Array.isArray(d.hidden))M_HIDDEN=d.hidden.filter(function(k){return Object.prototype.hasOwnProperty.call(BUILTIN_TPL_NAMES,k)});
  mPersistTpls();
  var imgs=d.images||{},keys=Object.keys(imgs);
  Promise.all(keys.map(function(k){return idbPut(k,imgs[k]).catch(function(){})})).then(function(){
   var box=document.getElementById('mtplmgr');if(box){box.innerHTML=mTplMgrHTML();mApplyTplFilter(box,box._filter);mBindTplMgr()}
   mRefreshFormulaBar();toast('已导入 '+M_TPLS.length+' 个自定义模板、'+keys.length+' 张图片');
  });
 };
 r.readAsText(file);
}
function mPickTplPack(){var inp=document.createElement('input');inp.type='file';inp.accept='application/json,.json';inp.style.display='none';document.body.appendChild(inp);inp.onchange=function(){var f=inp.files[0];if(f)mImportTplPack(f);setTimeout(function(){inp.remove()},0)};inp.click()}
function mRefreshFormulaBar(){
 var first=document.querySelector('#sheet [data-finsert]');if(!first||!first.parentNode)return;
 var tmp=document.createElement('div');tmp.innerHTML=formulaBarHTML();var fresh=tmp.querySelector('.fbar-row');if(fresh)first.parentNode.outerHTML=fresh.outerHTML;
 bindFormulaInserts();
}
mLoadTpls();
function bindFormulaInserts(){
 Array.prototype.forEach.call(document.querySelectorAll('#sheet [data-finsert]'),function(btn){
  btn.addEventListener('mousedown',function(e){e.preventDefault();ansRememberCaret()});
  btn.addEventListener('click',function(){insertFormulaToAnswer(btn.getAttribute('data-finsert'))});
 });
}
/* 解析里的结构化表格：〔表〕{"r":2,"c":3,"h":1,"d":[...]}〔/表〕。
   一处数据既用于渲染（真 table）也用于回编辑（格子输入框），不再往解析里塞 Markdown 管道符。 */
var ANS_TABLE_RE=/〔表〕(\{[\s\S]*?\})〔\/表〕/g;
function ansTableSerialize(t){
 var d=(t.d||[]).map(function(x){return String(x==null?'':x).replace(/〔\/表〕/g,'〔／表〕')});
 return '〔表〕'+JSON.stringify({r:Math.max(1,num(t.r)||1),c:Math.max(1,num(t.c)||1),h:t.h?1:0,d:d})+ '〔/表〕';
}
function ansTableParse(json){try{var o=JSON.parse(json);if(!o||!Array.isArray(o.d))return null;return o}catch(e){return null}}
function ansInlineHTML(t){
 var e=esc(t);
 return e.replace(/〔([^〕\n]+?)\/([^〕\n]+?)〕/g,function(_,a,b){return '<span class="ans-frac" contenteditable="false"><span class="n">'+a+'</span><span class="d">'+b+'</span></span>'});
}
function ansTableHTML(t){
 var r=Math.max(1,Math.min(20,num(t.r)||1)),c=Math.max(1,Math.min(10,num(t.c)||1)),h=!!t.h,d=t.d||[];
 function row(i,tag){
  var cells='';for(var j=0;j<c;j++)cells+='<'+tag+'>'+ansInlineHTML(d[i*c+j]||'')+'</'+tag+'>';
  return '<tr>'+cells+'</tr>';
 }
 var head=h?row(0,'th'):'',body='';for(var i=h?1:0;i<r;i++)body+=row(i,'td');
 return '<table'+(h?' class="has-head"':'')+'>'+(head?'<thead>'+head+'</thead>':'')+(body?'<tbody>'+body+'</tbody>':'')+'</table>';
}
function answerTableMarkers(ta){
 var out=[],re=new RegExp(ANS_TABLE_RE.source,'g'),m;
 while((m=re.exec(ta.value))){var d=ansTableParse(m[1]);if(d)out.push({start:m.index,end:m.index+m[0].length,text:m[0],data:d})}
 return out;
}
/* v122：把图片插进解析编辑区（所见即所得）。支持粘贴截图 / 拖入文件 / 点按钮选文件 */
function ansInsertImages(files){
 var ta=document.getElementById('m-answer'),box=document.getElementById('m-answer-wysiwyg');if(!ta||!box)return;
 var arr=[];for(var i=0;i<files.length;i++)arr.push(files[i]);
 if(!arr.length)return;
 var images=arr.filter(function(f){return f&&/^image\//.test(f.type||'')});
 if(!images.length){toast('请选图片');return}
 UI.ansPending=UI.ansPending||[];
 var jobs=images.map(function(f){return compressImage(f).then(function(dataUrl){
  var key='ansi-'+uid();UI.ansPending.push({key:key,data:dataUrl});
  ansInsertFragmentAtCaret('<img class="ans-inline-img zoomimg" data-inline="'+key+'" data-w="80%" src="'+dataUrl+'" alt="解析里的图片" style="width:80%;max-width:100%;max-height:320px;object-fit:contain;border-radius:10px;background:#F6F7F4;cursor:pointer;margin:4px 0">\u200b',false);
  return key;
 })});
 Promise.all(jobs).then(function(){syncAnswerFromWYSIWYG();toast('图片已插入解析（保存错题后生效）')}).catch(function(){toast('图片处理失败')});
}
/* 给所见即所得编辑区绑定粘贴 / 拖放图片 */
function bindAnsImageDrop(box){
 if(!box||box._imgBound)return;box._imgBound=true;
 box.addEventListener('paste',function(e){
  var items=(e.clipboardData&&e.clipboardData.items)||[],files=[];
  for(var i=0;i<items.length;i++)if(items[i].kind==='file'&&/^image\//.test(items[i].type||'')){var f=items[i].getAsFile();if(f)files.push(f)}
  if(files.length){e.preventDefault();ansInsertImages(files);return}
  setTimeout(function(){if(normalizeEditorImgs(box))syncAnswerFromWYSIWYG()},0);
 });
 box.addEventListener('dragover',function(e){e.preventDefault();box.classList.add('dragover')});
 box.addEventListener('dragleave',function(){box.classList.remove('dragover')});
 box.addEventListener('drop',function(e){e.preventDefault();box.classList.remove('dragover');var fs=(e.dataTransfer&&e.dataTransfer.files)||[];if(fs.length)ansInsertImages(fs)});
 box.addEventListener('click',function(e){
  var im=e.target.closest?e.target.closest('img.ans-inline-img'):null;
  if(im&&box.contains(im)){e.preventDefault();openImgResize(im,imgSizeChanged)}
 });
 box.addEventListener('keydown',function(e){
  if(e.key!=='Delete'&&e.key!=='Backspace')return;
  var sel=window.getSelection(),n=sel&&sel.anchorNode;
  var img=n&&n.nodeType===1?n:(n&&n.parentElement);
  while(img&&img!==box&&!(img.classList&&img.classList.contains('ans-inline-img')))img=img.parentElement;
  if(img&&img!==box&&img.classList.contains('ans-inline-img')){e.preventDefault();img.remove();syncAnswerFromWYSIWYG()}
 });
}
function insertFormulaToAnswer(kind){
 var ta=document.getElementById('m-answer');if(!ta)return;
 if(kind==='image'){ansRememberCaret();var inp=document.getElementById('m-ans-file');if(inp)inp.click();return}
 if(kind==='table'){ansRememberCaret();openAnswerTableSheet(ta);return}
 if(kind==='fracnum'){ansRememberCaret();openFractionSheet(ta);return}
 if(kind==='tpl-manage'){openTplManager();return}
 var t=mSnippet(kind);if(!t){toast('这个模板还没内容，点「⚙ 管理模板」填一下');return}
 var box=document.getElementById('m-answer-wysiwyg');
 if(box){ansInsertFragmentAtCaret('\u200b'+ansHTML(t)+'\u200b',true);fillInlineImgs(box);return}
 var s=ta.selectionStart==null?ta.value.length:ta.selectionStart,e=ta.selectionEnd==null?s:ta.selectionEnd;
 var before=ta.value.slice(0,s),after=ta.value.slice(e),sep=before&&!/\n$/.test(before)?'\n':'',tail=after&&!/\n$/.test(t)?'\n':'';
 ta.value=before+sep+t+tail+after;
}
/* 所见即所得编辑区：textarea 作为隐藏数据源，上方 div 渲染成真表格 / 竖式分数，点格子即改。 */
var ZWSP='\u200b'; /* 零宽空格：放在分数 / 表格前后当光标锚点，让原子节点前后也能打字，序列化时过滤 */
/* 占位提示只在编辑区真的没内容时显示；表格 / 分数 / 文字都算内容 */
function syncAnsEmptyClass(){
 var box=document.getElementById('m-answer-wysiwyg');if(!box)return;
 var hasNode=box.querySelector('table,.ans-frac,img.ans-inline-img');
 var txt=(box.textContent||'').replace(/\u200b/g,'').trim();
 box.classList.toggle('empty',!hasNode&&!txt);
}
function refreshAnswerWYSIWYG(){
 var ta=document.getElementById('m-answer'),box=document.getElementById('m-answer-wysiwyg');if(!ta||!box)return;
 var raw=ta.value||'';box.innerHTML=ansHTML(raw);syncAnsEmptyClass();
 Array.prototype.forEach.call(box.querySelectorAll('table'),function(tbl){tbl.title='点表格编辑行列与内容';tbl.style.cursor='pointer'});
 Array.prototype.forEach.call(box.querySelectorAll('.ans-frac'),function(fr){fr.title='点分数修改 / 剪切';fr.style.cursor='pointer'});
 normalizeEditorImgs(box);
 Array.prototype.forEach.call(box.querySelectorAll('img.ans-inline-img'),function(img){img.title='点图看大图 · 选中后按 Delete 删除';img.style.cursor='pointer'});
 fillInlineImgs(box);
}
/* 取编辑区当前光标 Range；焦点不在编辑区内就放到末尾 */
function ansCaretRange(box){
 var sel=window.getSelection();
 if(sel&&sel.rangeCount){var r=sel.getRangeAt(0);if(r.commonAncestorContainer===box||box.contains(r.commonAncestorContainer))return r}
 var r2=document.createRange();r2.selectNodeContents(box);r2.collapse(false);return r2;
}
/* 点工具栏按钮前记住光标（避免按钮抢焦点后光标丢失） */
function ansRememberCaret(){
 var box=document.getElementById('m-answer-wysiwyg');if(!box)return;
 try{UI.ansCaret=ansCaretRange(box).cloneRange()}catch(e){}
}
/* 在真实光标处插入 HTML 片段，光标落到片段之后；useRemembered 用点按钮前记下的位置 */
function ansInsertFragmentAtCaret(html,useRemembered){
 var box=document.getElementById('m-answer-wysiwyg');if(!box)return null;
 box.focus();
 var range;
 try{range=(useRemembered&&UI.ansCaret)?UI.ansCaret:ansCaretRange(box)}catch(e){range=ansCaretRange(box)}
 try{range.deleteContents()}catch(e){}
 var node=null;
 try{var frag=document.createRange().createContextualFragment(html);node=frag.lastChild;range.insertNode(frag)}catch(e){}
 UI.ansCaret=null;
 if(node){try{var nr=document.createRange();nr.setStartAfter(node);nr.collapse(true);var s=window.getSelection();s.removeAllRanges();s.addRange(nr)}catch(e){}}
 syncAnswerFromWYSIWYG();renderTableEditBar();
 return node;
}
/* 所见即所得区 → 标记文本：全量反向序列化，用户在富文本区改的任何文字都能写回 */
function ansDOMToMarkup(root){
 var out='';
 function walk(node){
  if(node.nodeType===3){out+=node.nodeValue.replace(/\u200b/g,'');return}
  if(node.nodeType!==1)return;
  if(node.tagName==='TABLE'){
   var trs=node.querySelectorAll('tr'),rows=[];
   Array.prototype.forEach.call(trs,function(tr){rows.push(Array.prototype.map.call(tr.querySelectorAll('th,td'),function(td){return ansDOMToMarkup(td)}))});
   var cols=0,data=[];rows.forEach(function(r){cols=Math.max(cols,r.length)});
   rows.forEach(function(r){for(var j=0;j<cols;j++)data.push(r[j]||'')});
   out+=ansTableSerialize({r:rows.length,c:cols,h:node.querySelector('thead')?1:0,d:data});return;
  }
  if(node.classList&&node.classList.contains('ans-frac')){
   var n=node.querySelector('.n'),d=node.querySelector('.d');
   out+='〔'+(n?n.textContent:'')+'/'+(d?d.textContent:'')+'〕';return;
  }
  if(node.tagName==='IMG'){
   var ww=node.getAttribute('data-w')||'80%';
   if(node.classList&&node.classList.contains('ans-inline-img')){
    var key=node.getAttribute('data-inline');if(key){out+=imToken(imKey(key),ww);return}
   }
   var isrc=node.getAttribute('src')||'';if(imgUsableSrc(isrc))out+='〔图D:'+isrc+'|'+ww+'〕';return;
  }
  if(node.tagName==='BR'){out+='\n';return}
  Array.prototype.forEach.call(node.childNodes,walk);
  if(node.tagName==='DIV'||node.tagName==='P')out+='\n';
 }
 Array.prototype.forEach.call(root.childNodes,walk);
 return out.replace(/\n+$/,'');
}
function syncAnswerFromWYSIWYG(){
 var ta=document.getElementById('m-answer'),box=document.getElementById('m-answer-wysiwyg');if(!ta||!box)return;
 ta.value=ansDOMToMarkup(box);syncAnsEmptyClass();
}
/* 二级浮层：在错题编辑表单之上打开表格 / 分数编辑器，关闭后原表单内容不丢 */
function openSubSheet(html){
 closeSubSheet(true);
 var m=document.createElement('div');m.className='mask submask';m.id='submask';
 var s=document.createElement('div');s.className='sheet subsheet on';s.id='subsheet';s.innerHTML=html;
 document.body.appendChild(m);document.body.appendChild(s);
 m.addEventListener('click',function(){closeSubSheet()});
 return s;
}
function closeSubSheet(now){
 var s=document.getElementById('subsheet'),m=document.getElementById('submask');if(!s)return;
 s.classList.remove('on');if(m)m.classList.remove('on');
 if(now){s.remove();if(m)m.remove()}else setTimeout(function(){s.remove();if(m)m.remove()},180);
}
function ansInsertAt(ta,text,start,end){
 var before=ta.value.slice(0,start),after=ta.value.slice(end==null?start:end);
 ta.value=before+text+after;ta.focus();
 var pos=(before+text).length;try{ta.setSelectionRange(pos,pos)}catch(e){}
 if(typeof refreshAnswerWYSIWYG==='function')refreshAnswerWYSIWYG();
}
function formulaBarHTML(){
 var fixed=[['image','🖼 插入图片'],['table','▦ 插入表格'],['fracnum','½ 分数']];
 var built=Object.keys(BUILTIN_TPL_NAMES).filter(function(k){return M_HIDDEN.indexOf(k)<0}).map(function(k){return [k,mTplName(k)]});
 var mine=M_TPLS.map(function(t){return [t.id,t.name]});
 var list=fixed.concat(built,mine,[['tpl-manage','⚙ 管理模板']]);
 return '<div class="tiny muted" style="margin:7px 0 3px">插入图片 / 表格 / 分数 / 常用模板（点一下放到光标处；「⚙ 管理模板」可自己增删改）：</div><div class="row fbar-row" style="flex-wrap:wrap;gap:5px;margin-top:5px">'+list.map(function(x){
  var hot=x[0]==='image'||x[0]==='table'||x[0]==='fracnum',mg=x[0]==='tpl-manage';
  return '<button class="btn sm" type="button" data-finsert="'+x[0]+'" style="width:auto;flex:0 0 auto;margin-bottom:0'+(hot?';background:var(--tealbg);border-color:#B9E4D3;color:var(--teal);font-weight:600':mg?';background:#F1EFFA;border-color:#D8CFF0;color:#6B55A8;font-weight:600':'')+'">'+esc(x[1])+'</button>';
 }).join('')+'</div>'
}
var SOURCES=['国考','广东省考','陕西省考','模拟卷','其他'];
/* 错题来源：固定四类（套卷/习题册/APP刷题/自由来），可增删改。老数据自动映射到这四类 */
var DEFAULT_SRC_TYPES=['套卷','习题册','APP 刷题','自由来'];
var SRC_LEGACY={'教材 / 习题册':'习题册','习题册':'习题册','APP 刷题':'APP 刷题','网课讲义':'自由来','自由来源':'自由来','自由来':'自由来','套卷':'套卷','PDF 导入':'套卷'};
function srcTypes(){var a=(typeof ST!=='undefined'&&ST&&ST.srcTypes)||DEFAULT_SRC_TYPES;return Array.isArray(a)&&a.length?a:DEFAULT_SRC_TYPES}
/* 来源类型下拉/筛选项：四类 + 资料库书名（电脑端导回标成「资料库」）+ 错题里实际用到的类型，去重。
   只用于显示与筛选，不写回 ST.srcTypes，避免污染可编辑的四类。 */
function allSourceTypes(){
 var out=srcTypes().slice();
 if((ST.materials||[]).length&&out.indexOf('资料库')<0)out.push('资料库');
 (ST.mistakes||[]).forEach(function(m){var t=m&&m.sourceType;if(t&&out.indexOf(t)<0)out.push(t)});
 return out;
}
/* 来源名称候选：资料库书名 + 套卷名 + 已有错题来源名，供 input 的 datalist 用 */
function sourceNameCandidates(){var out=[];
 (ST.materials||[]).forEach(function(m){if(m&&m.name&&out.indexOf(m.name)<0)out.push(m.name)});
 (ST.papers||[]).forEach(function(p){if(p&&p.name&&out.indexOf(p.name)<0)out.push(p.name)});
 (ST.mistakes||[]).forEach(function(m){if(m&&m.sourceName&&out.indexOf(m.sourceName)<0)out.push(m.sourceName)});
 return out;
}
var SRC_TYPES=DEFAULT_SRC_TYPES.slice();
var ROUND_GAP=[1,3,7,15,30],ROUND_NAME=['第一轮','第二轮','第三轮','第四轮','第五轮'];
var TIER_DEF={
 '70':{politics:{c:15,t:15},common:{c:8,t:null},verbal:{c:22,t:27},math:{c:3,t:5},judge:{c:27,t:35},data:{c:16,t:30}},
 '75':{politics:{c:15,t:15},common:{c:8,t:null},verbal:{c:23,t:27},math:{c:5,t:10},judge:{c:30,t:33},data:{c:17,t:27}},
 '80':{politics:{c:16,t:15},common:{c:8,t:null},verbal:{c:24,t:27},math:{c:7,t:15},judge:{c:31,t:33},data:{c:18,t:25}}
};
var ST,UI={tab:'work',paperType:'xingce',anaType:'xingce',source:'全部',anaPaper:'',mistakeFilter:'全部',subAdd:{},subAna:{},editPaper:null,editMistake:null,tierDraft:null,habitDraft:null,mindId:'',draftMods:null,flashRevealed:false,flashList:[],flashIdx:0,noteRevealed:false,noteList:[],noteIdx:0,noteDraft:null,noteFilter:'全部',noteView:'list',mindFocus:'全部',groupMistake:false,groupNote:false,batchMode:false,batchSel:{},batchVisible:[],foldGroups:{},taskFold:{},planDay:{},reciteMs:'',reciteIdx:0,reciteShow:false,recitePrompted:false,exportForm:null,searchMistake:'',searchNote:'',reciteHist:[],reciteBack:null,reciteFlip:'q',recitePlanEdit:null,addMode:'paper',anaMode:'paper',pracFold:{}};

/* 关键词 + 模糊搜索：先子串，再按字符顺序子序列（如「资分」命中「资料分析」） */
function fuzzyHit(text,q){
 var s=String(text==null?'':text),k=String(q==null?'':q).trim().toLowerCase();
 if(!k)return true;if(!s)return false;
 var ls=s.toLowerCase();if(ls.indexOf(k)>=0)return true;
 var pi=0;for(var i=0;i<ls.length&&pi<k.length;i++)if(ls[i]===k[pi])pi++;
 return pi===k.length;
}
function searchBoxHTML(scope,val,n){
 return '<div style="display:flex;gap:6px;margin-bottom:8px"><input id="srch-'+scope+'" data-scope="'+scope+'" placeholder="搜索关键词（可模糊，如「资分」）" value="'+esc(val)+'" style="flex:1;font-size:12px"><button class="btn sm" data-act="search-clear" data-scope="'+scope+'">'+(val?'✕ 清空':'搜索')+'</button></div>';
}

/* ============ 工作台：模块导航 + 自定义顺序 ============ */
var WORK_MODS=[{id:'arrange',name:'今日安排',icon:'🕒'},{id:'plan',name:'备考计划',icon:'📋'},{id:'week',name:'本周打卡',icon:'📅'},{id:'milestone',name:'里程碑',icon:'🎯'},{id:'metrics',name:'数据概览',icon:'📊'},{id:'tasks',name:'今日任务',icon:'✅'},{id:'countdown',name:'考试倒计时',icon:'⏳'},{id:'focus',name:'专注',icon:'🎯'},{id:'materials',name:'资料库',icon:'📚'},{id:'courses',name:'网课进度',icon:'🎬'}];
function workOrder(){
 var def=WORK_MODS.map(function(m){return m.id}),o=ST.workOrder,out=[];
 if(Array.isArray(o)&&o.length)o.forEach(function(x){if(def.indexOf(x)>=0&&out.indexOf(x)<0)out.push(x)});
 /* 老用户已存顺序里没有专注：插到倒计时后面；没存过则用 WORK_MODS 默认顺序（专注本就在倒计时后） */
 if(out.length&&out.indexOf('focus')<0){var ci=out.indexOf('countdown');out.splice(ci>=0?ci+1:out.length,0,'focus')}
 def.forEach(function(x){if(out.indexOf(x)<0)out.push(x)});
 return out;
}
function workNavHighlight(){
 var chips=document.querySelectorAll('#sidebar .sb-item[data-m]');if(!chips.length)return;
 var best='',bestD=1e9;
 chips.forEach(function(c){
  var m=document.getElementById('wmod-'+c.getAttribute('data-m'));if(!m)return;
  var d=Math.abs(m.getBoundingClientRect().top-8);
  if(d<bestD){bestD=d;best=c.getAttribute('data-m')}
 });
 if(best)UI.sbCur=best;
 chips.forEach(function(c){c.classList.toggle('on',c.getAttribute('data-m')===best)});
}
function workOrderSheet(){
 var ord=workOrder(),h='<h2>调整工作台顺序</h2><div class="tiny muted" style="margin:-6px 0 10px">点 ↑ ↓ 移动板块位置，顺序保存在本机；顶部导航会跟着变。</div>';
 ord.forEach(function(id,i){
  var m=WORK_MODS.find(function(x){return x.id===id});if(!m)return;
  h+='<div class="row" style="padding:7px 0;border-top:.5px solid var(--line)"><span class="tiny muted" style="width:16px;flex:none">'+(i+1)+'</span><span class="grow" style="font-size:13px;min-width:0">'+m.icon+' '+esc(m.name)+'</span><button class="btn sm" style="width:40px;flex:none;padding:6px 0" data-act="work-order-move" data-m="'+id+'" data-v="-1"'+(i===0?' disabled':'')+'>↑</button><button class="btn sm" style="width:40px;flex:none;padding:6px 0" data-act="work-order-move" data-m="'+id+'" data-v="1"'+(i===ord.length-1?' disabled':'')+'>↓</button></div>';
 });
 h+='<button class="btn wide" data-act="work-order-reset" style="margin-top:12px">恢复默认顺序</button>';
 h+='<button class="btn primary wide" data-act="sheet-close" style="margin-top:6px">完成</button>';
 showSheet(h);
}
/* ============ 左侧竖排侧边栏（分组 / 最近 / 新建任务） ============ */
var SB_PAGES=[['work','工作台','🏠'],['game','备考成长','🌱'],['add','记卷','✍️'],['analysis','分析','📈'],['mistakes','错题','📕'],['recite','背诵','🔁'],['notes','知识','📚'],['me','我的','⚙️']];
function sbRecent(){return Array.isArray(ST.sbRecent)?ST.sbRecent:[]}
function sbPushRecent(kind,id){
 var r=sbRecent().filter(function(x){return !(x.k===kind&&x.id===id)});
 r.unshift({k:kind,id:id,at:Date.now()});ST.sbRecent=r.slice(0,6);save();
}
function renderSidebar(){
 var host=document.getElementById('sb-body');if(!host)return;
 var h='<button class="sb-newbtn" data-act="sb-new">＋ 新建任务</button>';
 // 最近访问（页面 + 板块）
 var rec=sbRecent(),shown=0;
 if(rec.length){
  var rl='<div class="sb-sec"><div class="sb-sect"><span>最近</span></div>';
  rec.forEach(function(x){
   if(shown>=5)return;
   var nm='',ic='',act='',attr='';
   if(x.k==='tab'){var pg=SB_PAGES.find(function(p){return p[0]===x.id});if(!pg)return;nm=pg[1];ic=pg[2];act='sb-tab';attr='data-tab="'+x.id+'"'}
   else{var m=WORK_MODS.find(function(q){return q.id===x.id});if(!m)return;nm=m.name;ic=m.icon;act='sb-jump';attr='data-m="'+x.id+'"'}
   rl+='<button class="sb-item'+(act==='sb-tab'&&UI.tab===x.id?' on':'')+'" data-act="'+act+'" '+attr+'><span class="ico">'+ic+'</span><span class="grow">'+esc(nm)+'</span></button>';shown++;
  });
  if(shown)host.innerHTML=rl+'</div>';else host.innerHTML='';
 } else host.innerHTML='';
 h+=host.innerHTML;host.innerHTML='';
 // 功能入口底部 tab 已有，侧边栏不再重复；只保留新建任务 / 最近 / 工作台板块
 // 工作台板块分组（可排序）
 h+='<div class="sb-sec"><div class="sb-sect"><span>工作台板块</span><span class="grow"></span><button class="toggle" data-act="work-order-sheet">⇅ 排序</button></div>';
 workOrder().forEach(function(id){
  var m=WORK_MODS.find(function(x){return x.id===id});if(!m)return;
  h+='<button class="sb-item'+(UI.tab==='work'&&UI.sbCur===id?' on':'')+'" data-act="sb-jump" data-m="'+id+'"><span class="ico">'+m.icon+'</span><span class="grow">'+esc(m.name)+'</span></button>';
 });
 h+='</div>';
 host.innerHTML=h;
}
function sbNewSheet(){
 showSheet('<h2>新建任务</h2><div class="tiny muted" style="margin:-6px 0 12px">快捷创建，存到本机。</div>'+
  '<button class="btn wide" data-act="sb-quick" data-v="paper">✍️ 记一套卷</button>'+
  '<button class="btn wide" data-act="sb-quick" data-v="mistake">📕 记一道错题</button>'+
  '<button class="btn wide" data-act="sb-quick" data-v="note">📚 记一条知识</button>'+
  '<button class="btn wide" data-act="sb-quick" data-v="countdown">⏳ 添加倒计时</button>'+
  '<button class="btn wide" data-act="sb-quick" data-v="plan">📋 制定备考计划</button>'+
  '<button class="btn wide" data-act="sb-quick" data-v="fixed">🕒 编辑固定时间</button>');
}
function toggleSidebar(force){
 var narrow=window.innerWidth<=820;
 var b=document.body;
 if(narrow){var on=force==null?!b.classList.contains('sb-open'):force;b.classList.toggle('sb-open',on)}
 else{var col=force==null?!b.classList.contains('sb-collapsed'):force;b.classList.toggle('sb-collapsed',col);ST.sbCollapsed=col;save()}
 if(window.innerWidth>820)renderSidebar();
}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
/* 内嵌图标记：〔图:key|80%〕，key 是 IndexedDB 的键，竖线后是显示宽度（可省） */
function imKey(tok){return String(tok==null?'':tok).split('|')[0]}
function imWidth(tok){var w=String(tok==null?'':tok).split('|')[1]||'';return /^\d{1,3}(\.\d+)?(px|%)$/.test(w)?w:'80%'}
function imToken(key,w){return '〔图:'+key+(w?'|'+w:'')+'〕'}
/* 整段图文粘贴进来的普通 <img> 也要保住：纳入图片体系，避免打字/保存时被丢掉 */
function imgUsableSrc(src){return !!src&&src!=='undefined'&&src!=='null'&&/^(data:|blob:|https?:|\/|\.{1,2}\/)/i.test(src)}
function normalizeEditorImgs(box){
 var changed=false;
 Array.prototype.forEach.call(box&&box.querySelectorAll?box.querySelectorAll('img'):[],function(img){
  if(img.classList&&img.classList.contains('ans-inline-img')&&img.getAttribute('data-inline'))return;
  var src=img.getAttribute('src')||'';if(!imgUsableSrc(src))return;
  img.classList.add('ans-inline-img');
  if(!img.getAttribute('data-w'))img.setAttribute('data-w','80%');
  img.setAttribute('contenteditable','false');
  if(!img.style.maxWidth)img.style.maxWidth='100%';
  if(!img.style.width)img.style.width=img.getAttribute('data-w');
  img.style.cursor='pointer';img.title='点图片改大小 / 删除';
  changed=true;
 });
 return changed;
}
/* 点图片改宽度：浮层不打断当前编辑面板（模板管理 / 错题编辑都能用） */
function openImgResize(img,after){
 if(!img)return;var old=document.getElementById('imgresizepop');if(old)old.remove();
 var cur=img.getAttribute('data-w')||'80%',n=parseInt(cur,10)||80;
 var pop=document.createElement('div');pop.id='imgresizepop';
 pop.style.cssText='position:fixed;z-index:9999;background:#fff;border:1px solid #BFE3D4;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.14);padding:10px 12px;width:210px;font-size:12px;color:var(--text,#2C2C2A)';
 pop.innerHTML='<div style="margin-bottom:6px;font-weight:600">图片宽度 <span id="ir-val">'+n+'%</span></div><input id="ir-range" type="range" min="20" max="100" value="'+n+'" style="width:100%;accent-color:#0F6E56"><div style="display:flex;gap:4px;flex-wrap:wrap;margin:8px 0 4px">'+[50,70,80,100].map(function(v){return '<button type="button" class="btn sm ir-preset" data-v="'+v+'" style="flex:1;margin:0;min-width:38px">'+v+'%</button>'}).join('')+'</div><div style="display:flex;gap:6px"><button type="button" class="btn sm danger" id="ir-del" style="flex:1">删除图片</button><button type="button" class="btn primary sm" id="ir-done" style="flex:1">完成</button></div>';
 document.body.appendChild(pop);
 var rect=img.getBoundingClientRect();pop.style.left=Math.max(8,Math.min(window.innerWidth-218,rect.left+12))+'px';pop.style.top=Math.max(8,Math.min(window.innerHeight-190,rect.top+16))+'px';
 function set(v){v=Math.max(20,Math.min(100,parseInt(v,10)||80));pop.querySelector('#ir-val').textContent=v+'%';pop.querySelector('#ir-range').value=v;img.setAttribute('data-w',v+'%');img.style.width=v+'%';img.style.maxWidth='100%';img.style.maxHeight='none';if(after)after(img)}
 pop.querySelector('#ir-range').oninput=function(e){set(e.target.value)};
 Array.prototype.forEach.call(pop.querySelectorAll('.ir-preset'),function(b){b.onclick=function(){set(b.getAttribute('data-v'))}});
 pop.querySelector('#ir-done').onclick=function(){pop.remove()};
 pop.querySelector('#ir-del').onclick=function(){img._ed=img.closest?img.closest('.ans-editor'):null;img.remove();if(after)after(img);pop.remove()};
 pop.addEventListener('click',function(e){e.stopPropagation()});
 setTimeout(function(){document.addEventListener('click',function h(e){if(pop.parentNode&&!pop.contains(e.target)&&e.target!==img){pop.remove();document.removeEventListener('click',h,true)}},true)},0);
}
function imgSizeChanged(img){
 var ed=(img&&img._ed)||(img&&img.closest?img.closest('.ans-editor'):null);if(!ed)return;
 if(ed.id==='m-answer-wysiwyg')syncAnswerFromWYSIWYG();
 else if(ed._ta&&typeof syncAnswerFromWYSIWYG==='function'){syncAnswerFromWYSIWYG(ed._ta);ed._ta.dispatchEvent(new Event('change',{bubbles:true}))}
 ed.dispatchEvent(new Event('input',{bubbles:true}));
}
/* 答案解析渲染：换行照显、竖式分数 〔400/9〕、结构化表格 〔表〕...〔/表〕；旧 Markdown 管道表格照常兼容。 */
function ansHTML(text){
 var s=String(text==null?'':text);if(!s)return '';
 var blocks=[];
 /* v122：解析内嵌图片 〔图:key〕 —— 手机编辑区粘贴/拖入的图片，key 存 IndexedDB */
 s=s.replace(/〔图:([^〕]+)〕/g,function(m,tok){var key=imKey(tok),w=imWidth(tok),tag='\u0002I'+(blocks.length)+'\u0002';blocks.push('<img class="ans-inline-img zoomimg" data-inline="'+esc(key)+'" data-w="'+esc(w)+'" src="" alt="解析里的图片（点一下改大小）" style="width:'+esc(w)+';max-width:100%;object-fit:contain;border-radius:10px;background:#F6F7F4;cursor:pointer;margin:4px 0">');return tag});
 s=s.replace(/〔图D:([^〕]+)〕/g,function(m,tok){var w=imWidth(tok),tag='\u0002I'+(blocks.length)+'\u0002';blocks.push('<img class="ans-inline-img zoomimg" data-w="'+esc(w)+'" src="'+esc(imKey(tok))+'" alt="图片" style="width:'+esc(w)+';max-width:100%;object-fit:contain;border-radius:10px;background:#F6F7F4;cursor:pointer;margin:4px 0">');return tag});
 s=s.replace(new RegExp(ANS_TABLE_RE.source,'g'),function(m,json){
  var t=ansTableParse(json);if(!t)return m;
  var tag='\u0001T'+(blocks.length)+'\u0001';blocks.push(ansTableHTML(t));return tag;
 });
 var lines=s.split('\n'),out=[],i=0;
 while(i<lines.length){
  var line=lines[i];
  if(/^\s*\|.*\|\s*$/.test(line)){
   var rows=[];
   while(i<lines.length&&/^\s*\|.*\|\s*$/.test(lines[i])){rows.push(lines[i]);i++}
   var tb='<table>';
   rows.forEach(function(r,ri){
    var cs=r.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(function(x){return x.trim()});
    if(cs.length&&cs.every(function(x){return /^:?-{2,}:?$/.test(x)}))return;
    tb+='<tr>'+cs.map(function(c){return ri===0?'<th>'+ansInlineHTML(c)+'</th>':'<td>'+ansInlineHTML(c)+'</td>'}).join('')+'</tr>';
   });
   out.push(tb+'</table>');continue;
  }
  out.push(ansInlineHTML(line));i++;
 }
 var html='<div class="ans-rich">'+out.join('\n').replace(/\u0001T(\d+)\u0001/g,function(_,n){return blocks[parseInt(n,10)]||''}).replace(/\u0002I(\d+)\u0002/g,function(_,n){return blocks[parseInt(n,10)]||''})+'</div>';
 if(html.indexOf('ans-inline-img')>=0)setTimeout(function(){fillInlineImgs(document)},0);
 return html;
}
/* 解析内嵌图：渲染后异步把 IndexedDB 里的图片填进 src（编辑区/详情/闪卡通用） */
function fillInlineImgs(root){
 root=root||document;
 Array.prototype.forEach.call(root.querySelectorAll('img.ans-inline-img[data-inline]'),function(img){
  if(img._filled)return;img._filled=true;
  idbGet(imKey(img.getAttribute('data-inline'))).then(function(v){if(v)img.src=v}).catch(function(){});
 });
}
/* WPS 式插入表格：先选行列（悬停高亮网格），再逐格填内容，最后写回解析 */
function openAnswerTableSheet(ta,editIdx){
 var exist=answerTableMarkers(ta),old=editIdx==null?null:exist[editIdx];
 UI.tableDraft=old?{r:old.data.r,c:old.data.c,h:!!old.data.h,d:(old.data.d||[]).slice(),start:old.start,end:old.end,editing:true}:{r:0,c:0,h:true,d:[],start:ta.selectionStart==null?ta.value.length:ta.selectionStart,end:ta.selectionEnd==null?ta.selectionStart:ta.selectionEnd,editing:false};
 UI.tableSel=0;if(old){var draft=UI.tableDraft;draft.r=old.data.r;draft.c=old.data.c;draft.h=!!old.data.h;draft.d=(old.data.d||[]).slice();while(draft.d.length<draft.r*draft.c)draft.d.push('');renderTableCellSheet(ta)}else renderTableGridSheet(ta,exist);
}
function renderTableGridSheet(ta,exist){
 var s=openSubSheet('<h2>插入表格</h2><div class="tiny muted" style="margin:-6px 0 10px">像 Word 一样，在下面的网格里划选行列；也可以直接编辑解析里已有的表格。</div>'
 +'<div class="tblpick" id="tblpick">'+Array.from({length:80},function(_,i){return '<i data-r="'+(Math.floor(i/10)+1)+'" data-c="'+(i%10+1)+'"></i>'}).join('')+'</div>'
 +'<div class="small" id="tblpick-label" style="text-align:center;margin:8px 0;color:var(--teal);font-weight:600">移动或点击选择行列</div>'
 +'<div class="grid2" style="gap:6px;margin-bottom:8px"><div class="field" style="margin:0"><label>行</label><input id="tbl-r" type="number" min="1" max="20" value="3"></div><div class="field" style="margin:0"><label>列</label><input id="tbl-c" type="number" min="1" max="10" value="3"></div></div>'
 +'<button class="btn primary wide" id="tbl-new">按行列新建表格</button>'
 +(exist&&exist.length?'<div class="divider"></div><div class="small muted" style="margin-bottom:6px">解析里已有 '+exist.length+' 个表格，点它直接改</div>'+exist.map(function(t,i){return '<button class="btn wide tbl-edit" data-i="'+i+'" style="margin-bottom:6px">✎ 表格 '+(i+1)+'（'+(t.data.r||0)+' 行 × '+(t.data.c||0)+' 列）</button>'}).join(''):'')
 +'<button class="btn wide" id="tbl-cancel" style="margin-top:8px">取消</button>');
 var cells=s.querySelectorAll('#tblpick i');
 function highlight(r,c){Array.prototype.forEach.call(cells,function(el){var er=+el.getAttribute('data-r'),ec=+el.getAttribute('data-c');el.classList.toggle('on',er<=r&&ec<=c)});document.getElementById('tblpick-label').textContent=r+' 行 × '+c+' 列'}
 Array.prototype.forEach.call(cells,function(el){el.addEventListener('mouseover',function(){highlight(+el.getAttribute('data-r'),+el.getAttribute('data-c'))});el.addEventListener('click',function(){var r=+el.getAttribute('data-r'),c=+el.getAttribute('data-c');document.getElementById('tbl-r').value=r;document.getElementById('tbl-c').value=c;highlight(r,c);startTableEdit(ta)})});
 s.querySelector('#tbl-new').addEventListener('click',function(){startTableEdit(ta)});
 s.querySelector('#tbl-cancel').addEventListener('click',closeSubSheet);
 Array.prototype.forEach.call(s.querySelectorAll('.tbl-edit'),function(btn){btn.addEventListener('click',function(){openAnswerTableSheet(ta,parseInt(btn.getAttribute('data-i'),10))})});
}
function startTableEdit(ta){
 var d=UI.tableDraft,r=Math.max(1,Math.min(20,parseInt(document.getElementById('tbl-r').value,10)||3)),c=Math.max(1,Math.min(10,parseInt(document.getElementById('tbl-c').value,10)||3));
 if(!d.d.length||d.r!==r||d.c!==c){d.r=r;d.c=c;d.d=Array.from({length:r*c},function(){return ''})}
 UI.tableSel=0;renderTableCellSheet(ta);
}
function syncTableCells(){
 var s=document.getElementById('subsheet');if(!s)return;
 Array.prototype.forEach.call(s.querySelectorAll('[data-ti]'),function(el){UI.tableDraft.d[parseInt(el.getAttribute('data-ti'),10)]=el.value});
}
function renderTableCellSheet(ta){
 var d=UI.tableDraft,r=d.r,c=d.c,s=openSubSheet('<h2>编辑表格 · '+r+' 行 × '+c+' 列</h2><div class="tiny muted" style="margin:-6px 0 10px">点格子输入内容；选中格子后可加 / 删行列。首行可当表头。</div>'
 +'<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn sm" data-tbl="row+">＋ 行</button><button class="btn sm" data-tbl="row-">－ 行</button><button class="btn sm" data-tbl="col+">＋ 列</button><button class="btn sm" data-tbl="col-">－ 列</button><button class="btn sm" data-tbl="head">'+(d.h?'✓ 首行表头':'首行表头')+'</button></div>'
 +'<div class="tblwrap"><table class="tbledit">'+Array.from({length:r},function(_,i){return '<tr>'+Array.from({length:c},function(__,j){var k=i*c+j;return '<td'+(UI.tableSel===k?' class="sel"':'')+'><textarea data-ti="'+k+'" rows="2" placeholder="第'+(i+1)+'行·'+(j+1)+'列">'+esc(d.d[k]||'')+'</textarea></td>'}).join('')+'</tr>'}).join('')+'</table></div>'
 +'<button class="btn primary wide" id="tbl-save" style="margin-top:12px">插入到解析</button><button class="btn wide" id="tbl-back">返回</button>');
 Array.prototype.forEach.call(s.querySelectorAll('[data-ti]'),function(el){el.addEventListener('focus',function(){UI.tableSel=parseInt(el.getAttribute('data-ti'),10);Array.prototype.forEach.call(s.querySelectorAll('td'),function(td){td.classList.remove('sel')});el.parentNode.classList.add('sel')})});
 Array.prototype.forEach.call(s.querySelectorAll('[data-tbl]'),function(btn){btn.addEventListener('click',function(){syncTableCells();tableStructEdit(ta,btn.getAttribute('data-tbl'))})});
 s.querySelector('#tbl-save').addEventListener('click',function(){
  syncTableCells();closeSubSheet();
  if(d.editing){ansInsertAt(ta,ansTableSerialize(d),d.start,d.end);refreshAnswerWYSIWYG();toast('表格已更新')}
  else{ansInsertFragmentAtCaret('\u200b'+ansTableHTML(d)+'\u200b',true);toast('表格已插入 · 可直接接着打字')}
  if(typeof renderTableEditBar==='function')renderTableEditBar();
 });
 s.querySelector('#tbl-back').addEventListener('click',function(){syncTableCells();openAnswerTableSheet(ta)});
}
function tableStructEdit(ta,act){
 var d=UI.tableDraft,r=d.r,c=d.c,sel=UI.tableSel||0,si=Math.floor(sel/c),sj=sel%c;
 if(act==='row+'){d.d.splice((si+1)*c,0,...Array.from({length:c},function(){return ''}));d.r++}
 else if(act==='row-'){if(r<=1)return toast('至少保留一行');d.d.splice(si*c,c);d.r--;UI.tableSel=Math.max(0,Math.min(d.r-1,si-1))*c+sj}
 else if(act==='col+'){for(var i=r-1;i>=0;i--)d.d.splice(i*c+c,0,'');d.c++;UI.tableSel=si*d.c+sj}
 else if(act==='col-'){if(c<=1)return toast('至少保留一列');for(var k=r-1;k>=0;k--)d.d.splice(k*c+sj,1);d.c--;UI.tableSel=si*d.c+Math.max(0,sj-1)}
 else if(act==='head'){d.h=!d.h}
 renderTableCellSheet(ta);
}
function openFractionSheet(ta,editFr){
 var editing=!!editFr,oldN=editing?(editFr.querySelector('.n')?editFr.querySelector('.n').textContent:''):'',oldD=editing?(editFr.querySelector('.d')?editFr.querySelector('.d').textContent:''):'';
 var s=openSubSheet('<h2>'+(editing?'编辑分数':'插入分数')+'</h2><div class="tiny muted" style="margin:-6px 0 10px">输入分子和分母，解析里会显示成竖式分数（横杠在中间）。</div><div class="grid2"><div class="field"><label>分子（上）</label><input id="frac-n" value="'+esc(oldN)+'" placeholder="如 400"></div><div class="field"><label>分母（下）</label><input id="frac-d" value="'+esc(oldD)+'" placeholder="如 9"></div></div><div class="card tight" style="text-align:center;min-height:66px"><div class="tiny muted">预览</div><div id="frac-preview" style="font-size:18px;margin-top:6px">—</div></div><button class="btn primary wide" id="frac-ok" style="margin-top:12px">'+(editing?'保存分数':'插入分数')+'</button>'+(editing?'<button class="btn wide danger" id="frac-del">删除这个分数</button>':'')+'<button class="btn wide" id="frac-cancel">取消</button>');
 function preview(){var n=s.querySelector('#frac-n').value.trim(),d=s.querySelector('#frac-d').value.trim();s.querySelector('#frac-preview').innerHTML=(n&&d)?'<span class="ans-frac"><span class="n">'+esc(n)+'</span><span class="d">'+esc(d)+'</span></span>':'—'}
 s.querySelector('#frac-n').addEventListener('input',preview);s.querySelector('#frac-d').addEventListener('input',preview);preview();
 function fracNode(n,d){return '<span class="ans-frac" contenteditable="false"><span class="n">'+esc(n)+'</span><span class="d">'+esc(d)+'</span></span>'}
 s.querySelector('#frac-ok').addEventListener('click',function(){
  var n=s.querySelector('#frac-n').value.trim(),d=s.querySelector('#frac-d').value.trim();if(!n||!d)return toast('分子分母都要填');
  if(editing&&editFr.parentNode){editFr.querySelector('.n').textContent=n;editFr.querySelector('.d').textContent=d;syncAnswerFromWYSIWYG();closeSubSheet();toast('分数已更新')}
  else{ansInsertFragmentAtCaret('\u200b'+fracNode(n,d)+'\u200b',true);closeSubSheet();toast('分数已插入 · 可直接接着打字')}
 });
 if(editing)s.querySelector('#frac-del').addEventListener('click',function(){if(editFr.parentNode)editFr.parentNode.removeChild(editFr);syncAnswerFromWYSIWYG();closeSubSheet();toast('分数已删除')});
 s.querySelector('#frac-cancel').addEventListener('click',closeSubSheet);
}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function pad(n){return n<10?'0'+n:''+n}
function fmt(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function today(){return fmt(new Date())}
/* v136：日期回看。UI.viewDate 只影响「今日安排 + 今日任务」这两个视图，
   打卡写进所选日期，但备考进度/专注/统计仍按真实今天，别处不受影响。
   刷新页面自动回到今天，避免下次打开还停在昨天。 */
function viewDay(){return UI.viewDate||today()}
function viewIsToday(){return viewDay()===today()}
function viewSet(d){if(d&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d===today())delete UI.viewDate;else UI.viewDate=d||null}
function viewShift(n){viewSet(addDays(viewDay(),n))}
function viewDateNavHTML(){
 var d=viewDay(),ro=!viewIsToday(),wd=['日','一','二','三','四','五','六'][new Date(d+'T00:00:00').getDay()];
 var lab=cnDate(d)+' 周'+wd;
 /* 日期单独占一行，按钮下面等宽排四个：避免窄屏把「12月9日 周三」挤成三行 */
 return '<div style="margin:-2px 0 8px;padding:8px 9px;background:var(--soft,#F7F6F1);border-radius:14px;">'+
  '<div class="row" style="gap:6px;margin-bottom:7px;"><span class="small" style="font-weight:600;white-space:nowrap;">'+lab+'</span>'+
  (ro?'<span class="pill amber" style="white-space:nowrap;">回看</span>':'')+'<span class="grow"></span>'+
  (ro?'<button class="chip on" data-act="view-today" style="white-space:nowrap;">回今天</button>':'')+'</div>'+
  '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;">'+
  '<button class="chip" data-act="view-shift" data-v="-1" title="前一天" style="white-space:nowrap;padding:6px 2px;overflow:hidden;text-overflow:ellipsis;">‹ 前一天</button>'+
  '<button class="chip '+(ro?'':'on')+'" data-act="view-today" style="white-space:nowrap;padding:6px 2px;">今天</button>'+
  '<button class="chip" data-act="view-shift" data-v="1" title="后一天" style="white-space:nowrap;padding:6px 2px;overflow:hidden;text-overflow:ellipsis;">后一天 ›</button>'+
  '<button class="chip" data-act="view-cal" title="选任意日期" style="white-space:nowrap;padding:6px 2px;overflow:hidden;text-overflow:ellipsis;">📅 选日期</button>'+
  '</div></div>';
}
function viewCalSheet(){
 var d=viewDay(),h='<h2>跳到某一天</h2><div class="note" style="margin:0 0 10px;">选好日期后，「今日安排」和「今日任务」会显示那天的计划与打卡状态；<b>只能打卡，改计划要先回今天</b>。</div>';
 h+='<div class="field"><label>日期</label><input id="vd-date" type="date" value="'+d+'"></div>';
 h+='<div class="chips" style="margin:8px 0"><button class="chip" data-act="view-quick" data-v="-7">上周这天</button><button class="chip" data-act="view-quick" data-v="-1">昨天</button><button class="chip" data-act="view-quick" data-v="1">明天</button><button class="chip" data-act="view-quick" data-v="7">下周这天</button></div>';
 h+='<button class="btn primary wide" data-act="view-date-apply">查看这天</button><button class="btn wide" data-act="view-today" style="margin-top:6px">回到今天</button>';
 showSheet(h);
}
/* 非今天视图只可查看和打卡；改任务/改固定时段/导入 AI 一律先回今天，免得把历史计划覆盖掉 */
var VIEW_EDIT_ACTS={ 'plan-edit':1,'plan-save':1,'plan-move':1,'plan-remove':1,'part-sheet':1,'part-save':1,'log-time':1,'confirm-actual':1,'log-time-clear':1,
 'restore-plan-items':1,'ai-import-sheet':1,'ai-import-apply':1,'ai-plan-sheet':1,'ai-plan-apply':1,'reroll-plan':1,
 'auto-clear-sheet':1,'auto-clear-pick':1,'auto-clear-all':1,'auto-clear-none':1,'auto-clear-apply':1,
 'task-schedule':1,'del-task':1,'manual-task-sheet':1,'import-sheet':1,'schedule-sheet':1,'scheme-edit':1,'fixed-edit':1,
 'class-drill-start':1,'class-drill-edit':1,'class-settle':1 };
function guardViewEdit(a){if(VIEW_EDIT_ACTS[a]&&!viewIsToday()){toast('回今天才能改计划，这里只回看和打卡');return false}return true}
function addDays(s,n){var d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return fmt(d)}
function dayDiff(a,b){return Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/86400000)}
function cnDate(s){if(!s)return '—';var p=s.split('-');return p[1].replace(/^0/,'')+'月'+p[2].replace(/^0/,'')+'日'}
function num(v){var n=parseFloat(v);return isNaN(n)?null:n}
function pct(a,b){return (a>0&&b>0)?a/b:null}
function fmtPct(v){return v==null?'—':Math.round(v*100)+'%'}
function fmtNum(v,d){if(v==null)return '—';return Number(v).toFixed(d==null?1:d)}
/* ===== v259 每日复盘结构化数据 + 任意 AI 可读可写的交接包 ===== */
var AI_HANDOFF_SKILL=[
 "# 考公诊断与周期重排（v313）",
 "",
 "## 用途",
 "",
 "把「排课表」转换成「练题驱动 + 每日复盘 + 周期重排」：用户只负责执行与记录，AI 负责诊断错因与权重、输出下一个窗口的具体调整。适用于「考公罗盘」项目（陕西西安省考，目标 210 = 行测 115 + 申论 95，按陕西 300 分制显示）。",
 "",
 "## 触发场景",
 "",
 "- 用户首次换 AI 接手，粘贴本 skill 与 App 交接包",
 "- 用户发每日复盘（5 个数字或一段文字）",
 "- 用户发粉笔周日模考报告 / 记卷成绩",
 "- 用户导入错题框选包 / 知识点后，问「后面应该安排什么任务」",
 "- 用户要求窗口切换（2 天 → 4 天 → 6 天）或问「今天/这周怎么调」「背诵怎么安排/检测」",
 "",
 "## 一、单位周期：2 / 4 / 6 天窗口（防混淆，必读）",
 "",
 "「2 / 4 / 6」是三种重排窗口的天数，**不是数字 246、也不是软件版本号**（v246 是打印补修、v248 是真题试卷）。按恢复期起点 studyPlan.start = 2026-12-22 计算：",
 "",
 "| 阶段 | 时间 | ramp | 单位窗口 | 重排动作 |",
 "|---|---|---|---|---|",
 "| 适应期 | 第 1–2 周（12-22 ~ 01-04） | 1–2 | **2 天一轮** | 保留恢复期总量与作息渐进，只换题本/做法/达标线，先 2 天试跑 |",
 "| 诊断期 | 第 3–6 周（01-05 ~ 02-01） | 3–4 | **4 天一轮** | 按模块正确率与超时数前移弱项 |",
 "| 冲刺期 | 第 7 周起（02-02 ~ 03-13） | 5+ | **6 天 / 1 周一轮** | 周日全真模考（粉笔陕西赛区行测 9:00–11:00、申论 14:00，或陕西真题整卷）+ 整卷复盘 |",
 "",
 "窗口按「每次连续 N 天、复盘后顺延」滚动推进，不强绑日历奇偶；若最近 2 天完成率 <70% 或起床连续超时，先不升级，沿用上一档窗口。",
 "",
 "**每个窗口内每天 5 张题单（固定结构）**：",
 "1. d1 政治背诵＋检测：资33 背诵手册＋资34 排坑速练顺延一节 + 资50 抽 15 题限时 15 分，≥12/15（80%）；如导入错题集中在某几页，d1 改「回炉那几页＋资50」，不补课。",
 "2. d2 当日主线专项：按当天 AI 计划的限时训练模块（判断/言语/数量…）选资12/资11/资10 等夸夸刷 1 组，25 分限时＋35 分复盘（不看答案重做＋说排除项＋写错因标签），≥80%；时段直接绑定 AI 限时训练，不另造重复条目。",
 "3. d3 资料分析 20 题：资20 超大杯·下 4 篇＝20 题，25 分限时＋35 分复盘，≥17/20（85%）；若资料错因含公式/年均/增长量倍数，限时前加 3 分钟默写资47 易错公式复盘，并挂资47对应 topic。",
 "4. d4 申论手写 1 题：归纳概括或综合分析手写 25 分＋25 分对照资51 规范词采点（≥6 个原词），按得分÷满分 ≥70%；无明确关联资料就不要挂资料。",
 "5. d5 政治理论题带点：资34 排坑速练＋资50 抽 15 题限时 25 分＋错题回标背诵条目，≥12/15（80%）。",
 "",
 "**达标线一律按百分比自动判**：行测/政治＝对题数÷总题数；申论＝得分÷满分；题单交卷弹窗直接填数字，不手选达标。",
 "**资料打勾**：交卷后按题单 matRefs 自动在对应资料 topic 打勾（如 20 题＝4 篇就勾 4 篇）；申论无明确关联不硬挂。",
 "**时段边界**：d1 11:10–11:30、d5 11:30–12:00、d2 14:00 绑 AI、d3 20:30–21:30、d4 21:30–22:20；**12:00–14:00 是固定健身＋午饭＋休息＋午休，0 条题单**。校验重叠必须以 App「今日安排」页面渲染出的时段为准（云端 timeStart 与 collectTasks 均为未做作息平移的原始值，直接比会误报）。",
 "",
 "## 二、核心诊断口径（必守）",
 "",
 "1. **理论已学过、分数不高 = 输出能力问题**，不是再听一遍课能解决的。主线改为「限时刷题 → 对答案复盘 → 背诵检测 → 错题回顾」。",
 "2. **网课是有门槛的补丁，不是默认动作**：同类错因累计 ≥2 次，或首次遇到全新题型，才回看对应讲次 10–15 分钟片段，看完立刻做 3 道同类题验证。",
 "3. **复盘过关标准**：不看答案重做一遍能过 + 能说出每个排除项错因；「看懂复盘笔记」不算过关。复盘后写一句话错因标签进错题本，隔天用同类型新题复测。",
 "4. **只依据真实数据重排**，每次最多看 5 项：起床时间、完成率、行测各模块正确率与超时题数、政治理论正确率、申论批改得分/满分与遗漏要点（照抄小程序；不再填六项评分，评分标准常变）。缺哪项就注明「缺数据」，不臆测。",
 "5. **结合导入错题、知识点与题单交卷实测诊断**：交接包里的 mistakes/notes 是最近导入批次摘要，drillLogs 是题单交卷的 score/target/pass/onTime。按错题来源页（如背诵手册 PDF 页码、资20 篇目）定背诵回炉范围，按错因类别（1.x 知识盲区回标背诵＋同考点题、2.x 审题理解做排除项复盘、3.x 计算默写公式、4.x 策略限时取舍）定练法；导入错题不直接等于加网课，题单实测优先于手填。",
 "",
 "## 三、每日复盘 5 项口径与回写",
 "",
 "App「记卷 → 📋 每日复盘 · AI 交接」按 ST.dailyReviews[YYYY-MM-DD] 存结构化复盘：",
 "- wake：起床时间 HH:MM",
 "- done / total：完成数 / 应完成数（doneAuto=true 自动读今日安排打勾，可手填覆盖）",
 "- xingce：行测各模块 [{module,total,correct,minutes,overtime}]",
 "- politics：政治理论 {total,correct,minutes,pitfalls}",
 "- shenlun：申论 {type,full,score,misses}（题型 + 得分/满分 + 遗漏要点；不再填六项评分，旧数据残留 scores 可忽略）；达标看得分÷满分",
 "- recite / note：历史字段与自由备注；不再手填背诵张数与达标（用户无实测个数）",
 "",
 "回写格式：只输出一个 ```json 代码块，可只含要录入的日期与字段，缺项留空：",
 "{\"schema\":\"kaogong-daily-review/v1\",\"reviews\":[{\"date\":\"2026-12-29\",\"wake\":\"\",\"done\":null,\"total\":null,\"xingce\":[],\"politics\":{\"total\":null,\"correct\":null,\"minutes\":null,\"pitfalls\":\"\"},\"shenlun\":{\"type\":\"\",\"full\":null,\"score\":null,\"misses\":\"\"},\"note\":\"\"}]}",
 "贴回 App「🤖 粘贴 AI 录入」入库并自动云同步。",
 "",
 "## 四、题本分工（超格系为主）",
 "",
 "| 题本 | 形态 | 角色 |",
 "|---|---|---|",
 "| 夸夸刷 资09–13 / 酷酷刷 资14–18 | 专项 | 方法漏洞定位、专项打底；错因集中时插 1–2 组 |",
 "| 超大杯 资19–24 / 疯狂刷 资27–32 | 专项套卷 | 主线限时训练；同模块二选一，另一套留二轮检验 |",
 "| 花生 / 齐麟 / 欣说等 | 补充 | 薄弱点补充题源，不占主线 |",
 "",
 "## 五、背诵四条线（背什么 / 怎么测 / 达标线）",
 "",
 "| 背诵资料 | 检测方式 | 达标标准 |",
 "|---|---|---|",
 "| 资49 四海马原背诵清单 + 资33 政治背诵手册 + 资34 排坑速练 | 资50 超哥政治考前200题，每天 15–20 题限时 | 正确率 ≥80%，错题回标背诵条目 |",
 "| 资51 忠政申论规范词（10组） | 当天申论小题手写后对照采点 | 每题踩中 ≥6 个规范词且写出原词 |",
 "| 资42 花生成语1000词 / 资37 逻辑填空400词 | 言语逻辑填空 10 题限时 | ≥8 对 |",
 "| 资47 高照资料默写表 / 资48 数量公式表 | 空白默写，限时 3 分钟 | 100% 默写正确 |",
 "",
 "统一规则：当天背、当天测、隔天抽测；连续 2 轮达标降频，错 1 次回炉。恢复期第 1–2 周只开「政治背诵 + 规范词」两条线，第 3 周再加成语与公式。",
 "",
 "## 六、每次输出模板",
 "",
 "1. **数据核对**：列出收到的 5 项，标出缺失项与异常项；另列最近导入错题/知识点批次（数量、模块与错因分布、来源页码）与题单交卷实测。",
 "2. **诊断结论**：哪块是输出问题、哪块是超时/取舍问题、哪块已达标可后移；不泛泛鼓励。",
 "3. **下窗口任务表**：先写明当前阶段与窗口天数（如「适应期 · 2 天一轮 · 12-31 ~ 01-01」），再列日期 / 时段 / 题本编号 / 限时 / 达标线 / 做法 / 资料打勾 / 与上一窗口的差异。",
 "4. **背诵与检测**：背哪份资料、用什么测、达标线。",
 "5. **确认项**：需要用户点头才做的事（是否写回、是否全量改、是否发实体打印、是否动数据）。",
 "",
 "## 七、禁忌",
 "",
 "- 不把「246/248」当数字或版本号；不说「246 天一个周期」。",
 "- 不把「看懂课/看懂笔记」当成过关。",
 "- 不因一次低分推翻整套计划，不把低正确率等同于「多听课」。",
 "- 不排任务进 12:00–14:00 固定休息，不与 AI 计划/固定时段重叠。",
 "- 不擅自向实体打印机发测试作业；不擅自改打印机设置。",
 "- 不擅自改代码或数据；写入 APP 前必须得到用户明确确认，且改活跃端（手机）而非只改云端。",
 "- 不把政治理论或任一科目单独拎出来特殊化，所有科目统一按「题带点」处理。",
 "",
 "## 八、题单导入格式（kaogong-drills/v1）",
 "",
 "方案确认后，把「下窗口题单表」输出为可导入 json，用户在 App「今日题单 → ⬇ 导入题单」粘贴，一次落三件：题单卡＋今日安排自定义块＋任务库条目。完整话术与示例见 App「🧭 换 AI 接手」第⑨块（一键复制）。硬性约束：",
 "",
 '- type 固定 "kaogong-drills"；date 与方案表一致，不臆测；每天 drills 恰好 5 张（d1–d5）。',
 '- 每张题单必填 title / mins / start（HH:MM）；taskKey 必须等于同一天 custom 对应块的 key；custom 含每张题单 focus 块＋rp- 背诵块＋light 收尾块。',
 '- 12:00–14:00 禁排；matRefs 只抄交接包真实 id，抄不到省略；target 一律百分比；只输出一个 ```json 代码块。',
 "",
 "## 九、历史记录",
 "",
 "完整诊断与重排过程（v225 恢复期至今）见 `references/诊断与重排记录.md`（记录 01–13）。每次完成一轮诊断或重排后追加一条：日期、输入数据、诊断结论、调整决定、待验证项。",
].join('\n');

var DR_SL_SCORES=[{k:'points',name:'要点契合度',max:5},{k:'structure',name:'逻辑结构力',max:2},{k:'summary',name:'归纳概括力',max:3},{k:'counter',name:'对策有效性',max:2},{k:'language',name:'语言规范性',max:2},{k:'neat',name:'卷面与字数',max:1}];
var DR_SCHEMA_NOTE='字段口径与「考公诊断与重排」5 项一一对应：wake=起床时间(HH:MM)；done/total=今日完成数/应完成数(自动读今日安排打勾，可手填覆盖)；xingce=行测各模块[{module,total,correct,minutes,overtime}]；politics=政治理论{total,correct,minutes,pitfalls}；shenlun=申论{type,full,score,minutes,misses}（照抄小程序：题型 + 预计得分/满分 + 遗漏要点；不再填六项评分，旧数据里可能残留 scores 字段可忽略）；focusProjects=当天「开始专注」按项目汇总的真实时长[{project,kind,minutes,logs}]（自动读取 ST.focusLog，手动改下方各项目用时不会被覆盖）；recite=背诵历史字段（不再手填张数与达标，用户无实测个数）；note=自由备注。缺项留空，不要臆测。';
function drEmpty(date){
 return {date:date,wake:'',done:null,total:null,doneAuto:true,xingce:[],politics:{total:null,correct:null,minutes:null,pitfalls:''},shenlun:{type:'',full:null,score:null,minutes:null,scores:{points:null,structure:null,summary:null,counter:null,language:null,neat:null},misses:'',points:null,hits:null},focusProjects:[],recite:{cards:null,passed:''},note:'',updatedAt:'',source:'manual'};
}
function drNum(x){if(x===''||x==null||x===undefined)return null;var n=Number(x);return isFinite(n)?n:null}
function drOf(date){
 var e=drEmpty(date),r=(ST.dailyReviews||{})[date];if(!r||typeof r!=='object')return e;
 var o=Object.assign({},e,r);
 o.wake=r.wake||'';o.done=drNum(r.done);o.total=drNum(r.total);
 o.doneAuto=r.doneAuto!==false;
 o.xingce=Array.isArray(r.xingce)?r.xingce.filter(function(x){return x&&typeof x==='object'}).map(function(x){return {module:String(x.module||''),total:drNum(x.total),correct:drNum(x.correct),minutes:drNum(x.minutes),overtime:drNum(x.overtime)}}):[];
 o.politics=Object.assign({},e.politics,r.politics||{});
 ['total','correct','minutes'].forEach(function(k){o.politics[k]=drNum(o.politics[k])});
 o.shenlun=Object.assign({},e.shenlun,r.shenlun||{});
 ['full','score','minutes','points','hits'].forEach(function(k){o.shenlun[k]=drNum(o.shenlun[k])});
 o.shenlun.scores=Object.assign({},e.shenlun.scores,r.shenlun.scores||{});
 DR_SL_SCORES.forEach(function(c){o.shenlun.scores[c.k]=drNum(o.shenlun.scores[c.k])});
 o.shenlun.misses=String(r.shenlun.misses||'');
 o.focusProjects=Array.isArray(r.focusProjects)?r.focusProjects.filter(function(x){return x&&typeof x==='object'}).map(function(x){return {project:String(x.project||''),kind:String(x.kind||''),minutes:drNum(x.minutes),logs:drNum(x.logs)}}):[];
 o.recite=Object.assign({},e.recite,r.recite||{});o.recite.cards=drNum(o.recite.cards);
 o.note=String(r.note||'');o.updatedAt=r.updatedAt||'';o.source=r.source||'manual';
 return o;
}
function drRate(r){return (r&&r.done!=null&&r.total>0)?Math.round(r.done/r.total*100):null}
/* v264：完成率默认直接读「今日安排」打勾（含可打卡学习固定时段），与工作台口径同源；手填可覆盖 */
function drTaskStats(date){
 var t=date||today(),pool=[],done=0,total=0;
 try{pool=collectTasks(t)}catch(e){}
 pool.forEach(function(x){total++;done+=doneScore(t,x.key)});
 try{
  var fd=fixedDoneMap(t);
  currentFixed(t).filter(function(f){return f.study}).forEach(function(f){total++;if(fd[f.id])done+=1});
 }catch(e){}
 return {done:Math.round(done),total:total};
}
/* v316：开始专注时读取项目内容（label/归类/题单 id），结束时按真实 sec 入 focusLog；
   今日复盘按项目汇总真实时长并自动预填到对应模块的「用时(分)」。 */
function drDrillModule(title){
 var s=String(title||'');
 if(/政治/.test(s))return {kind:'politics',module:'政治理论'};
 if(/资料/.test(s))return {kind:'xingce',module:'资料分析'};
 if(/数量/.test(s))return {kind:'xingce',module:'数量'};
 if(/常识/.test(s))return {kind:'xingce',module:'常识'};
 if(/言语/.test(s))return {kind:'xingce',module:'言语理解'};
 if(/判断/.test(s))return {kind:'xingce',module:'判断推理'};
 return null;
}
function drDrillKind(title){
 var s=String(title||'');
 if(/申论/.test(s))return '申论';
 if(/背诵|闪卡|规范词|默写|常识/.test(s)&&!/政治/.test(s))return /常识/.test(s)?'常识':'其他';
 var m=drDrillModule(s);
 return m?m.module:'其他';
}
function drFocusEntries(date){var d=date||today();return (ST.focusLog||[]).filter(function(x){return x&&x.date===d})}
function drFocusProjects(date){
 var logs=drFocusEntries(date),agg={},total=0;
 logs.forEach(function(x){
  var kind=x.projectKind||drDrillKind(x.label||x.project)||'其他';
  var project=x.label||x.project||'自由专注';
  var key=kind+'|'+project,mins=Math.round(num(x.sec)/60);
  if(!agg[key])agg[key]={project:project,kind:kind,minutes:0,logs:0,drillId:x.drillId||''};
  agg[key].minutes+=mins;agg[key].logs++;total+=mins;
 });
 return {items:Object.keys(agg).map(function(k){return agg[k]}).sort(function(a,b){return b.minutes-a.minutes}),total:total,count:logs.length};
}
function drFocusMinutesByKind(date){
 var o={};drFocusProjects(date).items.forEach(function(x){o[x.kind]=(o[x.kind]||0)+x.minutes});return o;
}
function drFocusByDrill(date){
 var o={};drFocusEntries(date).forEach(function(x){if(x.drillId)o[x.drillId]=(o[x.drillId]||0)+Math.round(num(x.sec)/60)});return o;
}
/* 把当天专注时长预填进复盘草稿各项目用时：空值必填，force=true 时连之前自动填的一起刷新，手改值保留 */
function drFocusPrefill(date,draft,force){
 var d=date||today(),fp=drFocusProjects(d),by={};
 fp.items.forEach(function(x){by[x.kind]=(by[x.kind]||0)+x.minutes});
 draft.focusProjects=fp.items;
 var auto=UI.drFocusAuto=UI.drFocusAuto||{},touched=0;
 function put(key,cur,set,autoKey){
  var v=by[key];if(v==null)return;autoKey=autoKey||key;
  if(cur==null||(force&&auto[d+'|'+autoKey])){set(v);auto[d+'|'+autoKey]=true;touched++}
 }
 /* 政治理论有独立卡片④，不进③行测模块行 */
 var mods=Object.keys(by).filter(function(k){return k!=='政治理论'&&(XC||[]).some(function(m){return m.name===k})});
 if(!draft.xingce||!draft.xingce.length){
  if(mods.length){draft.xingce=mods.map(function(k){return {module:k,total:null,correct:null,minutes:by[k],overtime:null}});mods.forEach(function(k){auto[d+'|xc|'+k]=true});touched+=mods.length}
 }else{
  draft.xingce.forEach(function(row){if(row.module)put(row.module,row.minutes,function(v){row.minutes=v},'xc|'+row.module)});
  mods.forEach(function(k){
   if(!draft.xingce.some(function(r){return r.module===k})){
    draft.xingce.push({module:k,total:null,correct:null,minutes:by[k],overtime:null});auto[d+'|xc|'+k]=true;touched++;
   }
  });
 }
 if(draft.politics)put('政治理论',draft.politics.minutes,function(v){draft.politics.minutes=v});
 if(draft.shenlun)put('申论',draft.shenlun.minutes,function(v){draft.shenlun.minutes=v});
 return {touched:touched,items:fp.items,total:fp.total,count:fp.count};
}
/* v295：从当日「今日题单」交卷 + 背诵实测预填复盘（行测模块 / 政治理论 / 背诵与检测达标） */
function drParseScorePair(s){
 var m=String(s||'').match(/(\d+(?:\.\d+)?)\s*[\/／]\s*(\d+(?:\.\d+)?)/);
 if(m)return {correct:Number(m[1]),total:Number(m[2])};
 m=String(s||'').match(/(\d+(?:\.\d+)?)/);
 return m?{correct:Number(m[1]),total:null}:{correct:null,total:null};
}
function drPrefillFromDrills(date){
 var d=date||today(),c=classState(),ds=c.drills[d]||[],lg=c.log[d]||{};
 var fmins=drFocusMinutesByKind(d),fdrill=drFocusByDrill(d);
 var xc={},pol=null,polPass=null,sl=null,notes=[];
 ds.forEach(function(x){
  var rec=lg[x.id];if(!rec||!rec.submitted)return;
  var sp=drParseScorePair(rec.score),mod=drDrillModule(x.title);
  /* v316：用时优先取「开始专注」真实时长（按题单 id 或模块归类），没有专注记录才回退题单限时 */
  var mins=fdrill[x.id]!=null?fdrill[x.id]:((mod&&fmins[mod.module]!=null)?fmins[mod.module]:(num(x.mins)||null));
  if(mod){
   if(mod.kind==='politics'){
    pol={total:sp.total,correct:sp.correct,minutes:mins,pitfalls:''};
    if(rec.pass!=null)polPass=rec.pass?'达标':'未达标';
   }else{
    var prev=xc[mod.module]||{module:mod.module,total:null,correct:null,minutes:null,overtime:null};
    if(sp.total!=null)prev.total=(prev.total||0)+sp.total;
    if(sp.correct!=null)prev.correct=(prev.correct||0)+sp.correct;
    if(mins!=null)prev.minutes=(prev.minutes||0)+mins;
    xc[mod.module]=prev;
   }
   notes.push(mod.module+' '+(rec.score||'—')+(rec.pass?' 达标':' 未达标'));
  }else if(/申论/.test(String(x.title||''))){
   var tm=String(x.title).match(/归纳概括|综合分析|提出对策|应用文|大作文/);
   sl={type:tm?tm[0]:'',correct:sp.correct,total:sp.total,pass:!!rec.pass,score:rec.score,
       minutes:fdrill[x.id]!=null?fdrill[x.id]:(fmins['申论']!=null?fmins['申论']:null)};
  }
 });
 var rs=(d===today())?reciteSessionStats():{total:0,good:0,hard:0,again:0,minutes:0};
 var recPass=polPass||'',recNote='';
 if(!recPass&&rs.total){
  var rate=Math.round(rs.good/rs.total*100);
  recPass=rate>=80?'达标':'未达标';
  recNote='背诵实测 '+rs.total+' 项 · 会了 '+rs.good+'（'+rate+'%）→ 建议'+recPass;
 }
 return {xingce:Object.keys(xc).map(function(k){return xc[k]}),politics:pol,shenlun:sl,
  recite:{cards:rs.total||null,passed:recPass},count:notes.length,
  note:notes.join(' · ')+(recNote?'；'+recNote:'')};
}
function drSave(date,obj){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 ST.dailyReviews=ST.dailyReviews||{};
 var o=drOf(date);
 Object.keys(obj||{}).forEach(function(k){if(k!=='date'&&k!=='updatedAt')o[k]=obj[k]});
 o.date=date;o.updatedAt=new Date().toISOString();
 ST.dailyReviews[date]=o;save();return true;
}
function drRecent(n){
 var m=ST.dailyReviews||{},ks=Object.keys(m).filter(function(k){return /^\d{4}-\d{2}-\d{2}$/.test(k)}).sort();
 return ks.slice(-(n||7)).map(function(k){return drOf(k)});
}
function drPlanSummary(){
 var d=today(),fx=(typeof rampWeek==='function'?rampWeek(d):null),w=(typeof wakePlanOf==='function'?wakePlanOf(d):null);
 var vis=0;try{vis=(typeof planTasksOf==='function'?planTasksOf(d):[]).length}catch(e){}
 var us=(ST.usage&&ST.usage.syncSummary)?((ST.usageStats||{})[d]||null):null;
 return {date:d,visibleTasks:vis,rampWeek:fx,wakePlan:w,target:{xingce:targetOfType('xingce','shaanxi'),shenlun:targetOfType('shenlun','shaanxi'),total:210},start:ST.studyPlan&&ST.studyPlan.start,usageSummary:us,usageNote:us?'仅分类分钟数，不含App包名':'未开启时长同步（默认不同步，保护隐私）'};
}
/* v312：AI 交接包补最近导入错题/知识点摘要与题单交卷实测，让任意 AI 直接读到导入内容 */
function drHandoffExtras(){
 var cut=Date.now()-3*86400000;
 function tsOf(o){var v=Number(o.createdAt||o.updatedAt||0);return v>1e11?v:(v>1e9?v*1000:0)}
 function md(ts){return ts?new Date(ts).toISOString().slice(0,10):''}
 function countBy(arr,key){var o={};(arr||[]).forEach(function(x){var k=x[key]||'—';o[k]=(o[k]||0)+1});return o}
 var ms=(ST.mistakes||[]).slice(),ns=(ST.notes||[]).slice();
 var rM=ms.filter(function(x){return tsOf(x)>=cut}).sort(function(a,b){return tsOf(b)-tsOf(a)});
 var rN=ns.filter(function(x){return tsOf(x)>=cut}).sort(function(a,b){return tsOf(b)-tsOf(a)});
 var cl=(ST.classMode&&ST.classMode.log)||{},logs={};
 Object.keys(cl).sort().slice(-3).forEach(function(d){
  var ds=(ST.classMode.drills||{})[d]||[],lm=cl[d]||{};
  logs[d]=ds.map(function(x){var r=lm[x.id]||{};return {id:x.id,title:x.title,target:x.target,score:r.score,pass:r.pass,onTime:r.onTime,
   autoRefs:(r.autoRefs||[]).map(function(z){return z.matId+'#'+z.topicId})}});
 });
 return {
  mistakeTotal:ms.length,noteTotal:ns.length,
  mistakeStats:{module:countBy(ms,'module'),category:countBy(ms,'category'),reasonCode:countBy(ms,'reasonCode'),sourceName:countBy(ms,'sourceName'),recent3dMistakes:rM.length,recent3dNotes:rN.length},
  mistakes:rM.slice(0,60).map(function(x){return {id:x.id,date:md(tsOf(x)),baseDate:x.baseDate,due:x.due,srsDue:x.srs&&x.srs.due,module:x.module,sourceName:x.sourceName,sourceDetail:x.sourceDetail,qNo:x.qNo,category:x.category,reasonCode:x.reasonCode,answer:x.answer,imgId:x.imgId,stemLabel:x.stemLabel}}),
  notes:rN.slice(0,60).map(function(x){return {id:x.id,date:md(tsOf(x)),term:x.term,module:x.module,mistakeId:x.mistakeId,source:x.source,page:x.page,due:x.srs&&x.srs.due}}),
  drillLogs:logs
 };
}
function drHandoffPack(){
 var pack={
  schema:'kaogong-daily-review/v1',
  generatedAt:new Date().toISOString(),
  appVersion:APP_VER,
  fieldGuide:DR_SCHEMA_NOTE,
  reviews:drRecent(7),
  plan:drPlanSummary(),
  focusProjects:drFocusProjects(today()),
  imported:drHandoffExtras()
 };
 var h='# 考公罗盘 · 每日复盘 AI 交接包\n\n生成时间：'+pack.generatedAt+' · 版本：'+APP_VER+' · 目标线 210（行测115+申论95，陕西300分制）\n\n';
 h+='## 一、给 AI 的话术（必读）\n\n'+AI_HANDOFF_SKILL+'\n\n';
 h+='## 二、我的每日复盘数据（最近 7 天，机器可读）\n\n字段说明：'+DR_SCHEMA_NOTE+'\n\n```json\n'+JSON.stringify(pack,null,2)+'\n```\n\n';
 h+='## 三、回写格式（别的 AI 录入用）\n\n如果要替我录入某天复盘，只输出一个 json 代码块，结构如下（可只含要录入的日期；字段可只填有的，缺项留空）：\n\n```json\n{"schema":"kaogong-daily-review/v1","reviews":[{"date":"'+today()+'","wake":"","done":null,"total":null,"xingce":[],"politics":{"total":null,"correct":null,"minutes":null,"pitfalls":""},"shenlun":{"type":"","full":null,"score":null,"minutes":null,"misses":""},"focusProjects":[],"note":""}]}\n```\n\n';
 h+='把这段贴回 APP「记卷 → 每日复盘 → 粘贴 AI 录入」即可入库，并自动云同步到手机/平板/电脑端。\n\n';
 h+='## 四、给有仓库权限的 AI：直接读写云端\n\n私有同步仓库 eiheiha/kaogong-sync 的 data.json 即为同一份数据：{_ts:毫秒时间戳,_device:设备名,_app:版本,data:ST}，其中 data.dailyReviews 是按日期索引的复盘、data.mistakes 是全部错题、data.notes 是全部知识点（含闪卡与从错题提炼的知识点）、data.classMode.log 是题单交卷实测、data.overdueArchived 是归档旧账。题目截图在仓库 kindle-imgs/index.json 按 imgId/stemImgId/answerImgId 索引。读取直接解码 gzip+base64；写入需保留 data 里的其它字段，gzip 后 base64 PUT，带 sha 与更大的 _ts。为避免和手机抢写，优先走 APP 内粘贴录入。\n\n';
 h+='## 五、错题与知识点怎么读\n\n上面的 imported 已带「最近 3 天导入的错题与知识点摘要（各最多 60 条）」、全量错题的模块/错因/来源分布，以及近 3 天题单交卷实测 drillLogs。错题的 sourceDetail（如背诵手册 PDF 第196–202页、资20 第83篇）可直接定位回炉范围；notes 的 mistakeId 指向对应错题；需要完整题干与图片时按第四节读云端 data.mistakes 与 kindle-imgs/index.json。\n';
 return h;
}
/* ===== v313 换 AI 接手向导：所有话术的唯一源，全部可一键复制 ===== */
function aiwStageInfo(){
 var d=today(),st=ST.studyPlan&&ST.studyPlan.start||'2026-12-22';
 var dayNo=Math.max(1,dayDiff(st,d)+1),ph=classPhaseOf(d),win=dayNo<=14?2:(dayNo<=42?4:6);
 return {date:d,dayNo:dayNo,phase:ph,win:win};
}
function aiwText(k){
 var info=aiwStageInfo(),d=info.date,n=info.dayNo,w=info.win;
 var open=[
  '你接手我的「考公罗盘」备考陪跑，角色是「考公诊断与重排顾问」。请把下面这份《考公诊断与周期重排 skill（v313）》完整读完；我随后会把 App 里「记卷 → 📋 每日复盘 · AI 交接 → 📋 复制给 AI」生成的交接包贴给你，里面有话术全文、最近 7 天复盘、最近 3 天导入错题/知识点摘要、全量错题统计和近 3 天题单交卷实测。读完再回应，不要从零重排。',
  '',
  '我这边只负责执行、记录、反馈；你负责诊断错因与权重、按窗口重排下一批具体任务。',
  '',
  '最容易搞错的一点先说清楚：不是「246」也不是「248」这个数字，也不是版本号，而是「2 天 / 4 天 / 6 天」三种重排窗口。现在是 '+d+'，恢复期第 '+n+' 天，当前单位是 '+w+' 天一轮，每次只排连续 '+w+' 天，不一次性改 905 条任务库。',
  '',
  '请按下面的规则输出：① 数据核对（5 项缺哪项就写「缺数据」）；② 诊断结论（输出问题 / 超时取舍 / 已达标可后移）；③ 下个 '+w+' 天窗口的题单表（每天 5 张，含时段、题本编号、限时、达标线、做法、资料打勾）；④ 背诵与检测；⑤ 确认项。先只给方案，我说「写进去」之后再改手机端数据并同步云端，不要擅自写入。',
  '',
  '我要约定的回写方式：复盘数据用 ```json 代码块输出，我贴回 App「🤖 粘贴 AI 录入」；题单/今日安排改动则明确列出要改的日期、卡片 id、字段和新值，等我确认后由我写入手机端。'
 ].join('\n');
 var daily=[
  '今天这轮复盘已经填在「考公罗盘」里，我把「📋 每日复盘 · AI 交接 → 📋 复制给 AI」生成的交接包贴给你（含 skill 全文、近 7 天复盘、最近 3 天导入错题/知识点与题单交卷实测）。',
  '',
  '请按同一份 skill 做：① 数据核对（5 项缺哪项写「缺数据」）；② 诊断结论；③ 下一个 '+w+' 天窗口的题单增量改动（每天 5 张，日期 / 时段 / 题本编号 / 限时 / 达标线 / 做法 / 资料打勾，并标出与上一窗口的差异）；④ 背诵与检测；⑤ 确认项。',
  '',
  '12:00–14:00 固定休息不排题，时段不与「今日安排」撞车；达标线一律按百分比；不删任务、不动 id、不一次性全量改 905 条任务库。先只给方案，我说「写进去」再改数据。若要替我录入复盘，只输出一个 ```json 代码块，我贴回 App「🤖 粘贴 AI 录入」；若是整窗口新题单，改按第⑨块 kaogong-drills 格式输出一个 ```json 代码块，我贴回 App「⬇ 导入题单」。'
 ].join('\n');
 var sw4=[
  '窗口要切换了：从 2026-01-05 起进入诊断期（第 3–6 周，ramp 3–4），单位窗口由「2 天一轮」改为「4 天一轮」，01-05 ~ 01-08 是第一个 4 天窗口。',
  '',
  '继续沿用同一份《考公诊断与周期重排 skill（v313）》，只是每次重排改为连续 4 天，并按模块正确率与超时题数前移弱项；每天仍是 5 张题单、同一时段模板、12:00–14:00 零排题、达标线按百分比、资料打勾同源。',
  '',
  '若我最近 2 天完成率 <70% 或起床连续超时，先别升级，继续 2 天一轮并告诉我原因。否则请先给 01-05 ~ 01-08 四天方案表（标出与上一窗口的差异），等我说「写进去」再改手机端数据；不删任务、不动 id、不一次性全量改 905 条。'
 ].join('\n');
 var sw6=[
  '窗口要切换了：从 2026-02-02 起进入冲刺期（第 7 周起，ramp 5+），单位窗口由「4 天一轮」改为「6 天 / 1 周一轮」，02-02 ~ 02-08 是第一个 6 天窗口，周日加全真模考＋整卷复盘（粉笔陕西赛区行测 9:00–11:00、申论 14:00，或陕西真题整卷）。',
  '',
  '继续沿用同一份《考公诊断与周期重排 skill（v313）》，每次重排改为连续 6 天；每天仍是 5 张题单、同一时段模板、12:00–14:00 零排题、达标线按百分比，模考日按整卷复盘口径记录。',
  '',
  '若我最近 2 个窗口完成率 <70%，先别升级，继续 4 天一轮并告诉我原因。否则请先给 02-02 ~ 02-08 六天方案表，等我说「写进去」再改手机端数据；不删任务、不动 id、不一次性全量改 905 条。'
 ].join('\n');
 var wb=[
  '方案我看过了，按「写进去」执行，只做增量：',
  '1. 复盘数据只输出一个 ```json 代码块（结构见 skill 第三节），我贴回 App「🤖 粘贴 AI 录入」；',
  '2. 题单 / 今日安排改动逐条列「日期 | 卡片 id | 字段 | 新值」，不整表重建；',
  '3. 不动 905 条任务库、不删任务、不动 id、不发实体打印、不改打印机设置；',
  '4. 只写活跃端（手机）并同步云端，写完告诉我改了哪几条、哪几条待验证；',
  '5. 若方案是整窗口的新题单表，改用《换 AI 接手》第⑨块「题单导入」话术：输出一个 kaogong-drills json 代码块，我贴回 App「今日题单 → ⬇ 导入题单」，逐日选合并/覆盖后直接入库。'
 ].join('\n');
 var jf='{"schema":"kaogong-daily-review/v1","reviews":[{"date":"'+d+'","wake":"","done":null,"total":null,"xingce":[],"politics":{"total":null,"correct":null,"minutes":null,"pitfalls":""},"shenlun":{"type":"","full":null,"score":null,"misses":""},"note":""}]}';
 return ({open:open,daily:daily,skill:AI_HANDOFF_SKILL,pack:drHandoffPack(),switch4:sw4,switch6:sw6,writeback:wb,jsonfmt:jf,drillfmt:DRILLFMT_TEXT})[k]||'';
}
function drParseImport(text){
 if(!text||!String(text).trim())return {ok:false,err:'内容为空'};
 var s=String(text),blocks=[],re=/```(?:json)?\s*([\s\S]*?)```/gi,m;
 while((m=re.exec(s))!==null)blocks.push(m[1]);
 var parsed=[];
 blocks.forEach(function(b){try{parsed.push(JSON.parse(b.trim()))}catch(e){}});
 if(!parsed.length){try{parsed.push(JSON.parse(s.trim()))}catch(e){}}
 if(!parsed.length)return {ok:false,err:'没找到合法 JSON（请用 ```json 代码块输出）'};
 var raw=[];
 parsed.forEach(function(p){
  if(!p||typeof p!=='object')return;
  if(Array.isArray(p)){raw=raw.concat(p);return}
  if(Array.isArray(p.reviews)){raw=raw.concat(p.reviews);return}
  if(p.dailyReviews&&typeof p.dailyReviews==='object'){raw=raw.concat(Object.keys(p.dailyReviews).map(function(k){return Object.assign({date:k},p.dailyReviews[k])}));return}
  if(p.data&&p.data.dailyReviews&&typeof p.data.dailyReviews==='object'){raw=raw.concat(Object.keys(p.data.dailyReviews).map(function(k){return Object.assign({date:k},p.data.dailyReviews[k])}));return}
  if(p.date)raw.push(p);
 });
 var items=[],bad=0;
 raw.forEach(function(r){
  if(!r||typeof r!=='object'||!/^\d{4}-\d{2}-\d{2}$/.test(String(r.date||''))){bad++;return}
  var o=drOf(String(r.date));
  ['wake','done','total','note','source'].forEach(function(k){if(r[k]!==undefined&&r[k]!==null)o[k]=r[k]});
  if(r.done!==undefined||r.total!==undefined)o.doneAuto=false;
  if(Array.isArray(r.xingce))o.xingce=r.xingce.filter(function(x){return x&&typeof x==='object'}).map(function(x){return {module:String(x.module||''),total:drNum(x.total),correct:drNum(x.correct),minutes:drNum(x.minutes),overtime:drNum(x.overtime)}});
  if(r.politics&&typeof r.politics==='object')o.politics=Object.assign({},o.politics,r.politics);
  if(r.shenlun&&typeof r.shenlun==='object')o.shenlun=Object.assign({},o.shenlun,r.shenlun);
  if(r.recite&&typeof r.recite==='object')o.recite=Object.assign({},o.recite,r.recite);
  o.source=o.source==='manual'?'ai':o.source;
  items.push(o);
 });
 if(!items.length)return {ok:false,err:'没识别到带合法 date（YYYY-MM-DD）的复盘条目'};
 return {ok:true,items:items,bad:bad};
}
/* v295：把「综尚所申」等批改软件复制的评分文本解析成六项评分 + 得分/满分 + 题型 + 遗漏要点 */
var DR_SL_ALIAS={
 points:['要点契合度','要点契合','契合度'],
 structure:['逻辑结构力','逻辑结构','结构力'],
 summary:['归纳概括力','归纳概括','概括力'],
 counter:['对策有效性','对策有效'],
 language:['语言规范性','语言规范','语言表达'],
 neat:['卷面与字数','卷面字数','卷面','字数']
};
function drParseShenlunScore(text){
 var raw=String(text||'').replace(/\*+|#+|[　\t]+/g,' ').trim();
 if(!raw)return {ok:false,err:'请先粘贴批改文本'};
 var s=raw.replace(/\s+/g,' '),out={type:'',full:null,score:null,scores:{},misses:'',found:[],missed:[]};
 DR_SL_SCORES.forEach(function(c){
  var got=null;
  (DR_SL_ALIAS[c.k]||[]).forEach(function(a){
   if(got)return;
   var idx=s.indexOf(a);if(idx<0)return;
   var seg=s.slice(idx+a.length,idx+a.length+34).replace(/^\s*[:：是为=|\-—()（]+\s*/,'');
   var m=seg.match(/(\d+(?:\.\d+)?)\s*[\/／|]\s*(\d+(?:\.\d+)?)/);
   if(m)got={v:Number(m[1]),full:Number(m[2])};
   else{m=seg.match(/(\d+(?:\.\d+)?)/);if(m)got={v:Number(m[1]),full:null}}
  });
  if(got&&isFinite(got.v)&&got.v>=0&&got.v<=c.max){out.scores[c.k]=got.v;out.found.push(c.name+' '+got.v+'/'+c.max)}
  else out.missed.push(c.name);
 });
 var sm=s.match(/(?:预计得分|最终得分|批改得分|得分|总分|预计分数)\s*[:：是为=]?\s*(\d+(?:\.\d+)?)\s*[\/／]\s*(\d+(?:\.\d+)?)/);
 if(!sm){
  var pairs=s.match(/(\d+(?:\.\d+)?)\s*[\/／]\s*(\d+(?:\.\d+)?)/g)||[];
  for(var pi=0;pi<pairs.length;pi++){
   var pp=pairs[pi].match(/(\d+(?:\.\d+)?)\s*[\/／]\s*(\d+(?:\.\d+)?)/);
   if(pp&&Number(pp[2])>=10){sm=pp;break}
  }
 }
 if(sm){out.score=Number(sm[1]);out.full=Number(sm[2])}
 else{
  var sm2=s.match(/(?:预计得分|最终得分|批改得分|得分|预计分数)\s*[:：是为=]?\s*(\d+(?:\.\d+)?)/);
  if(sm2)out.score=Number(sm2[1]);
  var fm=s.match(/(?:满分|总分)\s*[:：是为=]?\s*(\d+(?:\.\d+)?)/);
  if(fm)out.full=Number(fm[1]);
 }
 var tm=s.match(/归纳概括|综合分析|提出对策|应用文|大作文|整卷/);
 if(tm)out.type=tm[0];
 var mm=raw.match(/(?:问题与改进建议|问题与建议|遗漏要点|改进建议|改进方向|失分原因|问题与不足|问题建议)\s*[:：]?\s*([\s\S]+)$/);
 if(mm)out.misses=mm[1].replace(/\s+/g,' ').trim().slice(0,1200);
 return {ok:out.score!=null||!!out.type||!!out.misses,data:out};
}

/* ===== v318：题单导入（kaogong-drills/v1）。AI 按固定格式输出 json，App 一次落三件：
   题单卡（classMode.drills）＋今日安排自定义块（dayPlan.custom，taskKey 接线）＋任务库条目（ST.tasks）。 ===== */
var DRILLFMT_TEXT=[
'方案确认了。请把「下窗口题单表」直接输出成可导入 json，我会在 App「今日题单 → ⬇ 导入题单」粘贴入库。严格按下面的格式与约束，只输出一个 ```json 代码块，不要输出任何其他文字：',
'',
'{"type":"kaogong-drills","version":1,"days":[{"date":"2027-01-05","drills":[{"id":"d1","title":"政治背诵＋检测 · 资50 15题","mins":15,"start":"11:10","end":"11:30","target":"≥12/15（80%）","how":"资33 背诵手册＋资34 排坑速练顺延一节：闪卡15张＋资50 取15题限时15分，对答案标错因","taskKey":"pl0105-1","matRefs":[{"matId":"从交接包资料库摘要抄真实资料 id","topicIds":["真实专题 id"]}]}],"custom":[{"key":"pl0105-1","label":"政治背诵＋检测 · 资50 15题（≥80%）","est":15,"start":"11:10","end":"11:30","type":"focus"},{"key":"rp-a1","label":"背诵 · 知识点 20 项","start":"17:30","end":"17:50","type":"recite"},{"key":"pl0105-9","label":"收尾 · 错题录入 + 每日复盘 + 列次日计划","est":20,"start":"22:20","end":"22:40","type":"light"}],"tasks":[{"text":"资料 · 预习 [课20 名称] 第5讲：做[资07]","est":20,"start":"07:30","end":"07:50","ref":{"type":"course","id":"从交接包课程表抄真实课程 id","lesson":5,"phase":"preview"}}]}]}',
'',
'硬性约束（违反任何一条都会导入失败或断链）：',
'1. type 固定为 "kaogong-drills"；date 用 YYYY-MM-DD，与方案表完全一致，不臆测、不补日期。',
'2. 每天 drills 恰好 5 张（id 用 d1–d5，与方案表卡片一一对应），每天内 id 唯一。',
'3. 每张题单必填 title、mins（分钟数）、start（HH:MM 24小时制）；有明确结束时间就给 end。',
'4. 每张题单 taskKey 必须等于同一天 custom 数组里对应块的 key（建议 pl+月日+序号，如 pl0105-1）；custom 必须包含：每张题单一个 focus 块（label 带达标线）＋背诵块（type:"recite"，key 用 rp- 开头）＋收尾块（type:"light"）。',
'5. 12:00–14:00 固定休息（健身＋午饭＋午休）：drills 与 custom 一律不得落在该区间。',
'6. matRefs 的 matId/topicIds 只能从交接包资料库摘要里抄真实 id；抄不到就整个省略 matRefs 字段，App 会按关键词自动匹配，绝对不要编造 id。',
'7. target 一律按百分比（如 ≥80%、≥17/20（85%））；申论用 得分÷满分 口径。',
'8. tasks 字段可选，只放网课/预习/复盘类（ref 的 id 抄交接包课程表，phase 用 preview/learn/review）；当天没有就省略 tasks 字段。',
'9. 除这一个 json 代码块外，不要再输出方案说明、表格或解释。'
].join('\n');
function diMinOf(v){
 if(v==null||v==='')return null;
 if(typeof v==='number'&&isFinite(v))return (v>=0&&v<1440)?Math.round(v):null;
 var m=String(v).trim().match(/^(\d{1,2}):(\d{2})$/)||String(v).trim().match(/^(\d{1,2})(\d{2})$/);
 if(m){var t=parseInt(m[1],10)*60+parseInt(m[2],10);return (t>=0&&t<1440)?t:null}
 return null;
}
function diMatRefFix(x,warns){
 var ms=ST.materials||[],out=[],bad=false;
 (Array.isArray(x.matRefs)?x.matRefs:[]).forEach(function(r){
  if(!r||typeof r!=='object')return;
  var m=null;for(var i=0;i<ms.length;i++)if(ms[i].id===r.matId){m=ms[i];break}
  if(!m){bad=true;return}
  var tids=(Array.isArray(r.topicIds)?r.topicIds:[]).filter(function(t){return m.topics&&m.topics.some(function(z){return z.id===t})});
  out.push({matId:m.id,topicIds:tids});
 });
 if(!out.length){
  var g=guessRefByText(String(x.title||'')+' '+String(x.how||''));
  if(g&&g.type==='material'){
   var m2=null;for(var j=0;j<ms.length;j++)if(ms[j].id===g.id){m2=ms[j];break}
   if(m2){out.push({matId:m2.id,topicIds:g.topicId?[g.topicId]:[]});if(warns)warns.push('「'+x.id+'」资料关联已按关键词自动匹配 ['+(m2.no||'')+'] '+m2.name);return out}
  }
  if(bad&&warns)warns.push('「'+x.id+'」matRefs 含资料库不存在的 id，已忽略并按关键词兜底');
 }
 if(!out.length&&typeof taskMaterialRef==='function'){
  var r2=taskMaterialRef(String(x.title||'')+' '+String(x.how||''));
  if(r2&&r2.id){out.push({matId:r2.id,topicIds:[]});if(warns)warns.push('「'+x.id+'」资料关联已按关键词匹配 ['+r2.no+'] '+r2.short)}
 }
 return out;
}
function parseDrillImport(text){
 if(!text||!String(text).trim())return {ok:false,err:'内容为空'};
 var s=String(text),blocks=[],re=/```(?:json)?\s*([\s\S]*?)```/gi,m;
 while((m=re.exec(s))!==null)blocks.push(m[1]);
 var objs=[];
 blocks.forEach(function(b){try{var o=JSON.parse(b.trim());if(o&&o.type==='kaogong-drills')objs.push(o)}catch(e){}});
 if(!objs.length){try{var o2=JSON.parse(s.trim());if(o2&&o2.type==='kaogong-drills')objs.push(o2)}catch(e){}}
 if(!objs.length)return {ok:false,err:'没找到 type="kaogong-drills" 的 json 块（请让 AI 按「🧭 换 AI 接手」第⑨块话术输出）'};
 var o=objs[0];
 if(!Array.isArray(o.days)||!o.days.length)return {ok:false,err:'days 缺失或为空'};
 var todayStr=today(),days=[];
 for(var i=0;i<o.days.length;i++){
  var day=o.days[i];if(!day||typeof day!=='object')continue;
  var date=String(day.date||'').trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return {ok:false,err:'日期格式必须是 YYYY-MM-DD，收到「'+date+'」'};
  var errs=[],warns=[];
  var drIn=Array.isArray(day.drills)?day.drills:[],drills=[],ids={};
  if(!drIn.length)errs.push('drills 为空（每天至少 1 张题单）');
  if(drIn.length>8)errs.push('drills 超过 8 张（每天结构是 5 张题单，请核对）');
  drIn.forEach(function(x,j){
   if(!x||typeof x!=='object')return;
   var id=String(x.id||'').trim()||('d'+(j+1));
   if(ids[id]){errs.push('题单 id 重复：'+id);return}
   ids[id]=1;
   var title=String(x.title||'').trim();
   if(!title){errs.push('「'+id+'」缺 title');return}
   var sm=diMinOf(x.start);
   if(sm==null){errs.push('「'+id+'」缺 start 或不是 HH:MM 格式');return}
   if(sm>=720&&sm<840){errs.push('「'+id+'」开始时间落在 12:00–14:00 固定休息，禁止排题单');return}
   var em=diMinOf(x.end);
   if(em!=null&&em>=720&&em<840)errs.push('「'+id+'」结束时间落在 12:00–14:00 固定休息');
   if(em!=null&&em<=sm)errs.push('「'+id+'」end 早于或等于 start');
   var mins=num(x.mins)||15;if(mins<5)mins=5;if(mins>180)mins=180;
   drills.push({id:id,title:title,mins:mins,start:fmtMin(sm),end:em!=null?fmtMin(em):'',target:String(x.target||'').trim(),how:String(x.how||'').trim(),taskKey:String(x.taskKey||'').trim(),matRefs:diMatRefFix(x,warns)});
  });
  var cuIn=Array.isArray(day.custom)?day.custom:[],custom=[],ckeys={};
  cuIn.forEach(function(x){
   if(!x||typeof x!=='object')return;
   var key=String(x.key||'').trim();
   if(!key){errs.push('custom 块缺 key：'+String(x.label||'').slice(0,20));return}
   if(ckeys[key]){errs.push('custom key 重复：'+key);return}
   ckeys[key]=1;
   var label=String(x.label||'').trim();
   if(!label){errs.push('custom「'+key+'」缺 label');return}
   var sm2=diMinOf(x.start);
   if(sm2==null){errs.push('custom「'+key+'」缺 start');return}
   if(sm2>=720&&sm2<840&&String(x.type||'')!=='light')warns.push('custom「'+key+'」落在 12:00–14:00 固定休息区间，请确认');
   var em2=diMinOf(x.end),tp=String(x.type||'focus');
   if(['focus','recite','light'].indexOf(tp)<0)tp='focus';
   if(tp==='recite'&&String(key).indexOf('rp-')!==0)warns.push('背诵块「'+key+'」建议用 rp- 开头的 key');
   custom.push({key:key,label:label,est:Math.max(5,num(x.est)||15),start:sm2,end:(em2!=null&&em2>sm2)?em2:null,type:tp});
  });
  if(!custom.length)errs.push('custom 为空（题单 taskKey 要靠 custom.key 接线，不能为空）');
  drills.forEach(function(x){
   if(!x.taskKey)warns.push('「'+x.id+'」未填 taskKey，将按关键词自动匹配今日安排');
   else if(!ckeys[x.taskKey])errs.push('「'+x.id+'」taskKey「'+x.taskKey+'」在同一天 custom 里不存在，接线会断');
  });
  var tkIn=Array.isArray(day.tasks)?day.tasks:[],tasks=[];
  tkIn.forEach(function(x){
   if(!x||typeof x!=='object')return;
   var text=String(x.text||'').trim();if(!text)return;
   var ref=normAIRef(x.ref);
   if(!ref)ref=guessRefByText(text);
   else if(ref.type==='material'&&!ref.topicId){var g=guessRefByText(text);if(g&&g.type==='material')ref.topicId=g.topicId}
   var t={text:text,est:Math.max(5,num(x.est)||20),slot:String(x.slot||''),ref:ref};
   var st=planTimeMin(x.start),en=planTimeMin(x.end);
   if(st!=null){t.timeStart=st;if(en!=null&&en>st)t.timeEnd=en}
   tasks.push(t);
  });
  if(date<todayStr)warns.push(date+' 是过去日期，导入会动历史题单，请确认');
  if(errs.length)days.push({date:date,ok:false,errs:errs,warns:warns,existing:0});
  else days.push({date:date,ok:true,drills:drills,custom:custom,tasks:tasks,errs:[],warns:warns,existing:(classState().drills[date]||[]).filter(Boolean).length});
 }
 if(!days.length)return {ok:false,err:'days 里没有有效条目'};
 var bad=days.filter(function(x){return !x.ok}).length;
 return {ok:true,days:days,bad:bad};
}
function drillImportApplyDay(day,mode){
 var d=day.date,c=classState(),pd=planData(d);
 pd.custom=pd.custom||[];
 var old=(c.drills[d]||[]).filter(Boolean),oldKeys={};
 old.forEach(function(x){if(x.taskKey)oldKeys[x.taskKey]=1});
 var newKeys={};day.custom.forEach(function(x){newKeys[x.key]=1});
 if(mode==='overwrite'){
  c.drills[d]=day.drills.map(function(x){
   var o={id:x.id,title:x.title,mins:x.mins,start:x.start,target:x.target,how:x.how};
   if(x.end)o.end=x.end;if(x.taskKey)o.taskKey=x.taskKey;if(x.matRefs&&x.matRefs.length)o.matRefs=x.matRefs;return o;
  });
  /* 覆盖：删掉旧题单关联、且新计划未再使用的 custom 块（rp- 背诵/收尾等未关联的保留） */
  pd.custom=pd.custom.filter(function(x){return !(oldKeys[x.key]&&!newKeys[x.key])});
 }else{
  var arr=(c.drills[d]||[]).filter(Boolean).slice();
  day.drills.forEach(function(nd){
   var o={id:nd.id,title:nd.title,mins:nd.mins,start:nd.start,target:nd.target,how:nd.how};
   if(nd.end)o.end=nd.end;if(nd.taskKey)o.taskKey=nd.taskKey;if(nd.matRefs&&nd.matRefs.length)o.matRefs=nd.matRefs;
   var i=-1;for(var j=0;j<arr.length;j++)if(arr[j].id===o.id){i=j;break}
   if(i>=0)arr[i]=o;else arr.push(o);
  });
  c.drills[d]=arr;
 }
 day.custom.forEach(function(nc){
  var ex=null;for(var j=0;j<pd.custom.length;j++)if(pd.custom[j].key===nc.key){ex=pd.custom[j];break}
  if(ex){ex.label=nc.label;ex.est=nc.est;ex.start=nc.start;if(nc.end!=null)ex.end=nc.end;else delete ex.end;ex.type=nc.type}
  else{var o={key:nc.key,label:nc.label,est:nc.est,start:nc.start,type:nc.type};if(nc.end!=null)o.end=nc.end;pd.custom.push(o)}
 });
 var added=0,updated=0,byText={};
 ST.tasks.forEach(function(x){if(x.date===d){var k=String(x.text||'').replace(/\s+/g,'').trim();if(k&&!byText[k])byText[k]=x}});
 day.tasks.forEach(function(t){
  var ex=byText[String(t.text).replace(/\s+/g,'').trim()];
  if(ex){updated++;if(t.timeStart!=null&&ex.timeStart!==t.timeStart){ex.timeStart=t.timeStart;if(t.timeEnd!=null)ex.timeEnd=t.timeEnd;else delete ex.timeEnd}if(t.est!=null)ex.est=t.est;return}
  var o={id:uid(),date:d,text:t.text,aiText:t.text,est:t.est,done:false,createdAt:Date.now(),source:'AI计划'};
  if(t.timeStart!=null)o.timeStart=t.timeStart;
  if(t.timeEnd!=null)o.timeEnd=t.timeEnd;
  if(t.ref)o.ref=t.ref;
  ST.tasks.push(o);byText[String(t.text).replace(/\s+/g,'').trim()]=o;added++;
 });
 return {drills:day.drills.length,custom:day.custom.length,added:added,updated:updated};
}
function drillImportSheet(){
 UI.drImport=null;
 showSheet('<h2>⬇ 导入题单（kaogong-drills）</h2><div class="note blue" style="margin-bottom:10px">把 AI 输出的 <b>kaogong-drills json 代码块</b>整段贴进来。App 会一次落三件：题单卡、今日安排自定义块（taskKey 接线）、任务库条目；解析后<b>逐日选</b>合并 / 覆盖 / 跳过。让 AI 生成的话术见「🧭 换 AI 接手」第⑨块。</div><textarea id="drill-import-text" style="min-height:170px" placeholder=\'{"type":"kaogong-drills","version":1,"days":[…]}\'></textarea><button class="btn primary wide" data-act="drill-import-parse" style="margin-top:10px">解析并预览</button><button class="btn wide" data-act="sheet-close" style="margin-top:6px">取消</button>',true);
}
function drillImportRender(){
 var days=UI.drImport.days;
 var h='<h2>⬇ 导入题单 · 预览</h2><div class="note blue" style="margin-bottom:8px">合并＝同 id/key 更新、新卡追加；覆盖＝整组替换该日题单（旧交卷记录按 id 保留，旧题单关联且新计划未再使用的安排块会清掉）；跳过＝该日不动。</div>';
 if(UI.drImport.bad)h+='<div class="note amber" style="margin-bottom:8px">有 '+UI.drImport.bad+' 天存在硬性错误（红字），修好重新粘贴；其余天可先导入。</div>';
 days.forEach(function(day){
  h+='<div class="card" style="margin-bottom:8px"><div class="head" style="margin-bottom:4px"><h2>'+esc(day.date)+(day.ok?(day.existing>0?' · <span class="pill amber">已有 '+day.existing+' 张</span>':' · <span class="pill teal">新日期</span>'):' · <span class="pill amber">有错误</span>')+'</h2></div>';
  if(!day.ok){h+='<div class="note amber" style="margin:0">'+day.errs.map(function(e){return esc(e)}).join('<br>')+'</div>'}
  else{
   h+='<div class="tiny" style="line-height:1.7">';
   day.drills.forEach(function(x){h+='· <b>'+esc(x.id)+'</b> '+esc(x.title)+'（'+esc(x.start)+(x.end?'–'+esc(x.end):'')+' · '+x.mins+'分 · '+esc(x.target||'达标线未填')+'）<br>'});
   h+='今日安排自定义块 '+day.custom.length+' 条（背诵 '+day.custom.filter(function(x){return x.type==='recite'}).length+'）· 任务库新增/更新 '+day.tasks.length+' 条</div>';
   h+='<div style="display:flex;gap:6px;margin-top:7px">'+['merge','overwrite','skip'].map(function(mo){
    var lb=mo==='merge'?'合并':(mo==='overwrite'?'覆盖':'跳过');
    return '<button class="toggle'+(UI.drImport.modes[day.date]===mo?' on':'')+'" data-act="drill-import-mode" data-date="'+esc(day.date)+'" data-mode="'+mo+'">'+lb+'</button>';
   }).join('')+'</div>';
  }
  if(day.warns&&day.warns.length)h+='<div class="tiny muted" style="margin-top:5px;line-height:1.6">⚠ '+day.warns.map(function(w){return esc(w)}).join('；')+'</div>';
  h+='</div>';
 });
 h+='<button class="btn primary wide" data-act="drill-import-confirm">确认导入</button><button class="btn wide" data-act="sheet-close" style="margin-top:6px">取消</button>';
 showSheet(h,true);
}
function drillImportParse(){
 var el=document.getElementById('drill-import-text');
 var res=parseDrillImport(el?el.value:'');
 if(!res.ok){toast(res.err||'解析失败');return}
 UI.drImport={days:res.days,bad:res.bad,modes:{}};
 res.days.forEach(function(day){UI.drImport.modes[day.date]=day.existing>0?'merge':'overwrite'});
 drillImportRender();
}
function drillImportConfirm(){
 if(!UI.drImport||!UI.drImport.days){toast('请先解析预览');return}
 var done=0,skipped=0,errs=0,stat={drills:0,custom:0,added:0,updated:0};
 UI.drImport.days.forEach(function(day){
  if(!day.ok){errs++;return}
  var mode=UI.drImport.modes[day.date]||'merge';
  if(mode==='skip'){skipped++;return}
  var r=drillImportApplyDay(day,mode);
  done++;stat.drills+=r.drills;stat.custom+=r.custom;stat.added+=r.added;stat.updated+=r.updated;
 });
 save();drillAlertsSync();hideSheet();render();go('work');
 UI.drImport=null;
 toast(done?('已导入 '+done+' 天：题单 '+stat.drills+' 张 · 安排块 '+stat.custom+' 条 · 任务 +'+stat.added+'（更新 '+stat.updated+'）'+(skipped?' · 跳过 '+skipped+' 天':'')+(errs?' · '+errs+' 天有错误未导入':'')):'没有可导入的日期');
}
/* ===== v260 使用时长统计：默认关 + 白名单准入 + 本机存储 + 仅勾选设备上传分类分钟数 ===== */
var USAGE_KEY='kg-usage-local';
var USAGE_LABELS={
 'tv.danmaku.bili':'哔哩哔哩','com.bilibili.app.in':'哔哩哔哩','com.phoenix.read':'红果免费短剧',
 'com.xingin.xhs':'小红书','com.ss.android.ugc.aweme':'抖音','com.kuaishou.nebula':'快手',
 'com.smile.gifmaker':'快手极速版','com.tencent.qqlive':'腾讯视频','com.qiyi.video':'爱奇艺',
 'com.youku.android':'优酷','com.mgtv.free':'芒果TV','com.kaogong.watchguard':'考公罗盘',
 'com.fenbi.android.sxw':'粉笔','com.fenbi.android.tiku':'粉笔题库','cn.wps.moffice_eng':'WPS',
 'com.tencent.tmgp.sgame':'王者荣耀','com.miHoYo.Yuanshen':'原神',
 'tv.danmaku.bilibilihd':'哔哩哔哩 HD','com.youku.phone':'优酷',
 'main.qiuqiu.org.luxgame':'球球旅行记','com.xuwugame.pvzhecard':'植物大战僵尸·杂交版',
 'xvwugame.PlantsVsZombies':'植物大战僵尸','com.tencent.tmgp.speedmobile':'QQ飞车',
 'com.east2west.minimetro.TapTap':'迷你地铁','com.nordcurrent.happyclinicf2p':'Happy Clinic',
 'com.tencent.jkchess':'天天象棋','com.chaoge.athena_android':'超格',
 'com.fenbi.android.servant':'粉笔','com.ichi2.anki':'Anki',
 'com.foreader.xingyue':'微信读书','org.b3log.siyuan':'思源笔记',
 'com.shanbay.sentence':'扇贝单词','com.duolingo':'多邻国'
};
var USAGE_DEFAULT_ALLOW=[
 'tv.danmaku.bili','com.bilibili.app.in','com.tencent.qqlive','com.qiyi.video','com.youku.android','com.mgtv.free',
 'com.phoenix.read','com.xingin.xhs','com.ss.android.ugc.aweme','com.kuaishou.nebula','com.smile.gifmaker',
 'com.tencent.tmgp.sgame','com.miHoYo.Yuanshen','com.tencent.tmgp.pubgmhd',
 'main.qiuqiu.org.luxgame','com.xuwugame.pvzhecard','xvwugame.PlantsVsZombies',
 'com.tencent.tmgp.speedmobile','com.east2west.minimetro.TapTap','com.nordcurrent.happyclinicf2p','com.tencent.jkchess',
 'tv.danmaku.bilibilihd','com.youku.phone',
 'com.chaoge.athena_android','com.fenbi.android.servant','com.ichi2.anki','com.foreader.xingyue','org.b3log.siyuan','com.shanbay.sentence','com.duolingo',
 'com.kaogong.watchguard','com.fenbi.android.sxw','com.fenbi.android.tiku','cn.wps.moffice_eng'
];
var USAGE_PC_DEFAULT_ALLOW=[
 'qqlive.exe','iqiyi.exe','youku.exe','mgtv.exe','bilibili.exe','douyin.exe','kuaishou.exe',
 'steam.exe','wegame.exe','leagueoflegends.exe','wps.exe','fenbi.exe','potplayer.exe'
];
var USAGE_CATS=[
 {key:'video',name:'刷剧 / 视频',re:/qqlive|iqiyi|youku|mgtv|bili|potplayer|video|iptv/i},
 {key:'short',name:'短视频 / 短剧',re:/phoenix.read|aweme|douyin|kuaishou|gifmaker|tiktok/i},
 {key:'social',name:'社区 / 图文',re:/xingin.xhs|zhihu|weibo/i},
 {key:'game',name:'打游戏',re:/tmgp|mihoyo|steam|wegame|league|game|pubg|honor|genshin|pvz|qiuqiu|luxgame|plantsvszombies|minimetro|happyclinic|jkchess|biubiu/i},
 {key:'study',name:'学习',re:/kaogong|watchguard|fenbi|chaoge|wps|pdf|anki|study/i},
 {key:'chat',name:'聊天社交',re:/wechat|weixin|qq|dingtalk|feishu|telegram/i},
 {key:'music',name:'音乐 / 播客',re:/music|netease|kugou|kuwo|ximalaya|podcast|qingting/i},
 {key:'read',name:'阅读 / 资讯',re:/reader|qidian|tomato|fanqie|zhangyue|toutiao|news/i},
 {key:'other',name:'其它白名单',re:/.*/}
];
var USAGE_SYS_CN={battery:'电池',settings:'设置',camera:'相机',clock:'时钟',calendar:'日历',phone:'电话',contacts:'通讯录',messages:'信息',files:'文件管理',downloads:'下载',bluetooth:'蓝牙',wifi:'WLAN',search:'搜索',deskclock:'时钟',gallery:'图库',music:'音乐',recorder:'录音机',calculator:'计算器',notes:'备忘录',email:'电子邮件',maps:'地图',playstore:'应用商店',systemui:'系统界面',launcher:'桌面'};
var USAGE_BLOCKED=/bank|alipay|payment|wallet|health|medical|photo|gallery|sms|mms|contact|password|keychain|browser/i;
function usageWg(){return (window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard)||null}
function usageDeviceKey(){var w=usageWg();return w?'apk:'+((window.KG_SYNC_CFG&&window.KG_SYNC_CFG.device)||'phone'):'pc'}
function usageLocal(){try{return JSON.parse(localStorage.getItem(USAGE_KEY)||'{}')||{}}catch(e){return {}}}
function usageLocalSave(o){try{localStorage.setItem(USAGE_KEY,JSON.stringify(o))}catch(e){}}
function usageCatColor(k){return {video:'var(--purple)',short:'var(--amber)',social:'var(--blue)',game:'var(--red)',study:'var(--teal)',chat:'#A86B93',music:'#E39A7B',read:'#8FA8C8',other:'#B8B8AE'}[k]||'#B8B8AE'}
var USAGE_SHORT={video:'刷剧',short:'短剧',social:'社区',game:'游戏',study:'学习',chat:'聊天',music:'音乐',read:'阅读',other:'其它'};
function usageNiceName(x){
 var n=String(x.name||''),pkg=String(x.pkg||'');
 if(USAGE_LABELS[pkg])return USAGE_LABELS[pkg];
 if(n&&n!==pkg&&!/^[a-z0-9._ ]+$/i.test(n))return n;
 var low=(n||pkg).toLowerCase();
 for(var k in USAGE_SYS_CN){if(low.indexOf(k)>=0)return USAGE_SYS_CN[k]}
 return n||pkg;
}
function usageLegendHTML(){
 return '<div style="display:flex;flex-wrap:wrap;gap:5px 10px;margin-bottom:8px">'+USAGE_CATS.map(function(c){
  return '<span class="tiny" style="display:inline-flex;align-items:center;gap:4px;white-space:nowrap"><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:'+usageCatColor(c.key)+'"></i>'+c.name+'</span>'
 }).join('')+'</div>';
}
function usageCatOf(key,day){
 var u=ST.usage||{},ov=u.overrides||{};
 if(day&&u.dayOverride&&u.dayOverride[day]&&u.dayOverride[day][key])return u.dayOverride[day][key];
 if(ov[key])return ov[key];
 var c=USAGE_CATS.find(function(x){return x.re.test(key)})||USAGE_CATS[USAGE_CATS.length-1];
 return c.key;
}
function usageCatsOf(apps,day){
 var out={};USAGE_CATS.forEach(function(c){out[c.key]=0});
 Object.keys(apps||{}).forEach(function(k){
  var s=Number(apps[k])||0;if(s<=0)return;
  var ck=usageCatOf(k,day);out[ck]=(out[ck]||0)+s;
 });
 return {cats:out,total:Object.keys(out).reduce(function(a,k){return a+out[k]},0)};
}
function usageFmt(sec){var m=Math.round((Number(sec)||0)/60);return m>=60?(Math.floor(m/60)+'小时'+(m%60)+'分'):(m+'分')}
function usageUploadAllowed(dev){var l=(ST.usage||{}).uploadDevices;return Array.isArray(l)&&l.indexOf(dev)>=0}
function usageReceive(day,dev,apps){
 var clean={};
 Object.keys(apps||{}).forEach(function(k){
  if(USAGE_BLOCKED.test(k))return;
  var s=Number(apps[k])||0;if(s>0)clean[k]=s;
 });
 var loc=usageLocal();loc[day]=loc[day]||{};
 /* 设备标识变更（如平板从 phone 改成 tablet）会留下旧设备键，清掉避免同一天重复累加/重复扣券 */
 Object.keys(loc[day]).forEach(function(k){if(k!==dev)delete loc[day][k]});
 loc[day][dev]={apps:clean,updatedAt:new Date().toISOString()};
 /* 只留最近 30 天，避免本机存储无限膨胀 */
 var ks=Object.keys(loc).sort().slice(-30),nl={};ks.forEach(function(k){nl[k]=loc[k]});
 usageLocalSave(nl);
 /* 隐私默认：不进 ST、不进云；仅「已开启同步 + 本设备被勾选」时写分类分钟数，不含任何 App 包名 */
 if(ST.usage&&ST.usage.syncSummary&&usageUploadAllowed(dev)){
  var c=usageCatsOf(clean,day),mins={};Object.keys(c.cats).forEach(function(k){mins[k]=Math.round(c.cats[k]/60)});
  ST.usageStats=ST.usageStats||{};ST.usageStats[day]=ST.usageStats[day]||{};
  ST.usageStats[day][dev]={mins:mins,total:Math.round(c.total/60),at:new Date().toISOString()};
  save();
 }
 /* v268：娱乐券按新增分类分钟自动扣（只用本机分类分钟数，不碰包名/窗口标题） */
 try{entSettle(day,dev,clean)}catch(err){}
}
function usagePushPcConfig(){
 if(location.protocol==='file:')return;
 var u=ST.usage||{};
 var cfg={enabled:!!u.enabled,allow:(u.pcAllow&&u.pcAllow.length?u.pcAllow:USAGE_PC_DEFAULT_ALLOW)};
 fetch('./usage_config.json',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cfg)}).catch(function(){});
}
function collectDeviceUsage(){
 var u=ST.usage;if(!u||!u.enabled)return;
 var dev=usageDeviceKey(),day=today(),w=usageWg();
 if(w&&w.getUsageStats){
  var allow=(u.allow&&u.allow.length)?u.allow:USAGE_DEFAULT_ALLOW;
  w.getUsageStats({allow:allow,days:1}).then(function(res){
   if(!res||!res.granted||!res.apps)return;
   usageReceive(day,dev,res.apps);
  }).catch(function(){});
 }else if(location.protocol!=='file:'){
  fetch('./usage_local.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(d){
   if(!d||!d[day])return;
   var pcAllow=(u.pcAllow&&u.pcAllow.length)?u.pcAllow:USAGE_PC_DEFAULT_ALLOW;
   var apps={};Object.keys(d[day]).forEach(function(k){if(pcAllow.indexOf(String(k).toLowerCase())>=0)apps[k]=d[day][k]});
   usageReceive(day,dev,apps);
  }).catch(function(){});
 }
}
function usageRecentDays(n){
 var loc=usageLocal(),ks=Object.keys(loc).filter(function(k){return /^\d{4}-\d{2}-\d{2}$/.test(k)}).sort();
 return ks.slice(-(n||7)).reverse().map(function(d){
  var merged={};Object.keys(loc[d]||{}).forEach(function(dev){
   var apps=(loc[d][dev]||{}).apps||{};Object.keys(apps).forEach(function(k){merged[k]=(merged[k]||0)+Number(apps[k]||0)});
  });
  return {date:d,cats:usageCatsOf(merged,d),devices:Object.keys(loc[d]||{}).length};
 });
}
function usageSheetHTML(){
 var u=ST.usage=ST.usage||{},w=usageWg(),isApk=!!w;
 var h='<h2>📱 使用时长与隐私</h2>';
 h+='<div class="note blue" style="margin-bottom:10px;line-height:1.7"><b>默认不采集、不同步。</b>开启后只统计<b>白名单</b>内的 App / 进程名：白名单外的直接丢弃，不落盘、不上传；银行、支付、相册、短信、浏览器等敏感类目硬性排除。记录默认只存本机 <b>kg-usage-local</b>，不进 ST、不进云同步仓库。</div>';
 h+='<div class="card tight" style="margin-bottom:10px"><div class="row"><span class="grow small" style="font-weight:600">① 开启本机时长采集</span><button class="btn sm '+(u.enabled?'primary':'')+'" data-act="usage-toggle">'+(u.enabled?'已开启':'已关闭')+'</button></div><div class="tiny muted" style="margin-top:4px">只在本机统计，别人看不到。</div></div>';
 h+='<div class="card tight" style="margin-bottom:10px"><div class="row"><span class="grow small" style="font-weight:600">② 允许上传分类汇总给 AI</span><button class="btn sm '+(u.syncSummary?'primary':'')+'" data-act="usage-sync-toggle">'+(u.syncSummary?'已开启':'已关闭')+'</button></div><div class="tiny muted" style="margin-top:4px">默认关。开启后也<b>只上传「刷剧X分/游戏X分/学习X分」</b>，App 包名和窗口标题永远不进仓库。</div></div>';
 var ul=(u.uploadDevices&&u.uploadDevices.length)?u.uploadDevices:['apk:tablet','apk:phone','pc'];
 h+='<div class="card tight" style="margin-bottom:10px"><div class="head" style="margin-bottom:6px"><h2>③ 允许上传的设备</h2><span class="tiny muted">默认三端都勾</span></div><div class="tiny muted" style="margin-bottom:7px">只有勾中的设备把分类分钟数写进云端；其它设备只在本机统计、不上传。</div><div class="seg">'+[['apk:tablet','平板'],['apk:phone','手机'],['pc','电脑']].map(function(x){return '<button class="'+(ul.indexOf(x[0])>=0?'on':'')+'" data-act="usage-upload-dev" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div>';
 if(isApk){
  h+='<div class="card tight" style="margin-bottom:10px"><div class="row"><span class="grow small" style="font-weight:600">④ 系统「使用访问权限」</span><button class="btn sm" data-act="usage-check-perm">刷新状态</button></div><div class="tiny muted" id="usage-perm-tip" style="margin-top:4px">检测中…</div><button class="btn wide" data-act="usage-open-settings" style="margin-top:8px">去系统设置授权</button></div>';
 }
 var days=usageRecentDays(7),max=1;
 days.forEach(function(x){max=Math.max(max,x.cats.total)});
 h+='<div class="card tight" style="margin-bottom:10px"><div class="head" style="margin-bottom:6px"><h2>近 7 天分类时长</h2><span class="tiny muted">本机合计</span></div>';
 h+=usageLegendHTML();
 if(!days.length)h+='<div class="tiny muted">暂无记录。打开采集开关后，每分钟自动从本机汇总一次。</div>';
 days.forEach(function(x){
  var ent=Math.max(0,x.cats.total-(x.cats.cats.study||0));
  var active=USAGE_CATS.filter(function(c){return x.cats.cats[c.key]>0});
  var segs=active.map(function(c){return '<span title="'+c.name+' '+usageFmt(x.cats.cats[c.key])+'" style="display:inline-block;height:10px;width:'+Math.max(2,Math.round(x.cats.cats[c.key]/max*100))+'%;background:'+usageCatColor(c.key)+'"></span>'}).join('');
  var tags=active.map(function(c){return '<span class="tiny" style="display:inline-flex;align-items:center;gap:3px;margin-right:8px;white-space:nowrap"><i style="display:inline-block;width:7px;height:7px;border-radius:2px;background:'+usageCatColor(c.key)+'"></i>'+(USAGE_SHORT[c.key]||c.name)+' '+usageFmt(x.cats.cats[c.key])+'</span>'}).join('');
  h+='<div style="padding:7px 0;border-top:1px solid var(--line)"><div class="row"><span class="small">'+(x.date===today()?'今天':x.date.slice(5))+'</span><span class="tiny muted">娱乐合计 '+usageFmt(ent)+' · 学习 '+usageFmt(x.cats.cats.study)+'</span></div><div style="display:flex;flex-wrap:wrap;gap:2px 0;margin-top:3px">'+(tags||'<span class="tiny muted">暂无记录</span>')+'</div><div style="display:flex;gap:2px;height:10px;margin-top:5px;background:var(--line);border-radius:6px;overflow:hidden">'+segs+'</div></div>';
 });
 h+='</div>';
 h+='<button class="btn wide" data-act="usage-pick-sheet" style="margin-bottom:10px;background:var(--tealbg);border-color:#B9E4D3;color:var(--teal)">📱 软件分类表（图标 + 中文名 + 分类，可收纳）</button>';
 var allow=(isApk?(u.allow&&u.allow.length?u.allow:USAGE_DEFAULT_ALLOW):(u.pcAllow&&u.pcAllow.length?u.pcAllow:USAGE_PC_DEFAULT_ALLOW));
 var cnList=allow.slice(0,8).map(function(k){return USAGE_LABELS[k]||k}).join('、');
 h+='<div class="card tight" style="margin-bottom:10px"><div class="tiny muted" style="line-height:1.7">已统计 <b>'+allow.length+'</b> 个软件：'+esc(cnList)+(allow.length>8?' 等':'')+'。想看全表或改分类，点上面按钮。</div></div>';
 h+='<details class="card tight" style="margin-bottom:10px"><summary class="small" style="cursor:pointer;font-weight:600">高级：手动粘贴包名（不常用，点开）</summary><div class="tiny muted" style="margin:8px 0 6px">只用于手动补电脑进程名或批量粘贴；日常请用上面的「软件分类表」，那里显示图标和中文名。名单外的不读、不记、不传。</div><textarea id="usage-allow-text" style="min-height:100px;font-size:11px">'+esc(allow.join('\n'))+'</textarea><div class="row" style="margin-top:8px"><button class="btn sm grow" data-act="usage-allow-reset">恢复默认</button><button class="btn sm primary grow" data-act="usage-allow-save">保存并同步电脑端</button></div></details>';
 h+='<button class="btn danger wide" data-act="usage-clear">清空本机时长记录</button>';
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:8px">关闭</button>';
 return h;
}
function usagePickGroupsHTML(){
 var u=ST.usage=ST.usage||{},isApk=!!usageWg(),allow=(isApk?u.allow:u.pcAllow)||[];
 var q=(UI.usagePickQ||'').trim().toLowerCase(),filter=UI.usagePickFilter||'all';
 var open=UI.usagePickOpen=UI.usagePickOpen||{},showPkg=!!UI.usagePickPkg;
 var apps=(UI.usagePickApps||[]).filter(function(x){
  if(!UI.usagePickSys&&x.sys)return false;
  if(q&&(usageNiceName(x)+' '+x.pkg).toLowerCase().indexOf(q)<0)return false;
  return true;
 });
 var groups={},un=[];
 USAGE_CATS.forEach(function(c){groups[c.key]=[]});
 apps.forEach(function(x){
  var on=allow.indexOf(x.pkg)>=0;
  if(filter==='on'&&!on)return;
  if(filter==='off'&&on)return;
  if(on){var ck=usageCatOf(x.pkg);(groups[ck]||groups.other).push(x)}
  else un.push(x);
 });
 var html='';
 function rowHTML(x){
  var on=allow.indexOf(x.pkg)>=0,cur=on?usageCatOf(x.pkg):'',rec=usageCatOf(x.pkg);
  var recName=(USAGE_CATS.find(function(c){return c.key===rec})||{}).name||'其它';
  var nm=usageNiceName(x);
  return '<div class="row" style="border-top:1px solid var(--line);padding:8px 0;align-items:center">'
   +(x.icon?'<img src="'+x.icon+'" alt="" style="width:30px;height:30px;border-radius:8px;flex:none;object-fit:contain;background:var(--bg)">':'<span style="width:30px;height:30px;border-radius:8px;flex:none;background:var(--line);display:inline-flex;align-items:center;justify-content:center;font-size:14px">📱</span>')
   +'<div class="grow" style="min-width:0;padding:0 8px" title="'+esc(x.pkg)+'"><div class="small" style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(nm)+'</div>'
   +'<div class="tiny muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+(showPkg?esc(x.pkg):('推荐：'+recName))+'</div></div>'
   +'<select data-pick-cat="'+esc(x.pkg)+'" style="width:112px;font-size:11px;flex:none"><option value="" '+(on?'':'selected')+'>不统计</option>'
   +USAGE_CATS.map(function(c){return '<option value="'+c.key+'" '+(cur===c.key?'selected':'')+'>'+c.name+'</option>'}).join('')+'</select></div>';
 }
 function groupHTML(key,title,color,items,defOpen){
  var isOpen=open[key]===undefined?defOpen:!!open[key];
  return '<div class="card tight" style="margin-bottom:8px;padding:0 10px">'
   +'<div class="row" style="padding:9px 0;cursor:pointer" data-act="usage-pick-fold" data-v="'+key+'">'
   +'<i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:'+color+';margin-right:6px"></i>'
   +'<span class="small" style="font-weight:600">'+title+'</span><span class="tiny muted" style="margin-left:6px">'+items.length+'</span>'
   +'<span class="grow"></span><span class="tiny muted">'+(isOpen?'收起 ▴':'展开 ▾')+'</span></div>'
   +(isOpen?items.map(rowHTML).join(''):'')+'</div>';
 }
 USAGE_CATS.forEach(function(c){
  var items=groups[c.key].sort(function(a,b){return usageNiceName(a).localeCompare(usageNiceName(b),'zh')});
  if(items.length||filter==='on')html+=groupHTML(c.key,c.name,usageCatColor(c.key),items,true);
 });
 if(un.length||filter==='off')html+=groupHTML('__off','未统计（收纳）','#D8D8D0',un.sort(function(a,b){return usageNiceName(a).localeCompare(usageNiceName(b),'zh')}),false);
 return html||'<div class="tiny muted" style="padding:10px 0">没有匹配的软件，可点「显示系统应用」或换个关键词。</div>';
}
function usagePickHTML(){
 var u=ST.usage=ST.usage||{},isApk=!!usageWg(),allow=(isApk?u.allow:u.pcAllow)||[];
 var f=UI.usagePickFilter||'all';
 var h='<h2>📱 软件分类表</h2><div class="note blue" style="margin-bottom:10px;line-height:1.7">按<b>图标＋中文名</b>列出本机软件，直接选分类即加入统计，选「不统计」即移出。已按分类收纳，点组名可展开/收起；<b>只读软件名和图标，不读使用时长</b>；银行、支付、相册、短信、浏览器等敏感类目不会出现。</div>';
 h+='<div class="seg" style="margin-bottom:8px">'+[['all','全部'],['on','已统计'],['off','未统计']].map(function(x){return '<button class="'+(f===x[0]?'on':'')+'" data-act="usage-pick-filter" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
 h+='<input id="usage-pick-q" type="search" placeholder="搜索中文名…" value="'+esc(UI.usagePickQ||'')+'" style="margin-bottom:8px">';
 h+='<div class="row" style="margin-bottom:8px"><span class="tiny muted">已选 '+(allow||[]).length+' 个 · 共 '+((UI.usagePickApps||[]).length)+' 个</span><span class="grow"></span><button class="btn sm" data-act="usage-pick-pkg">'+(UI.usagePickPkg?'隐藏包名':'显示包名')+'</button><button class="btn sm" data-act="usage-pick-sys">'+(UI.usagePickSys?'隐藏系统应用':'显示系统应用')+'</button></div>';
 h+='<div id="usage-pick-list">'+usagePickGroupsHTML()+'</div>';
 h+='<div class="row" style="margin-top:8px"><button class="btn grow" data-act="usage-pick-refresh">刷新软件列表</button><button class="btn primary grow" data-act="usage-pick-back">完成</button></div>';
 return h;
}
function usagePickFinish(raw){
 var list=(raw||[]).filter(function(x){return x&&x.pkg&&!USAGE_BLOCKED.test(x.pkg)}).map(function(x){
  if(typeof x==='string')return {pkg:x,name:USAGE_LABELS[x]||x,icon:'',sys:false};
  return {pkg:x.pkg||'',name:x.name||x.pkg||'',icon:x.icon||'',sys:!!x.sys};
 });
 UI.usagePickApps=list;
 showSheet(usagePickHTML(),true);
}
function usageOpenPickSheet(){
 var w=usageWg();
 showSheet('<h2>📱 软件分类表</h2><div class="tiny muted">正在读取本机软件列表（图标＋中文名，不读时长）…</div>',true);
 if(w&&w.getUsagePackages){
  w.getUsagePackages({all:true}).then(function(r){usagePickFinish(r&&r.packages)})
   .catch(function(){showSheet('<h2>读取失败</h2><button class="btn wide" data-act="usage-pick-back">返回</button>',true)});
 }else if(location.protocol!=='file:'){
  fetch('./usage_local.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(d){
   var s={};Object.keys(d||{}).forEach(function(day){Object.keys(d[day]||{}).forEach(function(k){s[k]=1})});
   (ST.usage&&ST.usage.pcAllow||[]).forEach(function(k){s[k]=1});
   usagePickFinish(Object.keys(s).sort().map(function(k){return {pkg:k,name:USAGE_LABELS[k]||k,icon:'',sys:false}}));
  }).catch(function(){usagePickFinish([])});
 }else{
  usagePickFinish((ST.usage&&ST.usage.pcAllow||[]).map(function(k){return {pkg:k,name:USAGE_LABELS[k]||k,icon:'',sys:false}}));
 }
}
function usageOpenSheet(){
 showSheet(usageSheetHTML(),true);
 var w=usageWg(),tip=document.getElementById('usage-perm-tip');
 if(w&&w.hasUsagePermission&&tip)w.hasUsagePermission().then(function(r){tip.textContent=r&&r.granted?'已授权 ✅ 可读取白名单 App 时长':'未授权 · 点下方按钮去系统开启「使用访问权限」'}).catch(function(){tip.textContent='检测失败，请手动去系统授权'});
}
/* ===== v268：娱乐券 · 用分类使用时长自动扣分钟 =====
   映射：短视频/社区/聊天→刷手机券，刷剧/视频→看剧券，游戏→打游戏券；学习/音乐/阅读不扣。
   买券花银两，按新增分类分钟扣余额；提前收工按剩余比例退；未购票只记账不扣钱；
   余额归零宽限 3 分，之后每超 5 分扣 10 两，当日累计超 15 分只停售该类券。 */
var ENT_TICKETS=[
 {id:'phone',icon:'📱',name:'刷手机券',mins:30,price:20,cats:['short','social','chat'],desc:'短剧 / 社区 / 聊天'},
 {id:'drama',icon:'📺',name:'看剧券',mins:45,price:35,cats:['video'],desc:'刷剧 / 视频'},
 {id:'game', icon:'🎮',name:'打游戏券',mins:30,price:25,cats:['game'],desc:'打游戏'}
];
var ENT_REFUND_RATE=0.7,ENT_GRACE_MINS=3,ENT_FINE_STEP=5,ENT_FINE_SILVER=10,ENT_BAN_MINS=15,ENT_MAX_DELTA=120;
function entDef(id){for(var i=0;i<ENT_TICKETS.length;i++)if(ENT_TICKETS[i].id===id)return ENT_TICKETS[i];return null}
function entState(){
 if(!ST.entTickets||typeof ST.entTickets!=='object'||Array.isArray(ST.entTickets))ST.entTickets={};
 var e=ST.entTickets;
 if(e.enabled==null)e.enabled=true;
 if(e.refundRate==null)e.refundRate=ENT_REFUND_RATE;
 if(!e.wallets||typeof e.wallets!=='object'||Array.isArray(e.wallets))e.wallets={};
 ENT_TICKETS.forEach(function(t){
  if(!e.wallets[t.id]||typeof e.wallets[t.id]!=='object'||Array.isArray(e.wallets[t.id]))e.wallets[t.id]={bal:0,bought:0,spent:0};
  var w=e.wallets[t.id];if(w.bal==null)w.bal=0;if(w.bought==null)w.bought=0;if(w.spent==null)w.spent=0;
 });
 ['lastSec','lastDay','unpaid','over','banned','reconciled'].forEach(function(k){if(!e[k]||typeof e[k]!=='object'||Array.isArray(e[k]))e[k]={}});
 if(!Array.isArray(e.ledger))e.ledger=[];
 /* v272：旧账平账默认次日生效，避免当天一次性把账房银两扣空 */
 if(!e.startDay){var nd=new Date();nd.setDate(nd.getDate()+1);e.startDay=nd.getFullYear()+'-'+String(nd.getMonth()+1).padStart(2,'0')+'-'+String(nd.getDate()).padStart(2,'0')}
 /* v286：旧账清零基线——早于该日的记录不再计入旧账/平账，从该日起干净重记 */
 if(!e.debtBaseline)e.debtBaseline='';
 return e;
}
function entReconcileReady(){return today()>=(entState().startDay||'')}
function entLog(cat,act,mins,silver,note){
 var e=entState(),d=today();
 e.ledger.push({ts:Date.now(),day:d,cat:cat,act:act,mins:mins,silver:silver,note:note||''});
 if(e.ledger.length>80)e.ledger=e.ledger.slice(-80);
}
/* v286：银两统一明细账（记录每笔收支与变动后余额） */
function silverLog(delta,cat,note){
 delta=Math.round(Number(delta)||0);if(!delta)return;
 if(!Array.isArray(ST.silverLedger))ST.silverLedger=[];
 ST.silverLedger.push({ts:Date.now(),day:today(),delta:delta,bal:Number((ST.game&&ST.game.silver))||0,cat:cat||'其它',note:note||''});
 if(ST.silverLedger.length>300)ST.silverLedger=ST.silverLedger.slice(-300);
}
function entPrice(cat,mins){var t=entDef(cat);return t?Math.max(1,Math.round(mins*t.price/t.mins)):0}
function entBanned(cat,day){var e=entState(),b=e.banned[day||today()]||[];return b.indexOf(cat)>=0}
/* v285 阶段制刷题班 · Day1 今日题单化（不改动 905 条任务） */
var CLASS_PHASES=[
 {id:'p1',name:'重启班',start:'2026-12-22',end:'2026-01-04',days:14,assign:14,pass:12,fee:100,bonus:120},
 {id:'p2',name:'提分班',start:'2026-01-05',end:'2026-02-01',days:28,assign:56,pass:50,fee:200,bonus:240},
 {id:'p3',name:'冲刺班',start:'2026-02-02',end:'2026-03-13',days:40,assign:68,pass:61,fee:300,bonus:360}
];
function classState(){
 if(!ST.classMode||typeof ST.classMode!=='object'||Array.isArray(ST.classMode))ST.classMode={};
 var c=ST.classMode;
 if(c.enabled==null)c.enabled=true;
 if(!c.cutoff)c.cutoff='22:55';
 if(c.penalty==null)c.penalty=20;
 if(c.lockEnt==null)c.lockEnt=true;
 if(c.alertOn==null)c.alertOn=true;   /* v315：题单时段提醒默认开 */
 ['drills','log','fines','settled'].forEach(function(k){if(!c[k]||typeof c[k]!=='object'||Array.isArray(c[k]))c[k]={}});
 classGraceBackfill();
 return c;
}
/* v290：按时判档生效日之前已交的卷，回填 onTime=true 并补发超时档少领的银两差额（幂等，只补一次） */
function classGraceBackfill(){
 if(classGraceBackfill.busy)return;
 var c=ST.classMode;if(!c||!c.onTimeFrom||!c.log)return;
 classGraceBackfill.busy=true;
 try{
  Object.keys(c.log).forEach(function(day){
   if(dayDiff(c.onTimeFrom,day)>=0)return;
   var l=c.log[day];if(!l)return;
   Object.keys(l).forEach(function(id){
    var r=l[id];if(!r||!r.submitted||r.onTime!==false)return;
    r.onTime=true;r.graceFixed=true;
    var x=classFindDrill(day,id);
    var old=classDrillReward(false,!!r.pass),now=classDrillReward(true,!!r.pass);
    if(now>old&&ST.game){
     var diff=now-old;
     ST.game.silver=(Number(ST.game.silver)||0)+diff;
     if(typeof silverLog==='function')silverLog(diff,'题单豁免补差',(x&&x.title||id)+' 规则上线较晚补发差额');
     if(typeof entLog==='function')entLog('class','grace',0,diff,'豁免补差 '+(x&&x.title||id));
    }
   });
  });
 }finally{classGraceBackfill.busy=false}
}
function classPhaseOf(d){
 d=d||today();
 for(var i=0;i<CLASS_PHASES.length;i++){var q=CLASS_PHASES[i],n=dayDiff(q.start,d);if(n>=0&&n<q.days)return q}
 return dayDiff(CLASS_PHASES[0].start,d)<0?CLASS_PHASES[0]:CLASS_PHASES[CLASS_PHASES.length-1];
}
function classDrillsOf(d){return (classState().drills[d||today()]||[]).filter(function(x){return x&&x.id})}
function classLogOf(d){return classState().log[d||today()]||{}}
function classFindDrill(d,id){var ds=classDrillsOf(d);for(var i=0;i<ds.length;i++)if(ds[i].id===id)return ds[i];return null}
function classDrillCleared(d){
 var c=classDrillsOf(d),l=classLogOf(d);
 if(!c.length)return true;
 for(var i=0;i<c.length;i++)if(!l[c[i].id])return false;
 return true;
}
/* v291：任务 ↔ 资料自动关联。按科目/关键词挂到资料库实际条目，并从进度推出「下一篇」，
   让「资料分析一组20题」直接落到「[资20] 超大杯·下 第82篇」，点开即可打勾。 */
var MAT_REF_RULES=[
 {kws:['政治','背诵','闪卡'],id:'mxerokkhbu4gg',no:'资33',short:'政治背诵手册'},
 {kws:['规范词','归纳概括','申论'],id:'mxvkktoy1pf88',no:'资51',short:'申论规范词'},
 {kws:['资料分析','超大杯资料'],id:'mxernkl64ttek',no:'资20',short:'资料超大杯·下'},
 {kws:['数量'],id:'mxernkl6vuee0',no:'资21',short:'数量超大杯'},
 {kws:['言语','成语'],id:'mxernkl6ufjwr',no:'资22',short:'言语超大杯'},
 {kws:['判断','图推','逻辑'],id:'mxernkl6uyd5c',no:'资23',short:'判断超大杯'},
 {kws:['常识'],id:'mxerlq8zm1rb7',no:'资07',short:'常识精讲'}
];
function taskMaterialRef(label){
 var s=String(label||'');
 if(!s)return null;
 var rule=null;
 for(var i=0;i<MAT_REF_RULES.length;i++){
  var r=MAT_REF_RULES[i];for(var j=0;j<r.kws.length;j++)if(s.indexOf(r.kws[j])>=0){rule=r;break}
  if(rule)break;
 }
 if(!rule)return null;
 /* 资料分析超大杯上册（1–35篇）或明确写资19/第1–35篇时切到资19 */
 if(rule.id==='mxernkl64ttek'&&(/第\s*[1-9]\s*[–\-~]\s*35\s*篇|资19|上册/.test(s)))rule={id:'mxernkl5cs1si',no:'资19',short:'资料超大杯·上',kws:rule.kws};
 var m=(ST.materials||[]).find(function(x){return x.id===rule.id});if(!m)return null;
 var pair=(rule.id==='mxernkl64ttek')?(ST.materials||[]).find(function(x){return x.id==='mxernkl5cs1si'}):null;
 var tps=m.topics||[],done=tps.filter(function(x){return x.status==='已搞定'}).length;
 var ptps=pair?(pair.topics||[]):[],pdone=ptps.filter(function(x){return x.status==='已搞定'}).length;
 var next=tps.find(function(x){return x.status!=='已搞定'})||ptps.find(function(x){return x.status!=='已搞定'});
 var nextTxt=next?((String(next.name).match(/第\s*\d+\s*篇/)||[''])[0]||'待做'):'已全部搞定';
 var want=String(s).match(/第\s*(\d+)\s*(?:[–\-~]\s*(\d+))?\s*篇/);
 if(want)nextTxt='第 '+want[1]+(want[2]?'–'+want[2]:'')+' 篇';
 return {id:m.id,no:rule.no,short:rule.short,done:done+pdone,total:tps.length+ptps.length,nextTxt:nextTxt};
}
function matRefTagHTML(label){
 var r=taskMaterialRef(label);if(!r)return '';
 return ' <button class="toggle" data-act="manage-material" data-id="'+esc(r.id)+'" title="打开资料库对应篇目打勾" style="padding:1px 6px;font-size:10px;white-space:nowrap;background:#F0EAF8;color:#6A5C89;border-radius:7px;">📚 ['+esc(r.no)+'] '+esc(r.short)+' · '+esc(r.nextTxt)+' ('+r.done+'/'+r.total+')</button>';
}
/* v287：题单 ↔ 今日安排联动映射。显式 taskKey 优先，其次按关键词自动匹配当日安排条目，不重复占用。 */
function classDrillLinks(d){
 var ts=collectTasks(d)||[],keys={},map={},taken={};
 ts.forEach(function(y){keys[y.key]=1});
 var ds=classDrillsOf(d),kws=['政治','申论','资料','数量','常识','言语','判断','背诵','错题','复盘'];
 ds.forEach(function(x){if(x.taskKey&&keys[x.taskKey]&&!taken[x.taskKey]){map[x.id]=x.taskKey;taken[x.taskKey]=1}});
 ds.forEach(function(x){
  if(map[x.id])return;
  var title=String(x.title||'');
  for(var i=0;i<kws.length;i++){
   if(title.indexOf(kws[i])<0)continue;
   for(var j=0;j<ts.length;j++){
    var y=ts[j];
    if(taken[y.key]||String(y.label||'').indexOf(kws[i])<0)continue;
    map[x.id]=y.key;taken[y.key]=1;return;
   }
  }
 });
 return map;
}
function classSyncDrillTask(d,x){
 var key=classDrillLinks(d)[x.id];if(!key)return '';
 if(d===today()&&!isDone(d,key)){setPart(d,key,100);save()}
 return key;
}
/* v287：题单规定窗口（优先取今日安排对应时段的真实起止，其次取题单 start+mins） */
function classDrillWindow(d,x){
 var key=classDrillLinks(d)[x.id],ct=null;
 if(key){var all=collectTasks(d)||[];for(var i=0;i<all.length;i++)if(all[i].key===key){ct=all[i];break}}
 var cs=ct&&ct.custom;
 var sm=cs&&cs.start!=null?num(cs.start):(x.start!=null&&String(x.start).indexOf(':')>=0?minOf(x.start):null);
 var em=cs&&cs.end!=null?num(cs.end):(x.end!=null&&String(x.end).indexOf(':')>=0?minOf(x.end):(sm!=null?sm+(num(x.mins)||15):null));
 return {start:sm,end:em,label:(sm!=null&&em!=null)?fmtMin(sm)+'–'+fmtMin(em):(x.start?String(x.start)+' 起':'')};
}
/* ===== v315：今日题单时段提醒（开始 / 结束各通知一次） ===== */
function drillAlertEnabled(){return classState().alertOn!==false}
function drillAlertWg(){return (window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard)||null}
function drillAlertItems(d){
 d=d||today();var c=classState();if(!c.enabled||!drillAlertEnabled())return [];
 var ds=classDrillsOf(d),log=classLogOf(d),out=[];
 var base=new Date();base.setHours(0,0,0,0);var midnight=base.getTime();
 ds.forEach(function(x){
  if(log[x.id])return;   /* 已交卷的卡片不再打扰 */
  var w=classDrillWindow(d,x);if(w.start==null||w.end==null||w.end<=w.start)return;
  var title=String(x.title||'今日题单').slice(0,30);
  var wl=w.label||(fmtMin(w.start)+'–'+fmtMin(w.end));
  out.push({key:d+'|'+x.id+'|start',atMs:midnight+w.start*60000,kind:'start',
   title:'⏱ 题单开始 · '+title,
   text:wl+' · 限时 '+(num(x.mins)||15)+' 分钟 · 达标 '+String(x.target||'—').slice(0,36)});
  out.push({key:d+'|'+x.id+'|end',atMs:midnight+w.end*60000,kind:'end',
   title:'✅ 题单时段结束 · '+title,
   text:wl+' 到点 · 记得交卷记分并复盘'});
 });
 return out;
}
var drillAlertSyncTimer=null,drillAlertSyncing=false;
function drillAlertsQueue(){
 clearTimeout(drillAlertSyncTimer);
 drillAlertSyncTimer=setTimeout(function(){drillAlertsSync()},1500);
}
function drillAlertsSync(){
 var wg=drillAlertWg();
 if(wg&&wg.scheduleDrillAlerts){
  if(drillAlertSyncing)return;
  drillAlertSyncing=true;
  var items=drillAlertItems(today()).filter(function(a){return a.atMs>Date.now()+2000});
  Promise.resolve(wg.scheduleDrillAlerts({enabled:drillAlertEnabled(),alerts:items}))
   .then(function(r){
    UI.drillAlertInfo=r||null;
    if(r&&r.openRequest){try{go('work');toast('已从提醒进入今日题单')}catch(e){}}
   }).catch(function(){}).then(function(){drillAlertSyncing=false});
 }else{
  drillAlertPoll();
 }
}
var DRILL_ALERT_FIRED='kg-drill-alert-fired-v1';
function drillAlertBeep(){
 try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  var c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);
  o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(.0001,c.currentTime);
  g.gain.exponentialRampToValueAtTime(.22,c.currentTime+.02);
  g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.55);
  o.start();o.stop(c.currentTime+.6);setTimeout(function(){c.close()},850);
 }catch(e){}
}
function drillAlertPoll(){
 if(!drillAlertEnabled())return;
 var fired={};try{fired=JSON.parse(localStorage.getItem(DRILL_ALERT_FIRED)||'{}')}catch(e){}
 var now=Date.now(),changed=false;
 drillAlertItems(today()).forEach(function(a){
  if(fired[a.key]||a.atMs>now||now-a.atMs>180000)return;
  fired[a.key]=1;changed=true;
  try{
   if('Notification' in window&&Notification.permission==='granted')new Notification(a.title,{body:a.text});
   else{toast(a.title+' · '+a.text);drillAlertBeep()}
  }catch(e){toast(a.title+' · '+a.text);drillAlertBeep()}
 });
 if(changed)try{localStorage.setItem(DRILL_ALERT_FIRED,JSON.stringify(fired))}catch(e){}
}
function drillAlertSheet(){
 var wg=drillAlertWg(),on=drillAlertEnabled(),now=Date.now();
 var left=drillAlertItems(today()).filter(function(a){return a.atMs>now}).length;
 var h='<h2>🔔 今日题单时段提醒</h2><div class="note blue" style="margin-bottom:10px;">每张题单在<b>规定开始时间</b>和<b>结束时间</b>各通知一次：开始时提醒开工，结束时提醒交卷记分；已交卷的卡片不再打扰。</div>';
 h+='<div class="row" style="align-items:center;justify-content:space-between;margin-bottom:10px;"><b>开启时段提醒</b><button class="toggle'+(on?' on':'')+'" data-act="drill-alert-toggle">'+(on?'已开启':'已关闭')+'</button></div>';
 h+='<div class="tiny muted" style="line-height:1.7;margin-bottom:10px;">APK 端走系统通知栏＋精确闹钟，后台/锁屏也能准点响；网页版仅在前台打开时提醒。今天还剩 <b>'+left+'</b> 条提醒。</div>';
 h+='<div class="row" style="gap:8px;flex-wrap:wrap;">';
 if(wg){
  h+='<button class="btn sm" data-act="drill-alert-test">发一条测试通知</button>'
   +'<button class="btn sm" data-act="drill-alert-notif">通知权限设置</button>'
   +'<button class="btn sm" data-act="drill-alert-alarm">精确闹钟权限</button>';
 }else{
  h+='<button class="btn sm" data-act="drill-alert-webperm">开启网页通知</button>'
   +'<button class="btn sm" data-act="drill-alert-test">测试提醒</button>';
 }
 h+='</div><div class="tiny muted" style="margin-top:10px;line-height:1.6;">若到点没响：检查手机「通知权限」和「精确闹钟权限」是否允许，以及电池优化白名单。</div>';
 showSheet(h);
}
function classGraceDay(d){var from=classState().onTimeFrom;return !!(from&&dayDiff(from,d)<0)}
function classDrillOnTime(d,x,now){
 if(classGraceDay(d))return true;   /* 规则上线当天不追溯判超时 */
 var w=classDrillWindow(d,x);if(w.end==null)return true;
 var dt=new Date(now||Date.now());
 return d===fmtDate(dt)&&(dt.getHours()*60+dt.getMinutes())<=w.end;
}
function classDrillReward(onTime,pass){return onTime?(pass?30:10):(pass?15:0)}
/* ===== v305：题单 ↔ 资料库精确打勾（一组 20 题 = 4 篇，交卷自动标「已搞定」） ===== */
var MAT_NO_MAP={'mxerokkhbu4gg':'资33','mxerokkh4zhno':'资34','mxerlq8z6j6sw':'资12','mxernkl64ttek':'资20','mxernkl5cs1si':'资19','mxvkktoy1pf88':'资51','mxerlq8zldc1f':'资09','mxerlq8zeeeqg':'资13'};
function classMatShort(matId){
 var r=MAT_REF_RULES.filter(function(z){return z.id===matId})[0];
 if(r)return '['+r.no+'] '+r.short;
 var no=MAT_NO_MAP[matId],m=(ST.materials||[]).find(function(y){return y.id===matId});
 if(no&&m)return '['+no+'] '+m.name.slice(0,14);
 return m?m.name.slice(0,16):'资料';
}
function classDrillMaterialTargets(x){
 if(!x)return [];
 var out=[],seen={};
 (x.matRefs||[]).forEach(function(r){
  (r.topicIds||[]).forEach(function(tid){
   var m=(ST.materials||[]).find(function(y){return y.id===r.matId});
   var tp=m&&(m.topics||[]).find(function(y){return y.id===tid});
   if(!tp||seen[r.matId+'|'+tid])return;
   seen[r.matId+'|'+tid]=1;
   out.push({matId:r.matId,topicId:tid,label:classMatShort(r.matId)+' · '+tp.name});
  });
 });
 (x.matCursor||[]).forEach(function(c){
  var m=(ST.materials||[]).find(function(y){return y.id===c.matId});if(!m)return;
  var n=Math.max(1,num(c.count)||1);
  (m.topics||[]).filter(function(t){return t.status!=='已搞定'&&(!c.skip||String(t.name||'').indexOf(c.skip)<0)}).slice(0,n).forEach(function(t){
   if(seen[c.matId+'|'+t.id])return;
   seen[c.matId+'|'+t.id]=1;
   out.push({matId:c.matId,topicId:t.id,label:classMatShort(c.matId)+' · '+t.name});
  });
 });
 return out;
}
function classDrillMaterialTagHTML(x){
 var ts=classDrillMaterialTargets(x);if(!ts.length)return '';
 var first=ts[0],short=classMatShort(first.matId);
 /* v309：长篇名 nowrap 在窄屏横向溢出、压住右侧状态与按钮；取末段并限宽截断 */
 var raw=ts.length>1?(ts.length+' 篇/组'):(first.label.split(' · ').slice(-1)[0]||'');
 var txt=raw.length>14?raw.slice(0,14)+'…':raw;
 return ' <button class="toggle" data-act="manage-material" data-id="'+esc(first.matId)+'" title="'+esc(ts.map(function(t){return t.label}).join('；'))+'" style="padding:1px 6px;font-size:10px;white-space:nowrap;display:inline-block;max-width:100%;box-sizing:border-box;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;background:#F0EAF8;color:#6A5C89;border-radius:7px;">📚 '+esc(short)+' · '+esc(txt)+'</button>';
}
function classDrillMaterialSync(d,x,on){
 var holder=(classState().log[d]||{})[x.id];if(!holder)return 0;
 var n=0;
 if(on){
  classDrillMaterialTargets(x).forEach(function(t){if(syncMaterialTopic(holder,t.matId,t.topicId,'',true))n++});
 }else{
  (holder.autoRefs||[]).slice().forEach(function(rec){if(syncMaterialTopic(holder,rec.matId,rec.topicId,'',false))n++});
 }
 return n;
}
/* ===== v304：按「对题数/采点数」与达标线自动判达标（统一转百分比比较） ===== */
function classFmtPct(v){return String(Math.round((Number(v)||0)*10)/10)+'%'}
function classDrillTargetOf(x){
 var t=String((x&&x.target)||''),title=String((x&&x.title)||''),pct=null,minRight=null,targetTotal=null,m,mm;
 m=/(\d{1,3}(?:\.\d+)?)\s*%/.exec(t);if(m)pct=Number(m[1]);
 m=/(\d{1,3})\s*[\/／]\s*(\d{1,3})/.exec(t);
 if(m){minRight=Number(m[1]);targetTotal=Number(m[2])}
 else if(pct==null){
  m=/(?:≥|>=|至少|不少于)\s*(\d{1,3})/.exec(t);if(m)minRight=Number(m[1]);
  /* 目标里的分母：如「≥12 题 / 15张闪卡」 */
  var re=/(\d{1,3})\s*(?:题|个|张|篇|道)/g,nums=[];
  while((mm=re.exec(t)))nums.push(Number(mm[1]));
  for(var i=0;i<nums.length;i++)if(nums[i]>minRight&&nums[i]<=500){targetTotal=nums[i];break}
  /* 题名里的分母：只取「20题」「15题」这类题量，跳过「资51」「第82篇」 */
  if(!targetTotal){
   re=/(\d{1,3})\s*(?:题|道)/g;var tn=[];
   while((mm=re.exec(title)))tn.push(Number(mm[1]));
   for(var j=0;j<tn.length;j++)if(tn[j]>minRight&&tn[j]<=500){targetTotal=tn[j];break}
  }
 }
 if(pct==null&&minRight!=null&&targetTotal)pct=Math.round(minRight/targetTotal*1000)/10;
 return {pct:pct,minRight:minRight,targetTotal:targetTotal,raw:t}
}
function classDrillScoreOf(s){
 var str=String(s||'').replace(/\s/g,'');
 if(!str)return null;
 var m=/^(\d{1,3}(?:\.\d+)?)[/／](\d{1,3}(?:\.\d+)?)$/.exec(str);
 if(m){var r=Number(m[1]),t=Number(m[2]);return t>0?{right:r,total:t,pct:Math.round(r/t*1000)/10}:null}
 m=/^(\d{1,3}(?:\.\d+)?)%$/.exec(str);if(m)return {right:null,total:null,pct:Number(m[1])};
 m=/^(\d{1,3}(?:\.\d+)?)$/.exec(str);if(m)return {right:Number(m[1]),total:null,pct:null};
 return null;
}
function classDrillAutoPass(x,score){
 var tg=classDrillTargetOf(x),sc=classDrillScoreOf(score);
 if(!tg||!sc||(!tg.pct&&tg.minRight==null))return null;
 if(tg.pct!=null){
  var got=sc.pct!=null?sc.pct:(sc.right!=null&&sc.total?Math.round(sc.right/sc.total*1000)/10:null);
  if(got==null)return null;
  return {pass:got>=tg.pct,got:got,need:tg.pct,unit:'%',text:classFmtPct(got)+(got>=tg.pct?' ≥ ':' < ')+classFmtPct(tg.pct)};
 }
 if(sc.right!=null){
  var ok=sc.right>=tg.minRight,s=sc.right+(tg.targetTotal?'/'+tg.targetTotal:'');
  if(tg.targetTotal)s+='（'+classFmtPct(sc.right/tg.targetTotal*100)+(ok?' ≥ ':' < ')+classFmtPct(tg.minRight/tg.targetTotal*100)+'）';
  else s+=' '+(ok?'≥':'<')+' '+tg.minRight+' 个/题';
  return {pass:ok,got:sc.right,need:tg.minRight,unit:'',text:s};
 }
 return null;
}
function classPhaseProgress(p){
 var c=classState(),cnt=0;
 Object.keys(c.log||{}).forEach(function(day){
  var n=p?dayDiff(p.start,day):1;
  if(!p||(n>=0&&n<p.days)){
   var l=c.log[day]||{};Object.keys(l).forEach(function(id){if(l[id]&&l[id].submitted)cnt++})
  }
 });
 return cnt;
}
function classCutoffMin(){var s=String(classState().cutoff||'22:55').split(':');return (num(s[0])||0)*60+(num(s[1])||0)}
function classNowMin(){var d=new Date();return d.getHours()*60+d.getMinutes()}
function classSettleDay(d,manual){
 var c=classState();if(!c.enabled)return;
 d=d||today();if(!classDrillsOf(d).length)return;
 if(classDrillCleared(d)){if(manual)toast('今日题单已全部交卷，娱乐券正常');return}
 if(!c.fines[d]){
  c.fines[d]=c.penalty;
  if(ST.game)ST.game.silver=Math.max(0,(Number(ST.game.silver)||0)-c.penalty);
  silverLog(-c.penalty,'题单暂扣','当日题单未清（达标全额退）');
  entLog('class','fine',0,-c.penalty,'题单未清暂扣（达标全额退）');
  save();if(manual)toast('今日题单未清 · 娱乐券暂停售票，暂扣 '+c.penalty+' 两');
 }else if(manual){toast('今日已暂扣 '+c.fines[d]+' 两，补齐交卷后自动恢复售票')}
}
/* ===== v299：操作指引与流程图（默认展开 3 天后自动收成一行，不弹窗、不占排程） ===== */
function gdEnsureStyle(){
 if(document.getElementById('gd-style'))return;
 var st=document.createElement('style');st.id='gd-style';
 st.textContent='.gd-card{margin-bottom:10px;border:1px solid #CFE8DD;border-radius:14px;background:linear-gradient(180deg,#F7FBF9,#FFFFFF);padding:10px 12px;overflow:hidden}'
 +'.gd-band{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}'
 +'.gd-band b{font-size:13px;color:#0F6E56}.gd-band .gd-sum{font-size:11px;color:#5F5E5A}'
 +'.gd-row{border:1px solid var(--line);border-radius:11px;padding:8px 10px;margin-bottom:7px;background:#FCFCFA}'
 +'.gd-row.done{background:#F4FBF8;border-color:#CFE8DD}.gd-row.active{background:#FFFBF3;border-color:#F0DCB8}.gd-row.late{background:#FEF6F6;border-color:#F2D5D5}'
 +'.gd-h{display:flex;align-items:center;gap:7px;flex-wrap:wrap}'
 +'.gd-ck{display:inline-flex;width:16px;height:16px;border:1.5px solid #C9C9C0;border-radius:5px;align-items:center;justify-content:center;font-size:11px;color:#fff;flex:none}'
 +'.gd-ck.on{background:#0F6E56;border-color:#0F6E56}.gd-h b{font-size:12.5px;flex:1;min-width:120px}'
 +'.gd-pills{display:flex;gap:5px;flex-wrap:wrap}.gd-p{display:inline-block;border-radius:6px;padding:1px 7px;font-size:10.5px;font-weight:600;background:#F1F1EC;color:#5F5E5A}'
 +'.gd-p.t{background:#E1F5EE;color:#0F6E56}.gd-p.a{background:#FAEEDA;color:#854F0B}.gd-p.r{background:#FCEBEB;color:#A32D2D}.gd-p.b{background:#E6F1FB;color:#185FA5}.gd-p.p{background:#EEEDFE;color:#534AB7}'
 +'.gd-n{font-size:11px;color:#5F5E5A;line-height:1.6;margin-top:5px}.gd-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}'
 +'.gd-btn{display:inline-block;border:1px solid #D8D8D0;background:#fff;border-radius:7px;padding:2px 8px;font-size:11px;color:#5F5E5A;cursor:pointer}'
 +'.gd-btn.pri{background:#0F6E56;border-color:#0F6E56;color:#fff}.gd-btn.amb{background:#FAEEDA;border-color:#F0DCB8;color:#854F0B}'
 +'.gd-flash{animation:gdFlash 1.2s ease}@keyframes gdFlash{0%,100%{box-shadow:none}30%{box-shadow:0 0 0 3px #9FD4C1}}'
 +'.gd-flow{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.gd-f{flex:1;min-width:120px;border:1px solid var(--line);border-radius:10px;padding:7px 9px;font-size:11px;background:#FCFCFA}'
 +'.gd-f b{display:block;color:#0F6E56;font-size:11.5px}.gd-f span{color:#5F5E5A}'
 +'.gd-tbl{width:100%;border-collapse:collapse;font-size:11.5px;margin-top:6px}.gd-tbl th,.gd-tbl td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}.gd-tbl th{background:#F3F3EE;color:#5F5E5A}'
 +'.gd-wake-card{margin-bottom:10px;border-radius:12px;padding:9px 12px;font-size:11.5px;line-height:1.65}'
 +'.gd-wake-card.wait{background:#FFFBF3;border:1px solid #F0DCB8;color:#7A4E0D}'
 +'.gd-wake-card.ok{background:#F4FBF8;border:1px solid #CFE8DD;color:#0B5341}'
 +'.gd-wake-card.late{background:#FEF6F6;border:1px solid #F2D5D5;color:#A32D2D}';
 document.head.appendChild(st);
}
function guideState(){ST.guide=ST.guide||{};if(!ST.guide.firstSeen){ST.guide.firstSeen=today();save()}return ST.guide}
function guideCollapsed(){var g=guideState();return g.collapsed===true||dayDiff(g.firstSeen,today())>=3}
function guideWakeInfo(){
 var u=UI.wakeStatus||{},wp=wakePlanOf(today()),dline=minOf(u.deadline||wp.deadline),now=classNowMin();
 return {native:!!u.native,checked:!!u.checked,missed:!!u.missed,deadline:u.deadline||wp.deadline,
  checkedTime:u.checkedTime||'',streak:num(u.streak)||0,late:!u.checked&&now>dline,wp:wp,line:dline};
}
function refreshWakeStatus(){
 try{
  var WG=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard;
  if(!WG||!WG.getEarlyStatus)return;
  WG.getEarlyStatus().then(function(s){
   UI.wakeStatus={native:true,enabled:!!s.enabled,checked:!!s.checkedToday,missed:!!s.missedToday,
    deadline:s.deadline||'',checkedTime:s.checkedTime||'',streak:num(s.streak)||0,ts:Date.now()};
   var g=document.getElementById('gd-guide');if(g)g.innerHTML=guideBarInner(viewDay());
   var w=document.getElementById('gd-wake');if(w)w.innerHTML=wakeCheckGuideHTML(viewDay());
  }).catch(function(){});
 }catch(e){}
}
function guideSteps(t){
 var wi=guideWakeInfo(),ws=wi.wp,ds=classDrillsOf(t),lg=classLogOf(t),dc=0;
 ds.forEach(function(x){if(lg[x.id])dc++});
 var ats=drTaskStats(t),pend=ST.milestones.reduce(function(a,ms){return a+reciteQueue(ms).need},0);
 var hasPaper=realPapers().some(function(p){return p.date===t}),hasDr=(ST.dailyReviews||{})[t];
 var steps=[];
 /* ① 起床销卯 */
 steps.push({
  title:'① 起床销卯 · 点原生通知拍照',
  state:(wi.checked?'done':(wi.late?'late':'active')),
  chips:[wi.checked?'已销卯 '+(wi.checkedTime?'✓ '+esc(wi.checkedTime):'✓'):(wi.late?'已超时 · 扣 80 两':'未销卯')],
  chipCls:wi.checked?'t':(wi.late?'r':'a'),
  note:'<b>'+esc(ws.wake)+' 起</b> · 销卯 '+esc(ws.early)+' 起算 / <b>'+esc(wi.deadline)+' 截止</b> · 超时扣 80 两'+(wi.late?'（明早照此拍照）':'')
    +(wi.native?'':'<br><span style="color:#A32D2D">网页版无销卯按钮，请到安卓 App 通知栏点开拍照</span>'),
  actions:wi.checked?[]:(wi.native?[{act:'guide-early-capture',label:'📸 立即拍照销卯',cls:'amb'}]:[])
 });
 /* ② 今日题单 */
 var dDone=ds.length>0&&dc===ds.length,dLate=!dDone&&classNowMin()>classCutoffMin();
 steps.push({
  title:'② 今日题单 · 开始专注 → 交卷记分',
  state:(dDone?'done':(dLate?'late':'active')),
  chips:[dc+' / '+ds.length+' 张'+(dDone?' ✓':'')],
  chipCls:dDone?'t':(dLate?'r':'a'),
  note:'每张「⏱ 开始专注」→ 结束专注后「✓ 交卷记分」；<b>'+esc(classState().cutoff||'22:55')+'</b> 前清完，否则锁券＋暂扣 '+num(classState().penalty)+' 两',
  actions:dDone?[{act:'class-phase-sheet',label:'🏆 奖学金进度',cls:''}]:[{act:'guide-jump',k:'drill',label:'去交第 '+(dc+1)+' 张 ↓',cls:'pri'},{act:'class-phase-sheet',label:'🏆 奖学金进度',cls:''}]
 });
 /* ③ 今日安排 */
 var aDone=ats.total>0&&ats.done>=ats.total;
 steps.push({
  title:'③ 今日安排 · 点方框打勾',
  state:(aDone?'done':'active'),
  chips:[ats.done+' / '+ats.total+' 条'+(aDone?' ✓':'')],
  chipCls:aDone?'t':'b',
  note:'题单交卷会自动勾这里；手动勾也要回题单交卷才记分。打勾联动资料专题、网课讲次与银两',
  actions:aDone?[]:[{act:'guide-jump',k:'arrange',label:'跳到今日安排 ↓',cls:''}]
 });
 /* ④ 背诵 / 记卷 */
 var allDone=pend===0&&hasPaper;
 steps.push({
  title:'④ 背诵 / 记卷',
  state:(allDone?'done':'active'),
  chips:[pend?('背诵 '+pend+' 项'):'背诵 ✓',hasPaper?'记卷 ✓':'记卷 未记'],
  chipCls:allDone?'t':'p',
  note:'背诵：显示答案 →「不会 / 模糊 / 会了」；记卷：套卷、练习册与正确率',
  actions:[{act:'go-recite',label:'去背诵',cls:''},{act:'guide-go',tab:'add',label:'去记卷',cls:''}]
 });
 /* ⑤ 每日复盘 */
 steps.push({
  title:'⑤ 每日复盘 · 预填 → 保存 → 复制给 AI',
  state:(hasDr?'done':'todo'),
  chips:[hasDr?'已保存 ✓':'未填'],
  chipCls:hasDr?'t':'',
  note:'点「↻ 从题单预填」带出模块正确率与申论得分，草稿自动暂存不丢；收尾「📋 复制给 AI」交接排明日',
  actions:[{act:'guide-daily',label:hasDr?'查看今日复盘':'去复盘',cls:''}]
 });
 return steps;
}
function guideBarInner(t){
 gdEnsureStyle();
 var steps=guideSteps(t),doneN=steps.filter(function(s){return s.state==='done'}).length;
 var collapsed=guideCollapsed();
 var summary=steps.map(function(s){return s.chips[0]}).join(' · ');
 var h='';
 if(collapsed){
  h+='<div class="gd-card" id="gd-guide"><div class="gd-band" style="margin:0">'
   +'<b>🧭 今天怎么走 · '+doneN+' / 5 步</b>'
   +'<span class="gd-sum">'+esc(summary)+'</span>'
   +'<span><button class="gd-btn" data-act="guide-toggle">展开指引 ▼</button> <button class="gd-btn" data-act="guide-manual">❓ 说明书</button></span></div></div>';
  return h;
 }
 h+='<div class="gd-card" id="gd-guide"><div class="gd-band">'
  +'<b>🧭 今天怎么走 · 5 步（已完成 '+doneN+'）</b>'
  +'<span><button class="gd-btn" data-act="guide-manual">❓ 完整说明书</button> <button class="gd-btn" data-act="guide-toggle">收起指引 ▲</button></span></div>';
 steps.forEach(function(s){
  h+='<div class="gd-row '+s.state+'"><div class="gd-h"><span class="gd-ck '+(s.state==='done'?'on':'')+'">'+(s.state==='done'?'✓':'')+'</span><b>'+esc(s.title)+'</b>'
   +'<span class="gd-pills">'+s.chips.map(function(c){return '<span class="gd-p '+s.chipCls+'">'+esc(c)+'</span>'}).join('')+'</span></div>'
   +'<div class="gd-n">'+s.note+'</div>'
   +(s.actions.length?'<div class="gd-acts">'+s.actions.map(function(a){return '<button class="gd-btn '+a.cls+'" data-act="'+a.act+'"'+(a.k?' data-k="'+a.k+'"':'')+(a.tab?' data-tab="'+a.tab+'"':'')+'>'+esc(a.label)+'</button>'}).join('')+'</div>':'')
   +'</div>';
 });
 h+='<div class="gd-n" style="margin-top:2px">💡 指引不算任务、不占时间轴、不影响完成率与奖学金；3 天后自动收成一行，随时可在「我的」查完整说明书。</div></div>';
 return h;
}
function guideBarHTML(t){return viewIsToday()?guideBarInner(t):''}
function wakeCheckGuideHTML(t){
 if(!viewIsToday())return '';
 gdEnsureStyle();
 var wi=guideWakeInfo(),ws=wi.wp;
 if(wi.checked){
  return '<div class="gd-wake-card ok" id="gd-wake"><b>✅ 今日已销卯'+(wi.checkedTime?' · '+esc(wi.checkedTime):'')+'</b>'
   +(wi.streak?' · 连续 '+wi.streak+' 天':'')+' · '+esc(ws.wake)+' 起 / '+esc(ws.bed)+' 睡。起床这一关过了，接下来按今日题单走。</div>';
 }
 if(wi.late){
  return '<div class="gd-wake-card late" id="gd-wake"><b>⏰ 今日销卯已超时（'+esc(wi.deadline)+' 截止）</b> · '+(wi.missed?'未拍照已按规则扣 80 两':'未拍照将扣 80 两')+'。明早 <b>'+esc(ws.wake)+' 起后点开安卓通知拍照</b>。'
   +(wi.native?' <button class="gd-btn amb" data-act="guide-early-capture">📸 补拍照</button>':'<br><span style="color:#A32D2D">网页版无此功能，请用安卓 App 销卯</span>')
   +' · <button class="toggle" data-act="guide-manual">❓ 说明书</button></div>';
 }
 return '<div class="gd-wake-card wait" id="gd-wake"><b>📸 起床销卯指令</b> · <b>起床后点开安卓 App 划不掉的通知 → 拍照</b>（不是在工作台点方框）'
  +'<br>'+esc(ws.wake)+' 起 · '+esc(ws.early)+' 起算 / <b>'+esc(wi.deadline)+' 前拍照都不扣 80 两</b>'
  +(wi.native?' <button class="gd-btn amb" data-act="guide-early-capture">📸 立即拍照销卯</button>':'<br><span style="color:#A32D2D">网页版无此功能，请用安卓 App 销卯</span>')
  +' · <button class="toggle" data-act="guide-manual">❓ 说明书</button></div>';
}
function guideManualSheet(){
 gdEnsureStyle();
 var h='<h2>❓ 操作说明书 · 一天怎么走</h2>'
  +'<div class="note blue" style="margin-bottom:10px">忘了怎么点就来这。工作台顶部也有「🧭 今天怎么走」实时指引条，自动读销卯 / 题单 / 打勾 / 复盘状态。</div>'
  +'<div class="gd-flow">'
  +'<div class="gd-f"><b>① 起床销卯</b><span>通知栏点划不掉的通知拍照；08:40 起算 / 09:00 截止，超时扣 80 两</span></div>'
  +'<div class="gd-f"><b>② 今日题单</b><span>「⏱ 开始专注」→ 结束 →「✓ 交卷记分」；22:55 前清完</span></div>'
  +'<div class="gd-f"><b>③ 今日安排</b><span>点行首方框打勾；交卷会自动勾，联动资料/网课/银两</span></div>'
  +'<div class="gd-f"><b>④ 背诵 / 记卷</b><span>背诵「显示答案→评级」；记卷记套卷与正确率</span></div>'
  +'<div class="gd-f"><b>⑤ 每日复盘</b><span>「↻ 从题单预填」→ 保存 →「📋 复制给 AI」</span></div>'
  +'</div>'
  +'<table class="gd-tbl"><tr><th>我想做什么</th><th>点哪里</th><th>不做的后果</th></tr>'
  +'<tr><td><b>起床销卯</b></td><td>安卓通知栏通知 → 拍照（或指引条「📸 立即拍照销卯」）</td><td>超时扣 <b>80 两</b>；网页版无此功能</td></tr>'
  +'<tr><td><b>做题拿银两</b></td><td>今日题单 → 开始专注 → 交卷记分</td><td>22:55 未清 → 锁券＋暂扣 <b>20 两</b></td></tr>'
  +'<tr><td><b>勾掉任务</b></td><td>今日安排行首方框（撤销再点一次）</td><td>完成率 / 全勤受影响</td></tr>'
  +'<tr><td><b>背闪卡 / 错题</b></td><td>底部「背诵」→ 显示答案 → 不会 / 模糊 / 会了</td><td>按 SRS 间隔继续到期</td></tr>'
  +'<tr><td><b>记卷 / 正确率</b></td><td>底部「记卷」→ 套卷 / 练习册</td><td>分析与错题图缺数据</td></tr>'
  +'<tr><td><b>每日复盘 / AI 交接</b></td><td>「记卷」→「📋 每日复盘 · AI 交接」</td><td>AI 交接只能凭记忆；草稿自动暂存</td></tr>'
  +'<tr><td><b>换 AI 接手 / 窗口转换</b></td><td>「记卷」→「🧭 换 AI 接手 · 一步步操作」</td><td>首次/日常/2→4→6 话术全在一处，一键复制</td></tr>'
  +'<tr><td><b>买 / 退娱乐券</b></td><td>「我的」→ 娱乐券</td><td>刷手机自动按时长扣银两；题单未清当天停售</td></tr>'
  +'<tr><td><b>回看某天</b></td><td>今日题单 / 今日安排顶部「前一天 / 今天 / 后一天 / 📅」</td><td>回看只读可补打卡，改计划先回今天</td></tr>'
  +'<tr><td><b>改起床时间</b></td><td>工作台作息条 →「📌 改固定起床」</td><td>按渐进锚点跳档</td></tr>'
  +'</table>'
  +'<div class="note amber" style="margin-top:10px"><b>常见坑</b>：① 只勾「今日安排」不算题单交卷，仍会锁券扣 20 两；② 只交题单不销卯，仍扣 80 两；③ 桌面网页版没有原生销卯拍照与强制值守，需用安卓 App。</div>'
  +'<div class="row" style="margin-top:12px"><button class="btn primary grow" data-act="sheet-close">知道了</button><button class="btn" data-act="guide-daily">去今日复盘</button></div>';
 showSheet(h,true);
}
function classDrillHTML(d){
 var c=classState();if(!c.enabled)return '';
 var ro=!viewIsToday(),p=classPhaseOf(d);
 /* v308：dayNo0 原先写在空态分支内，有题单的日期 dayNo=undefined、left=NaN */
 var dayNo0=dayDiff(p.start,d)+1;
 if(!classDrillsOf(d).length){
  var h0='<div class="card" id="gd-drill" style="margin-bottom:10px;border-color:#CFE8DD;background:linear-gradient(180deg,#FAFDFB,#FFFFFF)">';
  h0+=viewDateNavHTML();
  h0+='<div class="head" style="margin-bottom:6px;"><div><h2>'+(ro?'那天题单':'今日题单')+' · '+esc(p.name)+'</h2><div class="small muted">第 '+dayNo0+' / '+p.days+' 天 · 这天还没有布置题单</div></div><span class="pill">0 / 0</span></div>';
  h0+='<div class="tiny muted">点「前一天 / 今天 / 后一天 / 📅 选日期」可回看任意日期的题单；没有题单的日期保持空态，不会消失。</div>';
  h0+='<button class="btn wide sm" data-act="drill-import-sheet" style="margin-top:8px;background:var(--purplebg);border-color:#DCDAF8;color:var(--purple)">⬇ 导入题单（AI 方案一键落库：题单＋安排＋任务）</button>';
  h0+='<button class="btn wide sm" data-act="class-phase-sheet" style="margin-top:8px;">🏆 本期奖学金进度</button></div>';
  return h0;
 }
 var ds=classDrillsOf(d),l=classLogOf(d),links=classDrillLinks(d),dayNo=dayNo0,done=0;
 ds.forEach(function(x){if(l[x.id])done++});
 var left=Math.max(0,p.days-dayNo+1),cnt=classPhaseProgress(p);
 var h='<div class="card" id="gd-drill" style="margin-bottom:10px;border-color:#CFE8DD;background:linear-gradient(180deg,#FAFDFB,#FFFFFF)">';
 h+=viewDateNavHTML();
 h+='<div class="head" style="margin-bottom:6px;"><div><h2>'+(ro?'那天题单':'今日题单')+' · '+esc(p.name)+'</h2><div class="small muted">第 '+dayNo+' / '+p.days+' 天 · 距本期结课 '+left+' 天 · 截止 '+esc(c.cutoff)+'</div></div><span class="pill teal">已交 '+done+' / '+ds.length+'</span></div>';
 h+='<div class="tiny muted" style="margin-bottom:8px;">不要求满勤：本期交满 <b>'+p.pass+'</b> 次（共 '+p.assign+' 次）即退 50% 班费＋奖学金 <b>'+p.bonus+'</b> 两；当前已交 '+cnt+' 次。</div>';
 ds.forEach(function(x,i){
  var rec=l[x.id],run=UI.focus&&UI.focus.drill&&UI.focus.drill.d===d&&UI.focus.drill.id===x.id,w=classDrillWindow(d,x);
  var st=rec?('<span class="pill '+(rec.pass===false||rec.onTime===false?'amber':'teal')+'">'+(rec.onTime===false?'超时已交':'按时已交')+(rec.score!=null?' '+esc(rec.score):'')+(rec.pass!=null?(rec.pass?' ✓达标':' ✗未达标'):'')+'</span>'):(run?'<span class="pill amber">⏱ 专注中</span>':((d===today()&&!classGraceDay(d)&&w.end!=null&&classNowMin()>w.end)?'<span class="pill amber">⏰ 已过时段</span>':'<span class="pill">待开始</span>'));
  /* v310：文字整行铺满，状态+按钮移到第二行，不再挤占左侧阅读区 */
  h+='<div style="padding:9px 0 10px;border-top:.5px solid #EFEFE9;">';
  h+='<div style="display:flex;gap:8px;align-items:flex-start;">';
  h+='<span class="tiny muted" style="width:16px;flex:none;line-height:1.6;">'+(i+1)+'.</span>';
  var lk=links[x.id],lkTxt=lk?(isDone(d,lk)?' · 今日安排 <b style="color:#2E8B6B">✓已打勾</b>':' · 交卷自动勾今日安排'):'';
  h+='<div style="flex:1;min-width:0;"><div style="font-size:12.5px;font-weight:600;line-height:1.45;">'+esc(x.title)+'</div><div class="tiny muted" style="line-height:1.55;">'+(w.label?esc(w.label)+' · ':'')+'限时 '+num(x.mins)+' 分钟 · 达标线 '+esc(x.target||'—')+lkTxt+classDrillMaterialTagHTML(x)+'</div>'+(x.how?'<div class="tiny muted" style="margin-top:2px;line-height:1.55;">做法：'+esc(x.how)+'</div>':'')+'</div>';
  h+='</div>';
  h+='<div style="display:flex;gap:6px;align-items:center;justify-content:flex-end;margin-top:6px;padding-left:24px;">';
  h+='<span style="flex:none;">'+st+'</span>';
  h+=ro?'<span class="pill">回看只读</span>':(rec?'<button class="toggle" data-act="class-drill-edit" data-id="'+esc(x.id)+'" data-d="'+esc(d)+'" style="flex:none;">改分</button>':'<button class="btn sm '+(run?'':'primary')+'" data-act="class-drill-start" data-id="'+esc(x.id)+'" data-d="'+esc(d)+'" style="flex:none;">⏱ 开始专注</button>');
  h+='</div>';
  h+='</div>';
 });
 h+='<div class="tiny muted" style="margin-top:7px;padding:7px 9px;background:#FAEEDA;border-radius:9px;color:#7A4E0D;line-height:1.65;">'+(classGraceDay(d)?'<b>今晚不判超时（规则上线较晚）</b>，按按时档计分，'+esc(classState().onTimeFrom)+' 起正式执行；':'按时达标 +30 / 未达标 +10 两，超时达标 +15 / 未达标 0 两；')+esc(c.cutoff)+' 前任一卡未交 → 娱乐券暂停售票 ＋ 暂扣 '+num(c.penalty)+' 两（本期达标全额退）'+(ro?' · 回看只读':' · <button class="toggle" data-act="class-settle" data-d="'+esc(d)+'">立即结算</button>')+'</div>';
 h+='<button class="btn wide sm" data-act="class-phase-sheet" style="margin-top:8px;">🏆 本期奖学金进度</button>';
 h+='<div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap;"><button class="toggle" data-act="drill-alert-sheet">🔔 时段提醒 · '+(drillAlertEnabled()?'开':'关')+'</button><button class="toggle" data-act="drill-import-sheet">⬇ 导入题单</button><span class="tiny muted">开始 / 结束各通知一次 · 导入=题单＋安排＋任务一起落</span></div>';
 h+='</div>';
 return h;
}
/* v293：题单不再另造「开考」粗糙计时，统一走细致「开始专注」；这里只留交卷记分 */
function classDrillFocusSheet(d,id){
 var x=classFindDrill(d,id);if(!x)return;
 var key=classDrillLinks(d)[id],w=classDrillWindow(d,x),mn=num(x.mins)||25;
 UI.focusDraft={mode:'down',min:mn,taskKey:key,taskLabel:x.title,customMin:'',drill:{d:d,id:id},projectKind:drDrillKind(x.title),drillId:id,drillDate:d};
 var h='<h2>开始专注 · 题单</h2><div class="note blue" style="margin-bottom:10px;"><b>'+esc(x.title)+'</b><br>'
  +(w.label?'规定时段 <b>'+esc(w.label)+'</b> · ':'')+'限时 <b>'+mn+' 分钟</b> · 达标 '+esc(x.target||'—')+'<br>'
  +(classGraceDay(d)?'今晚不判超时，按按时档计分；':'按时交卷达标 +30 / 未达标 +10 两，超时达标 +15 / 未达标 0 两；')
  +'结束专注后直接进入交卷记分，自动给今日安排打勾。</div>';
 h+='<div class="field"><label>专注时长（分钟）</label><div class="chips">'+[15,25,45,60,90].map(function(n){return '<button class="chip'+(!UI.focusDraft.customMin&&n===mn?' on':'')+'" data-act="focus-min" data-v="'+n+'">'+n+'</button>'}).join('')+'</div>'
  +'<div class="row" style="margin-top:8px;align-items:center;gap:8px;"><span class="tiny muted" style="white-space:nowrap;">自定义</span><input id="f-custom-min" type="number" min="1" max="600" inputmode="numeric" placeholder="输入分钟数" value="'+mn+'" style="flex:1;"><span class="tiny muted">1–600 分钟</span></div>'
  +'<div class="tiny muted" style="margin-top:4px;">预填的是本卡限时，改了按你改的来；走神可暂停，暂停不计入，可点 ⚑ 记分段。</div></div>';
 h+='<button class="btn primary wide" data-act="focus-go">确认并开始 '+mn+' 分钟倒计时</button><button class="btn wide" data-act="sheet-close" style="margin-top:8px">取消</button>';
 showSheet(h);
 var ci=document.getElementById('f-custom-min');
 if(ci)ci.oninput=function(){
  UI.focusDraft.customMin=ci.value;
  Array.prototype.forEach.call(document.querySelectorAll('#sheet [data-act="focus-min"]'),function(b){b.classList.remove('on')});
  var gb=document.querySelector('#sheet [data-act="focus-go"]');if(gb)gb.textContent='确认并开始 '+(num(ci.value)||mn)+' 分钟倒计时';
 };
}
function classDrillSheet(d,id){
 var x=classFindDrill(d,id);if(!x)return;
 var rec=(classLogOf(d)||{})[id],w=classDrillWindow(d,x),tg=classDrillTargetOf(x),autoable=(tg.pct!=null||tg.minRight!=null);
 var curScore=rec&&rec.score!=null?String(rec.score):'';
 var auto=classDrillAutoPass(x,curScore);
 var ph=/申论/.test(x.title||'')?'如 7/10（得分率）':(tg.pct!=null?'如 13/15（'+classFmtPct(tg.pct)+' 以上）':(tg.minRight!=null?'如 '+tg.minRight+'/'+(tg.targetTotal||tg.minRight):'如 6/10'));
 var h='<h2>✓ 交卷记分</h2><div class="note" style="line-height:1.7;"><b>'+esc(x.title)+'</b><br>规定时段 <b>'+esc(w.label||'不限')+'</b> · 限时 <b>'+num(x.mins)+'</b> 分钟 · 达标线 '+esc(x.target||'—')
  +(autoable?'（按 <b>'+(tg.pct!=null?classFmtPct(tg.pct):'≥'+tg.minRight+' 个/题')+'</b> 自动判定）':'')
  +'<br>'+(classGraceDay(d)?'今晚不判超时（规则上线较晚），按时档计分；'+esc(classState().onTimeFrom)+' 起按时/超时分档生效。':'按时交卷：达标 +30 / 未达标 +10 两；超时交卷：达标 +15 / 未达标 0 两。')+'交卷同步在今日安排打勾。</div>';
 var mts=classDrillMaterialTargets(x);
 if(x.how||mts.length){
  h+='<div style="margin-top:9px;padding:9px 11px;border-radius:10px;background:#F5F1FB;color:#5A4B7A;font-size:12px;line-height:1.65;">'
   +(x.how?'<b>做法：</b>'+esc(x.how):'')
   +(mts.length?'<br><b>交卷后自动在资料库打勾：</b>'+esc(mts.map(function(t){return t.label}).join('；')):'')
   +'</div>';
 }
 h+='<div style="margin-top:10px;padding:12px;border:1px solid var(--line);border-radius:12px;background:#FCFCFA;">'
  +'<label class="tiny muted" style="display:block;margin-bottom:6px;">对题数 / 采点数 / 申论得分（写「得/总」，如 17/20、7/10）</label>'
  +'<input id="cd-score" type="text" inputmode="text" value="'+esc(curScore)+'" placeholder="'+esc(ph)+'" style="width:100%;font-size:20px;font-weight:700;padding:11px;text-align:center;letter-spacing:.5px;">'
  +'<div id="cd-auto" style="margin-top:9px;padding:9px 11px;border-radius:10px;font-size:13.5px;font-weight:600;line-height:1.5;"></div>'
  +'<input type="hidden" id="cd-pass" value="'+(rec?(rec.pass?'1':'0'):'0')+'"></div>';
 if(!autoable){
  h+='<div style="margin-top:8px;"><label class="tiny muted">这项达标线没有数字，手动选</label><select id="cd-pass-manual"><option value="1"'+(rec&&rec.pass?' selected':'')+'>达标</option><option value="0"'+(rec&&!rec.pass?' selected':'')+'>未达标</option></select></div>';
 }
 var rs2=reciteSessionStats();
 if(/背诵|闪卡/.test(x.title||'')&&rs2.total){
  h+='<div class="note teal" style="margin-top:8px;line-height:1.7;">📊 本段背诵实测：<b>'+rs2.total+'</b> 项'+(rs2.fc?'（闪卡 '+rs2.fc+' 张）':'')+' · 会了 '+rs2.good+' / 模糊 '+rs2.hard+' / 不会 '+rs2.again+' · 约 '+rs2.minutes+' 分<br>'
   +'<button class="toggle" data-act="class-drill-fill-recite" data-v="'+rs2.good+'/'+rs2.total+'">填入「会了 '+rs2.good+'/'+rs2.total+'」</button> '
   +'<button class="toggle" data-act="class-drill-fill-recite" data-v="'+(rs2.good+rs2.hard)+'/'+rs2.total+'">填入「过关 '+(rs2.good+rs2.hard)+'/'+rs2.total+'」</button></div>';
 }
 h+='<div style="margin-top:14px;"><button class="btn primary wide" data-act="class-drill-submit" data-id="'+esc(id)+'" data-d="'+esc(d)+'" style="justify-content:center;font-size:16px;font-weight:700;padding:14px 16px;border-radius:13px;">✓ 交卷记分</button></div>';
 h+='<div style="text-align:center;margin-top:4px;"><button class="btn sm" data-act="sheet-close" style="justify-content:center;">稍后再记</button></div>';
 showSheet(h,true);
 var sEl=document.getElementById('cd-score'),aEl=document.getElementById('cd-auto'),pEl=document.getElementById('cd-pass');
 function upd(){
  var v=sEl?String(sEl.value||'').trim():'',r=classDrillAutoPass(x,v);
  if(r){
   if(pEl)pEl.value=r.pass?'1':'0';
   if(aEl){aEl.style.background=r.pass?'#E7F6EE':'#FEF0ED';aEl.style.color=r.pass?'#0F6E56':'#B44A35';
    aEl.innerHTML=(r.pass?'✅ 已达标':'⛔ 未达标')+' · '+esc(r.text);}
  }else if(autoable){
   if(aEl){aEl.style.background='#F4F4F0';aEl.style.color='#666';
    aEl.innerHTML='填入「对/总」后自动算百分比，和达标线 '+esc(tg.pct!=null?classFmtPct(tg.pct):'≥'+tg.minRight+' 个/题')+' 比较';}
  }else{
   var mp=document.getElementById('cd-pass-manual');
   if(aEl){aEl.style.background='#F4F4F0';aEl.style.color='#666';aEl.innerHTML='按你的选择记达标';}
   if(mp&&pEl)pEl.value=mp.value;
  }
 }
 if(sEl)sEl.oninput=upd;
 var mp2=document.getElementById('cd-pass-manual');if(mp2)mp2.onchange=upd;
 upd();
}
function classDrillSubmit(d,id){
 var x=classFindDrill(d,id);if(!x)return;
 var sEl=document.getElementById('cd-score'),pEl=document.getElementById('cd-pass');
 var score=sEl?String(sEl.value||'').trim():'',auto=classDrillAutoPass(x,score);
 var pass=auto?auto.pass:(pEl?pEl.value==='1':false);
 var c=classState();c.log[d]=c.log[d]||{};
 var had=!!c.log[d][id],ts=Date.now(),onTime=classDrillOnTime(d,x,ts),gain=classDrillReward(onTime,pass);
 c.log[d][id]={submitted:true,score:score,pass:pass,autoPass:auto?true:false,onTime:onTime,ts:ts};
 var matN=!had?classDrillMaterialSync(d,x,true):0;
 c.log[d][id].materialSynced=true;
 if(!had&&gain){if(ST.game)ST.game.silver=(Number(ST.game.silver)||0)+gain;silverLog(gain,'题单交卷',x.title+' '+(onTime?'按时':'超时')+(pass?' 达标':' 未达标'));entLog('class','submit',0,gain,'交卷 '+x.title+' '+(score||''))}
 var syncedKey=classSyncDrillTask(d,x);
 save();hideSheet();render();
 toast((!had?(gain?((onTime?'按时':'超时')+'交卷 · +'+gain+' 两'):'超时未达标 · 本卡无银两'):'已更新得分')+(syncedKey?' · 今日安排已打勾':'')+(matN?' · 资料 '+matN+' 篇/组已同步打勾':''));
 if(classDrillCleared(d)&&c.fines[d]){
  var back=c.fines[d];c.fines[d]=0;if(ST.game)ST.game.silver=(Number(ST.game.silver)||0)+back;
  silverLog(back,'题单退还','补齐交卷退还暂扣');
  entLog('class','refund',0,back,'题单补齐退还暂扣');save();render();toast('题单已清 · 退还暂扣 '+back+' 两，娱乐券恢复');
 }
}
function classPhaseSheet(){
 var p=classPhaseOf(),c=classState(),cnt=classPhaseProgress(p),rate=Math.round(cnt/Math.max(1,p.assign)*100);
 var passRate=Math.round(p.pass/Math.max(1,p.assign)*100);
 var h='<h2>'+esc(p.name)+' · 奖学金</h2><div class="note">'+p.start+' → '+p.end+'（'+p.days+' 天）· 不要求满勤</div>';
 h+='<div class="grid3" style="margin:10px 0;"><div class="metric"><div class="l">已交作业</div><div class="v">'+cnt+' / '+p.assign+'</div></div><div class="metric"><div class="l">达标线</div><div class="v">'+p.pass+' 次</div></div><div class="metric"><div class="l">达标奖学金</div><div class="v">'+p.bonus+' 两</div></div></div>';
 h+='<div style="font-size:12px;">提交率 '+rate+'% · 达标线 '+passRate+'% · 冻结班费 '+p.fee+' 两</div>';
 h+='<div class="note teal" style="margin-top:10px;">≥70% 退 30% 班费；<b>≥'+passRate+'% 退 50% 班费＋'+p.bonus+' 两</b>，且当日未交暂扣的 20 两全额退回；≥95% 且正确率 ≥85% 全退班费＋1.5 倍奖学金＋娱乐券 3 天免单。</div>';
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:10px">知道了</button>';
 showSheet(h,true);
}
function energySheet(){
 var g=ST.game;
 var h='<h2>⚡ 精力 · 构成</h2><div class="note">原来六条分散的属性已合并成这一项：<b>精力 = 六维属性均值</b>（当前 '+g.hp+' / 100）。任务打卡涨对应科目 +2，撤销自动回退；升级六维各 +5，全勤恒心 +6。不消耗，也不锁任何功能。</div>';
 h+='<div class="gm-attrs" style="margin-top:10px;">';
 GM_ATTRS.forEach(function(a){
  h+='<div class="gm-attr"><div class="t">'+a+' <b>'+g.attrs[a]+'</b></div><div class="b"><i style="width:'+g.attrs[a]+'%"></i></div></div>';
 });
 h+='</div><button class="btn wide" data-act="sheet-close" style="margin-top:10px">知道了</button>';
 showSheet(h,true);
}
function silverLedgerSheet(){
 var lg=Array.isArray(ST.silverLedger)?ST.silverLedger.slice():[],inc=0,out=0;
 lg.forEach(function(x){if(x.delta>0)inc+=x.delta;else out+=-x.delta});
 var h='<h2>💰 银两明细</h2><div class="note">账房余额 <b>'+((ST.game&&ST.game.silver)||0)+' 两</b> · 共 '+lg.length+' 笔（从 v286 起逐笔记录，更早的变动无明细）</div>';
 h+='<div class="grid3" style="margin:10px 0"><div class="metric"><div class="l">累计收入</div><div class="v">+'+inc+'</div></div><div class="metric"><div class="l">累计支出</div><div class="v">-'+out+'</div></div><div class="metric"><div class="l">净变动</div><div class="v">'+(inc-out>=0?'+':'')+(inc-out)+'</div></div></div>';
 if(!lg.length){h+='<div class="empty" style="padding:14px">还没有明细记录，从今天起每笔银两收支都会记在这里。</div>'}
 else{
  var byDay={},order=[];
  lg.reverse().forEach(function(x){var d=x.day||'未知';if(!byDay[d]){byDay[d]=[];order.push(d)}byDay[d].push(x)});
  order.forEach(function(d){
   h+='<div style="font-size:11px;color:var(--muted);font-weight:600;margin:10px 0 4px;">'+esc(d)+'</div>';
   byDay[d].forEach(function(x){
    var pos=x.delta>0;
    h+='<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-top:.5px solid var(--line);font-size:12px;">'
     +'<span style="font-weight:700;color:'+(pos?'var(--teal)':'var(--red)')+';min-width:44px;">'+(pos?'+':'')+x.delta+'</span>'
     +'<span class="grow">'+esc(x.cat)+(x.note?' · '+esc(x.note):'')+'</span>'
     +'<span class="tiny muted" style="flex:none;">余 '+x.bal+'</span></div>';
   });
  });
 }
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:12px">关闭</button>';
 showSheet(h,true);
}
/* v291：把「题单锁券」和「值守游戏票停售」分开显示，避免题单交齐后误以为还不能买券 */
function entLockHint(){
 var c=classState();
 return (c.enabled&&c.lockEnt&&!classDrillCleared(today()))?
  '<span style="color:var(--red)">题单未清 · 暂停售票</span>':
  '<span style="color:#2E8B6B">题单已清 · 正常购票 ✅</span>';
}
function entBuy(cat,mins){
 var t=entDef(cat);if(!t)return;
 var cs=classState(),d=today();
 if(cs.enabled&&cs.lockEnt&&!classDrillCleared(d)){toast('⛔ 今日题单未清，暂停售票（交齐即恢复）');return}
 var e=entState(),m=Math.max(1,Math.round(Number(mins)||t.mins));
 if(entBanned(cat,d)){toast('⛔ '+t.name+'今天已停售（超额），明天再来');return}
 var cost=entPrice(cat,m),g=ST.game;
 if(g.silver<cost){toast('银两不够（需 '+cost+' 两）');return}
 g.silver-=cost;var w=e.wallets[cat];w.bal+=m;w.bought+=m;
 silverLog(-cost,'娱乐券','买'+(t.name||cat)+' '+m+' 分');
 entLog(cat,'buy',m,-cost,'买券 '+m+' 分');
 save();renderGame();toast('🎟 '+t.name+' +'+m+' 分 · -'+cost+' 两');
}
function entRefund(cat){
 var t=entDef(cat);if(!t)return;
 var e=entState(),w=e.wallets[cat],m=Math.floor(w.bal||0);
 if(m<=0){toast('没有可退的余额');return}
 var rate=Math.max(0,Math.min(1,Number(e.refundRate)||ENT_REFUND_RATE));
 var back=Math.round(entPrice(cat,m)*rate);
 w.bal=0;ST.game.silver+=back;
 silverLog(back,'娱乐券','提前收工退 '+m+' 分');
 entLog(cat,'refund',m,back,'提前收工退 '+Math.round(rate*100)+'%');
 save();renderGame();toast('提前收工 · 退 '+back+' 两（'+m+' 分 × '+Math.round(rate*100)+'%）');
}
function entSettle(day,dev,apps){
 if(!ST.usage||!ST.usage.enabled)return;
 var e=entState();if(!e.enabled)return;
 day=day||today();dev=dev||usageDeviceKey();
 var c=usageCatsOf(apps,day);
 /* 新设备接入 / 跨天首次结算：只记录当前累计作基线，不倒扣当天已玩时长；只扣之后新增 */
 e.lastDay=e.lastDay||{};
 var fresh=!e.lastSec[dev]||e.lastDay[dev]!==day;
 if(fresh){e.lastSec[dev]={};e.lastDay[dev]=day}
 var g=ST.game,changed=false;
 ENT_TICKETS.forEach(function(t){
  var now=0;t.cats.forEach(function(ck){now+=Number(c.cats[ck])||0});
  var prev=Number(e.lastSec[dev][t.id])||0;
  e.lastSec[dev][t.id]=now;
  if(fresh||!(now>prev))return;
  var delta=Math.min(ENT_MAX_DELTA,Math.floor((now-prev)/60));
  if(delta<=0)return;
  var w=e.wallets[t.id],use=Math.min(delta,Math.floor(w.bal||0));
  if(use>0){w.bal=Math.max(0,w.bal-use);w.spent+=use;entLog(t.id,'spend',use,0,'按时长扣');changed=true}
  var over=delta-use;
  if(over>0){
   if((w.bought||0)<=0){
    e.unpaid[day]=e.unpaid[day]||{};
    e.unpaid[day][t.id]=(e.unpaid[day][t.id]||0)+over;
    entLog(t.id,'unpaid',over,0,'未购票只记账');changed=true;
   }else{
    e.over[day]=e.over[day]||{};
    var o=e.over[day][t.id]=e.over[day][t.id]||{mins:0,fined:0};
    o.mins+=over;
    var should=Math.floor(Math.max(0,o.mins-ENT_GRACE_MINS)/ENT_FINE_STEP);
    var times=should-(o.fined||0);
    if(times>0){
     var fine=times*ENT_FINE_SILVER;
     g.silver=Math.max(0,g.silver-fine);g.totalFine=(g.totalFine||0)+fine;
     o.fined=should;
     silverLog(-fine,'娱乐券超时',t.name+'超额 '+o.mins+' 分');
     entLog(t.id,'over',over,-fine,'超时累计 '+o.mins+' 分');
     toast('⚠️ '+t.name+' 超额，扣 '+fine+' 两');changed=true;
    }else{entLog(t.id,'over',over,0,'宽限内');changed=true}
    if(o.mins>ENT_BAN_MINS){
     var bl=e.banned[day]=e.banned[day]||[];
     if(bl.indexOf(t.id)<0){bl.push(t.id);toast('⛔ '+t.name+' 今日停售（累计超 '+o.mins+' 分）');changed=true}
    }
   }
  }
 });
 if(changed)save();
 return changed;
}
function entTodaySpent(day){var e=entState(),d=day||today();return e.ledger.filter(function(x){return x.day===d&&x.act==='spend'}).reduce(function(a,x){return a+(x.mins||0)},0)}
function entTodayUnpaid(day){var e=entState(),u=e.unpaid[day||today()]||{};return ENT_TICKETS.reduce(function(a,t){return a+(u[t.id]||0)},0)}
function entTodayOver(day){var e=entState(),o=e.over[day||today()]||{};return ENT_TICKETS.reduce(function(a,t){return a+((o[t.id]||{}).mins||0)},0)}
/* v271：旧账差值——按(日,设备)去重汇总历史分类分钟，算出三类各需补买多少张券平账 */
function entDebtOf(range){
 var e=entState(),cloud=ST.usageStats||{},loc=usageLocal();
 var days={};Object.keys(cloud).forEach(function(d){days[d]=1});Object.keys(loc).forEach(function(d){days[d]=1});
 var ds=Object.keys(days).sort(),td=today(),lim=null;
 if(range==='today')lim=td;
 else if(range==='7d'){
  var dt=new Date(td+'T00:00:00');dt.setDate(dt.getDate()-6);
  lim=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');
 }
 var mins={phone:0,drama:0,game:0},cap=e.startDay||'',base=e.debtBaseline||'';
 ds.forEach(function(d){
  /* v273：旧账锁定在平账生效日前，生效日起的新时长由 entSettle 自动扣，避免重复平账/无限增长 */
  if(cap&&d>=cap)return;
  /* v286：早于清零基线的历史旧账作废，从基线日起干净重记 */
  if(base&&d<base)return;
  if(lim&&d<lim)return;
  var src={},cd=cloud[d]||{},ld=loc[d]||{};
  Object.keys(cd).forEach(function(dev){src[dev]=cd[dev].mins||{}});
  Object.keys(ld).forEach(function(dev){
   if(src[dev])return;
   var c=usageCatsOf(ld[dev].apps||{},d).cats,m={};
   Object.keys(c).forEach(function(k){m[k]=Math.round(c[k]/60)});
   src[dev]=m;
  });
  Object.keys(src).forEach(function(dev){
   ENT_TICKETS.forEach(function(t){
    t.cats.forEach(function(ck){mins[t.id]+=Number(src[dev][ck])||0});
   });
  });
 });
 var rec=e.reconciled||{},rows=ENT_TICKETS.map(function(t){
  var hist=Math.round(mins[t.id]||0),done=Math.round(rec[t.id]||0),debt=Math.max(0,hist-done);
  var tickets=Math.ceil(debt/t.mins);
  return {id:t.id,name:t.name,icon:t.icon,hist:hist,done:done,debt:debt,tickets:tickets,cost:entPrice(t.id,debt),fullCost:tickets*t.price};
 });
 return {rows:rows,range:range||'all',days:ds.filter(function(d){return !(cap&&d>=cap)&&(!base||d>=base)&&(!lim||d>=lim)}).length,
  cost:rows.reduce(function(a,r){return a+r.cost},0),fullCost:rows.reduce(function(a,r){return a+r.fullCost},0)};
}
function entReconcile(range,only){
 if(!entReconcileReady()){toast('平账从明天（'+entState().startDay+'）开始，今天账房先不动');return}
 var d=entDebtOf(range),e=entState(),g=ST.game;
 var rows=d.rows.filter(function(r){return r.tickets>0&&(!only||r.id===only)});
 if(!rows.length){toast('这类旧账已平，不用补券 ✅');return}
 var cost=rows.reduce(function(a,r){return a+r.fullCost},0);
 if(g.silver<cost){toast('银两不够：平账需 '+cost+' 两，当前 '+g.silver+' 两（差 '+(cost-g.silver)+' 两）');return}
 e.reconciled=e.reconciled||{};
 rows.forEach(function(r){
  var t=entDef(r.id),m=r.tickets*t.mins,c=r.tickets*t.price,w=e.wallets[r.id];
  g.silver-=c;w.bal+=m;w.bought+=m;
  silverLog(-c,'平旧账',t.name+' '+r.tickets+' 张');
  var used=Math.min(m,r.debt);w.bal=Math.max(0,w.bal-used);w.spent+=used;
  e.reconciled[r.id]=(e.reconciled[r.id]||0)+used;
  entLog(r.id,'reconcile',used,-c,'平旧账 '+r.tickets+' 张'+(m-used?(' · 余 '+(m-used)+' 分'):''));
 });
 save();renderGame();toast('📒 '+(only?entDef(only).name:'旧账')+'已平 · -'+cost+' 两');
}

function save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){toast('保存失败，本地空间可能已满')}if(window.SYNC&&SYNC.enabled)SYNC.schedulePush();if(typeof drillAlertsQueue==='function')drillAlertsQueue()}
/* ===== v203：操作记录台（轻量撤销，只覆盖删了找不回的几类） ===== */
var UNDO_KINDS={task:'tasks',mistake:'mistakes',note:'notes',habit:'habits',scheme:'scheduleSchemes',plan:'studyPlan',course:'courses',material:'materials'};
function undoPush(label,kind,items){
 try{
  if(!Array.isArray(ST.undoLog))ST.undoLog=[];
  if(!items||!items.length)return;
  ST.undoLog.unshift({id:uid(),label:String(label||'删除'),kind:kind,items:JSON.parse(JSON.stringify(items)),time:Date.now()});
  ST.undoLog=ST.undoLog.slice(0,20);save();
 }catch(e){}
}
function undoRestore(id){
 var rec=(ST.undoLog||[]).find(function(x){return x.id===id});if(!rec){toast('记录已过期');return}
 var field=UNDO_KINDS[rec.kind];if(!field){toast('该类暂不支持撤销');return}
 try{
  if(rec.kind==='plan'){ST.studyPlan=rec.items[0];}
  else{
   if(!Array.isArray(ST[field]))ST[field]=[];
   var have={};ST[field].forEach(function(x){if(x&&x.id)have[String(x.id)]=1});
   (rec.items||[]).forEach(function(it){if(!it)return;if(it.id&&have[String(it.id)])return;ST[field].push(JSON.parse(JSON.stringify(it)));if(it.id)have[String(it.id)]=1});
  }
  ST.undoLog=ST.undoLog.filter(function(x){return x.id!==id});save();
  if(typeof renderMe==='function'&&UI.tab==='me')renderMe();
  if(typeof renderWork==='function'&&UI.tab==='work')renderWork();
  if(typeof renderMistakes==='function'&&UI.tab==='mistakes')renderMistakes();
  if(typeof renderNotes==='function'&&UI.tab==='notes')renderNotes();
  toast('已恢复 '+((rec.items||[]).length)+' 项');
 }catch(e){toast('撤销失败：'+(e&&e.message||e))}
}
function undoClear(){ST.undoLog=[];save();if(typeof renderMe==='function')renderMe();toast('操作记录已清空')}
function undoAge(ts){var m=Math.floor((Date.now()-ts)/60000);if(m<1)return'刚刚';if(m<60)return m+'分钟前';var h=Math.floor(m/60);if(h<24)return h+'小时前';return Math.floor(h/24)+'天前'}
function blankData(){return {version:12,tiers:JSON.parse(JSON.stringify(TIER_DEF)),tier:'70',papers:[],mistakes:[],notes:[],tasks:[],habits:[],countdowns:[],resources:[],materials:[],courses:[],practiceLogs:[],srcTypes:DEFAULT_SRC_TYPES.slice(),scheduleSchemes:[],milestones:[],taskDone:{},settings:{target:70,dailyLimit:5,noteLimit:3}}}
function seedPaper(){
 var mods={};XC.forEach(function(m){mods[m.key]={total:m.total,correct:null,time:null,planTime:null,planCorrect:null,planRate:null,subs:{}};m.subs.forEach(function(s){mods[m.key].subs[s.key]={total:s.total,correct:null,time:null}})});
 mods.politics.correct=10;mods.politics.time=14;mods.common.correct=3;mods.verbal.correct=15;mods.verbal.time=28;mods.math.correct=5;mods.math.time=12;mods.judge.correct=18;mods.judge.time=42;mods.data.correct=13;mods.data.time=24;
 mods.judge.subs.graphic.correct=6;mods.judge.subs.definition.correct=4;mods.judge.subs.analogy.correct=4;mods.judge.subs.logicj.correct=2;mods.judge.subs.group.correct=2;
 return {id:uid(),type:'xingce',date:'2026-11-30',name:'超格行测套卷一',source:'模拟卷',score:51.1,modules:mods,shenlun:{},note:'',createdAt:Date.now()};
}
function load(){
 var s=localStorage.getItem(KEY);
 if(s){try{ST=JSON.parse(s);normalize();save();return}catch(e){}}
 var v4=null;try{v4=JSON.parse(localStorage.getItem('tjfp_v4')||'null')}catch(e){}
 if(v4){ST=v4;normalize();save();return}
 var old=null;try{old=JSON.parse(localStorage.getItem(OLDKEY)||'null')}catch(e){}
 if(old){
  ST=blankData();
  if(old.settings&&old.settings.target)ST.settings.target=old.settings.target;
  ST.tier=String(old.settings&&old.settings.target||70)==='75'?'75':String(old.settings&&old.settings.target||70)==='80'?'80':'70';
  (old.papers||[]).forEach(function(p){
   var q={id:p.id||uid(),type:p.type||'xingce',date:p.date,name:p.name,source:p.source||'其他',score:p.score,modules:p.modules||{},shenlun:p.shenlun||{},note:p.note||'',createdAt:p.createdAt||Date.now()};
   if(q.modules.judge){q.modules.judge.total=35;if(q.modules.judge.correct===23)q.modules.judge.correct=18}
   ST.papers.push(q)
  });
  (old.mistakes||[]).forEach(function(m){
   var p=ST.papers.find(function(x){return x.id===m.paperId}),base=p?p.date:today(),rs=m.rounds||[];
   var pending=rs.filter(function(r){return r.status==='待复习'}).sort(function(a,b){return a.date<b.date?-1:1})[0];
   var due=pending?pending.date:base;
   ST.mistakes.push({id:m.id||uid(),examType:m.examType||'xingce',sourceType:m.sourceType||'自由来源',sourceName:m.sourceName||(p?p.name:'旧数据'),sourceDetail:m.sourceDetail||'',module:m.module||'',subModule:m.subModule||'',qNo:m.qNo||'',content:m.content||'',answer:m.answer||m.reasonDetail||'',category:m.category||'',reasonCode:m.reasonCode||'',reasonDetail:m.reasonDetail||'',fixMethod:m.fixMethod||'',concrete:m.concrete||'',baseDate:base,due:due,srs:{due:due,interval:pending?1:0,reps:0,lapses:0},rounds:rs.filter(function(r){return r.status!=='待复习'}),imgId:m.imgId||'',createdAt:m.createdAt||Date.now()})
  });
  (old.resources||[]).forEach(function(r){ST.materials.push({id:r.id||uid(),name:r.name,topics:[{id:uid(),name:'旧进度 '+(r.progress||0)+'%',status:(r.progress||0)>=100?'已搞定':'在看'}],lastNote:r.note||'',createdAt:Date.now()})});
  if(old.settings&&old.settings.dailyLimit)ST.settings.dailyLimit=old.settings.dailyLimit;
  save();return;
 }
 ST=blankData();ST.papers=[seedPaper()];normalize();save();
}
/* 资料库/网课两个并列分类维度：模块（固定大类）+ 标签（用户自定义，可多贴） */
var MODULES=['资料分析','数量关系','判断推理','言语理解','政治理论','常识判断','申论','其他'];
var TAG_COLORS=['#C05746','#E08A3C','#D4B23C','#5E9E5E','#2E86AB','#8B5FA8','#C77B9E','#7C8C96'];
/* 政治理论放在常识判断前面：含「时政」的政治资料先归政治理论，避免被常识抢走 */
var MODULE_KW=[['资料分析',/资料分析|资料|速算|增长率|比重|现期|基期/],['数量关系',/数量关系|数量|数学运算|工程|行程/],['政治理论',/政治理论|政治|时政|马哲|毛概|习近平|二十大|党史|党建/],['常识判断',/常识判断|常识|时政|法律|人文|科技常识/],['判断推理',/判断推理|图推|图形推理|逻辑判断|定义判断|类比判断|类比推理/],['言语理解',/言语理解|言语|逻辑填空|片段阅读|语句表达/],['申论',/申论|大作文|小题|材料作文/]];
function guessModule(name){var s=String(name||'');for(var i=0;i<MODULE_KW.length;i++){if(MODULE_KW[i][1].test(s))return MODULE_KW[i][0]}return '其他'}
/* 标签库：用户自建，{id,name,color}。每条资料/网课用 tags:[id] 贴多个标签；旧 tag 字符串兼容 */
function tagLib(){return ST.tagLib||(ST.tagLib=[])}
function tagById(id){return tagLib().find(function(t){return t.id===id})||null}
function tagByName(n){var s=String(n||'').trim();return tagLib().find(function(t){return t.name===s})||null}
function ensureTag(name,color){var s=String(name||'').trim();if(!s)return null;var t=tagByName(s);if(t)return t;t={id:uid(),name:s,color:color||TAG_COLORS[tagLib().length%TAG_COLORS.length]};tagLib().push(t);return t}
function itemTags(x){var arr=Array.isArray(x.tags)?x.tags.slice():[];if(!arr.length&&x.tag){var t=tagByName(x.tag)||ensureTag(x.tag);if(t)arr.push(t.id)}return arr.filter(function(id){return !!tagById(id)})}
function parseTags(v){var names=Array.isArray(v)?v:(v?[v]:[]),out=[];names.forEach(function(n){var s=String(n||'').trim();if(!s)return;var t=ensureTag(s);if(t&&out.indexOf(t.id)<0)out.push(t.id)});return out}
function normalize(){
 /* 最优先的数据容错：老版本/外部导入可能把集合写成字符串、对象或含非对象元素，先统一规整，防止后续 forEach 或赋值中断导致工作台整页空白 */
 ['mistakes','notes','tasks','resources','materials','courses','practiceLogs','scheduleSchemes','milestones','habits','countdowns','sbRecent','recitePlans','tagLib'].forEach(function(k){
  if(!Array.isArray(ST[k]))ST[k]=[];
  ST[k]=ST[k].filter(function(x){return x&&typeof x==='object'&&!Array.isArray(x)});
 });
 ['dayPlan','taskDone','weekFocus','fixedDone','typeColors','cardFold','cardView','examCfg','prefs','settings','dailyReviews','usage','usageStats'].forEach(function(k){
  if(!ST[k]||typeof ST[k]!=='object'||Array.isArray(ST[k]))ST[k]={};
 });
 ST.tiers=ST.tiers||JSON.parse(JSON.stringify(TIER_DEF));
 /* v122：分档标准细化到细分模块（如判断→图形推理/定义判断）。老档只有模块级 c/t，细分缺省留空。
    subs 结构：ST.tiers[k][moduleKey].subs[subKey]={c:正确数,t:用时}；另存 rate/t 供练习册按正确率预填。 */
 ['70','75','80'].forEach(function(k){var t=ST.tiers[k]=ST.tiers[k]||{};XC.forEach(function(m){var d=t[m.key]=t[m.key]||{};if(!d.subs||typeof d.subs!=='object'||Array.isArray(d.subs))d.subs={};if(d.c==null)d.c=null;if(d.t==null)d.t=null})});
 /* v196：游戏化备考数据（等级/经验/银两/人设/属性/每日打卡/连签）。老数据缺字段时补默认，不覆盖已有进度。 */
 ST.game=ST.game||{};
 var g=ST.game;
 if(g.lv==null)g.lv=1;if(g.xp==null)g.xp=0;if(g.xpMax==null)g.xpMax=100;
 if(g.silver==null)g.silver=1000;if(g.hp==null)g.hp=100;
 /* v225：恢复期爬坡——前3周任务按 ramp 层级逐周放开，避免冷启动满负荷。rampMode 可关（关掉看全部任务）。 */
 if(ST.rampMode==null)ST.rampMode=true;
 /* v257：恢复期作息渐进——按天把起床/销卯截止平滑前移并给宽限期（12:00→11:30→10:30→09:00→06:30）。关掉恢复原 06:30/06:40。 */
 if(ST.wakeRamp==null)ST.wakeRamp=true;
 if(g.bestStreak==null)g.bestStreak=0;if(g.totalFocus==null)g.totalFocus=0;if(g.totalQ==null)g.totalQ=0;if(g.totalFine==null)g.totalFine=0;
 if(!g.attrs||typeof g.attrs!=='object'||Array.isArray(g.attrs))g.attrs={言语:30,判断:30,资料:30,常识:30,申论:30,恒心:50};
 GM_ATTRS.forEach(function(a){if(g.attrs[a]==null)g.attrs[a]=30});
 gmSyncHp();
 if(!g.day||typeof g.day!=='object'||Array.isArray(g.day))g.day={date:'',signed:false,fullBonus:false,doneCount:0};
 if(!g.chainClaimed||!Array.isArray(g.chainClaimed))g.chainClaimed=[];
 if(!g.claimedTasks||typeof g.claimedTasks!=='object'||Array.isArray(g.claimedTasks))g.claimedTasks={};
 /* v197：经验兑换的券（免罚券/加时券）+ 等级加成。券存在工作台，APK 守卫通过插件读写同一份 localStorage。 */
 if(!g.props||typeof g.props!=='object'||Array.isArray(g.props))g.props={fine:0,time:0};
 if(g.props.fine==null)g.props.fine=0;if(g.props.time==null)g.props.time=0;
 /* v217：电脑端强制值守罚单流水（和手机版账本同一份 g.silver）。已结算事件 id 去重，防重复扣款。 */
 if(!Array.isArray(g.guardEvents))g.guardEvents=[];
 if(!Array.isArray(g.guardFines))g.guardFines=[];
 if(g.guardBannedDate==null)g.guardBannedDate='';
 ST.mistakes=ST.mistakes||[];ST.notes=ST.notes||[];ST.tasks=ST.tasks||[];ST.studyPlan=ST.studyPlan||null;ST.habits=ST.habits||[];ST.countdowns=ST.countdowns||[];ST.resources=ST.resources||[];ST.materials=ST.materials||[];ST.courses=ST.courses||[];ST.schedule=ST.schedule||defaultSchedule();ST.prefs=ST.prefs||defaultPrefs();ST.dayPlan=ST.dayPlan||{};ST.scheduleSchemes=ST.scheduleSchemes||[];ST.milestones=ST.milestones||[];ST.taskDone=ST.taskDone||{};ST.weekFocus=ST.weekFocus||{};ST.fixedDone=ST.fixedDone||{};ST.sbRecent=ST.sbRecent||[];ST.typeColors=ST.typeColors||defaultTypeColors();ST.cardFold=ST.cardFold||{};ST.aiNeeds=ST.aiNeeds||{daily:'',focus:'',rest:'',extra:''};ST.recitePlans=ST.recitePlans||[];ST.focusLog=ST.focusLog||[];ST.focusHabits=ST.focusHabits||[{id:'fh1',name:'早起'},{id:'fh2',name:'阅读'},{id:'fh3',name:'运动'}];ST.focusHabitLog=ST.focusHabitLog||{};
 /* v259：每日复盘结构化数据（任意 AI 可读可写），只保留合法日期键与对象值 */
 ST.dailyReviews=ST.dailyReviews||{};
 Object.keys(ST.dailyReviews).forEach(function(k){if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!ST.dailyReviews[k]||typeof ST.dailyReviews[k]!=='object'||Array.isArray(ST.dailyReviews[k]))delete ST.dailyReviews[k]});
 /* v260：使用时长默认关、默认不同步；白名单准入，敏感类目硬性排除 */
 ST.usage=ST.usage||{};
 if(ST.usage.enabled==null)ST.usage.enabled=false;
 if(ST.usage.syncSummary==null)ST.usage.syncSummary=false;
 if(!Array.isArray(ST.usage.allow)||!ST.usage.allow.length)ST.usage.allow=USAGE_DEFAULT_ALLOW.slice();
 if(!Array.isArray(ST.usage.pcAllow)||!ST.usage.pcAllow.length)ST.usage.pcAllow=USAGE_PC_DEFAULT_ALLOW.slice();
 if(!Array.isArray(ST.usage.uploadDevices))ST.usage.uploadDevices=['apk:tablet','apk:phone','pc'];
 ST.usage.overrides=ST.usage.overrides||{};ST.usage.dayOverride=ST.usage.dayOverride||{};
 /* v268：娱乐券（按分类时长自动扣）初始化，老数据无感升级 */
 entState();
 if(!ST.scheduleSchemes.length)ST.scheduleSchemes.push({id:uid(),name:'默认方案',days:[],enabled:true,fixed:JSON.parse(JSON.stringify(ST.schedule.fixed||defaultSchedule().fixed))});
 ST.scheduleSchemes.forEach(function(sc){if(sc.enabled==null)sc.enabled=true;sc.days=sc.days||[];sc.fixed=sc.fixed||[]});
 ST.milestones.forEach(function(ms){ms.dailyLog=ms.dailyLog||{};if(!ms.kind)ms.kind=inferMsKind(ms.scope);if(ms.deadline&&ms.deadline<today()){ms.deadline=addDays(today(),7);var left=Math.max(0,(ms.total||0)-(ms.done||0));ms.daily=Math.max(1,Math.ceil(left/7))}});
 ST.mistakes.forEach(function(m){m.answerImgId=m.answerImgId||'';m.review5=m.review5||{}});ST.courses.forEach(function(c){if(c.teacher==null)c.teacher='';if(c.minPerLesson==null)c.minPerLesson=45});ST.tagLib=ST.tagLib||[];ST.materials.forEach(function(m){if(!m.module)m.module=guessModule(m.name);if(!Array.isArray(m.tags))m.tags=(m.tag?[ensureTag(m.tag).id]:[])});ST.courses.forEach(function(c){if(!c.module)c.module=guessModule(c.name);if(!Array.isArray(c.tags))c.tags=(c.tag?[ensureTag(c.tag).id]:[])});ST.settings=ST.settings||{target:70,dailyLimit:5,noteLimit:3};if(ST.settings.dailyLimit==null)ST.settings.dailyLimit=5;if(ST.settings.noteLimit==null)ST.settings.noteLimit=3;if(!ST.settings.targets){ST.settings.targets={guokao:{xingce:ST.settings.target,shenlun:ST.settings.target},shaanxi:{xingce:115,shenlun:95}}}else{['guokao','shaanxi'].forEach(function(tk){ST.settings.targets[tk]=ST.settings.targets[tk]||{};['xingce','shenlun'].forEach(function(tp){if(ST.settings.targets[tk][tp]==null)ST.settings.targets[tk][tp]=tk==='shaanxi'?(tp==='xingce'?115:95):ST.settings.target})})}ST.notes.forEach(function(n){if(!n.srs||typeof n.srs!=='object'||Array.isArray(n.srs))n.srs={due:n.due||today(),interval:0,reps:0,lapses:0};if(!n.srs.due)n.srs.due=n.due||today();if(!Array.isArray(n.links))n.links=[];if(!Array.isArray(n.rounds))n.rounds=[]});ST.tier=ST.tier||'70';ST.mistakes.forEach(function(m){if(!m.srs||typeof m.srs!=='object'||Array.isArray(m.srs))m.srs={due:m.due||m.baseDate||today(),interval:0,reps:0,lapses:0};if(!m.srs.due)m.srs.due=m.due||m.baseDate||today();if(m.answer==null)m.answer=m.reasonDetail||'';if(!Array.isArray(m.rounds))m.rounds=[];if(!Array.isArray(m.reasons))m.reasons=(m.category||m.reasonCode||m.reasonDetail||m.fixMethod||m.concrete)?[{category:m.category||'',reasonCode:m.reasonCode||'',reasonDetail:m.reasonDetail||'',fixMethod:m.fixMethod||'',concrete:m.concrete||''}]:[]});
 /* 老数据容错：外部导入或旧版本可能把数组写成对象/字符串，统一规整，避免工作台渲染中断整页空白 */
 if(!Array.isArray(ST.recitePlans))ST.recitePlans=[];
 if(!Array.isArray(ST.materials))ST.materials=[];
 if(!Array.isArray(ST.courses))ST.courses=[];
 if(!Array.isArray(ST.mistakes))ST.mistakes=[];
 if(!Array.isArray(ST.notes))ST.notes=[];
 ST.materials.forEach(function(m){if(!Array.isArray(m.topics))m.topics=[];if(!Array.isArray(m.tags))m.tags=[]});
 ST.courses.forEach(function(c){if(!Array.isArray(c.covered))c.covered=[];if(!Array.isArray(c.reviews))c.reviews=[];if(!Array.isArray(c.tags))c.tags=[]});
 /* v223：课程「开课前准备」——按课程 id 匹配预填模板，老数据自动补；用户清空('')则尊重不覆盖 */
 try{var __ps=coursePrepSeed();ST.courses.forEach(function(c){if(c.prepText==null&&__ps[c.id])c.prepText=__ps[c.id]})}catch(e){}
 /* v122：错题来源四类化；老 sourceType 自动映射，用户自定义列表不存在时用默认四类 */
 if(!Array.isArray(ST.srcTypes)||!ST.srcTypes.length)ST.srcTypes=DEFAULT_SRC_TYPES.slice();
 ST.srcTypes=ST.srcTypes.filter(function(x){return typeof x==='string'&&x.trim()}).slice(0,12);
 ST.mistakes.forEach(function(m){var old=String(m.sourceType||'').trim();if(!old||SRC_LEGACY[old])m.sourceType=SRC_LEGACY[old]||'自由来'});
 /* v122：老「我的理解图」并进解析文本（图片数据还在 IndexedDB，key 不变），不再单独成板块 */
 ST.mistakes.forEach(function(m){
  if(!m.understandImgId)return;var ans=String(m.answer||''),mark='〔图:'+m.understandImgId+'〕';
  if(ans.indexOf(mark)<0)m.answer=(ans?ans.replace(/\n+$/,'')+'\n':'')+mark;
  delete m.understandImgId;
 });
 /* v122：练习册正确率记录 {id,materialId,topicId,materialName,topicName,total,correct,tier,planRate,note,date,createdAt} */
 ST.practiceLogs=ST.practiceLogs||[];ST.practiceLogs=ST.practiceLogs.filter(function(x){return x&&typeof x==='object'&&!Array.isArray(x)});
 /* v203：操作撤销记录台（只存被删对象，最多 20 条） */
 if(!Array.isArray(ST.undoLog))ST.undoLog=[];ST.undoLog=ST.undoLog.slice(0,20);
 /* v220：「怎么用好这个 APP」整份清单可编辑（随备份同步）。null=用默认；字符串=用户版本。老 guideCustom 内容并入。 */
 if(ST.guideText==null){
  if(ST.guideCustom&&String(ST.guideCustom).trim())ST.guideText=guideDefaultText()+'\n【我的补充】\n'+ST.guideCustom;
  else ST.guideText='';
 }
 delete ST.guideCustom;
 ST.practiceLogs.forEach(function(x){x.total=num(x.total);x.correct=num(x.correct);x.date=x.date||today();x.tier=x.tier||ST.tier||'70';x.planRate=x.planRate==null?null:num(x.planRate)});
 /* v120 曾把回看写成 ST.tasks 排程任务；v121 起回看是「完成即消失」的待办，直接由 c.reviews 驱动，清掉旧任务避免占时间轴 */
 ST.tasks=ST.tasks.filter(function(x){return !(x.ref&&x.ref.type==='review')});
 if(!ST.seededMaterial){var names=['引言（P001）','第一章 基期（P003）','第二章 现期（P037）','第三章 增长量（P072）','第四章 一般增长率（P110）','第五章 间隔增长率、年均增长率（P149）','第六章 乘积增长率、混合增长率（P185）','第七章 比重（P222）','第八章 平均数（P274）','第九章 倍数（P315）','第十章 切入点与易错点（P355）'];ST.materials.push({id:uid(),name:'资料分析专项',topics:names.map(function(x){return {id:uid(),name:x,status:'未开始'}}),lastNote:'',createdAt:Date.now()});ST.seededMaterial=true}
 /* v305：对已交卷但尚未联动资料打勾的题单补勾一次（只补一次，不重复） */
 classDrillBackfillMaterial();
}
function classDrillBackfillMaterial(){
 var log=(ST.classMode&&ST.classMode.log)||{};
 Object.keys(log).forEach(function(d){
  var l=log[d]||{};
  Object.keys(l).forEach(function(id){
   var rec=l[id],x=classFindDrill(d,id);
   if(!rec||!rec.submitted||!x||rec.materialSynced)return;
   if(classDrillMaterialTargets(x).length)classDrillMaterialSync(d,x,true);
   rec.materialSynced=true;
  });
 });
}
function reasonsOf(m){if(!m)return[];if(Array.isArray(m.reasons)&&m.reasons.length)return m.reasons;if(m.category||m.reasonCode||m.reasonDetail||m.fixMethod||m.concrete)return[{category:m.category||'',reasonCode:m.reasonCode||'',reasonDetail:m.reasonDetail||'',fixMethod:m.fixMethod||'',concrete:m.concrete||''}];return[]}
function reasonOptsFor(category,current){var ci=Math.max(0,CATS.indexOf(category||'')),pre=String(ci+1);return DICT.filter(function(x){return x[0][0]===pre}).map(function(x){return '<option value="'+x[0]+'" '+(x[0]===current?'selected':'')+'>'+x[0]+' '+esc(x[1])+'</option>'}).join('')}
function defaultReasonFor(category){var ci=Math.max(0,CATS.indexOf(category||CATS[0])),pre=String(ci+1),d=DICT.find(function(x){return x[0][0]===pre});return d?d[0]:''}
function defaultFixFor(category){var ci=Math.max(0,CATS.indexOf(category||CATS[0])),pre=String(ci+1),d=DICT.find(function(x){return x[0]===pre+'.1'});return d?d[2]:''}
function allReasonCodes(m){var rs=reasonsOf(m),out=[];rs.forEach(function(r){var c=r.reasonCode||'未分类';if(out.indexOf(c)<0)out.push(c)});return out.length?out:['未分类']}
/* 错因代码 →「代码 文字」，内置 DICT 带出文案；自定义/未分类原样返回。给排行、热力图、待攻克展示用，避免只显示 1.2 这种看不懂的编号 */
function reasonCodeText(code){var d=DICT.find(function(x){return x[0]===code});return d?(code+' '+d[1]):(code||'未分类')}
/* 一级错因全称 → 短名：「一、知识盲区类（...）」→「知识盲区类」 */
function catShort(cat){return cat?String(cat).replace(/^[一二三四五六七八九十]+、/,'').replace(/（.*/,''):''}
function getPaper(id){return ST.papers.find(function(p){return p.id===id})||null}
function getMistake(id){return ST.mistakes.find(function(m){return m.id===id})||null}
var PROMPT_WORDS=[
 '请按下面的 JSON 格式，把你的词语清单整理成语表。',
 '只输出 JSON，不要解释、不要 markdown 代码块外的文字。',
 '',
 '格式：',
 '{',
 '  "type": "kaogong-wordlist",',
 '  "version": 1,',
 '  "words": [',
 '    {',
 '      "term": "词本身（必填）",',
 '      "meaning": "一句话释义（必填）",',
 '      "nuance": "与近义词的区别点",',
 '      "collocations": ["固定搭配1", "固定搭配2"],',
 '      "tone": "褒义/贬义/中性 三选一",',
 '      "context": "使用语境",',
 '      "example": "例句",',
 '      "confusables": ["易混词1", "易混词2"],',
 '      "group": "易混组名，同一组填相同文本",',
 '      "category": "实词辨析/成语辨析/混搭填空 三选一"',
 '    }',
 '  ]',
 '}',
 '',
 '要求：',
 '1. term 和 meaning 必须有，其余拿不准就留空字符串或空数组。',
 '2. 易混词要在词表里成对出现（A 的 confusables 含 B，B 的含 A），group 填一样的名字。',
 '3. 不要编造真题出处；例句不确定就写「（自造例句）」开头。',
 '4. 一次最多输出 50 个词，多了分批。',
 '',
 '我的词语清单：',
 '（在这里粘贴）'
].join('\n');
var PROMPT_AFFAIRS=[
 '请按下面的 JSON 格式，把你的时政笔记整理成时政考点卡片。',
 '只输出 JSON，不要解释。',
 '',
 '格式：',
 '{',
 '  "type": "kaogong-current-affairs",',
 '  "version": 1,',
 '  "points": [',
 '    {',
 '      "title": "考点标题（必填）",',
 '      "summary": "时间+主体+核心结论，一句话（必填）",',
 '      "date": "YYYY-MM-DD",',
 '      "week": "YYYY-Www，如 2026-W48",',
 '      "category": "国内时政/国际时政/重要会议/政策文件 四选一",',
 '      "keywords": ["要挖空背诵的关键词1", "关键词2"],',
 '      "detail": "详细内容，没有就空字符串",',
 '      "frequency": 1',
 '    }',
 '  ]',
 '}',
 '',
 '要求：',
 '1. title 和 summary 必须有；summary 严格按「时间 + 主体 + 核心结论」写。',
 '2. keywords 挑 2-6 个真正要记的词（时间、机构名、文件名、数字），不要整句话。',
 '3. frequency 是考频星级，1-3 的整数；不确定就填 2。',
 '4. 不要编造未出现在材料里的事实；材料没有的字段留空。',
 '5. 一次最多输出 30 条，多了分批。',
 '',
 '我的材料：',
 '（在这里粘贴）'
].join('\n');
var PROMPT_MATERIALS=[
 '请按下面的 JSON 格式，把我的学习资料/讲义/题库整理成可打卡的专题清单。',
 '只输出 JSON，不要解释。',
 '',
 '格式：',
 '{',
 '  "type": "kaogong-materials",',
 '  "version": 1,',
 '  "materials": [',
 '    {',
 '      "name": "资料名称（必填，如：资料分析专项 3000 题）",',
 '      "topics": ["专题1（如：第一章 基期）", "专题2", "…"],',
 '      "covered": ["专题1", "专题3"],',
 '      "lastNote": "最近做到哪（可选）",',
 '      "module": "资料分析",',
 '      "tags": ["理论实战", "3+2学习法"]',
 '    }',
 '  ]',
 '}',
 '',
 '要求：',
 '1. name 和 topics 必须有；topics 按学习/章节顺序排列，每行一个。',
 '2. covered 是我已经学过/写过/听过的专题名称数组，必须逐个对应 topics 里的原文，跳着学的也要列进去；没学过的不要列。没提到就留空数组 []。',
 '3. 请把我提到的每份资料分开列，不要合并；没给我具体专题名时，根据资料名称合理拆分出常见章节。',
 '4. module 是可选项，从名称判断它属于哪个模块，只能从这几个里选：资料分析、数量关系、判断推理、言语理解、常识判断、申论、其他。判断不出来填「其他」。',
 '5. tags 是可选项，是从名称里提炼出的自定义标签名数组，一份资料可以贴多个标签。比如「资料分析理论实战3+2学习法」可贴 ["理论实战","3+2学习法"]；标签名要简短（2-8 字），用资料本身的特征词，不要套固定分类。没有明显标签就留空数组 []。',
 '6. 不要编造不存在的资料；不确定的字段留空。',
 '7. 一次最多 15 份资料、每份最多 80 个专题。',
 '',
 '我的资料清单：',
 '（在这里粘贴）'
].join('\n');
var PROMPT_COURSES=[
 '请按下面的 JSON 格式，把我的网课课表/学习进度整理成可打卡的课程清单。',
 '只输出 JSON，不要解释。',
 '',
 '格式：',
 '{',
 '  "type": "kaogong-courses",',
 '  "version": 2,',
 '  "courses": [',
 '    {',
 '      "name": "课程名称（必填，如：超格判断推理系统课）",',
 '      "teacher": "老师（可选，如：超格-老于）",',
 '      "totalLessons": 30,',
 '      "minPerLesson": 45,',
 '      "covered": [1,2,3,5],',
 '      "lessons": [',
 '        {"no":1,"date":"5月11日","name":"资料速算技巧加减乘"},',
 '        {"no":2,"date":"5月12日","name":"判断推理入门"}',
 '      ],',
 '      "module": "资料分析",',
 '      "tags": ["系统课", "超格"],',
 '      "prep": {"materials": ["01 资料分析理论讲义", "02 数量关系讲义"], "prints": ["04 高照默写表 10份"], "note": "每讲先做例题再听课，错题当天录"}',
 '    }',
 '  ]',
 '}',
 '',
 '要求：',
 '1. name、totalLessons、minPerLesson 必须有。totalLessons 按课表实际讲数填；minPerLesson 是单讲时长（分钟），从课表推断，常见 40-50 分钟，看不出来就填 45。',
 '2. lessons 尽量逐讲列出：no 是第几讲，date 是课表上的日期（如「5月11日」，没有就留空），name 是课表上的讲次标题，原样保留不要改写。',
 '3. covered 是我已经学过/打卡过的讲次编号数组，跳着看的也要列进去，没学过的不要列；不要输出「主线下次从第几讲」，我会根据 covered 自己算。',
 '4. module 是可选项，从课程名判断属于哪个模块，只能从这几个里选：资料分析、数量关系、判断推理、言语理解、常识判断、申论、其他。判断不出来填「其他」。',
 '5. tags 是可选项，是从课程名里提炼出的自定义标签名数组，一门课可以贴多个标签。比如「超格判断推理系统课」可贴 ["系统课","超格"]；标签名要简短（2-8 字），用课程本身的特征词，不要套固定分类。没有明显标签就留空数组 []。',
 '6. 每门课分开列；一次最多 20 门课。',
 '7. prep 是可选项，写这门课「开课前要准备什么」：materials 是配套资料名数组、prints 是要打印的东西数组、note 是注意事项一句。不知道就整段省略，别编造资料编号。',
 '',
 '我的网课课表 / 进度：',
 '（在这里粘贴）'
].join('\n');
/* 方案适用周几转中文：1-7 = 周一..周日；不选=每天 */
function schemeDaysText(sc){var ds=(sc&&sc.days||[]).slice().sort(function(a,b){return a-b});if(!ds.length)return '每天';var nm=['一','二','三','四','五','六','日'];return '每周'+ds.map(function(v){return nm[v-1]||('周'+v)}).join('、')}
/* 把全部固定时段方案展开成提示词文本：逐套列出方案名/周几/启用状态/时段，不再只看默认方案 */
function planFixedPromptLines(lines){
 var schemes=(ST.scheduleSchemes||[]);
 if(!schemes.length){
  var fx=(ST.schedule&&ST.schedule.fixed)||defaultSchedule().fixed;
  lines.push('【默认固定时段 · 每天】');
  if(fx.length)fx.forEach(function(f){lines.push('- '+(f.label||'固定事项')+' '+f.start+'-'+f.end+(f.study?' [可打卡学习时段]':''))});
  else lines.push('- （未设置固定时段）');
  return;
 }
 schemes.forEach(function(sc,i){
  var on=sc.enabled!==false;
  lines.push('【方案'+(i+1)+'：'+(sc.name||'未命名')+' · '+schemeDaysText(sc)+' · '+(on?'已启用（生效）':'未启用（不生效）')+'】');
  /* 未启用方案若照样列出时段，AI 会把「机动」这类已释放的时间也当固定时段避开 */
  if(!on){lines.push('- 这套不生效，里面的时段现在完全空闲、可以正常排学习任务，不要避让');return}
  var fx=sc.fixed||[];
  if(!fx.length)lines.push('- （这套没有固定时段）');
  else fx.forEach(function(f){lines.push('- '+(f.label||'固定事项')+' '+f.start+'-'+f.end+(f.study?' [可打卡学习时段]':''))});
 });
 lines.push('说明：只避让上面标「已启用（生效）」且当天周几匹配的方案里的固定时段；标「未启用（不生效）」的方案、以及已经删除的时段都完全空闲，必须正常排学习任务。多套叠加时以列表靠上的方案为准；没勾选周几的方案=每天生效。');
}
function buildPlanPrompt(){
 var t=today(),target=(ST.studyPlan&&ST.studyPlan.target)||addDays(t,60);
 var lines=[];
 lines.push('你是一位公考备考规划师。请根据下面我的真实情况，制定从 '+t+' 到 '+target+' 的每日备考计划。');
 lines.push('要求：①只避让下面【生效固定时段】里列出的时段，并严格按每个方案标注的生效周几来避让——比如某方案只在每周六、周日生效，那工作日就照常排、只有周末才避开它。标为「未启用」的方案不产生固定时段，已经删除的时段（哪怕以前叫「机动」）也完全空闲，这些时间必须正常排学习任务，不要再避让；②结合我的网课进度、资料库专题、错题、知识点、背诵清单来排，而不是写通用套话；③内容具体到"做哪一讲/哪一章/哪类题/复盘哪道题"，不要"等/…"这类省略；④一周7天内容要错开、有专项侧重，不要7天重复；⑤每条任务都必须给 start 和 end（24 小时制 HH:MM），end 减 start 等于 est 分钟；⑥ start/end 只能落在当天没被固定时段和固定背诵时段占用的空档里（按周几判断哪些方案生效），同一天任务时间不要重叠，依次往后排；⑦当天空档不够就少排几条，不要硬塞、不要排进固定时段；⑧输出 JSON。');
 lines.push('JSON 格式（只输出 JSON，不要解释）：');
 lines.push('{"type":"kaogong-plan","version":1,"days":[{"date":"YYYY-MM-DD","tasks":[{"text":"具体任务","est":分钟,"start":"HH:MM","end":"HH:MM","slot":"上午/下午/晚上","ref":{"type":"course","id":"照抄下面 c1 后的 id= 原文","lesson":6,"phase":"learn","part":1,"parts":2}},{"text":"资料 · 预习 具体任务","est":分钟,"start":"HH:MM","end":"HH:MM","ref":{"type":"course","id":"课程 id","lesson":6,"phase":"preview","topics":[{"matId":"照抄下面 m1 后 id= 原文","topicId":"照抄该资料专题 tN 后 id= 原文"},{"matId":"资料 id","topicId":"另一个专题 tN 的 id"}]}}]}]}');
 lines.push('时间示例：某天 09:00-11:30 空着、12:00-13:00 吃饭，排一条 90 分钟任务就写 start="09:00",end="10:30"，下一条接着 start="10:30"，不能写 start="12:00"。导入后任务会严格排在你写的时间段里，系统只负责避开固定时段。');
 lines.push('ref 是可选的"身份证"：只要任务是在学我某门网课的某一讲、或练我资料库的某个专题，就务必带上。网课写 {"type":"course","id":"下面 [cN] 后 id= 那一串","lesson":讲次数字,"phase":"阶段"}；资料写 {"type":"material","id":"下面 [mN] 后 id= 那一串","topicId":"下面专题 tN 后 id= 那一串"}。id 必须照抄原文，不要自己编、也不要只写 c1/m1/t1。刷题、模考、背诵这类没有对应课程/资料的任务不要带 ref。带上 ref 后，我改课程名、加新讲次或新专题时，计划文案会自动跟着更新，不用重排整份计划。');
 lines.push('同一讲分三阶段，务必分别排成三条任务并各给一个 start/end，phase 只能取 preview / learn / review：preview=预习，就是做资料库里的资料（这一讲配套的讲义/专题），text 开头写「资料 · 预习」；learn=真正听网课，text 开头写「网课」；review=听完整理这一讲错题，text 开头写「复盘」。三阶段的 text 不要都写成「网课」，否则会被当成同一条任务跳过。');
 lines.push('重要：预习阶段是在做资料库的资料，必须在它的 ref 里写 topics 数组，列出这一讲要做的【全部】资料专题——每项 {"matId":"资料 id","topicId":"专题 id"}，id 都照抄下面资料库清单原文。课表和资料的对应关系不是死的 1 对 1：可能一节课对应多篇专题（1 对多），也可能两节课分别对应同一本资料的不同专题（多对多）。【具体哪一讲做哪几篇、几节课分完一本资料，以我在「我补充的要求」里跟你说的为准；我没特别说明时按专题内容和讲次顺序合理对应，并把每一讲要做的专题 id 都写进它那条任务的 topics。】预习打卡时，系统会把 topics 里这几篇专题【一起】标为「已搞定」，取消打卡会一起还原；只写单篇也兼容（可写 matId/topicId 或只含一项的 topics）。如果确实没有对应资料/专题，可以不写。learn 完成联动课程讲次打勾，preview 完成联动资料库专题打勾，review 不动进度。');
 lines.push('网课 / 资料可以拆成几段时间学：同一讲或同一专题若分成两条任务，text 里写清「（1/2）」「（2/2）」这类百分比，并在 ref 里同时写 part=第几段、parts=一共几段（两段就分别写 1/2 和 2/2），每条各给自己的 start/end，不要合并成一条。系统会显示成「（1/2）」并当作两条独立任务打卡，拆解比例由你按内容多少决定。');
 lines.push('');
 lines.push('=== 我的固定时段（这些时间不排学习；按方案+周几区分）===');
 planFixedPromptLines(lines);
 /* 背诵时段=用户的固定学习时间：到点系统会把该背的内容推送到今日安排，AI 不要再往这些时段排别的 */
 lines.push('=== 我的固定背诵时段（这些时段固定用来背诵、到点会推送给我；不要排其它学习任务）===');
 var rps=(ST.recitePlans||[]).filter(function(p){return p.enabled!==false});
 if(!rps.length)lines.push('- （未设置背诵时段）');
 else rps.forEach(function(p){var c=recitePlanCapacity(p);lines.push('- '+schemeDaysText(p)+' '+p.start+'-'+p.end+'：背'+(p.kind==='mistake'?'错题':'知识点')+' '+c.cap+' 项（这段会推送给我背诵，空出来）')});
 lines.push('=== 目标考试 ===');
 lines.push(ST.studyPlan?(ST.studyPlan.exam+' · 目标 '+ST.studyPlan.target):'未设置（按 '+target+' 估计）');
 lines.push('=== 网课进度（下次从第几讲；讲次日期/标题是课表原文，可写进任务描述方便找课）===');
 (ST.courses||[]).forEach(function(c,i){
  var ls=(c.lessons||[]).filter(function(y){return num(y.no)>0}).slice(0,40);
  var detail=ls.length?('；讲次：'+ls.map(function(y){return num(y.no)+'='+[String(y.date||'').trim(),String(y.name||'').trim()].filter(Boolean).join(' ')}).join('，')):'';
  lines.push('- [c'+(i+1)+' id='+c.id+'] '+c.name+'：共 '+(c.totalLessons||0)+' 讲，已看 '+((c.covered||[]).length)+' 讲，下次第 '+(c.mainNext||1)+' 讲，单讲 '+(c.minPerLesson||45)+' 分'+detail);
 });
 lines.push('=== 资料库专题（未搞定的）===');
 (ST.materials||[]).forEach(function(m,i){
  var un=(m.topics||[]).filter(function(x){return x.status!=='已搞定'});
  if(!un.length)return;
  lines.push('- [m'+(i+1)+' id='+m.id+'] '+m.name+'：未搞定 '+un.map(function(t,ti){return 't'+(ti+1)+' id='+t.id+' '+t.name}).join('、'));
 });
 lines.push('=== 薄弱模块（正确率<70%）===');
 var weak=planWeakMods();lines.push(weak.length?weak.map(function(k){return (XC.find(function(m){return m.key===k})||{}).name||k}).join('、'):'暂无记录');
 lines.push('=== 重点模块（我定的优先级）===');
 var pf=(ST.studyPlan&&ST.studyPlan.focus)||[];lines.push(pf.length?pf.map(function(k,i){return (i+1)+'.'+((XC.find(function(m){return m.key===k})||{}).name||k)}).join(' → '):'未设');
 lines.push('=== 我记录的错题（请结合安排复盘，不按条数分配）===');
 (ST.mistakes||[]).slice(0,20).forEach(function(m){lines.push('- '+(m.module||'错题')+(m.qNo?' 第'+m.qNo+'题':'')+'：'+String(m.content||'').slice(0,40))});
 lines.push('=== 我记录的知识点（请结合安排复习，不按条数分配）===');
 (ST.notes||[]).filter(function(n){return n.kind!=='word'&&n.kind!=='affair'}).slice(0,20).forEach(function(n){lines.push('- '+(n.module||'')+' '+n.term+'：'+String(n.meaning||'').slice(0,40))});
 lines.push('=== 背诵清单 ===');
 (ST.milestones||[]).forEach(function(ms){lines.push('- '+ms.name+'（每天 '+(ms.daily||0)+' 项）')});
 lines.push('=== 我补充的要求 ===');
 lines.push('（在这里写，例如：每天 9:00-11:00 做行测套卷；每周日下午申论测试）');
 return lines.join('\n');
}
/* ===== 计划任务引用解耦：ref 存课程/资料身份证，文案按当前进度实时生成 ===== */
function refIdOf(v,kind){
 var s=String(v||'').trim();if(!s)return '';
 var list=kind==='course'?(ST.courses||[]):(ST.materials||[]);
 if(list.some(function(x){return x.id===s}))return s;       // 真实 id（稳定，加课不会错位）
 var m=s.match(/^[cm](\d+)$/i);                              // AI 偷懒写 c1/m1 时按提示词顺序兜底
 if(m){var x=list[num(m[1])-1];if(x)return x.id}
 return '';
}
function topicIdOf(v,ma){
 var s=String(v||'').trim(),tp=ma&&ma.topics||[];if(!s)return '';
 var hit=tp.find(function(x){return x.id===s});if(hit)return hit.id;
 var m=s.match(/^t(\d+)$/i);if(m){var pending=tp.filter(function(x){return x.status!=='已搞定'}),nth=pending[num(m[1])-1];if(nth)return nth.id}
 var byName=tp.find(function(x){return x.name===s});return byName?byName.id:'';
}
function normAIRef(r){
 if(!r||typeof r!=='object'||Array.isArray(r))return null;
 var type=String(r.type||'');
 if(type==='course'){
  var cid=refIdOf(r.id,'course');if(!cid)return null;
  var o={type:'course',id:cid,lesson:Math.max(1,num(r.lesson)||1)};
  var ph=normalizePhase(r.phase||r.stage);
  if(ph)o.phase=ph;
  var pa=num(r.part)||0,pb=num(r.parts)||0;
  if(pa>0&&pb>1&&pa<=pb){o.part=pa;o.parts=pb}
  /* 预习=做资料库资料：支持一对多（一节课多篇）/ 多对多（两节课分多篇）。
     ref.topics=[{matId,topicId},...]；也兼容旧的单 matId/topicId 指针。 */
  var rawMat=String(r.matId||r.materialId||'').trim();
  if(rawMat){var matId=refIdOf(rawMat,'material');if(matId)o.matId=matId}
  if(o.matId&&r.topicId){var ma=(ST.materials||[]).find(function(x){return x.id===o.matId});var tid=topicIdOf(r.topicId,ma);if(tid)o.topicId=tid}
  if(Array.isArray(r.topics)&&r.topics.length){
   var ts=[],seen={};
   r.topics.forEach(function(t){
    var rm=String((t&&(t.matId||t.materialId))||'').trim();if(!rm)return;
    var mid=refIdOf(rm,'material');if(!mid)return;
    var m2=(ST.materials||[]).find(function(x){return x.id===mid});
    var t2=topicIdOf((t&&(t.topicId||t.topic)),m2);if(!t2)return;
    if(!seen[mid+'|'+t2]){seen[mid+'|'+t2]=1;ts.push({matId:mid,topicId:t2})}
   });
   if(ts.length){o.topics=ts;o.matId=ts[0].matId;o.topicId=ts[0].topicId}  /* 首条同时写顶层，兼容旧读法与文案 */
  }
  return o;
 }
 if(type==='material'){
  var mid=refIdOf(r.id,'material');if(!mid)return null;
  var ma=(ST.materials||[]).find(function(x){return x.id===mid});
  var o2={type:'material',id:mid,topicId:topicIdOf(r.topicId||r.topic,ma)};
  var ph2=normalizePhase(r.phase||r.stage);if(ph2)o2.phase=ph2;
  var pa2=num(r.part)||0,pb2=num(r.parts)||0;
  if(pa2>0&&pb2>1&&pa2<=pb2){o2.part=pa2;o2.parts=pb2}
  return o2;
 }
 return null;
}
/* 三阶段：同一讲的预习/听课/复习是三件事，各自独立排程、文案与进度。
   老任务没 phase 时按「听课」处理，保证去重键和显示不变。 */
function normalizePhase(p){
 var s=String(p||'').trim();
 if(/^(preview|pre|预习|课前)$/i.test(s))return 'preview';
 if(/^(review|复盘|复习|课后)$/i.test(s))return 'review';
 if(/^(learn|study|听课|网课)$/i.test(s))return 'learn';
 return '';
}
function phaseOfText(s){
 s=String(s||'');
 /* 「预习」在用户口径里就是做资料库里的资料，不等于听网课；避开「资料分析」这类模块名误伤 */
 if(/预习|先做(配套)?资料|看(讲义|资料)|资料库|讲义|课前/.test(s))return 'preview';
 if(/复盘|整理错题|课后|复习/.test(s))return 'review';
 return '';
}
/* 拆分百分比：同一讲 / 专题分几段学，文案写「（1/2）」或「第 1/2 段」，ref 带 part/parts */
function parsePartOf(s){
 s=String(s||'');
 var m=s.match(/[（(]\s*(\d+)\s*\/\s*(\d+)\s*[)）]/)||s.match(/第\s*(\d+)\s*\/\s*(\d+)\s*(?:段|部分)/);
 if(!m)return null;
 var a=num(m[1]),b=num(m[2]);
 return (a>0&&b>1&&a<=b)?{part:a,parts:b}:null;
}
/* AI 没给 ref 时，按文案反查当前课程/资料，把讲次、专题对上 */
 function guessRefByText(text){
 var s=String(text||''),best=null;if(!s)return null;
 var pp=parsePartOf(s);
 /* 只在文案明确提到讲次/网课时反查课程，避免「申论」这类短名误伤普通任务 */
 if(/网课|第\s*\d+\s*讲|预习|复盘/.test(s))(ST.courses||[]).forEach(function(c){
  if(!c.name||s.indexOf(c.name)<0)return;
  var mm=s.match(/第\s*(\d+)\s*讲/),lesson=mm?num(mm[1]):(num(c.mainNext)||1);
  var score=s.indexOf(c.name),ph=phaseOfText(s);
  var rf={type:'course',id:c.id,lesson:Math.max(1,lesson)};if(ph)rf.phase=ph;
  if(pp){rf.part=pp.part;rf.parts=pp.parts}
  if(!best||score>best.score)best={score:score,ref:rf};
 });
 (ST.materials||[]).forEach(function(m){
  if(!m.name||s.indexOf(m.name)<0)return;
  var tp=(m.topics||[]).find(function(t){return t.name&&s.indexOf(t.name)>=0});
  if(!tp&&!/资料|讲义/.test(s))return;                     // 没点名专题也没说资料，不当作引用
  var score=s.indexOf(m.name)+(tp?0.5:0);
  var rf2={type:'material',id:m.id,topicId:tp?tp.id:''};if(pp){rf2.part=pp.part;rf2.parts=pp.parts}
  if(!best||score>best.score)best={score:score,ref:rf2};
 });
 return best?best.ref:null;
}
/* 去重键：有 ref 用 日期|类型|id|讲次/专题；无 ref 退化用 日期|文案（去空格） */
function taskDedupeKey(x){
 var d=String((x&&x.date)||''),r=x&&x.ref;
 if(r&&r.type){
  var ph=r.type==='course'?(normalizePhase(r.phase)||'learn'):(normalizePhase(r.phase)||'');
  /* 同一讲 / 专题拆成 1/2、2/2 两段是两条任务，去重键必须带上 part，否则会被当成一条跳过 */
  var pq=num(r.part)>0&&num(r.parts)>1?String(r.part)+'/'+String(r.parts):'';
  /* 课程引用带 matId/topicId 的预习键仍只认课程，保证重导时同一讲预习只认一条、不重复；资料库指针只用于打勾联动 */
  return d+'|'+[r.type,String(r.id||''),String(r.lesson||''),String(r.topicId||''),ph,pq].join('|');
 }
 return d+'|'+String((x&&x.text)||'').replace(/\s+/g,'').trim();
}
/* 从 AI 原文里提取这一讲的具体名称：去掉阶段前缀、时长、分段，保留 AI/用户写明的讲次内容。
   带 ref 的任务文案会被 taskText() 重建，原文里明确写的讲次名会丢，这里单独取出来放到紫色高亮位。 */
function aiLessonText(x){
 var s=String((x&&(x.aiText||x.text))||'').trim();
 if(!s)return '';
 s=s.replace(/^(资料\s*[·•]\s*预习|网课|复盘|回看)\s*[·•：:\s]*/,'');
 s=s.replace(/[（(]\s*\d+\s*\/\s*\d+\s*[)）]\s*$/,'');
 s=s.replace(/\s+\d+\s*分(钟)?\s*$/,'');
 s=s.replace(/\s+✓已(看|搞定|回看)\s*$/,'');
 s=s.replace(/^第\s*[0-9零一二三四五六七八九十百]+\s*讲\s*[·•：:\s]*/,'');
 return s.trim();
}
/* 讲次日期：优先课表上录的该讲日期，没有就退回任务当天 */
function lessonDateText(x,c,lesson){
 var ls=(c&&c.lessons||[]).find(function(y){return num(y.no)===lesson});
 var d=ls&&String(ls.date||'').trim();
 if(!d&&x&&x.date)d=cnDate(x.date);
 return d||'';
}
/* 这一讲在紫色高亮位的展示：「日期 · 讲次名称」 */
function lessonHiText(x,c,lesson){
 var n=aiLessonText(x),d=lessonDateText(x,c,lesson);
 if(n&&d)return d+' · '+n;
 return n||d||'';
}
/* 课表上的讲次日期 + 讲次标题，一并带进任务文案，照着就能找到是哪一讲 */
function lessonTag(c,lesson){
 var ls=(c.lessons||[]).find(function(y){return num(y.no)===lesson});if(!ls)return '';
 var d=String(ls.date||'').trim(),n=String(ls.name||'').trim();
 n=n.replace(/^第\s*[0-9零一二三四五六七八九十百]+\s*讲[\s:：·、—-]*/,'');
 var bits=[];if(d)bits.push(d);if(n)bits.push(n);
 return bits.length?('（'+bits.join(' · ')+'）'):'';
}
/* 有 ref 的任务按当前课程/资料名和状态实时生成文案；课程删了就留旧文案 */
function taskText(x){
 var s=String((x&&x.text)||''),r=x&&x.ref;
 if(!r||!r.type)return s;
 /* 网课回看：文案跟着课程名、回看时间点和完成状态实时走 */
 if(r.type==='review'){
  var rc=(ST.courses||[]).find(function(y){return y.id===r.courseId});if(!rc)return s;
  var rr=(rc.reviews||[]).find(function(y){return y.id===r.reviewId});if(!rr)return s;
  return '回看 · '+rc.name+' 第 '+num(r.lesson)+' 讲'+(rr.position?' '+rr.position:'')+'（'+String(rr.reason||'回头再看一遍')+'） '+(num(x.est)||0)+' 分'+(rr.done?' ✓已回看':'');
 }
 if(r.type==='course'){
  var c=(ST.courses||[]).find(function(y){return y.id===r.id});if(!c)return s;
  var lesson=num(r.lesson)||0,done=(c.covered||[]).indexOf(lesson)>=0;
  var ph=normalizePhase(r.phase)||'learn';
  /* 预习在用户口径里=做资料库资料；阶段名保留，同时把「资料 / 网课」摆在开头好一眼区分 */
  var prefix=ph==='preview'?'资料 · 预习':ph==='review'?'复盘':'网课';
  var tail='';   /* v139：阶段前缀已表明身份，不再重复括号说明，避免一长串 */
  var part=r.parts>1?('（'+(r.part||1)+'/'+r.parts+'）'):'';
  var matTail='';
  if(ph==='preview'){
   /* 多篇专题不在标题里逐个铺名字：时间轴只给「哪本书 · 几篇 · 搞定几篇」，
      具体篇目点「看 N 篇」展开，避免一整块花花绿绿看不清。 */
   var mt=previewTopicsOf(x),mnames=[],mdone=0,mseen={};
   mt.forEach(function(t){
    var pm=(ST.materials||[]).find(function(y){return y.id===t.matId});if(!pm)return;
    var pt=(pm.topics||[]).find(function(y){return y.id===t.topicId});if(!pt)return;
    if(!mseen[pm.name]){mseen[pm.name]=1;mnames.push(pm.name)}
    if(pt.status==='已搞定')mdone++;
   });
   var mtxt=mnames.length<=2?mnames.join('、'):(mnames.slice(0,2).join('、')+' 等 '+mnames.length+' 份');
   if(mt.length>1)matTail=' · '+mtxt+' '+mt.length+' 篇（'+mdone+'/'+mt.length+' 已搞定）';
   else if(mt.length===1&&mnames.length)matTail=' · '+mnames[0]+(mdone?' ✓已搞定':'');
  }
  return prefix+' · '+c.name+' 第 '+lesson+' 讲'+lessonTag(c,lesson)+matTail+' '+(num(x.est)||0)+' 分'+part+(ph==='learn'&&done?' ✓已看':'');
 }
 if(r.type==='material'){
  var m=(ST.materials||[]).find(function(y){return y.id===r.id});if(!m)return s;
  var tp=(m.topics||[]).find(function(y){return y.id===r.topicId});if(!tp)return s;
  var mp=num(r.part)>0&&num(r.parts)>1?('（'+r.part+'/'+r.parts+'）'):'';
  return '资料 · '+m.name+' · '+tp.name+mp+(tp.status==='已搞定'?' ✓已搞定':'');
 }
 return s;
}
/* AI 给的具体时间段：HH:MM → 当天分钟数；格式不对就当没写，交给通用排程兜底 */
function planTimeMin(s){
 var m=String(s||'').match(/^(\d{1,2}):(\d{2})$/);if(!m)return null;
 var h=num(m[1]),mi=num(m[2]);return (h<=23&&mi<=59)?h*60+mi:null;
}
function parseAIPlan(text){
 var t=stripFence(text),o=null;
 try{o=JSON.parse(t)}catch(e){return {error:'JSON 解析失败，请确认 AI 输出的是完整 JSON'}}
 if(!o||o.type!=='kaogong-plan'||!Array.isArray(o.days))return {error:'不是 kaogong-plan 格式（type 或 days 不对）'};
 var days=[];
 o.days.forEach(function(day){
  var date=String(day.date||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
  var tasks=(Array.isArray(day.tasks)?day.tasks:[]).map(function(x){
   var text=String(x.text||'').trim(),ref=normAIRef(x.ref);
   if(!ref)ref=guessRefByText(text);                       // AI 没给 / 给错，也按文案反查补上
   else if(ref.type==='material'&&!ref.topicId){var g=guessRefByText(text);if(g&&g.type==='material')ref.topicId=g.topicId}
   var task={text:text,est:Math.max(5,num(x.est)||20),slot:String(x.slot||''),ref:ref};
   var st=planTimeMin(x.start),en=planTimeMin(x.end);
   if(st!=null){task.timeStart=st;if(en!=null&&en>st)task.timeEnd=en}
   return task;
  }).filter(function(x){return x.text});
  if(tasks.length)days.push({date:date,tasks:tasks.slice(0,20)});
 });
 if(!days.length)return {error:'没有解析到有效的日期和任务'};
 return {days:days.slice(0,120)};
}
function importAIPlan(days,mode){
 mode=mode||'merge';
 var added=0,skipped=0,linked=0,updated=0,planned=0,planId='ai-'+uid();
 days.forEach(function(day){
  var byKey={},byText={};
  ST.tasks.forEach(function(x){
   if(x.date!==day.date)return;
   var k=taskDedupeKey(x);if(k)byKey[k]=x;
   /* 老任务没 ref 时按文案推断一个，才能和 AI 重生成的新任务对上（文案变了也能匹配） */
   var r=x.ref||guessRefByText(x.text);
   if(r){var rk=taskDedupeKey({date:x.date,text:x.text,ref:r});if(!byKey[rk])byKey[rk]=x}
   var tk=String(x.text||'').replace(/\s+/g,'').trim();if(tk&&!byText[tk])byText[tk]=x;
  });
  day.tasks.forEach(function(t){
   planned++;
   var ref=t.ref||null,k=taskDedupeKey({date:day.date,text:t.text,ref:ref});
   var tkNew=String(t.text||'').replace(/\s+/g,'').trim();
   var hit=byKey[k];
   /* 老任务没 ref、AI 新任务带 ref 时，单看引用键匹配不上；同文案且对方没引用（或引用相同）也认作同一条，
      否则重导会复制出一条新任务，旧任务还占着原来的时间，看起来像「删了固定时段也填不进去」。 */
   if(!hit){var bt=byText[tkNew];if(bt&&(!ref||!bt.ref||taskDedupeKey(bt)===k))hit=bt}
   if(hit){
    var filled=false;
    if(ref&&!hit.ref){hit.ref=ref;hit.text=taskText(hit);linked++;filled=true}
    if(mode==='refs'){if(!filled)skipped++}
    else if(t.timeStart!=null&&hit.timeStart!==t.timeStart){
     /* 重新导入计划时同步 AI 给的新时间：否则删掉固定时段后重导，旧任务时间仍旧、新时段一直空着 */
     hit.timeStart=t.timeStart;
     if(t.timeEnd!=null)hit.timeEnd=t.timeEnd;else delete hit.timeEnd;
     hit.text=t.text;hit.aiText=t.text;hit.est=t.est;updated++;
    }
    else if(!filled)skipped++;
    return;
   }
   if(mode==='refs'){skipped++;return}                      // 只补引用：不新增、不清空
   var o={id:uid(),date:day.date,text:t.text,aiText:t.text,est:t.est,done:false,createdAt:Date.now(),source:'AI计划',planId:planId,slot:t.slot};
   if(t.timeStart!=null)o.timeStart=t.timeStart;
   if(t.timeEnd!=null)o.timeEnd=t.timeEnd;
   if(ref)o.ref=ref;
   ST.tasks.push(o);added++;
   byKey[k]=o;byText[String(t.text||'').replace(/\s+/g,'').trim()]=o;
  });
 });
 save();return {added:added,skipped:skipped,linked:linked,updated:updated,planned:planned,planId:planId};
}
function aiPlanSheet(){
 var h='<h2>导入 AI 备考计划</h2><div class="note blue" style="margin-bottom:10px;">①点"复制提示词"，把你的真实进度一起发给任意 AI（<b>只列已启用、当天生效的固定时段</b>；未启用方案和已删除的时段会写明"完全空闲、可以排任务"，避免 AI 继续避让；课程/资料带身份证，预习=做资料库资料（可带多篇专题 id，打卡后一起联动资料库打勾；课表与资料支持 1 对多 / 多对多，具体哪课做哪几篇由你和 AI 说好）、网课=听课，拆成 1/2、2/2 两段也会写清）；②把 AI 输出的 JSON 粘回来导入。AI 会给每条任务写具体起止时间，导入后严格排在你写的时间段里（只避开固定时段）；任务按日期出现在"今日安排/今日任务"，照常打卡、修改比例。</div>';
 h+=promptSummary();
 h+='<button class="btn primary wide" data-act="copy-prompt" data-v="plan" style="margin-bottom:8px">复制 AI 提示词（含我的全部进度）</button>';
 h+='<div class="field" style="margin-top:10px"><label>粘贴 AI 输出的 JSON</label><textarea id="ai-plan-json" style="min-height:150px;font-size:12px" placeholder=\'{"type":"kaogong-plan","version":1,"days":[...]}\'></textarea></div>';
 h+='<div class="field" style="margin-top:10px"><label>导入方式</label>';
 h+='<label style="display:flex;align-items:flex-start;gap:8px;margin:7px 0;cursor:pointer"><input type="radio" name="ai-import-mode" value="merge" checked style="width:auto;margin-top:3px"><span><b>增量补充（默认）</b><span class="tiny muted" style="display:block">只加入计划里还没有的新任务；已有任务、打卡、进度一律不动。加课/加资料后重生成，选这个。</span></span></label>';
 h+='<label style="display:flex;align-items:flex-start;gap:8px;margin:7px 0;cursor:pointer"><input type="radio" name="ai-import-mode" value="replace" style="width:auto;margin-top:3px"><span><b>整份替换</b><span class="tiny muted" style="display:block">先清掉全部旧任务再写入新计划。打卡历史仍在，但旧任务会消失；只有从头重排时才用。</span></span></label>';
 h+='<label style="display:flex;align-items:flex-start;gap:8px;margin:7px 0;cursor:pointer"><input type="radio" name="ai-import-mode" value="refs" style="width:auto;margin-top:3px"><span><b>只补引用（进度解耦）</b><span class="tiny muted" style="display:block">不新增也不清空，只给同日期同文案的旧任务补上课程/资料引用，并按当前进度刷新文案。老计划也能跟上改名和新讲次。</span></span></label>';
 h+='</div>';
 h+='<button class="btn wide" data-act="ai-plan-apply">解析并导入</button>';
 h+='<details style="margin-top:10px"><summary class="tiny muted">查看提示词全文</summary><textarea readonly style="min-height:240px;font-size:11px;width:100%;margin-top:6px">'+esc(appendNeeds(buildPlanPrompt()))+'</textarea></details>';
 showSheet(h);
}
function aiPlanApply(){
 var txt=document.getElementById('ai-plan-json').value;
 var res=parseAIPlan(txt);if(res.error){toast(res.error);return}
 var sel=document.querySelector('input[name="ai-import-mode"]:checked');
 var mode=sel?sel.value:'merge',cleared=0;
 if(mode==='replace'){
  cleared=ST.tasks.length;
  ST.tasks=[];  /* 只清任务列表；打卡历史 taskDone、背诵、错题、资料都不动 */
 }
 var out=importAIPlan(res.days,mode);
 hideSheet();go('work');
 var msg=mode==='refs'
  ?('已补引用 '+out.linked+' 项'+(out.skipped?'，跳过 '+out.skipped+' 项':''))
  :('导入 '+out.added+' 项计划任务'+(cleared?'，已清空 '+cleared+' 项旧任务':'')+(out.updated?'，按 AI 更新 '+out.updated+' 项时间':'')+(out.skipped?'，跳过 '+out.skipped+' 条重复':''));
 toast(msg);
}
/* ===== AI 导入前需求卡：一次填写，所有提示词共用 ===== */
function aiNeedsText(){
 var n=ST.aiNeeds||{},lines=[];
 if(String(n.daily||'').trim())lines.push('- 每天可投入学习时长：'+String(n.daily).trim());
 if(String(n.focus||'').trim())lines.push('- 我特别想加强 / 优先安排的：'+String(n.focus).trim());
 if(String(n.rest||'').trim())lines.push('- 休息安排（重要，必须遵守）：'+String(n.rest).trim());
 if(String(n.extra||'').trim())lines.push('- 其它补充要求：'+String(n.extra).trim());
 if(!lines.length)return '';
 return ['',
  '========================',
  '=== 我的个人情况与安排要求（请综合判断，结合上面我的真实进度灵活安排，不要生搬硬套）===',
  '1. 请把我当成一个真实的人来排计划：结合上面的进度、薄弱项和固定时段来安排，写清楚每天具体做什么。',
  '2. 不要把时间排得太满、太紧凑。学习和任务之间要留出休息和缓冲；每天的总量控制在我能坚持的程度，宁可少而稳，不要多而崩。',
  '3. 休息时间的长短和怎么安排，以我下面写的「休息安排」为准；如果没写，就默认每学习 50 分钟休息 10 分钟、中午留足午休、每天留一段完全不安排的空档。',
  '4. 固定时段（睡觉、吃饭等）不要排学习任务。'
 ].concat(lines).join('\n');
}
function withModuleNames(s){return String(s||'').replace(/只能从这几个里选：[^。]+。/g,'只能从这几个里选：'+modulePromptNames()+'。')}
function appendNeeds(s){s=withModuleNames(s);var add=aiNeedsText();return add?s+'\n'+add:s}
/* 提示词纳入内容自检：一眼看清这次复制会带上哪些真实数据及数量 */
function promptSummary(){
 var schemes=(ST.scheduleSchemes||[]).filter(function(x){return (x.fixed||[]).length});
 var fxCnt=schemes.reduce(function(a,x){return a+x.fixed.length},0);
 /* 不统计错题/知识点条数：用户真正在乎的是背诵时段到点推送，数量既不准也没意义 */
 var rpCnt=(ST.recitePlans||[]).filter(function(p){return p.enabled!==false}).length;
 var weak=planWeakMods().length;
 var n=ST.aiNeeds||{},needCnt=['daily','focus','rest','extra'].filter(function(k){return String(n[k]||'').trim()}).length;
 var parts=[
  '课程 '+(ST.courses||[]).length+' 门',
  '资料 '+(ST.materials||[]).length+' 份',
  '里程碑 '+(ST.milestones||[]).length+' 项',
  '背诵时段 '+rpCnt+' 段（固定学习）',
  '固定时段 '+fxCnt+' 段/'+schemes.length+' 方案',
  '薄弱模块 '+weak+' 个',
  '个人要求 '+needCnt+' 项'
 ];
 return '<div class="note teal" style="line-height:1.7;margin-bottom:10px;"><b>本次提示词已自动纳入你的真实数据（改动会实时同步）</b><br>'+parts.join(' · ')+'</div>';
}
function promptText(v){var base=v==='affairs'?PROMPT_AFFAIRS:v==='materials'?PROMPT_MATERIALS:v==='courses'?PROMPT_COURSES:v==='plan'?buildPlanPrompt():v==='both'?PROMPT_WORDS+'\n\n========================\n\n'+PROMPT_AFFAIRS:PROMPT_WORDS;return appendNeeds(base)}
/* 导入前先问需求：next 是确认后要打开的面板 act；选择器类 kind 走 aiImportKindSheet */
var AI_NEEDS_NEXT={plan:'aiPlanSheet',tasks:'aiImportSheet',fixed:'fixedAiSheet',materials:'aiImportKindSheet:materials',courses:'aiImportKindSheet:courses',prompts:'openPromptSheet',words:'wordImportSheet',affairs:'affairImportSheet'};
function aiNeedsSheet(next){
 var n=ST.aiNeeds||{},label={plan:'AI 备考计划',tasks:'AI 今日任务',fixed:'AI 固定时间',materials:'AI 资料库',courses:'AI 网课进度',prompts:'AI 提示词',words:'AI 词表',affairs:'AI 时政考点'}[next]||'AI';
 var h='<h2>导入前 · 说说你的需求</h2>';
 h+='<div class="note blue" style="margin-bottom:12px;line-height:1.7">接下来要生成「'+esc(label)+'」的提示词。先花 10 秒填一下你的个人需求，我会写进提示词，让 AI 结合你的真实进度来综合判断、灵活安排——尤其是休息，避免排得太满。<br><span class="tiny muted">（一次填写，之后各入口都会自动带上；随时可在提示词面板里改）</span></div>';
 h+='<div class="field"><label>每天大概能投入多久学习？（如：2.5 小时 / 工作日 1 小时、周末 4 小时）</label><textarea id="an-daily" style="min-height:52px" placeholder="如：平时每天 2 小时，周末 4 小时">'+esc(n.daily||'')+'</textarea></div>';
 h+='<div class="field"><label>特别想加强 / 优先安排的？（如：资料分析提速、申论大作文）</label><textarea id="an-focus" style="min-height:52px" placeholder="如：资料分析提速、申论大作文，常识每天少量保持">'+esc(n.focus||'')+'</textarea></div>';
 h+='<div class="field"><label>休息怎么安排？（这段最关键，直接告诉 AI 别排太满）</label><textarea id="an-rest" style="min-height:64px" placeholder="如：每学 50 分钟休息 10 分钟；中午午休 1 小时；晚上 21:30 后不学；每周日整天休息">'+esc(n.rest||'')+'</textarea></div>';
 h+='<div class="field"><label>其它补充要求（可选）</label><textarea id="an-extra" style="min-height:48px" placeholder="如：任务别超过 5 项 / 留 30 分钟机动时间应对加班">'+esc(n.extra||'')+'</textarea></div>';
 h+='<button class="btn primary wide" data-act="ai-needs-go" data-v="'+esc(next)+'" style="margin-top:6px">保存并生成提示词 →</button>';
 h+='<button class="btn wide" data-act="ai-needs-skip" data-v="'+esc(next)+'" style="margin-top:8px">跳过，直接打开</button>';
 showSheet(h);
}
function saveAiNeeds(){
 ST.aiNeeds={daily:(document.getElementById('an-daily')||{}).value||'',focus:(document.getElementById('an-focus')||{}).value||'',rest:(document.getElementById('an-rest')||{}).value||'',extra:(document.getElementById('an-extra')||{}).value||''};
 save();
}
function goAfterNeeds(next){
 var spec=AI_NEEDS_NEXT[next]||'openPromptSheet';
 if(spec.indexOf('aiImportKindSheet:')===0)aiImportKindSheet(spec.split(':')[1]);
 else if(typeof window[spec]==='function')window[spec]();
 else openPromptSheet();
}
function openPromptSheet(){
 var h='<h2>让 AI 生成词表 / 考点</h2><div class="note blue" style="margin-bottom:10px;">复制下面任意一段，发给任意 AI，把你的词语清单或时政材料粘在末尾。AI 输出的 JSON 可直接在 APP 导入入口「粘贴文本」导入。</div>';
 h+='<div class="grid2" style="margin-bottom:10px"><button class="btn sm" data-act="copy-prompt" data-v="words">复制词表提示词</button><button class="btn sm" data-act="copy-prompt" data-v="affairs">复制考点提示词</button></div>';
 h+='<div class="grid2" style="margin-bottom:10px"><button class="btn sm" data-act="copy-prompt" data-v="materials">复制资料库提示词</button><button class="btn sm" data-act="copy-prompt" data-v="courses">复制网课进度提示词</button></div>';
 h+='<button class="btn wide" data-act="copy-prompt" data-v="plan" style="margin-bottom:10px">复制备考计划提示词（含我的全部进度）</button>';
 h+='<button class="btn wide" data-act="edit-ai-needs" data-v="prompts" style="margin-bottom:10px">✎ 我的个人需求 / 休息安排（所有提示词共用，点此修改）</button>';
 h+=promptSummary();
 h+='<div class="field"><label>① 逻辑填空词表（点框可长按复制）</label><textarea id="pt-words" readonly style="min-height:210px;font-size:11px;line-height:1.5">'+esc(promptText('words'))+'</textarea></div>';
 h+='<div class="field"><label>② 常识时政考点</label><textarea id="pt-affairs" readonly style="min-height:210px;font-size:11px;line-height:1.5">'+esc(promptText('affairs'))+'</textarea></div>';
 h+='<div class="field"><label>③ 资料库专题清单</label><textarea id="pt-materials" readonly style="min-height:210px;font-size:11px;line-height:1.5">'+esc(promptText('materials'))+'</textarea></div>';
 h+='<div class="field"><label>④ 网课进度</label><textarea id="pt-courses" readonly style="min-height:210px;font-size:11px;line-height:1.5">'+esc(promptText('courses'))+'</textarea></div>';
 h+='<div class="tiny muted" style="margin-bottom:8px;">字段格式、CSV 表头、去重规则见项目里的「导入格式规范.md」。导入功能在批次 2 上线，提示词先存着随时用。</div>';
 h+='<button class="btn wide" data-act="sheet-close">关闭</button>';
 showSheet(h);
}
function copyPrompt(v,txt){
 var s=txt||promptText(v);
 function fallback(){var ta=document.createElement('textarea');ta.value=s;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('提示词已复制')}catch(e){toast('复制失败，请长按文本框手动复制')}document.body.removeChild(ta)}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(function(){toast('提示词已复制')}).catch(fallback)}else fallback();
}
function toast(msg){var t=document.getElementById('toast');t.textContent=msg;t.className='toast on';clearTimeout(t._t);t._t=setTimeout(function(){t.className='toast'},1900)}
function showSheet(html,wide){var s=document.getElementById('sheet');s.innerHTML=html;s.classList.toggle('wide',!!wide);s.classList.add('on');document.getElementById('mask').classList.add('on')}
function hideSheet(){try{closeSubSheet(true)}catch(e){}if(UI.timer&&UI.timer.interval){clearInterval(UI.timer.interval);UI.timer.interval=null}studyTimerCancel();document.getElementById('sheet').classList.remove('on');document.getElementById('sheet').classList.remove('wide');document.getElementById('mask').classList.remove('on')}

/* ===== v182 PDF 导出进度浮层：阶段 + 百分比 + 第几页 + 已用/预计剩余 =====
   逐页绘制是同步重活，期间不更新界面；在每页之间显式推进进度，用户才知道没卡死。 */
function pdfProgDur(sec){
 sec=Math.max(0,Math.round(sec||0));
 if(sec<60)return sec+' 秒';
 return Math.floor(sec/60)+' 分 '+String(sec%60).padStart(2,'0')+' 秒';
}
function pdfProgShow(pct,stage,detail){
 var box=document.getElementById('pdfprog');
 if(!box){
  box=document.createElement('div');box.id='pdfprog';box.className='pdfprog';
  box.innerHTML='<div class="pdfprog-card"><div class="pdfprog-top"><strong>正在导出 PDF</strong><b>0%</b></div><div class="pdfprog-stage">准备中…</div><div class="pdfprog-track"><div class="pdfprog-fill"></div></div><div class="pdfprog-meta"><span class="pdfprog-detail">正在准备组件</span><span class="pdfprog-time">已用 0 秒</span></div></div>';
  document.body.appendChild(box);box._t0=Date.now();
 }
 pct=Math.max(0,Math.min(100,Math.round(Number(pct)||0)));
 box.querySelector('.pdfprog-top b').textContent=pct+'%';
 box.querySelector('.pdfprog-fill').style.width=pct+'%';
 if(stage)box.querySelector('.pdfprog-stage').textContent=stage;
 if(detail)box.querySelector('.pdfprog-detail').textContent=detail;
 var sec=(Date.now()-box._t0)/1000,txt='已用 '+pdfProgDur(sec);
 if(pct>=3&&pct<100){var left=sec*(100-pct)/pct;if(left>=1)txt+=' · 预计还需 '+pdfProgDur(left)}
 box.querySelector('.pdfprog-time').textContent=txt;
 box.classList.add('on');
}
function pdfProgHide(){var box=document.getElementById('pdfprog');if(box)box.classList.remove('on')}

/* ===== 全屏看大图：长条截图默认按宽度铺满，可双指/按钮缩放 ===== */
var IV={z:1,mode:'width',rot:0,d1:0,z1:0,lastTap:0,full:false};
function ivLayout(){
 var v=document.getElementById('imgv');if(!v||!v.classList.contains('on'))return;
 var im=document.getElementById('ivimg'),st=document.getElementById('ivstage'),wr=document.getElementById('ivwrap');
 if(!im||!st||!wr)return;
 var nw=im.naturalWidth||im.width||1,nh=im.naturalHeight||im.height||1;
 var aw=Math.max(80,st.clientWidth-10),ah=Math.max(80,st.clientHeight-10);
 var base=IV.mode==='width'?aw:Math.min(nw,aw,ah*nw/nh);
 var bw=base,bh=base*nh/nw;
 im.style.width=bw+'px';im.style.height=bh+'px';
 if(IV.rot){
  im.style.position='absolute';im.style.left='50%';im.style.top='50%';im.style.marginLeft=(-bw/2)+'px';im.style.marginTop=(-bh/2)+'px';
  im.style.transformOrigin='center center';im.style.transform='rotate(90deg) scale('+IV.z+')';
  wr.style.width=Math.round(bh*IV.z)+'px';wr.style.height=Math.round(bw*IV.z)+'px';
 }else{
  im.style.position='relative';im.style.left='';im.style.top='';im.style.marginLeft='';im.style.marginTop='';
  im.style.transformOrigin='top left';im.style.transform='scale('+IV.z+')';
  wr.style.width=Math.round(bw*IV.z)+'px';wr.style.height=Math.round(bh*IV.z)+'px';
 }
 var mw=document.getElementById('iv-mw'),ms=document.getElementById('iv-ms');
 if(mw)mw.classList.toggle('on',IV.mode==='width');if(ms)ms.classList.toggle('on',IV.mode==='screen');
}
function openImgViewer(src,mode){
 if(!src)return;IV.z=1;IV.mode=mode||'width';IV.rot=0;
 var im=document.getElementById('ivimg');im.onload=ivLayout;im.src=src;
 var v=document.getElementById('imgv');v.classList.add('on');
 var st=document.getElementById('ivstage');st.scrollTop=0;st.scrollLeft=0;
 var rb=document.getElementById('iv-rot');if(rb)rb.textContent='↻ 横屏';
 ivLayout();
}
function closeImgViewer(){
 var v=document.getElementById('imgv');if(v)v.classList.remove('on');
 var im=document.getElementById('ivimg');if(im)im.removeAttribute('src');
 IV.rot=0;
 try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen()}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
}
function ivSetMode(m){IV.mode=m;IV.z=1;var st=document.getElementById('ivstage');st.scrollTop=0;st.scrollLeft=0;ivLayout()}
/* 点「横屏」：直接把图片转 90°。看图器本身已是全屏覆盖层，不再调用系统全屏，
   避免 iOS 弹出「如需退出全屏模式，请从顶部拖动…」的系统提示挡住画面。 */
function ivRotateImage(){
 IV.rot=IV.rot?0:90;
 var rb=document.getElementById('iv-rot');if(rb)rb.textContent=IV.rot?'↺ 转回':'↻ 横屏';
 var st=document.getElementById('ivstage');st.scrollTop=0;st.scrollLeft=0;ivLayout();
 toast(IV.rot?'图片已旋转 90°，上下拖动看全文':'已转回正向');
}
function ivLandscape(){ivRotateImage()}
function ivSetZoom(z){IV.z=Math.max(.5,Math.min(5,z));var st=document.getElementById('ivstage'),cx=st.scrollLeft+st.clientWidth/2,cy=st.scrollTop+st.clientHeight/2;ivLayout();st.scrollLeft=Math.max(0,cx-st.clientWidth/2);st.scrollTop=Math.max(0,cy-st.clientHeight/2)}
function initImgViewer(){
 var st=document.getElementById('ivstage');if(!st)return;
 st.addEventListener('touchstart',function(e){if(e.touches.length===2){var a=e.touches[0],b=e.touches[1];IV.d1=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);IV.z1=IV.z}},{passive:true});
 st.addEventListener('touchmove',function(e){if(e.touches.length===2&&IV.d1>0){var a=e.touches[0],b=e.touches[1],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);ivSetZoom(IV.z1*d/IV.d1);e.preventDefault()}},{passive:false});
 st.addEventListener('touchend',function(e){if(e.touches.length<2)IV.d1=0},{passive:true});
 st.addEventListener('click',function(e){if(e.target.id!=='ivimg')return;var t=Date.now();if(t-IV.lastTap<320){ivSetZoom(IV.z>1.2?1:2.5);IV.lastTap=0}else IV.lastTap=t});
 window.addEventListener('resize',ivLayout);window.addEventListener('orientationchange',function(){setTimeout(ivLayout,250)});
}
function confirmBox(msg,cb){showSheet('<h2>请确认</h2><div class="note" style="margin-bottom:14px">'+esc(msg)+'</div><button class="btn danger wide" data-act="confirm-yes">确认</button><button class="btn wide" data-act="sheet-close">取消</button>');document.getElementById('sheet')._cb=cb}
function go(tab){
 /* 切页签先关掉残留浮层并重置批量/打标签状态：否则在工作台打开的「批量打标签·资料」会盖在知识库页上，
    且 UI.batchMode='add' 会让「批量移动来源」误渲染成资料打标签面板。 */
 try{hideSheet()}catch(e){}
 if(UI.batchMode&&UI.batchMode!=='note'&&UI.batchMode!=='mistake'){UI.batchMode=false;UI.batchPick={};UI.batchSel={}}
 if(tab!=='notes'&&UI.mmFull){UI.mmFull=false;try{applyMindFull()}catch(e){}}
 if(tab!=='add')UI.addMode='paper';
 UI.tab=tab;document.querySelectorAll('.page').forEach(function(el){el.classList.remove('on')});document.getElementById('page-'+tab).classList.add('on');renderNav();render();try{window.scrollTo(0,0)}catch(e){}
 sbPushRecent('tab',tab);renderSidebar();if(window.innerWidth<=820)toggleSidebar(false);
 if(tab==='work'&&!UI.recitePrompted){UI.recitePrompted=true;var pn=ST.milestones.reduce(function(a,ms){return a+reciteQueue(ms).need},0);if(pn)setTimeout(function(){showSheet('<h2>今天还有 '+pn+' 项背诵</h2><div class="note" style="margin-bottom:12px;">已按「到期 + 薄弱优先 + 跨模块打散」挑好具体错题和知识点，点进去就能背。</div><button class="btn primary wide" data-act="go-recite">开始背诵</button><button class="btn wide" data-act="sheet-close">稍后再说</button>')},120)}}
function renderNav(){
 var items=[['work','工作台','M3 10.5 12 3l9 7.5V21H3z'],['add','记卷','M12 5v14M5 12h14'],['analysis','分析','M4 20V10M10 20V4M16 20v-7M22 20H2'],['mistakes','错题','M6 3h9l4 4v14H6zM15 3v5h4M9 12h7M9 16h7'],['recite','背诵','M4 4h7v16H4zM13 4h7v16h-7zM6 8h3M15 8h3'],['notes','知识','M4 5h16v14H4zM8 9h8M8 13h6'],['me','我的','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6 8-6s8 2 8 6']];
 document.getElementById('nav').innerHTML=items.map(function(it){return '<button class="'+(UI.tab===it[0]?'on':'')+'" data-tab="'+it[0]+'"><svg viewBox="0 0 24 24"><path d="'+it[2]+'"/></svg>'+it[1]+'</button>'}).join('');
}
function render(){({work:renderWork,game:renderGame,add:renderAdd,exam:renderExam,analysis:renderAnalysis,mistakes:renderMistakes,recite:renderRecite,notes:renderNotes,me:renderMe}[UI.tab]||function(){})()}

function idbOpen(){return new Promise(function(res,rej){
 if(!window.indexedDB){rej(new Error('当前环境不支持本地存储，请通过 http/https 打开页面'));return}
 var done=false,t=setTimeout(function(){if(!done){done=true;rej(new Error('本地存储打开超时，本地文件预览可能禁用了存储'))}},3000),r;
 try{r=indexedDB.open('tjfp-img',1)}catch(err){clearTimeout(t);rej(new Error('本地存储不可用：'+((err&&err.message)||'请通过 http/https 打开')));return}
 r.onupgradeneeded=function(){try{r.result.createObjectStore('imgs')}catch(e){}};
 r.onblocked=function(){clearTimeout(t);if(!done){done=true;rej(new Error('本地存储被其他页面占用，请关闭重复页面后重试'))}};
 r.onsuccess=function(){clearTimeout(t);if(!done){done=true;res(r.result)}};
 r.onerror=function(){clearTimeout(t);if(!done){done=true;rej(r.error||new Error('本地存储打开失败'))}};
})}
function idbPut(k,v){return idbOpen().then(function(db){return new Promise(function(res,rej){var tx=db.transaction('imgs','readwrite');tx.objectStore('imgs').put(v,k);tx.oncomplete=function(){res()};tx.onerror=function(){rej(tx.error)};tx.onabort=function(){rej(tx.error||new Error('存储中断'))}})})}
function idbGet(k){return idbOpen().then(function(db){return new Promise(function(res,rej){var tx=db.transaction('imgs','readonly'),q=tx.objectStore('imgs').get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})})}
var AUDIO_CHUNK=2*1024*1024;
function idbPutAudio(key,blob,onProgress){
 var n=Math.ceil(blob.size/AUDIO_CHUNK),i=0;
 var meta={name:blob.name||'',size:blob.size,type:blob.type||'audio/mpeg',n:n,at:Date.now()};
 function next(){
  if(i>=n)return idbPut(key+'-meta',meta).then(function(){return meta});
  var idx=i++;
  return idbPut(key+'-chunk-'+idx,blob.slice(idx*AUDIO_CHUNK,Math.min((idx+1)*AUDIO_CHUNK,blob.size))).then(function(){
   if(onProgress)onProgress(idx+1,n);return next();
  });
 }
 return next();
}
function idbGetAudio(key){
 return idbGet(key+'-meta').then(function(meta){
  if(!meta)return null;var parts=[],i=0;
  function next(){
   if(i>=meta.n)return Promise.resolve(new Blob(parts,{type:meta.type}));
   var idx=i++;return idbGet(key+'-chunk-'+idx).then(function(part){parts[idx]=part;return next()});
  }
  return next();
 });
}
function idbDelAudio(key){
 return idbGet(key+'-meta').then(function(meta){
  if(!meta)return;var i=0;
  function next(){
   if(i>=meta.n)return idbDel(key+'-meta');var idx=i++;
   return idbDel(key+'-chunk-'+idx).then(function(){return next()});
  }
  return next();
 }).catch(function(){});
}
function idbDel(k){return idbOpen().then(function(db){return new Promise(function(res){var tx=db.transaction('imgs','readwrite');tx.objectStore('imgs').delete(k);tx.oncomplete=function(){res()};tx.onerror=function(){res()};tx.onabort=function(){res()}})})}
function idbAll(){return idbOpen().then(function(db){return new Promise(function(res){var tx=db.transaction('imgs','readonly'),s=tx.objectStore('imgs'),out={};s.openCursor().onsuccess=function(e){var c=e.target.result;if(c){out[c.key]=c.value;c.continue()}else res(out)}})})}

function weekday(d){var w=new Date(d+'T00:00:00').getDay();return w===0?7:w}
function habitDueOn(h,d){if(h.type==='daily')return true;if(h.type==='weekly')return (h.values||[]).indexOf(weekday(d))>=0;if(h.type==='monthly')return (h.values||[]).indexOf(new Date(d+'T00:00:00').getDate())>=0;return false}
/* ===== v106 时段为主 + 艾宾浩斯退居排序 + 新旧 1:2 =====
   背诵时段规划决定「今天背几项」（见 flashLimit/noteLimit）；艾宾浩斯保留为「先背谁、背完隔几天再见」：
   逾期越久/错得越多/上次没过关 → 越优先；「到期」只作旧内容内部的加权，不再是今天推不推的开关，也不再滚「顺延雪球」。
   新内容=还没背过(reps=0 且无 rounds)，旧内容=背过；时段总量按 1:2 分给新/旧，不满一份的给新(ceil)。 */
function isNewItem(o){return !(o&&(((o.srs&&o.srs.reps)||0)>0||((o.rounds||[]).length>0)))}
/* ===== v191 复习排期防「复习高利贷」=====
   旧问题：due 过期项永远留在待背池，逾期权重 over*2 无封顶 → 断更几天后再打开，
   越老的题分数越高、永远霸占前排，待背池数字只增不减，心理上像还不清的债。
   新机制（可用设置关）：
   ① 逾期分封顶 OVER_CAP 天：断更 30 天和 7 天同分，老题不再无限加权。
   ② 每日软上限 SRS_DAY_CAP：到期项按「压缩顺延」摊到未来几天 —— 超过软上限的部分，
      每天最多顺延 DAY_CAP 项，避免一次全压到今天（也不改 srs 记录，只调展示用的 due）。
   ③ 若开了「断更自动重排」，超过 GRACE 天没打开后，把过期 due 一次性摊到未来，
      断更回来看到的不是一堆红字，而是按上限排好的队列。 */
var SRS_OVER_CAP=7,SRS_DAY_CAP=5,SRS_GRACE_DAYS=3;
function srsAntiEnabled(){return (ST.settings||{}).srsAnti!==false}
function overdueDays(o,t){var d=(o.srs&&o.srs.due)||o.due||t;return d<t?Math.max(0,dayDiff(d,t)):0}
function reciteScore(o,type,d,t){
 var late=d<=t,over=Math.min(Math.max(0,dayDiff(d,t)),SRS_OVER_CAP),lap=(o.srs&&o.srs.lapses)||0,rep=(o.srs&&o.srs.reps)||0;
 var extra=type==='note'?((o.links||[]).length?1:0):((o.reasons&&o.reasons.length>1)?3:0);
 return (late?100+over*2:0)+lap*8+(rep===0?6:0)+extra+ratingBoost(o);
}
/* v191：断更回来时把「过期due」一次性摊到未来，避免一堆红字 + 数字越滚越大。
   只在距上次打开 ≥ GRACE 天时触发一次（记 lastOpen，避免同一天重复）。
   做法：按逾期分排序，前 DAY_CAP 项留今天，其余每天 DAY_CAP 项顺延到未来，
   并把顺延后的 due 写回 srs（interval/reps/lapses/rounds 全部不动，不丢复习历史）。 */
function maybeRebaseOverdue(){
 if(!srsAntiEnabled())return 0;
 var t=today(),last=ST.srsLastOpen||'';
 if(last&&dayDiff(last,t)<SRS_GRACE_DAYS)return 0;
 var moved=0;
 [['mistake',ST.mistakes||[]],['note',ST.notes||[]]].forEach(function(pair){
  var kind=pair[0],list=pair[1].filter(function(o){return overdueDays(o,t)>0});
  if(list.length<=SRS_DAY_CAP)return;
  list.sort(function(a,b){return reciteScore(b,kind,(b.srs&&b.srs.due)||b.due||t,t)-reciteScore(a,kind,(a.srs&&a.srs.due)||a.due||t,t)});
  list.forEach(function(o,i){
   var day=Math.floor(i/SRS_DAY_CAP);
   o.srs=o.srs||{};o.srs.due=addDays(t,day);o.due=o.srs.due;
   if(day){o.srs.rebased=o.srs.rebased||0;o.srs.rebased++;moved++;}
  });
 });
 ST.srsLastOpen=t;
 if(moved)save();
 return moved;
}
/* v191：今天真正到期的项数（due<=today），用于「今天到期 X 道」的温和提示，
   替代过去只显示「待背池还有 N 道」造成的还债感。 */
function dueTodayCount(kind){
 var t=today(),n=0;
 var list=kind==='note'?(ST.notes||[]):(ST.mistakes||[]);
 list.forEach(function(o){var d=(o.srs&&o.srs.due)||o.due||t;if(d<=t)n++});
 return n;
}
/* 统一待背池：全部未背完的项（不再只拿到期的），排除今天已完成/今天跳过，带新旧标记与优先级分数 */
function recitePool(kind){
 var t=today(),dk=doneKey(t),sk=reciteSkips(),cands=[];
 if(kind!=='note')ST.mistakes.forEach(function(m){
  if(m.cardLinked)return; /* v253：已卡片化的错题由闪卡替代推送，原题保留在错题库作证据，不重复背 */
  var d=(m.srs&&m.srs.due)||m.due||t;
  cands.push({type:'mistake',id:m.id,key:'r'+m.id,m:m,title:(m.qNo?'第'+m.qNo+'题':'错题')+(m.sourceName?' · '+m.sourceName:''),sub:m.sourceName||'',module:m.module||'未分模块',date:d,due:d,score:reciteScore(m,'mistake',d,t),isNew:isNewItem(m)});
 });
 if(kind!=='mistake')ST.notes.forEach(function(n){
  if(n.cardReplaced)return; /* v253：被闪卡替代的原知识点不重复推 */
  var d=(n.srs&&n.srs.due)||n.due||t;
  cands.push({type:'note',id:n.id,key:'n'+n.id,n:n,title:n.term||'知识点',sub:n.module||'',module:n.module||'未分模块',date:d,due:d,score:reciteScore(n,'note',d,t),isNew:isNewItem(n)});
 });
 cands=cands.filter(function(x){return !dk[x.key]&&!sk[x.key]});
 return interleaveByModule(cands,function(x){return x.module});
}
/* 按 1:2 取新/旧：新=ceil(总量/3)，旧=总量-新；一类不够由另一类补足；最后新1旧2交错，节奏自然 */
function mixNewOld(pool,lim){
 lim=Math.max(0,Math.round(lim));if(!lim)return[];
 var nw=pool.filter(function(x){return x.isNew}),od=pool.filter(function(x){return !x.isNew});
 var wantNew=Math.min(nw.length,Math.ceil(lim/3)),wantOld=Math.min(od.length,lim-wantNew);
 var out=nw.slice(0,wantNew).concat(od.slice(0,wantOld)),need=lim-out.length;
 if(need>0&&od.length>wantOld){var a=od.slice(wantOld,wantOld+need);out=out.concat(a);need-=a.length}
 if(need>0&&nw.length>wantNew)out=out.concat(nw.slice(wantNew,wantNew+need));
 var nq=out.filter(function(x){return x.isNew}),oq=out.filter(function(x){return !x.isNew}),mix=[];
 while(nq.length||oq.length){if(nq.length)mix.push(nq.shift());for(var i=0;i<2&&oq.length;i++)mix.push(oq.shift())}
 return mix.slice(0,lim);
}
/* 今天已背的数要从推送量里扣掉：设了「背5项」就是今天总共5项，背完不再从待背池补新的 */
function reciteDoneToday(kind){var d=doneKey(today()),p=kind==='mistake'?'r':'n',n=0;Object.keys(d).forEach(function(k){if(k.indexOf(p)===0&&isDone(today(),k))n++});return n}
function flashQueue(){var all=recitePool('mistake'),lim=Math.max(0,flashLimit()-reciteDoneToday('mistake'));return {list:mixNewOld(all,lim),rest:Math.max(0,all.length-lim)}}
/* ===== v95 三档推送：评分档位决定间隔、当天回炉与队列优先级 ===== */
var RATE_META={
 again:{status:'未过关',mistake:'不会做',note:'不会',boost:200,tip:'今天回炉 1 次 · 明天再推'},
 hard:{status:'半掌握',mistake:'会但做错',note:'模糊',boost:100,tip:'隔 1–2 天巩固'},
 good:{status:'过关',mistake:'会了',note:'会了',boost:0,tip:'按阶梯拉长间隔'}
};
function normRating(r){return r==='again'||r==='hard'?r:'good'}
function lastRound(o){var rs=o&&o.rounds;return rs&&rs.length?rs[rs.length-1]:null}
function lastRating(o){
 var r=lastRound(o);if(!r)return '';
 if(r.rating)return normRating(r.rating);
 if(r.status==='未过关')return 'again';if(r.status==='半掌握')return 'hard';
 return 'good';
}
function ratingBoost(o){var r=lastRating(o);return r?(RATE_META[r].boost||0):0}
function pushTip(r){return RATE_META[normRating(r)].tip}
function nextInterval(m,rating){
 var iv=(m.srs&&m.srs.interval)||0,n;rating=normRating(rating);
 if(rating==='again')n=1;                                   /* 未过关：明天必推，今天先回炉 */
 else if(rating==='hard')n=Math.max(2,Math.round(iv*1.5)||2); /* 半掌握：短间隔巩固 */
 else n=Math.max(3,Math.round(iv*2.5)||3);                  /* 过关：正常拉长 */
 return n;
}
/* ===== 学习计时 v84：进入复习项自动开始，评分时停表，耗时写入该轮 round.sec ===== */
var TIMING_FALLBACK={mistake:120,note:65};
function studyHUD(){
 var el=document.getElementById('study-hud');
 if(!el){el=document.createElement('div');el.id='study-hud';el.style.cssText='position:fixed;right:12px;top:calc(9px + env(safe-area-inset-top));z-index:45;display:none;align-items:center;gap:6px;background:rgba(44,44,42,.9);color:#fff;border-radius:16px;padding:4px 5px 4px 10px;font-size:12px;opacity:.92';document.body.appendChild(el)}
 return el;
}
function studyTimerSyncBtn(){var b=document.getElementById('recite-timing-btn');if(b)b.style.visibility=UI.studyTimer?'hidden':'visible'}
/* 底部拇指区秒表刷新（背诵页）；暂停按钮状态同步 */
function reciteBarTick(){
 var t=UI.studyTimer,sec=document.getElementById('rb-sec'),pb=document.getElementById('rb-pause');
 if(sec&&t){var s=Math.floor((t.accMs+(t.running?Date.now()-t.startTs:0))/1000);sec.textContent=pad(Math.floor(s/60))+':'+pad(s%60)}
 if(pb&&t)pb.textContent=t.running?'暂停':'继续';
 if(t)setTimeout(reciteBarTick,300);
}
function studyTimerCancel(){
 if(UI.studyTimer&&UI.studyTimer.interval){clearInterval(UI.studyTimer.interval)}
 UI.studyTimer=null;var el=document.getElementById('study-hud');if(el)el.style.display='none';studyTimerSyncBtn();
}
function studyTimerTick(){
 var t=UI.studyTimer,el=studyHUD();if(!t)return;
 studyTimerSyncBtn();
 var ms=t.accMs+(t.running?Date.now()-t.startTs:0),s=Math.floor(ms/1000);
 el.innerHTML='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 13V9M12 2v2M9 2h6"/></svg><span style="font-variant-numeric:tabular-nums">'+pad(Math.floor(s/60))+':'+pad(s%60)+'</span><button data-act="study-pause" style="background:#444;color:#fff;border:0;border-radius:14px;padding:3px 9px;font-size:11px;font-family:inherit;cursor:pointer">'+(t.running?'暂停':'继续')+'</button>';
 el.style.display=(UI.tab==='recite')?'none':'flex';
}
function studyTimerStart(kind,id){
 var t=UI.studyTimer;
 if(t&&t.kind===kind&&t.id===id&&t.running){studyTimerTick();return}
 studyTimerCancel();
 UI.studyTimer={kind:kind,id:id,startTs:Date.now(),accMs:0,running:true,interval:null};
 UI.studyTimer.interval=setInterval(studyTimerTick,250);
 studyTimerTick();
}
function studyTimerStop(){
 var t=UI.studyTimer;if(!t)return 0;
 var ms=t.accMs+(t.running?Date.now()-t.startTs:0);
 studyTimerCancel();
 return Math.round(ms/1000);
}
/* 显示答案时停表并暂存本次耗时；评分时用暂存值。没点开始计时则为 0（统计会当异常值剔除） */
function studyTimerCapture(){
 var sec=studyTimerStop();
 UI.pendingSec=sec;
 return sec;
}
function studyTimerConsume(){var s=UI.pendingSec||0;UI.pendingSec=0;return s}
/* 题卡上的「开始本题计时」按钮：点一下才开始，显示秒表 */
function studyTimerBeginBtn(kind,id){
 return '<button class="btn wide" data-act="study-begin" data-kind="'+kind+'" data-id="'+esc(id)+'" style="margin-top:10px;background:var(--tealbg);border-color:transparent;color:var(--teal);font-weight:600;">▶ 开始本题计时</button>';
}
function studyTimerToggle(){
 var t=UI.studyTimer;if(!t)return;
 if(t.running){t.accMs+=Date.now()-t.startTs;t.running=false}
 else{t.startTs=Date.now();t.running=true}
 studyTimerTick();
}
/* 固定阈值 + 中位数绝对偏差二次剔除；样本不足用兜底值 */
function timingStats(kind){
 var arr=[];
 (kind==='mistake'?ST.mistakes:ST.notes).forEach(function(o){
  (o.rounds||[]).forEach(function(r){if(r&&typeof r.sec==='number'&&isFinite(r.sec)&&r.sec>0)arr.push(r.sec)})
 });
 var raw=arr.slice(),drop=0;
 arr=arr.filter(function(x){return x>=5&&x<=600});drop=raw.length-arr.length;
 if(arr.length>=5){
  var sorted=arr.slice().sort(function(a,b){return a-b});
  var med=sorted[Math.floor(sorted.length/2)];
  var mads=sorted.map(function(x){return Math.abs(x-med)}).sort(function(a,b){return a-b});
  var mad=mads[Math.floor(mads.length/2)],lim=3*1.4826*mad;
  if(lim>5){var kept=arr.filter(function(x){return Math.abs(x-med)<=lim});drop+=arr.length-kept.length;arr=kept}
 }
 if(!arr.length)return {n:0,typical:TIMING_FALLBACK[kind],lo:0,hi:0,fallback:true,drop:drop,pts:[]};
 var s2=arr.slice().sort(function(a,b){return a-b}),mid=Math.floor(s2.length/2);
 var median=s2.length%2?s2[mid]:Math.round((s2[mid-1]+s2[mid])/2);
 var lo=s2[Math.floor((s2.length-1)*.25)],hi=s2[Math.floor((s2.length-1)*.75)];
 return {n:arr.length,typical:median,lo:lo,hi:hi,fallback:false,drop:drop,pts:arr.slice(-40)};
}
function fmtSec(s){s=Math.round(s);var m=Math.floor(s/60),r=s%60;return m?m+'\u2032'+pad(r)+'\u2033':r+'\u2033'}
function scatterSVG(pts){
 if(!pts.length)return '<div class="tiny muted">还没有耗时记录</div>';
 var w=400,hh=130,pL=30,pB=22,max=Math.max.apply(null,pts)*1.35||10;
 var xs=pts.map(function(_,i){return pL+(w-pL-10)*(pts.length>1?i/(pts.length-1):.5)});
 var ys=pts.map(function(v){return hh-pB-(hh-pB-16)*(v/max)});
 return '<svg viewBox="0 0 '+w+' '+hh+'" width="100%" style="background:#F7F7F3;border-radius:10px">'
  +'<line x1="'+pL+'" y1="'+(hh-pB)+'" x2="'+(w-10)+'" y2="'+(hh-pB)+'" stroke="#E8E8E2"/>'
  +pts.map(function(v,i){return '<circle cx="'+xs[i].toFixed(1)+'" cy="'+ys[i].toFixed(1)+'" r="3.5" fill="#0F6E56"/>'}).join('')
  +'</svg>';
}
function timingSheet(){
 var m=timingStats('mistake'),n=timingStats('note');
 function card(o,label){
  return '<div class="card tight" style="margin-bottom:9px;"><div class="row"><h3>'+label+'</h3><span class="tiny muted">'+(o.fallback?'样本不足 · 用默认值':o.n+' 次样本')+'</span></div>'
   +'<div style="font-size:22px;font-weight:600;margin:6px 0 2px">'+fmtSec(o.typical)+'</div>'
   +'<div class="tiny muted">典型区间 '+(o.n?fmtSec(o.lo)+' – '+fmtSec(o.hi):'—')+' · 剔除 '+o.drop+' 次异常</div>'
   +'<div class="tiny" style="color:var(--muted2);margin-top:7px;line-height:1.5">从进入题目开始计时，点「会了 / 不会」或下方评分自动停表；跳过、关闭不记录。</div></div>';
 }
 var h='<h2>背诵耗时统计</h2><div class="note blue" style="margin-bottom:10px;">每次复习自动计时，只保留落在典型区间内的记录；过短（&lt;5 秒）和过长（&gt;10 分钟）的异常值会被剔除。样本越多，估算越准。</div>';
 h+=card(m,'错题')+card(n,'知识点');
 h+='<div class="tiny muted" style="margin:10px 0 6px;">最近 '+m.pts.length+' 次错题耗时（由下往上为时间先后）</div>'+scatterSVG(m.pts);
 showSheet(h);
}
/* 三档统一评分：间隔 / 当天回炉 / 记录口径一处管，闪卡、知识点、背诵页共用。
   未过关第一次评：到期日留今天、清掉今日完成标记 → 当天回炉 1 次；再评一次才推到明天。 */
function applyRating(type,obj,rating){
 rating=normRating(rating);
 var t=today(),key=(type==='mistake'?'r':'n')+obj.id;
 var tsec=studyTimerConsume(),iv=nextInterval(obj,rating),due=addDays(t,iv);
 var rel=ST.relearning=ST.relearning||{},day=rel[t]=rel[t]||{},n=day[key]||0;
 var willRel=rating==='again'&&n<1;
 if(rating==='again')day[key]=n+1;
 if(willRel){due=t;if(ST.taskDone[t])delete ST.taskDone[t][key]}
 obj.srs=obj.srs||{due:due,interval:iv,reps:0,lapses:0};
 obj.srs.due=due;obj.srs.interval=iv;obj.srs.reps=(obj.srs.reps||0)+1;
 /* 「不会」次数一直往上叠，不清零；满 3 次进「反复不会清单」 */
 var lapsBefore=obj.srs.lapses||0;
 if(rating==='again')obj.srs.lapses=lapsBefore+1;
 var newWeak=rating==='again'&&lapsBefore<3&&obj.srs.lapses>=3;
 obj.rounds=obj.rounds||[];
 obj.rounds.push({date:t,rating:rating,interval:iv,status:RATE_META[rating].status,sec:tsec});
 if(!willRel)doneKey(t)[key]=true;
 return {iv:iv,due:due,relearning:willRel,tip:pushTip(rating),lapses:obj.srs.lapses||0,newWeak:newWeak};
}
function rateFlash(id,rating){
 var m=getMistake(id);if(!m)return;
 var info=applyRating('mistake',m,rating);save();
 var q=UI.flashList||[],wk=info.newWeak?('已不会 '+info.lapses+' 次，进了「反复不会清单」'):'';
 if(info.relearning)q.push({m:m,reheat:true});
 UI.flashIdx++;
 if(UI.flashIdx>=q.length){hideSheet();toast('本轮复盘完成 · '+info.tip+(wk?' · '+wk:''));go('work')}
 else{UI.flashRevealed=false;flashSheet(q[UI.flashIdx].m.id);var msg=q[UI.flashIdx].reheat?'未过关，已回炉到本轮末尾'+(wk?' · '+wk:''):wk;if(msg)toast(msg)}
}
function noteQueue(){var all=recitePool('note'),lim=Math.max(0,noteLimit()-reciteDoneToday('note'));return {list:mixNewOld(all,lim),rest:Math.max(0,all.length-lim)}}
function rateNote(id,rating){
 var n=ST.notes.find(function(x){return x.id===id});if(!n)return;
 var info=applyRating('note',n,rating);save();
 var q=UI.noteList||[],wk=info.newWeak?('已不会 '+info.lapses+' 次，进了「反复不会清单」'):'';
 if(info.relearning)q.push({n:n,reheat:true});
 UI.noteIdx++;
 if(UI.noteIdx>=q.length){hideSheet();toast('知识点复盘完成 · '+info.tip+(wk?' · '+wk:''));go('work')}
 else{UI.noteRevealed=false;noteFlash(q[UI.noteIdx].n.id);var msg=q[UI.noteIdx].reheat?'未过关，已回炉到本轮末尾'+(wk?' · '+wk:''):wk;if(msg)toast(msg)}
}
/* ===== v196 游戏化备考 ===== */
var GM_SUBJ_COEF={申论:1.5,数量:1.3,资料:1.2,判断:1.2,言语:1.0,常识:0.9};
var GM_KIND_COEF={normal:1.0,course:0.9,recite:0.8,early:1.2,mock:1.3};
var GM_TITLES=[
 {lv:1,name:'备考新人',sub:'启程·初次提笔',avatar:'📖'},
 {lv:3,name:'勤学书生',sub:'渐入佳境',avatar:'✏️'},
 {lv:6,name:'刷题能手',sub:'手感正热',avatar:'📝'},
 {lv:10,name:'笔试达人',sub:'稳操胜券',avatar:'🎓'},
 {lv:15,name:'面试准将',sub:'临门一脚',avatar:'⚔️'},
 {lv:21,name:'上岸状元',sub:'金榜题名',avatar:'👑'}
];
var GM_CHAIN=[3,7,14,21];
var GM_ATTRS=['言语','判断','资料','常识','申论','恒心'];
/* v197：等级加成——升级让任务银两收益变高（经验→升级→真金白银，正循环） */
var GM_LV_BONUS=[0,1.0,1.0,1.1,1.1,1.2,1.2,1.3,1.3,1.4,1.5,1.6,1.7,1.8,1.9,2.0,2.1,2.2,2.3,2.4,2.5,2.6];
function gmLvBonus(){return GM_LV_BONUS[Math.min(ST.game.lv,GM_LV_BONUS.length-1)]||1.0}
/* v203：等级路线数据——列出 6 个称号节点的真实权益（银两倍率），不含不存在的功能解锁 */
function gmLevelRoadmap(){
 var out=[],xpMax=100,acc=0;
 for(var lv=1;lv<=21;lv++){
  var ti=null;for(var i=0;i<GM_TITLES.length;i++){if(GM_TITLES[i].lv===lv)ti=GM_TITLES[i]}
  var bonus=GM_LV_BONUS[lv]||1.0;
  if(ti||lv===21)out.push({lv:lv,name:ti?ti.name:'',sub:ti?ti.sub:'',avatar:ti?ti.avatar:'',bonus:bonus,xp:acc});
  if(lv<21)acc+=xpMax,xpMax=Math.round(xpMax*1.25);
 }
 return out;
}
/* v197：经验兑换道具定义 */
var GM_EXCHANGES=[{id:'fine',icon:'🛡',name:'免罚券',cost:120,desc:'抵消 APK 下一次罚单'},{id:'time',icon:'⏱',name:'加时券',cost:80,desc:'下次放风票 +10 分钟'}];
function gmTitleOf(lv){var cur=GM_TITLES[0];for(var i=0;i<GM_TITLES.length;i++){if(lv>=GM_TITLES[i].lv)cur=GM_TITLES[i]}return cur}
function gmNextTitle(lv){for(var i=0;i<GM_TITLES.length;i++){if(GM_TITLES[i].lv>lv)return GM_TITLES[i]}return null}
/* 任务定价：est 分钟 × 科目系数 × 类型系数。task 可能是 AI 计划任务(带 est/ref/text) 或手动任务。 */
function gmPrice(task){
 task=task||{};
 var est=Math.max(5,num(task.est)||20);
 var text=String(task.text||task.name||'');
 var subj='言语';
 if(/申论|作文/.test(text))subj='申论';
 else if(/数量/.test(text))subj='数量';
 else if(/资料/.test(text))subj='资料';
 else if(/判断|图推|图形|逻辑判断/.test(text))subj='判断';
 else if(/常识|时政|政治/.test(text))subj='常识';
 var sc=GM_SUBJ_COEF[subj]||1.0,kc=1.0;
 var ref=task.ref||{},src=String(ref.type||task.source||'');
 if(/course|网课|课/.test(src))kc=GM_KIND_COEF.course;
 else if(/material|资料|背诵/.test(src))kc=GM_KIND_COEF.recite;
 return {xp:Math.round(est*sc*kc),silver:Math.round(est*0.6*sc*kc),est:est,subj:subj,sc:sc,kc:kc};
}
function gmAddXp(n){
 var g=ST.game;g.xp+=n;
 while(g.xp>=g.xpMax){g.xp-=g.xpMax;g.lv++;g.xpMax=Math.round(g.xpMax*1.25);GM_ATTRS.forEach(function(a){g.attrs[a]=Math.min(100,g.attrs[a]+5)});gmSyncHp();toast('🎉 升级！Lv.'+g.lv+' '+gmTitleOf(g.lv).name+' · 六维 +5')}
 return g.lv;
}
function gmAddAttr(name,n){var g=ST.game;if(!(name in g.attrs))return;g.attrs[name]=Math.max(0,Math.min(100,g.attrs[name]+n));gmSyncHp()}
/* v290：六维属性合并成单一「精力」= 六维均值，所有属性变动后同步，不再有独立空摆设 */
function gmSyncHp(){
 var g=ST.game,s=0;
 GM_ATTRS.forEach(function(a){s+=Math.max(0,Math.min(100,Number(g.attrs[a])||0))});
 g.hp=Math.round(s/GM_ATTRS.length);
 return g.hp;
}
function gmEnsureDay(){
 var g=ST.game,d=today();
 if(g.day.date!==d){g.day={date:d,signed:false,fullBonus:false,doneCount:0}}
 return g.day;
}
/* 打卡完成的游戏化结算：同一任务 key 只结算一次（用 claimedTasks 记日期）。 */
function gmSettle(k,task,undo){
 var g=ST.game,day=gmEnsureDay(),ck=k+'@'+today();
 if(!undo){
  if(g.claimedTasks[ck])return;          // 防重复：同一任务当天只结算一次
  var p=gmPrice(task);
  var got=Math.round(p.silver*gmLvBonus());   // v197：等级加成后的实际银两
  g.claimedTasks[ck]={xp:p.xp,silver:got,attr:p.subj};
  gmAddXp(p.xp);g.silver+=got;gmAddAttr(p.subj,2);gmSyncHp();
  silverLog(got,'任务打卡',(task&&(task.text||task.title)||k).slice(0,32));
  day.doneCount++;
  /* 签到奖：当天首次打卡，记进 day 供撤销时回退 */
  if(!day.signed){day.signed=true;day.signXP=10;day.signSilver=5;gmAddXp(10);g.silver+=5;silverLog(5,'每日签到','当天首次打卡')}
  var total=(ST.tasks||[]).filter(function(t){return String(t.date||'')===today()}).length;
  if(!day.fullBonus&&total>0&&day.doneCount>=total){
   day.fullBonus=true;day.fullXP=30;day.fullSilver=20;gmAddXp(30);g.silver+=20;gmAddAttr('恒心',6);silverLog(20,'全勤奖','当日任务全部完成');toast('🏅 今日全勤 +30XP +20两')
  }
  var chain=gmStreakDays();g.bestStreak=Math.max(g.bestStreak,chain);
  GM_CHAIN.forEach(function(d){if(chain>=d&&g.chainClaimed.indexOf(d)<0){g.chainClaimed.push(d);g.silver+=d*5;silverLog(d*5,'连签奖','连签 '+d+' 天');toast('🔥 连签 '+d+' 天 +'+(d*5)+'两')}});
 }else{
  var rec=g.claimedTasks[ck];if(!rec)return;
  // 回退本次任务收益（XP 直接减，不跨级回退等级；避免反复勾选刷分）
  g.xp=Math.max(0,g.xp-rec.xp);g.silver=Math.max(0,g.silver-rec.silver);
  silverLog(-rec.silver,'撤销打卡',(task&&(task.text||task.title)||k).slice(0,32));
  if(rec.attr in g.attrs){g.attrs[rec.attr]=Math.max(0,g.attrs[rec.attr]-2);gmSyncHp()}
  day.doneCount=Math.max(0,day.doneCount-1);
  // 回退全勤奖（如果是这次触发的）
  if(day.fullBonus&&day.doneCount<((ST.tasks||[]).filter(function(t){return String(t.date||'')===today()}).length)){
   g.xp=Math.max(0,g.xp-(day.fullXP||0));g.silver=Math.max(0,g.silver-(day.fullSilver||0));
   silverLog(-(day.fullSilver||0),'撤销全勤','');
   day.fullBonus=false;day.fullXP=0;day.fullSilver=0;
  }
  // 回退签到奖（如果是这次触发的、且当天再无已完成打卡）
  if(day.signed&&day.doneCount===0){
   g.xp=Math.max(0,g.xp-(day.signXP||0));g.silver=Math.max(0,g.silver-(day.signSilver||0));
   silverLog(-(day.signSilver||0),'撤销签到','');
   day.signed=false;day.signXP=0;day.signSilver=0;
  }
  delete g.claimedTasks[ck];
 }
 save();
}
function gmOnTaskDone(k,task){gmSettle(k,task,false)}
function gmOnTaskUndone(k){gmSettle(k,null,true)}
/* v197：用经验兑换道具（券存 ST.game.props，APK 守卫通过插件读写同一份） */
function gmExchange(id){
 var x=null;for(var i=0;i<GM_EXCHANGES.length;i++){if(GM_EXCHANGES[i].id===id)x=GM_EXCHANGES[i]}
 if(!x)return;
 var g=ST.game;
 if(!g.props||typeof g.props!=='object')g.props={fine:0,time:0};
 if(g.xp<x.cost){toast('经验不够（需 '+x.cost+' XP）');return}
 g.xp-=x.cost;g.props[id]=(g.props[id]||0)+1;
 toast('💱 用 '+x.cost+' XP 换了「'+x.name+'」· 持有 '+g.props[id]);
 save();renderGame();gmPushProps();
}
/* v197：把券推给守卫账本（网页版无原生插件则跳过） */
function gmPushProps(){
 try{
  if(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard&&window.Capacitor.Plugins.WatchGuard.syncProps){
   window.Capacitor.Plugins.WatchGuard.syncProps({fine:ST.game.props.fine||0,time:ST.game.props.time||0}).catch(function(){});
  }
 }catch(e){}
}
function gmStreakDays(){
 var d=ST.taskDone||{},n=0,cur=new Date();
 for(var i=0;i<400;i++){
  var key=fmtDate(cur),has=false;
  var row=d[key];
  if(row&&Object.keys(row).length)has=true;
  if(!has){if(i===0){cur.setDate(cur.getDate()-1);continue}break}
  n++;cur.setDate(cur.getDate()-1);
 }
 return n;
}
function fmtDate(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function doneKey(t){return ST.taskDone[t]||(ST.taskDone[t]={})}
function partOf(t,k){var v=doneKey(t)[k];if(!v)return 0;if(v===true)return 100;if(typeof v==='number')return Math.max(0,Math.min(100,v));if(v.p!=null)return Math.max(0,Math.min(100,v.p));return 100}
function doneScore(t,k){return partOf(t,k)/100}
function isDone(t,k){return partOf(t,k)>=100}
function toggleDone(t,k){var d=doneKey(t);var wasDone=!!d[k];if(wasDone)delete d[k];else d[k]=true;syncRefDone(k,!!d[k]);(ST.materials||[]).forEach(syncMaterialProgressFromTasks);try{if(wasDone)gmOnTaskUndone(k);else gmOnTaskDone(k,taskByDoneKey(k))}catch(e){}save()}
function setPart(t,k,p){var d=doneKey(t);var wasFull=partOf(t,k)>=100;if(p<=0)delete d[k];else if(p>=100)d[k]=true;else d[k]={p:Math.round(p)};syncRefDone(k,p>=100);var nowFull=partOf(t,k)>=100;try{if(!wasFull&&nowFull)gmOnTaskDone(k,taskByDoneKey(k));else if(wasFull&&!nowFull)gmOnTaskUndone(k)}catch(e){}save()}
/* 今日任务 / 今日安排打勾 → 引用到的网课讲次、资料专题同步打卡；取消勾则还原本次自动改动。
   只动「这次由打卡自动改的」那一项：用户之前手动打过勾的进度不会被取消任务时抹掉。 */
function taskByDoneKey(k){
 var key=String(k||'');if(key.indexOf('t')!==0)return null;
 var id=key.slice(1);return (ST.tasks||[]).find(function(x){return String(x.id)===id})||null;
}
/* 回看条目的打卡 key 用 rv+回看 id：它不是排程任务，完成态直接以 c.reviews[].done 为准 */
/* 回看文案：讲次清单里录过名称就带上（如「第127讲 · 申论大作文4」），没有就只显示编号；时间点单独标注 */
function rvDateText(s){s=String(s||'').trim();if(!s)return '未填课表日期';return /^\d{4}-\d{1,2}-\d{1,2}$/.test(s)?cnDate(s):s}
function topicReviewLabel(m,tp,rv){
 return '回看 · '+m.name+' · '+tp.name+(rv.position?' · '+rv.position:'')+(rv.reason?'（'+rv.reason+'）':'');
}
function reviewLabel(c,rv){
 var no=num(rv.lesson),ls=(c.lessons||[]).find(function(y){return num(y.no)===no});
 var nm=String((ls&&ls.name)||'').trim().replace(/^第\s*[0-9零一二三四五六七八九十百]+\s*讲[\s:：·、—-]*/,'');
 return '回看 · '+c.name+' 第 '+no+' 讲'+(nm?' · '+nm:'')+(rv.position?' · 时间点 '+rv.position:'')+(rv.reason?'（'+rv.reason+'）':'');
}
function reviewExtra(k){
 var key=String(k||'');
 if(key.indexOf('rvt')===0){
  var tid=key.slice(3),ms=ST.materials||[];
  for(var j=0;j<ms.length;j++){var m=ms[j];for(var a=0;a<(m.topics||[]).length;a++){var tp=m.topics[a];var tr=(tp.reviews||[]).find(function(x){return x.id===tid});if(tr)return {m:m,tp:tp,rv:tr}}}
  return null;
 }
 if(key.indexOf('rv')!==0)return null;
 var rid=key.slice(2),cs=ST.courses||[];
 for(var i=0;i<cs.length;i++){var rv=(cs[i].reviews||[]).find(function(x){return x.id===rid});if(rv)return {c:cs[i],rv:rv}}
 return null;
}
/* 取一条课表任务关联的【全部】资料专题：ref.topics 数组优先（一节课多篇/两节课分多篇），
   其次旧的单 matId/topicId，最后按文案反查。返回 [{matId,topicId},...]。 */
function previewTopicsOf(x){
 var r=(x&&x.ref)||{},out=[],seen={};
 if(Array.isArray(r.topics)&&r.topics.length)r.topics.forEach(function(t){
  if(t&&t.matId&&t.topicId&&!seen[t.matId+'|'+t.topicId]){seen[t.matId+'|'+t.topicId]=1;out.push({matId:t.matId,topicId:t.topicId})}
 });
 if(!out.length&&r.matId)out.push({matId:r.matId,topicId:r.topicId||''});
 if(!out.length){var gm=guessMaterialForPreview(x);if(gm&&gm.matId)out.push({matId:gm.matId,topicId:gm.topicId||''})}
 return out;
}
function taskByKey(k){return /^t/.test(String(k||''))?(ST.tasks||[]).find(function(x){return 't'+x.id===k}):null}
function previewTaskOfKey(k){var x=taskByKey(k);return (x&&x.ref&&x.ref.type==='course'&&normalizePhase(x.ref.phase)==='preview')?x:null}
function previewProgressOf(x){
 var tops=previewTopicsOf(x),done=0;
 tops.forEach(function(t){
  var m=(ST.materials||[]).find(function(y){return y.id===t.matId}),tp=m&&(m.topics||[]).find(function(y){return y.id===t.topicId});
  if(tp&&tp.status==='已搞定')done++;
 });
 return {total:tops.length,done:done};
}
/* 时间轴只显示「N 篇 · 已搞定 M」，具体篇目点按钮才展开；按资料分组，带进度条和状态 */
function previewTopicsSheet(key){
 var x=previewTaskOfKey(key);if(!x)return;
 var tops=previewTopicsOf(x),groups=[],map={};
 tops.forEach(function(t){
  var m=(ST.materials||[]).find(function(y){return y.id===t.matId});if(!m)return;
  var tp=(m.topics||[]).find(function(y){return y.id===t.topicId});if(!tp)return;
  if(!map[m.id]){map[m.id]={m:m,tps:[]};groups.push(map[m.id])}
  map[m.id].tps.push(tp);
 });
 var pg=previewProgressOf(x);
 var h='<h2>这讲要做 '+pg.total+' 篇</h2><div class="note" style="margin:0 0 10px;">已搞定 <b>'+pg.done+'</b> / '+pg.total+' 篇。可直接点每篇左边的方框单独打勾（只联动那一篇）；在外面打勾这条安排则 6 篇一起联动。</div>';
 if(!groups.length)h+='<div class="empty" style="padding:10px;">对应的资料或专题已不存在，任务文案仍是'+esc(taskText(x))+'</div>';
 groups.forEach(function(g){
  var dn=g.tps.filter(function(t){return t.status==='已搞定'}).length,pr=g.tps.length?Math.round(dn/g.tps.length*100):0;
  h+='<div class="card tight" style="margin-bottom:10px;"><div class="row"><span class="small grow" style="font-weight:600;">'+esc(g.m.name)+'</span><span class="pill '+(dn===g.tps.length?'teal':'amber')+'">'+dn+'/'+g.tps.length+'</span><button class="toggle" data-act="manage-material" data-id="'+esc(g.m.id)+'">去资料库</button></div>';
  h+='<div class="bar" style="margin:7px 0"><i style="width:'+pr+'%;background:#1D9E75;"></i></div>';
  g.tps.forEach(function(tp){
   var cls=tp.status==='已搞定'?'teal':tp.status==='在看'?'amber':'gray';
   var on=tp.status==='已搞定';
   h+='<div class="row" style="padding:3px 0;"><span class="check '+(on?'on':'')+'" data-act="preview-topic-done" data-key="'+esc(key)+'" data-mid="'+esc(g.m.id)+'" data-tid="'+esc(tp.id)+'" title="'+(on?'取消这一篇':'搞定这一篇')+'">'+(on?'✓':'')+'</span><span class="tiny grow">'+esc(tp.name)+'</span><span class="pill '+cls+'">'+esc(tp.status||'未开始')+'</span></div>';
  });
  h+='</div>';
 });
 h+='<button class="btn wide" data-act="sheet-close">关闭</button>';
 showSheet(h);
}
/* v139 时间轴标题结构化：第一行只放阶段前缀，第二行放课程/资料/篇数/时长；资料名单独配色，
   和篇数、进度区分开。只是展示层，taskText() 纯text 保持原样供清单/导入/去重使用。 */
function rowTitleFields(pt){
 var f={label0:'',mats:[],partTag:'',doneMark:'',hi:''};
 if(!pt||!pt.ref)return f;
 var r=pt.ref,c=(ST.courses||[]).find(function(y){return y.id===r.id});
 if(c){
  f.label0=esc(c.name)+' 第 '+num(r.lesson)+' 讲';
  var ph=normalizePhase(r.phase)||'learn';
  /* 紫色高亮位放最重要的定位信息：日期 + AI 原文里明确的讲次名称 */
  f.hi=esc(lessonHiText(pt,c,num(r.lesson)));
  if(ph==='learn'&&(c.covered||[]).indexOf(num(r.lesson))>=0)f.doneMark='✓已看';
 }
 if(num(r.parts)>1)f.partTag='（'+(num(r.part)||1)+'/'+num(r.parts)+'）';
 var mt=previewTopicsOf(pt),map={};
 mt.forEach(function(t){
  var m=(ST.materials||[]).find(function(y){return y.id===t.matId});if(!m)return;
  if(!map[m.id])map[m.id]={name:m.name};
 });
 f.mats=Object.keys(map).map(function(k){return map[k]});
 return f;
}
function taskTitleHTML(r,done){
 var pre='',main='',meta='',hi=r.hi||'';
 if(r.preview){
  pre='资料 · 预习';
  var mnames=[];
  (r.preview.mats||[]).forEach(function(g){if(g.name&&mnames.indexOf(g.name)<0)mnames.push(g.name)});
  var mtxt=mnames.length<=2?mnames.join('、'):(mnames.slice(0,2).join('、')+' 等 '+mnames.length+' 份');
  main=(r.label0||'')+(mtxt?' '+esc(mtxt):'')+' '+r.preview.total+' 篇';
  meta='<span class="tl-ok">'+r.preview.done+'/'+r.preview.total+' 已搞定</span> · '+(num(r.est)||0)+' 分';
 }else{
  var m=String(r.label||'').match(/^(资料 · 预习|网课|复盘|回看) · (.*)$/);
  if(m){pre=m[1];main=esc(m[2])}
  else main=esc(r.label||'');
  main=main.replace(/\s*\d+\s*分$/,'');
  meta=(num(r.est)||0)+' 分';
 }
 if(r.partTag)meta+=' · '+esc(r.partTag);
 if(r.doneMark)meta+=' · '+esc(r.doneMark);
 /* 第二行放课程名/讲次，高的紫色行单独放「日期 + 讲次名称」；打卡后这行不划删除线，仍看得出是哪讲 */
 return '<span class="tl-title'+(done?' done':'')+'">'+
  (pre?'<span class="tl-pre">'+esc(pre)+'</span>':'')+
  '<span class="tl-main">'+main+'</span>'+
  (hi?'<span class="tl-hi">'+hi+'</span>':'')+
  '<span class="tl-meta">'+meta+'</span></span>';
}
/* 展开面板里单独给某一篇打勾：只改资料库那一篇的状态，不动任务本身的完成状态，
   也不写整条联动的 autoRefs（那是整条打卡用的）。 */
function togglePreviewTopic(key,matId,topicId){
 var x=previewTaskOfKey(key);if(!x)return;
 var m=(ST.materials||[]).find(function(y){return y.id===matId});if(!m)return;
 var tp=(m.topics||[]).find(function(y){return y.id===topicId});if(!tp)return;
 tp.status=tp.status==='已搞定'?'未开始':'已搞定';
 save();previewTopicsSheet(key);renderWork();
 toast(tp.status==='已搞定'?'这篇已搞定':'这篇已取消搞定');
}
/* v162-13：网课「下次从第 N 讲」跟着打卡走——covered 非空时算第一个未看的讲次；
   全清空时回到用户设定的起点 startLesson（没设就 1）。用户手动保存起点时同时写 startLesson。 */
function recalcMainNext(c){
 if(!c)return;
 var total=Math.max(1,num(c.totalLessons)||1),cv=(c.covered||[]).slice().sort(function(a,b){return a-b});
 if(!cv.length){c.mainNext=Math.max(1,Math.min(total,num(c.startLesson)||1));return}
 var next=1;for(var i=1;i<=total;i++){if(cv.indexOf(i)<0){next=i;break}next=i+1}
 c.mainNext=Math.max(1,Math.min(total,next));
}
/* v162-13：资料「最近学到哪」自动位置。专题搞定→记该专题名；取消→回退到剩余已搞定的最后一个专题，
   都没有就清空（展示时自动回落到用户手填的 lastNote）。 */
function setAutoMaterialNote(m){
 if(!m)return;
 var tp=(m.topics||[]).filter(function(x){return x.status==='已搞定'});
 m.autoNote=tp.length?('已搞定：'+tp[tp.length-1].name):'';
}
/* v179：资料「最近学到哪」跟随打卡里的篇数进度。
   任务文案如「超大杯刷题12（第70–75篇…）」→ 提取「第70–75篇」；资料名如「资料分析题库超大杯刷题营」。
   两者名字不完全一致，用公共中文核心词（≥3字，如“超大杯刷题”）判定归属，避免误伤其他资料。 */
function extractLessonProgress(text){
 var s=String(text||'');
 var re=/第\s*(\d{1,4})\s*[–—~-]\s*(\d{1,4})\s*[篇讲节章]/g,m,best=null,last=0;
 while((m=re.exec(s))){var a=+m[1],z=+m[2];if(z>=a&&z>last){last=z;best={a:a,z:z,label:'第'+m[1]+'–'+m[2]+'篇'}}}
 var re2=/第\s*(\d{1,4})\s*[篇讲节章]/g;
 while((m=re2.exec(s))){var n=+m[1];if(n>last){last=n;best={a:n,z:n,label:'第'+m[1]+'篇'}}}
 return best;
}
/* 取两个字符串里都出现的最长中文/数字核心词块（≥3字），用于资料名↔任务文案的宽松归属判定 */
function sharedCoreTokens(a,b){
 var sa=String(a||''),sb=String(b||'');
 var re=/[\u4e00-\u9fa5A-Za-z0-9]{3,}/g,ta=sa.match(re)||[],out=[];
 ta.forEach(function(t){
  if(t.length>=3&&sb.indexOf(t)>=0)out.push(t);
  /* 长词再切 3~5 字子串，兼容“超大杯刷题12”↔“超大杯刷题营” */
  for(var L=5;L>=3;L--)for(var i=0;i+L<=t.length;i++){
   var sub=t.slice(i,i+L);if(sub.length>=3&&sb.indexOf(sub)>=0&&out.indexOf(sub)<0)out.push(sub);
  }
 });
 return out;
}
function materialMatchesText(m,text){
 var name=m&&m.name||'';
 if(!name)return false;
 if(String(text||'').indexOf(name)>=0)return true;
 return sharedCoreTokens(name,text).some(function(t){return t.length>=3});
}
/* 扫描已完成任务，取该资料相关的最新篇数写入 autoNote；无完成记录则退回专题口径 */
function syncMaterialProgressFromTasks(m){
 if(!m)return '';
 var best=null;
 (ST.tasks||[]).forEach(function(x){
  if(!x||!isDone(x.date||today(),'t'+x.id))return;
  if(!materialMatchesText(m,x.text))return;
  var p=extractLessonProgress(x.text);
  if(p&&(!best||p.z>best.z))best=p;
 });
 if(best){
  m.autoNote=best.label+'（打卡同步）';
  return m.autoNote;
 }
 setAutoMaterialNote(m);
 return m.autoNote||'';
}
/* 把一条资料专题按 on/off 联动打勾，返回提示文字；只还原本任务记录下的改动，不碰用户原有进度。
   记录写在 x.autoRefs 数组（支持一任务多篇），同时兼容旧的单 x.autoRef。 */
function syncMaterialTopic(x,matId,topicId,text,on){
 var m=(ST.materials||[]).find(function(y){return y.id===matId});if(!m)return '';
 var tp=(m.topics||[]).find(function(y){return y.id===topicId});
 if(!tp&&topicId)tp=(m.topics||[]).find(function(y){return y.name&&String(text||'').indexOf(y.name)>=0});
 if(!tp)return '';
 x.autoRefs=x.autoRefs||[];
 var rec=x.autoRefs.find(function(z){return z.type==='material'&&z.matId===m.id&&z.topicId===tp.id});
 if(on&&tp.status!=='已搞定'){
  /* 每次联动都刷新原状态：用户中途手动改过（如未开始→在看）再联动，取消时要还原到「在看」 */
  if(rec)rec.prev=tp.status||'未开始';
  else{rec={type:'material',matId:m.id,topicId:tp.id,prev:tp.status||'未开始'};x.autoRefs.push(rec)}
  x.autoRef={type:'material',topicId:tp.id,prev:rec.prev};   /* 旧字段兼容 */
  tp.status='已搞定';setAutoMaterialNote(m);return '资料「'+tp.name+'」已同步打卡';
 }
 if(!on&&tp.status==='已搞定'&&rec){
  tp.status=rec.prev||'未开始';setAutoMaterialNote(m);x.autoRefs=x.autoRefs.filter(function(z){return z!==rec});
  if(x.autoRef&&x.autoRef.topicId===tp.id)delete x.autoRef;
  return '资料「'+tp.name+'」已取消打卡';
 }
 return '';
}
/* 预习任务按文案/课程反查配套资料专题（AI 没写 matId 时的兜底）：只认资料名/专题名出现在文案里，避免误伤 */
function guessMaterialForPreview(x){
 var r=x&&x.ref||{},s=String(x&&x.text||'');
 if(r.matId)return {matId:r.matId,topicId:r.topicId||''};
 var best=null;
 (ST.materials||[]).forEach(function(m){
  if(!m.name||s.indexOf(m.name)<0)return;
  var tp=(m.topics||[]).find(function(y){return y.name&&s.indexOf(y.name)>=0});
  var score=s.indexOf(m.name)+(tp?0.5:0);
  if(!best||score>best.score)best={score:score,matId:m.id,topicId:tp?tp.id:''};
 });
 return best?{matId:best.matId,topicId:best.topicId}:null;
}
/* 分段任务（1/2、2/2 这类）归组：去掉 part/parts 后按引用身份认作同一件事。
   整组全部完成才算 100%，才联动资料库专题 / 课程讲次；取消任一段就还原整组的联动。 */
function refGroupKey(r){
 if(!r||!r.type)return '';
 var ph=(r.type==='course')?(normalizePhase(r.phase)||'learn'):(normalizePhase(r.phase)||'');
 return [r.type,String(r.id||''),String(r.lesson||''),String(r.topicId||''),String(r.matId||''),ph].join('|');
}
function isPartTask(y){var r=y&&y.ref;return !!(r&&num(r.part)>0&&num(r.parts)>1&&num(r.part)<=num(r.parts))}
function refGroup(x){
 /* 只有带 part/parts 的分段任务才归组；普通任务各自独立，避免跨天重排的同讲任务被误绑在一起 */
 if(!isPartTask(x))return [x];
 var gk=refGroupKey(x.ref);
 return (ST.tasks||[]).filter(function(y){return y&&isPartTask(y)&&refGroupKey(y.ref)===gk});
}
function refGroupAllDone(x){
 var g=refGroup(x);
 return g.length>0&&g.every(function(y){return isDone(y.date||today(),'t'+y.id)});
}
/* 找组内持有本次自动联动标记的任务（可能是另一段完成的），用来在取消时还原。
   同时认旧的单 autoRef 和新的多专题 autoRefs 数组。 */
function refAutoHolder(x,type,id){
 var hit=null;
 refGroup(x).forEach(function(y){
  if(y.autoRef&&y.autoRef.type===type&&(id==null||y.autoRef.topicId===id||y.autoRef.lesson===id))hit=y;
  if(y.autoRefs&&y.autoRefs.some(function(z){return z.type===type&&(id==null||z.topicId===id||z.lesson===id)}))hit=y;
 });
 return hit;
}
function syncRefDone(k,on){
 var rx=reviewExtra(k);
 if(rx){
  if(on&&!rx.rv.done){rx.rv.done=true;toast('回看已完成 · 之后不再出现在今日任务')}
  else if(!on&&rx.rv.done){rx.rv.done=false;toast('回看已恢复 · 会继续留在今日任务')}
  return rx.rv.done?'回看已完成':'';
 }
 var x=taskByDoneKey(k);if(!x||!x.ref)return '';
 var r=x.ref,msg='';
 /* 分段任务：只在整组全完成时联动；部分段打勾不改进度，取消任一段则还原整组联动。
    普通任务沿用传入的 on，保持 toggleDone / setPart 的既有语义。 */
 var grouped=isPartTask(x)&&refGroup(x).length>1;
 var allDone=grouped?refGroupAllDone(x):!!on;
 if(r.type==='course'){
  var ph=normalizePhase(r.phase)||'learn';
  /* 预习=做资料库资料：不联动课程进度，改为联动配套资料专题打勾 */
  if(ph==='preview'){
   var tps=previewTopicsOf(x);
   if(!tps.length)return '';
   var doneN=0,undoneN=0;
   if(allDone){
    tps.forEach(function(t){if(syncMaterialTopic(x,t.matId,t.topicId,x.text,true))doneN++});
    if(doneN>1)msg='资料共 '+doneN+' 篇已同步打卡';
    else if(doneN===1)msg='资料 1 篇已同步打卡';
   }else{
    /* 取消任一段使整组不满：找持有 autoRefs 的段（可能不是当前段），逐篇还原它记下的改动 */
    var holder=refAutoHolder(x,'material');
    if(holder&&holder.autoRefs&&holder.autoRefs.length){
     holder.autoRefs.slice().forEach(function(rec){if(syncMaterialTopic(holder,rec.matId,rec.topicId,'',false))undoneN++});
     if(undoneN>1)msg='资料共 '+undoneN+' 篇已取消打卡';
     else if(undoneN===1)msg='资料 1 篇已取消打卡';
    }
   }
   if(msg){toast(msg);return msg}
   return '';
  }
  /* 复盘不动课程进度 */
  if(ph!=='learn')return '';
  var c=(ST.courses||[]).find(function(y){return y.id===r.id});if(!c)return '';
  var lesson=Math.max(1,num(r.lesson)||1);c.covered=c.covered||[];
  var had=c.covered.indexOf(lesson)>=0;
  if(allDone&&!had){
   c.covered.push(lesson);c.covered.sort(function(a,b){return a-b});recalcMainNext(c);
   x.autoRef={type:'course',lesson:lesson};msg='网课第 '+lesson+' 讲已同步打卡';
  }else if(!allDone&&had){
   var ch=refAutoHolder(x,'course',lesson);
   if(ch){c.covered=c.covered.filter(function(n){return n!==lesson});recalcMainNext(c);delete ch.autoRef;msg='网课第 '+lesson+' 讲已取消打卡'}
  }
 }else if(r.type==='material'){
  if(allDone)msg=syncMaterialTopic(x,r.id,r.topicId,x.text,true);
  else{var mh=refAutoHolder(x,'material',r.topicId||null);if(mh)msg=syncMaterialTopic(mh,r.id,r.topicId,x.text,false)}
 }else if(r.type==='review'){
  var rc=(ST.courses||[]).find(function(y){return y.id===r.courseId});if(!rc)return '';
  var rr=(rc.reviews||[]).find(function(y){return y.id===r.reviewId});if(!rr)return '';
  if(on&&!rr.done){
   rr.done=true;x.autoRef={type:'review',reviewId:rr.id};msg='回看记录已同步完成';
  }else if(!on&&rr.done&&x.autoRef&&x.autoRef.type==='review'&&x.autoRef.reviewId===rr.id){
   rr.done=false;delete x.autoRef;msg='回看记录已恢复待回看';
  }
 }
 if(msg)toast(msg);
 return msg;
}
function rolloverTasks(){
 /* v158：不再自动把过期任务推到今天。AI 计划定在哪天就留在哪天，
    逾期项只在今日安排顶部提示，由用户自己决定回看那天或改到今天。 */
 return 0;
}
/* 逾期未完成的任务（AI 计划 / 普通清单），按原定日期升序。只统计，不改数据。 */
/* v311：ST.overdueArchived.ids 为已归档的恢复期旧账，仍留在原日期可回看补打卡，不再计入逾期 */
function overdueTasks(){
 var t=today(),arch=(ST.overdueArchived&&ST.overdueArchived.ids)||[];
 return (ST.tasks||[]).filter(function(x){
  return x.date&&x.date<t&&!isDone(x.date,'t'+x.id)&&arch.indexOf(x.id)<0;
 }).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0});
}
function overdueSheet(){
 var list=overdueTasks(),t=today();
 if(!list.length){
  var ar=ST.overdueArchived&&ST.overdueArchived.ids;
  if(ar&&ar.length){showSheet('<h2>逾期旧账已归档 · '+ar.length+' 项</h2><div class="note" style="margin-bottom:10px">这些任务没有删除，仍留在原定日期；回看那天可以补打卡。以后新产生的逾期仍会正常提醒。</div><button class="btn wide" data-act="overdue-unarchive">恢复这 '+ar.length+' 项逾期提醒</button>');return}
  toast('没有逾期任务');return
 }
 var h='<h2>逾期未完成 · '+list.length+' 项</h2><div class="note amber" style="margin-bottom:10px">这些任务仍留在原定日期，<b>不会自动推移</b>。你可以在这里逐条改到今天，或回到那天补打卡。打卡记录按原日期保存。</div>';
 var lastDate='';
 list.forEach(function(x){
  if(x.date!==lastDate){lastDate=x.date;h+='<div class="tiny muted" style="margin:10px 0 4px;">原定 '+cnDate(x.date)+'</div>'}
  var _lk=window.KG_COURSE_LINKS,_cp=_lk?_lk.pick(taskText(x),''):null;
  h+='<div class="row" style="gap:6px;padding:6px 0;border-top:.5px solid #EFEFE9;align-items:center;">'+
   '<span class="grow tiny">'+esc(cleanTaskText(taskText(x)))+(x.source?' · '+esc(x.source):'')+'</span>'+
   (_cp?'<button class="toggle" data-act="open-course" data-code="'+_cp.code+'" data-lesson="'+num(x.ref&&x.ref.lesson)+'" title="打开网课">▶ 网课</button>':'')+
   '<button class="toggle" data-act="overdue-goday" data-id="'+esc(x.id)+'">改到今天</button>'+
   '<button class="toggle" data-act="overdue-viewday" data-v="'+esc(x.date)+'">回看那天</button></div>';
 });
 h+='<button class="btn wide" data-act="overdue-all" style="margin-top:12px">全部改到今天（'+list.length+' 项）</button>';
 showSheet(h);
}
function moveOverdueTo(id,to){
 var x=(ST.tasks||[]).find(function(y){return y.id===id});if(!x||!x.date||x.date>=to)return false;
 x.rollFrom=x.rollFrom||x.date;x.rolled=(x.rolled||0)+1;x.date=to;return true;
}
/* v160：被从原定日期挪到别处（旧自动顺延 / 手动改到今天）且未完成的任务。
   rollFrom 保留的是最初原定日（多次挪动只记第一次），已打卡的不列入，避免打卡记录对不上。 */
function rolledTasks(){
 return (ST.tasks||[]).filter(function(x){
  return x.rollFrom&&x.rollFrom<x.date&&!isDone(x.date,'t'+x.id);
 }).sort(function(a,b){return a.rollFrom<b.rollFrom?-1:a.rollFrom>b.rollFrom?1:0});
}
function restoreRolled(id,all){
 var list=all?rolledTasks():rolledTasks().filter(function(x){return x.id===id}),n=0;
 list.forEach(function(x){x.date=x.rollFrom;delete x.rollFrom;delete x.rolled;n++});
 if(n){save();renderWork();toast('已还原 '+n+' 项到原定日期')}
 return n;
}
function rolledSheet(){
 var list=rolledTasks();
 if(!list.length){toast('没有被挪动过的任务');return}
 var h='<h2>还原被挪动的任务 · '+list.length+' 项</h2><div class="note amber" style="margin-bottom:10px">这些任务原本定在别的日子，后来被挪到了现在。<b>还原会把日期改回原定日</b>，之后不再自动挪动。已打卡的不在此列。</div>';
 list.forEach(function(x){
  h+='<div class="row" style="gap:6px;padding:6px 0;border-top:.5px solid #EFEFE9;align-items:flex-start;">'+
   '<span class="grow tiny">'+esc(cleanTaskText(taskText(x)))+(x.source?' · '+esc(x.source):'')+'<br><span class="muted">原定 '+cnDate(x.rollFrom)+' → 现在 '+cnDate(x.date)+'</span></span>'+
   '<button class="toggle" data-act="rolled-restore" data-id="'+esc(x.id)+'" style="flex:none;">还原</button></div>';
 });
 h+='<button class="btn wide" data-act="rolled-restore-all" style="margin-top:12px">全部还原到原定日（'+list.length+' 项）</button>';
 showSheet(h);
}
/* v207：阶段卡片数据（口径=执行手册v3，与已导入的84天计划 stage_of 边界一致） */
var STAGE_PLAN=[
 {id:'warm',name:'启动预热',from:'2026-12-21',to:'2026-12-26',days:6,
  tasks:['用值守APK把作息掰回来：23点前睡、早起三道闸','把政治理论马原欠账列出来，排进早自习','整理书桌/打印资料，进入备考状态'],
  goal:'验收：作息稳定（连续3天不熬夜），马原欠账清单成型'},
 {id:'base',name:'阶段1 · 启动打底',from:'2026-12-27',to:'2027-01-17',days:22,
  tasks:['行测主攻资料/判断/言语：听课学方法 + 基础题','数量只碰高频10类，不硬啃','申论跟课搭框架，多看参考答案学找点','马原 + 法律欠账收口（1月中前）'],
  goal:'验收：判断正确率 ≥65%；套卷 ≥65 分'},
 {id:'strong',name:'阶段2 · 分模块强化',from:'2027-01-18',to:'2027-02-14',days:28,
  tasks:['撞上公告+报名：留2天处理选岗/报名','分模块刷题提量，固化做题顺序','申论每种题型动手，一天3道小题','错题本只记题干+最优解，每周集中复盘'],
  goal:'验收：套卷 ≥75 分；申论小题采点率 ≥70%'},
 {id:'sprint',name:'阶段3 · 套卷冲刺',from:'2027-02-15',to:'2027-03-13',days:27,
  tasks:['每天9–11严格计时做陕西真题，到点停笔','近5年陕西/联考真题优先，预留涂卡','错题分粗心/漏洞/怪题，总结联考偏好','考前7天只做错题+背诵清单，不刷新题'],
  goal:'验收：套卷稳定 ≥105 分（行测）；总分摸到 210'}
];
var STAGE_MODULES=[
 ['资料分析','20','65%','78%','85%','高照默写表+花生600题'],
 ['判断推理','30','51%','68%','78%','薛睿逻辑+聂佳定义+图推'],
 ['言语理解','35','50%','65%','72%','欣说言语+花生片段600+成语1000词'],
 ['政治理论','15','50%','60%','67%','四海马原背诵+超哥早自习'],
 ['常识判断','10','20%','50%','60%','只学法律：小黑法律+宪法民法典'],
 ['数量关系','10','50%','选做','30%','只做高频10类，其余蒙']
];
/* ===== v208 日/周/月三级目标体系：可量化、可从真实成绩算达成 =====
   口径：陕西行测150 + 申论150 = 300；基线51.1 → 目标115，申论95，总分210（市直稳妥档，西安热门需225+）
   数据依据：陕西省2026录用公告（各150分）+ 华图/中公2026陕西进面数据 */
var GOAL_WEEKS=[
 {n:1,from:'2026-12-21',to:'2026-12-26',stage:'启动预热',xc:55,sl:55,rate:{data:60,judge:55,verbal:55,politics:50,common:20,math:50},loops:18,questions:420,papers:1,fx:'摸清底子：马原3讲+法律5讲进早自习，行测套卷≥55，资料正确率≥60%'},
 {n:2,from:'2026-12-27',to:'2027-01-02',stage:'启动打底',xc:58,sl:58,rate:{data:62,judge:56,verbal:56,politics:52,common:25,math:50},loops:21,questions:490,papers:1,fx:'资料公式熟练、判断入门；套卷≥58，三模块稳步爬'},
 {n:3,from:'2027-01-03',to:'2027-01-09',stage:'启动打底',xc:61,sl:61,rate:{data:65,judge:58,verbal:58,politics:55,common:30,math:50},loops:21,questions:490,papers:1,fx:'资料过65%，申论小题有框架，套卷≥61'},
 {n:4,from:'2027-01-10',to:'2027-01-16',stage:'启动打底',xc:64,sl:64,rate:{data:67,judge:60,verbal:60,politics:58,common:35,math:50},loops:21,questions:490,papers:1,fx:'三模块稳住，夸夸刷资料/判断过半，套卷≥64'},
 {n:5,from:'2027-01-17',to:'2027-01-23',stage:'启动打底',xc:67,sl:67,rate:{data:70,judge:62,verbal:62,politics:60,common:40,math:50},loops:21,questions:560,papers:1,fx:'基础收口：行测套卷≥65，政治/法律欠账1月中前清零'},
 {n:6,from:'2027-01-24',to:'2027-01-30',stage:'分模块强化',xc:70,sl:70,rate:{data:73,judge:65,verbal:64,politics:62,common:45,math:50},loops:21,questions:560,papers:1,fx:'数量高频10类成型，固定专属做题顺序，套卷≥70'},
 {n:7,from:'2027-01-31',to:'2027-02-06',stage:'分模块强化',xc:73,sl:73,rate:{data:75,judge:68,verbal:66,politics:64,common:50,math:50},loops:21,questions:560,papers:1,fx:'超大杯资料/判断过半，申论三题型都动笔，套卷≥73'},
 {n:8,from:'2027-02-07',to:'2027-02-13',stage:'分模块强化',xc:76,sl:76,rate:{data:77,judge:70,verbal:68,politics:66,common:53,math:50},loops:21,questions:560,papers:1,fx:'政治理论背完一轮，常识法律过60%，套卷≥76'},
 {n:9,from:'2027-02-14',to:'2027-02-20',stage:'分模块强化',xc:79,sl:80,rate:{data:79,judge:72,verbal:70,politics:67,common:56,math:50},loops:21,questions:560,papers:1,fx:'强化收口：套卷稳定≥78，每种申论题型都批过'},
 {n:10,from:'2027-02-21',to:'2027-02-27',stage:'套卷冲刺',xc:86,sl:84,rate:{data:81,judge:74,verbal:71,politics:67,common:58,math:50},loops:18,questions:490,papers:2,fx:'真题整卷节奏成型，到点停笔+预留涂卡，取舍策略明确'},
 {n:11,from:'2027-02-28',to:'2027-03-06',stage:'套卷冲刺',xc:95,sl:89,rate:{data:83,judge:76,verbal:72,politics:67,common:60,math:50},loops:14,questions:420,papers:2,fx:'套卷逼近95，申论整卷2套，错题分粗心/漏洞/怪题'},
 {n:12,from:'2027-03-07',to:'2027-03-13',stage:'套卷冲刺',xc:105,sl:95,rate:{data:85,judge:78,verbal:74,politics:67,common:60,math:50},loops:10,questions:350,papers:2,fx:'考前7天只做错题+背诵，套卷≥105，总分摸到200–210'}
];
var GOAL_MONTHS=[
 {name:'12月节点',from:'2026-12-21',to:'2026-12-31',xc:58,sl:58,loops:30,topics:15,mistakes:25,fx:'作息稳、欠账清、方法入门；行测套卷过58，知道每模块错在哪'},
 {name:'1月节点',from:'2027-01-01',to:'2027-01-31',xc:65,sl:65,loops:75,topics:60,mistakes:100,fx:'资料/判断/言语三模块达标，行测65+，申论小题能独立成文，基础收口'},
 {name:'2月节点',from:'2027-02-01',to:'2027-02-28',xc:85,sl:85,loops:75,topics:110,mistakes:180,fx:'套卷85+，做题顺序固定，每种申论题型都批过，进入冲刺状态'},
 {name:'3月节点（考前）',from:'2027-03-01',to:'2027-03-13',xc:105,sl:95,loops:25,topics:120,mistakes:200,fx:'总分200–210，一般市县岗稳、西安热门可冲；考场节奏=平时节奏'}
];
var GOAL_DAILY={
 warm:{loops:3,questions:60,rate:'资料≥60 判断≥55 言语≥55',shenlun:'申论1道小题+对照采点',mistakes:3,fx:'作息稳住(连续3天不熬夜)，马原3讲+法律5讲进早自习，摸清薄弱'},
 base:{loops:3,questions:60,rate:'资料≥65 判断≥60 言语≥58',shenlun:'申论1道小题+采点；每周1篇大作文提纲',mistakes:3,fx:'资料/判断/言语稳定达标，套卷爬到≥65，欠账1月中前收口'},
 strong:{loops:3,questions:80,rate:'资料≥75 判断≥68 言语≥65',shenlun:'申论3道小题+每周1篇完整大作文',mistakes:5,fx:'固定做题顺序，套卷≥78，申论≥78，每种题型都动过笔'},
 sprint:{loops:2,questions:70,rate:'资料≥85 判断≥78 言语≥74',shenlun:'申论2.5h(小题+整卷交替)',mistakes:10,fx:'套卷稳定≥105，申论≥95，总分200–210；到点停笔预留涂卡'}
};
function goalStageKeyOf(t){
 if(t>='2027-02-15')return 'sprint';if(t>='2027-01-18')return 'strong';if(t>='2026-12-27')return 'base';return 'warm';
}
function goalWeekOf(t){for(var i=0;i<GOAL_WEEKS.length;i++){if(t>=GOAL_WEEKS[i].from&&t<=GOAL_WEEKS[i].to)return GOAL_WEEKS[i]}return t<'2026-12-21'?GOAL_WEEKS[0]:GOAL_WEEKS[GOAL_WEEKS.length-1]}
function goalMonthOf(t){for(var i=0;i<GOAL_MONTHS.length;i++){if(t>=GOAL_MONTHS[i].from&&t<=GOAL_MONTHS[i].to)return GOAL_MONTHS[i]}return t<'2026-12-21'?GOAL_MONTHS[0]:GOAL_MONTHS[GOAL_MONTHS.length-1]}
/* 从真实数据算一段区间内的达成：分数取该区间最新一套，正确率取该区间套卷+练习册记录加权，闭环数取该区间已打卡的 preview 任务组 */
function goalRateNow(from,to,key){
 var c=0,tc=0;
 realPapers().forEach(function(p){if(p.date>=from&&p.date<=to){var d=(p.modules||{})[key];if(d&&d.total){c+=(+d.correct||0);tc+=(+d.total||0)}}});
 (ST.practiceLogs||[]).forEach(function(l){if(l.date>=from&&l.date<=to){
  var hit=(key==='data'&&/资料/.test(l.materialName||''))||(key==='judge'&&/判断|图推|逻辑/.test(l.materialName||''))||(key==='verbal'&&/言语|片段/.test(l.materialName||''))||(key==='politics'&&/政治|马原/.test(l.materialName||''))||(key==='common'&&/常识|法律/.test(l.materialName||''))||(key==='math'&&/数量|速算|深算/.test(l.materialName||''));
  if(hit&&(+l.total)>0){c+=(+l.correct||0);tc+=(+l.total||0)}
 }});
 return tc?Math.round(c/tc*100):null;
}
function goalScoreNow(from,to,type){
 var ps=realPapers().filter(function(p){return p.date>=from&&p.date<=to&&(type==='sl'?p.type==='shenlun':p.type!=='shenlun')});
 if(!ps.length)return null;
 var last=ps[ps.length-1];
 if(type!=='sl')return last.score!=null?+last.score:null;
 var sum=0,any=false;(last.shenlun||{})&&Object.keys(last.shenlun||{}).forEach(function(k){var d=last.shenlun[k];if(d&&d.score!=null){sum+=+d.score;any=true}});
 return any?Math.round(sum):null;
}
function goalLoopsDone(from,to){var n=0;(ST.tasks||[]).forEach(function(x){if(x.date>=from&&x.date<=to&&((x.ref||{}).phase==='preview')&&doneScore(x.date,'t'+x.id)>=1)n++});return n}
function goalStatLine(label,now,goal,ok){return {label:label,now:now,goal:goal,ok:ok}}
function goalStatsWeek(w){
 var out=[],xc=goalScoreNow(w.from,w.to,'xc'),sl=goalScoreNow(w.from,w.to,'sl'),loops=goalLoopsDone(w.from,w.to);
 out.push(goalStatLine('行测分',xc==null?'未记':xc+' 分','≥'+w.xc,xc!=null&&xc>=w.xc));
 out.push(goalStatLine('申论分',sl==null?'未记':sl+' 分','≥'+w.sl,sl!=null&&sl>=w.sl));
 var rn={data:'资料',judge:'判断',verbal:'言语',politics:'政治',common:'常识',math:'数量'};
 Object.keys(rn).forEach(function(k){var v=goalRateNow(w.from,w.to,k);out.push(goalStatLine(rn[k]+'正确率',v==null?'未记':v+'%','≥'+w.rate[k]+'%',v!=null&&v>=w.rate[k]))});
 out.push(goalStatLine('三阶段闭环',loops+' 组','≥'+w.loops+' 组',loops>=w.loops));
 var qs=0;realPapers().forEach(function(p){if(p.date>=w.from&&p.date<=w.to)Object.keys(p.modules||{}).forEach(function(k){qs+=(+(p.modules[k]||{}).total||0)})});
 (ST.practiceLogs||[]).forEach(function(l){if(l.date>=w.from&&l.date<=w.to)qs+=(+l.total||0)});
 out.push(goalStatLine('刷题量',qs+' 道','≥'+w.questions+' 道',qs>=w.questions));
 var pc=realPapers().filter(function(p){return p.date>=w.from&&p.date<=w.to}).length;
 out.push(goalStatLine('模考套数',pc+' 套','≥'+w.papers+' 套',pc>=w.papers));
 return out;
}
function goalStatsMonth(m){
 var out=[],xc=goalScoreNow(m.from,m.to,'xc'),sl=goalScoreNow(m.from,m.to,'sl'),loops=goalLoopsDone(m.from,m.to);
 out.push(goalStatLine('行测分',xc==null?'未记':xc+' 分','≥'+m.xc,xc!=null&&xc>=m.xc));
 out.push(goalStatLine('申论分',sl==null?'未记':sl+' 分','≥'+m.sl,sl!=null&&sl>=m.sl));
 out.push(goalStatLine('三阶段闭环',loops+' 组','≥'+m.loops+' 组',loops>=m.loops));
 var doneTopics=0;(ST.materials||[]).forEach(function(ma){(ma.topics||[]).forEach(function(tp){if(tp.status==='已搞定')doneTopics++})});
 out.push(goalStatLine('资料专题已搞定',doneTopics+' 个','≥'+m.topics+' 个',doneTopics>=m.topics));
 var mis=(ST.mistakes||[]).filter(function(x){var d=x.baseDate||x.createdAt&&fmt(new Date(x.createdAt))||'';return d>=m.from&&d<=m.to}).length;
 out.push(goalStatLine('错题录入',mis+' 道','≥'+m.mistakes+' 道',mis>=m.mistakes));
 return out;
}
function goalStatRows(list){
 var h='<div style="margin-top:6px">';
 list.forEach(function(x){
  var ok=x.ok,ico=ok?'✅':(x.now==='未记'?'—':'⏳');
  h+='<div class="row" style="padding:3px 0;gap:6px;align-items:center"><span style="width:16px">'+ico+'</span><span class="tiny grow">'+esc(x.label)+'</span><span class="tiny muted">'+esc(x.now)+'</span><span class="pill '+(ok?'teal':'gray')+'" style="font-size:10px">'+esc(x.goal)+'</span></div>';
 });
 return h+'</div>';
}
function goalBoard(){
 var t=today();
 if(t<'2026-12-21')return '<div class="card"><div class="head" style="margin-bottom:6px"><h2>日 / 周 / 月目标</h2><span class="pill amber">未开始</span></div><div class="note teal" style="margin:0">全部安排从 <b>12月21日（周一）</b> 开始。今天先休息、备好资料，明天起按「今日安排」执行三阶段闭环。</div></div>';
 var w=goalWeekOf(t),m=goalMonthOf(t),dk=goalStageKeyOf(t),d=GOAL_DAILY[dk];
 var open=UI.goalOpen!==false;
 var h='<div class="card"><div class="head" style="margin-bottom:4px"><h2>日 / 周 / 月目标</h2><span class="pill teal">可量化 · 从成绩算达成</span></div>';
 h+='<div class="tiny muted" style="margin-bottom:8px">陕西口径：行测 150 + 申论 150 = 300。✅达标 · ⏳有记录未达标 · —未记录</div>';
 h+='<div class="tiny" style="font-weight:600;margin:8px 0 2px">📅 今日 · '+esc(GOAL_WEEKS[w.n-1].stage)+'</div>';
 h+='<div class="note teal" style="margin:0 0 6px">'+esc(d.fx)+'</div>';
 h+='<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:4px"><span class="pill gray">三阶段闭环 ≥'+d.loops+' 组</span><span class="pill gray">限时题 ≥'+d.questions+' 道</span><span class="pill gray">错题 ≥'+d.mistakes+' 道</span></div>';
 h+='<div class="tiny muted">正确率：'+esc(d.rate)+' · '+esc(d.shenlun)+'</div>';
 h+='<button class="btn wide" data-act="goal-toggle" style="margin-top:9px;">'+(open?'收起':'展开')+'本周 / 本月目标与真实达成 '+(open?'▴':'▾')+'</button>';
 if(open){
  h+='<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px"><div class="tiny" style="font-weight:600">🗓 本周（W'+w.n+' · '+cnDate(w.from)+'–'+cnDate(w.to)+'）</div>';
  h+='<div class="note teal" style="margin:5px 0">'+esc(w.fx)+'</div>';
  h+=goalStatRows(goalStatsWeek(w));
  h+='<div class="tiny" style="font-weight:600;margin-top:12px">📆 本月 · '+esc(m.name)+'</div>';
  h+='<div class="note" style="margin:5px 0">'+esc(m.fx)+'</div>';
  h+=goalStatRows(goalStatsMonth(m));
  h+='</div>';
 }
 h+='</div>';
 return h;
}
function stageCard(){
 var t=today(),cur=null;
 for(var i=0;i<STAGE_PLAN.length;i++){if(t>=STAGE_PLAN[i].from&&t<=STAGE_PLAN[i].to){cur=STAGE_PLAN[i];break}}
 if(!cur)cur=t<'2026-12-21'?STAGE_PLAN[0]:STAGE_PLAN[STAGE_PLAN.length-1];
 var left=dayDiff(t,cur.to),totalD=cur.days,pass=Math.max(0,Math.min(totalD,totalD-left));
 var pct=Math.round(pass/totalD*100);
 var h='<div class="card"><div class="head" style="margin-bottom:8px"><h2>当前阶段 · '+esc(cur.name)+'</h2><span class="pill '+(left<=7?'amber':'teal')+'">'+(left>0?'剩 '+left+' 天':'已结束')+'</span></div>';
 h+='<div class="tiny muted" style="margin-bottom:9px">'+cnDate(cur.from)+' – '+cnDate(cur.to)+' · 共 '+totalD+' 天 · 已过 '+pass+' 天（'+pct+'%）</div>';
 h+='<div style="height:6px;border-radius:4px;background:#F1EFE8;overflow:hidden;margin-bottom:11px"><div style="height:100%;width:'+pct+'%;background:var(--teal);border-radius:4px"></div></div>';
 h+='<div class="note teal" style="margin-top:2px">'+esc(cur.goal)+'</div>';
 h+='<div class="tiny muted" style="margin-top:8px;">下方「日 / 周 / 月目标」是这一阶段的可量化拆解，每天该做什么、正确率到多少，看那里。</div>';
 h+='</div>';
 return h;
}
/* ===== v210 打印清单：按阶段列「什么时候打印哪份资料」，绑定网盘编号 + 本地 PDF，可勾选已打印 =====
   打印是电脑端的事，APP 只负责提醒「这周/这个阶段该打印什么、去哪儿找」，不假装能直接打印。 */
var PRINT_ITEMS=[
 // 启动预热 12/21–12/26：马原背诵 + 申论规范词 + 高频成语，先打常用的
 {id:'p01',stage:'warm',code:'12 四海政治背诵清单',file:'28-31_四海政治背诵清单(创新理论/方针政策).pdf',dir:'01-资料PDF',copies:'1套',pri:'先打',why:'早自习马原/政治配套，天天背'},
 {id:'p02',stage:'warm',code:'08 忠政申论规范词',file:'13-15_上岸村忠政·申论真题规范词(10组).pdf',dir:'01-资料PDF',copies:'1套',pri:'先打',why:'申论采点每天攒规范词'},
 {id:'p03',stage:'warm',code:'11 花生成语1000词',file:'24-27_花生十三·高频成语实词1000词(上下册+答案).pdf',dir:'01-资料PDF',copies:'上册先打',pri:'先打',why:'言语每日积累，上册优先'},
 {id:'p04',stage:'warm',code:'01 高照资料默写表',file:'01_2027年高照资料分析默写表-空白版.pdf',dir:'01-资料PDF',copies:'10份',pri:'先打',why:'资料分析公式默写，反复写'},
 {id:'p05',stage:'warm',code:'02 高照数量公式表',file:'02_高照老师｜2027年数量关系公式默写表.pdf',dir:'01-资料PDF',copies:'10份',pri:'先打',why:'数量高频公式默写'},
 // 基础期 12/27–1/17：五科600题题本，随网课进度打
 {id:'p06',stage:'base',code:'04 花生资料600题本',file:'05-06_资料分析600题-题本(1-6/7-12).pdf',dir:'01-资料PDF',copies:'1套',pri:'随课',why:'资料600题配套，按讲次撕'},
 {id:'p07',stage:'base',code:'03 花生逻辑600题本',file:'04_逻辑判断600题-题本(1-6).pdf',dir:'01-资料PDF',copies:'1套',pri:'随课',why:'判断逻辑配套(68MB完整版用分册替代)'},
 {id:'p08',stage:'base',code:'05 花生片段600题本',file:'07-10_花生片段阅读600题-题本(上下+分册).pdf',dir:'01-资料PDF',copies:'1套',pri:'随课',why:'言语片段配套'},
 {id:'p09',stage:'base',code:'06 花生数量600题本',file:'11_花生十三数量600题(无水印题本).pdf',dir:'01-资料PDF',copies:'1套',pri:'随课',why:'数量高频题配套'},
 {id:'p10',stage:'base',code:'07 薛睿一拖五讲义',file:'12_国考一拖五讲义(合并版).pdf',dir:'01-资料PDF',copies:'1份',pri:'随课',why:'一拖五专项'},
 {id:'p11',stage:'base',code:'14 袁东大作文讲义',file:'36_2027版大作文专项班.pdf',dir:'01-资料PDF',copies:'1份',pri:'随课',why:'大作文框架，基础期读'},
 // 强化期 1/18–2/14：套题 + 政治200题，练限时
 {id:'p12',stage:'strong',code:'09 齐麟判断套题',file:'16-19_齐麟判断套题A/B(2024+2026).pdf',dir:'01-资料PDF',copies:'1套',pri:'限时',why:'判断整套限时训练'},
 {id:'p13',stage:'strong',code:'10 欣说言语刷题集',file:'20-23_欣说言语刷题集(套题上下+计划表).pdf',dir:'01-资料PDF',copies:'1套',pri:'限时',why:'言语整套限时训练'},
 {id:'p14',stage:'strong',code:'13 超哥政治200题',file:'32-35_2026政治理论考前200题(分册).pdf',dir:'01-资料PDF',copies:'1套',pri:'限时',why:'政治强化刷题'},
 // 冲刺期 2/15–3/13：真题卷，全真模考
 {id:'p15',stage:'sprint',code:'16 陕西B/C卷',file:'41-44_联考申论A/C卷+陕西C卷真题.pdf',dir:'03-申论真题',copies:'2套',pri:'全真',why:'申论全真模考，严格180分钟手写'},
 {id:'p16',stage:'sprint',code:'15 联考申论A/C卷',file:'37-40_2021/2020联考申论真题+答案.pdf',dir:'03-申论真题',copies:'2套',pri:'全真',why:'申论A/C卷限时手写'},
 {id:'p17',stage:'sprint',code:'— 行测真题卷',file:'（未下载·需另找）近5年陕西省考行测真题',dir:'—',copies:'3套',pri:'全真',why:'周日9-11全真模考用，本地清单暂无行测整卷'}
];
var PRINT_STAGE_NAME={warm:'启动预热 12/21–12/26',base:'基础期 12/27–1/17',strong:'强化期 1/18–2/14',sprint:'冲刺期 2/15–3/13'};
function printStageOf(t){if(t>='2027-02-15')return 'sprint';if(t>='2027-01-18')return 'strong';if(t>='2026-12-27')return 'base';return 'warm'}
var PRINT_DIR='D:\\考公考研\\主文档：考研（199管综+英二）+考公（广东省考、国考、陕西省考）双线并行\\考公\\网盘资料-2027备考';
function printBoard(){
 var t=today(),stage=printStageOf(t),done=ST.printDone||{};
 var mine=PRINT_ITEMS.filter(function(x){return x.stage===stage}),dn=mine.filter(function(x){return done[x.id]}).length;
 var open=UI.printOpen!==false;
 var h='<div class="card"><div class="head" style="margin-bottom:4px"><h2>🖨 打印清单</h2><span class="pill '+(dn<mine.length?'amber':'teal')+'">'+dn+' / '+mine.length+' 已打</span></div>';
 h+='<div class="tiny muted" style="margin-bottom:8px">按阶段提醒「该打印哪份」。文件在电脑网盘目录，APP 只做提醒和勾选，不直接打印。<button class="toggle" data-act="print-dir">看目录</button></div>';
 if(t<'2026-12-21'){
  h+='<div class="note teal" style="margin:0">安排从 <b>12月21日（周一）</b> 开始；先把启动期这几份打印好，明天直接能用。</div>';
 }
 h+='<div class="tiny" style="font-weight:600;margin:8px 0 5px">本阶段 · '+esc(PRINT_STAGE_NAME[stage])+'</div>';
 mine.forEach(function(x){
  var ok=!!done[x.id];
  h+='<div class="row" style="padding:6px 0;gap:8px;align-items:flex-start;'+(ok?'opacity:.5':'')+'">'
   +'<button class="toggle" data-act="print-toggle" data-id="'+x.id+'" style="min-width:20px">'+(ok?'✅':'⬜')+'</button>'
   +'<div class="grow"><div class="tiny" style="'+(ok?'text-decoration:line-through':'')+'"><b>网盘#'+esc(x.code)+'</b> · '+esc(x.pri)+' · '+esc(x.copies)+'</div>'
   +'<div class="tiny muted" style="margin-top:2px">'+esc(x.file)+'</div>'
   +'<div class="tiny" style="margin-top:2px;color:var(--teal)">'+esc(x.why)+'</div></div></div>';
 });
 h+='<button class="btn wide" data-act="print-toggle-open" style="margin-top:9px;">'+(open?'收起':'展开')+'全部四阶段清单 '+(open?'▴':'▾')+'</button>';
 if(open){
  h+='<div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px">';
  ['warm','base','strong','sprint'].forEach(function(sg){
   if(sg===stage)return;
   var list=PRINT_ITEMS.filter(function(x){return x.stage===sg}),d2=list.filter(function(x){return done[x.id]}).length;
   h+='<div class="tiny" style="font-weight:600;margin:8px 0 4px">'+esc(PRINT_STAGE_NAME[sg])+' · '+d2+'/'+list.length+'</div>';
   list.forEach(function(x){
    var ok=!!done[x.id];
    h+='<div class="row" style="padding:3px 0;gap:7px;'+(ok?'opacity:.5':'')+'"><button class="toggle" data-act="print-toggle" data-id="'+x.id+'">'+(ok?'✅':'⬜')+'</button><span class="tiny grow" style="'+(ok?'text-decoration:line-through':'')+'">网盘#'+esc(x.code)+' · '+esc(x.file)+'</span></div>';
   });
  });
  h+='</div>';
 }
 h+='</div>';
 return h;
}
function weekCard(){
 var t=today(),ws=addDays(t,-((weekday(t)+6)%7)),days=[],total=0,done=0;
 for(var i=0;i<7;i++){
  var d=addDays(ws,i),list=ST.tasks.filter(function(x){return x.date===d}),dn=0;
  list.forEach(function(x){dn+=doneScore(d,'t'+x.id)});
  total+=list.length;done+=dn;days.push({date:d,n:list.length,done:dn,pct:list.length?Math.round(dn/list.length*100):0,today:d===t});
 }
 var pending=overdueTasks().length;
 var h=stageCard()+goalBoard()+printBoard()+'<div class="card"><div class="head" style="margin-bottom:8px"><h2>本周打卡</h2><span class="small muted">完成 '+(+done.toFixed(1))+' / '+total+' · '+(total?Math.round(done/total*100):0)+'%</span></div>';
 h+='<div class="tiny muted" style="margin-bottom:8px">只统计清单和计划任务；闪卡、习惯这类每天自动刷新的不计入历史。</div>';
 days.forEach(function(x){
  var dt=new Date(x.date+'T00:00:00'),wd=['日','一','二','三','四','五','六'][dt.getDay()];
  h+='<div class="row" style="padding:4px 0"><span class="pill '+(x.today?'teal':'gray')+'" style="width:52px;text-align:center">周'+wd+'</span><span class="grow tiny muted">'+cnDate(x.date)+' · '+x.n+' 项</span><span class="tiny">'+(+x.done.toFixed(1))+'/'+x.n+'</span><span class="tiny" style="width:34px;text-align:right">'+x.pct+'%</span></div>';
 });
 if(pending)h+='<div class="note amber" style="margin-top:8px">有 '+pending+' 项逾期未完成（仍留在原定日期）。<button class="toggle" data-act="overdue-sheet">查看处理</button></div>';
 h+='<button class="btn wide" data-act="week-roll" style="margin-top:8px">把本周未完成批量顺延到今天</button></div>';
 return h;
}
function streak(){var d=new Date(),n=0;for(var i=0;i<400;i++){var s=fmt(d),o=ST.taskDone[s];if(o&&Object.keys(o).length){n++;d.setDate(d.getDate()-1)}else if(i===0){d.setDate(d.getDate()-1)}else break}return n}
function trendSVG(list,target){
 if(!list.length)return '<div class="empty">还没有成绩记录，去「记卷」添加一套吧</div>';
 var W=300,H=118,left=26,right=12,top=12,bottom=22,max=Math.max(target||70,Math.max.apply(null,list.map(function(x){return x.score||0}))+6,100);
 function X(i){return list.length===1?W-right:left+(W-left-right)*(i/Math.max(1,list.length-1))}
 function Y(v){return top+(H-top-bottom)*(1-v/max)}
 var s='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:118px">';
 [0,.5,1].forEach(function(k){var y=top+(H-top-bottom)*k;s+='<line x1="'+left+'" y1="'+y+'" x2="'+(W-right)+'" y2="'+y+'" stroke="#EFEFE9" stroke-width="1"/>'});
 s+='<text x="1" y="'+(top+4)+'" font-size="10" fill="#888780">'+Math.round(max)+'</text><text x="1" y="'+(H-bottom)+'" font-size="10" fill="#888780">0</text>';
 if(target){var ty=Y(target);s+='<line x1="'+left+'" y1="'+ty+'" x2="'+(W-right)+'" y2="'+ty+'" stroke="#BA7517" stroke-width="1" stroke-dasharray="4 4"/><text x="'+(W-right-42)+'" y="'+(ty-4)+'" font-size="10" fill="#BA7517">目标 '+target+'</text>'}
 if(list.length>1)s+='<polyline points="'+list.map(function(x,i){return X(i)+','+Y(x.score||0)}).join(' ')+'" fill="none" stroke="#1D9E75" stroke-width="2" stroke-linejoin="round"/>';
 list.forEach(function(x,i){s+='<circle cx="'+X(i)+'" cy="'+Y(x.score||0)+'" r="'+(list.length===1?5:3.5)+'" fill="#1D9E75"/>'});
 s+='<text x="'+left+'" y="'+(H-4)+'" font-size="10" fill="#888780">'+cnDate(list[0].date)+'</text>';
 if(list.length>1)s+='<text x="'+(W-right)+'" y="'+(H-4)+'" text-anchor="end" font-size="10" fill="#888780">'+cnDate(list[list.length-1].date)+'</text>';
 return s+'</svg>';
}
function taskGroup(id,title,icon,color,count,body,defFold){
 var folded=UI.taskFold[id]!=null?UI.taskFold[id]:!!defFold;
 return '<div class="tgroup c-'+color+(folded?' fold':'')+'"><div class="tgh" data-act="task-group-fold" data-g="'+esc(id)+'"><span class="tgico">'+icon+'</span><span class="tgt">'+esc(title)+'</span><span class="tgn">'+esc(count)+'</span><span class="tga">▾</span></div><div class="tgb">'+(folded?'':body)+'</div></div>';
}
// 二级细分折叠（如「言语理解的闪卡」→ 具体打卡），默认收起，点标题展开
function subGroup(id,title,count,body,defFold){
 var folded=UI.taskFold[id]!=null?UI.taskFold[id]:!!defFold;
 return '<div class="tgroup sub'+(folded?' fold':'')+'"><div class="tgh" data-act="task-group-fold" data-g="'+esc(id)+'"><span class="tgt">'+esc(title)+'</span><span class="tgn">'+esc(count)+'</span><span class="tga">▾</span></div><div class="tgb">'+(folded?'':body)+'</div></div>';
}
// 按模块字段分组，保持出现顺序
/* 今日任务里的「闪卡 / 知识点」联动板块：不再逐条列内容（那些已在上方「今日安排」按时段推送），
   只显示今日安排里该板块的推送时段、项数、完成数，点按钮跳回今日安排逐条打卡。打卡 key 沿用 r-/n-，不丢进度。 */
/* 卡片上的时间取「背诵时段规划」设的推送时段，而不是闪卡被排程算法挤到的落点——
   后者会随前面任务多少漂移（曾有用户看到 08:40，实际规划是 07:35），容易被误读成推送时间。 */
function reciteHubTime(kind){
 var k=kind==='flash'?'mistake':'note',hits=recitePlanHitToday().filter(function(p){return (p.kind||'note')===k});
 if(hits.length){
  var s=Math.min.apply(null,hits.map(function(p){return minOf(p.start)}));
  return fmtMin(s)+' 起';
 }
 return '';
}
function reciteLinkGroupHTML(kind,hubAt,cnt,doneCnt,t2,rest,list){
 var isFlash=kind==='flash';
 var title=isFlash?'闪卡':'知识点',icon=isFlash?'🃏':'📚',color=isFlash?'teal':'purple';
 var planAt=reciteHubTime(kind),at=planAt||(hubAt<1440?fmtMin(hubAt)+' 起':'未定时段');
 var body='';
 if(!cnt)body='<div class="tiny muted" style="padding:4px 0;">今天没有待背的'+(isFlash?'错题':'知识点')+'（背诵时段未命中或都背完了）</div>';
 else{
  var items=list||[],nc=items.filter(function(x){return x.isNew}).length,oc=items.length-nc;
  body='<div class="tiny muted" style="padding:2px 0 6px;">今天背 <b>'+cnt+'</b> '+(isFlash?'道':'条')+'（新 '+nc+' · 旧 '+oc+'，约 1:2）· 已完成 <b>'+doneCnt+'</b>。<br>推送时段 '+at+'，逐条在上方「今日安排」。</div>';
  if(rest)body+='<div class="tiny muted" style="padding:0 0 6px;">其余 '+rest+' '+(isFlash?'道':'条')+'已按每天上限摊到后面几天，不会全堆到今天，照自己的节奏来就行</div>';
  body+='<button class="btn wide" data-act="go-recite-kind" data-kind="'+(isFlash?'mistake':'note')+'">去背诵 →</button>';
 }
 return taskGroup('link-'+kind,title,icon,color,at+' · '+cnt+(isFlash?'道':'条')+' · '+doneCnt+'✓',body,true);
}
/* v141 今日任务列表也用今日安排那套三行结构化标题：前缀 / 重点 / 次要，紫色位放日期+讲次名。
   有 ref 的任务从原始对象取结构化字段，没有的退回纯文本拆前缀。 */
function taskListTitleHTML(key,text,done){
 var x=taskByKey(key),r={label:text,est:0};
 if(x&&x.ref){
  var tf=rowTitleFields(x),pg=previewProgressOf(x);
  r.est=num(x.est)||0;r.hi=tf.hi;r.label0=tf.label0;r.partTag=tf.partTag;r.doneMark=tf.doneMark;
  if(normalizePhase(x.ref.phase)==='preview'&&pg.total>1)r.preview={total:pg.total,done:pg.done,mats:tf.mats};
 }
 return taskTitleHTML(r,done);
}
function taskRow(key,text,extra,sub,ro){
 var d=isDone(viewDay(),key),p=partOf(viewDay(),key),fx=taskByKey(key);
 var partBtn=ro?'':'<button class="toggle" data-act="part-sheet" data-k="'+esc(key)+'" data-label="'+esc(text)+'">'+(p>0&&p<100?'改比例':'部分')+'</button>';
 var fxMin=num(fx&&fx.dispEst)||num(fx&&fx.est)||0;  /* 今日任务的预填时长 = 这条安排的规定时长 */
 var focusBtn=ro?'':'<button class="toggle" data-act="task-focus" data-key="'+esc(key)+'" data-est="'+fxMin+'" data-label="'+esc(text)+'">⏱ 开始专注</button>';
 var prepBtn='<button class="toggle" data-act="task-prep" data-k="'+esc(key)+'" data-label="'+esc(text)+'" title="看这条要带什么资料、打印什么">📋 准备</button>';
 /* 电脑端专属：任务带 [课NN] 时给一个一键打开网课的按钮（手机版不加载 course-links.js，自然不显示） */
 var courseBtn='';
 if(!ro&&window.KG_COURSE_LINKS){
  var cname='';
  if(fx&&fx.ref&&fx.ref.type==='course'){
   var co=(ST.courses||[]).find(function(y){return y.id===fx.ref.id});
   cname=co?co.name:'';
  }
  var cp=window.KG_COURSE_LINKS.pick(text,cname);
  if(cp){
   var lno=fx&&fx.ref&&fx.ref.lesson?fx.ref.lesson:0;
   var ru=window.KG_COURSE_LINKS.roomUrl(cp.code,lno);
   courseBtn='<button class="toggle" data-act="open-course" data-code="'+esc(cp.code)+'" data-lesson="'+esc(lno)+'" title="'+esc(cp.name+(ru?' · 第'+lno+'讲直达':(cp.note?' · '+cp.note:'')))+'">▶ 网课'+(ru?'':'')+'</button>';
  }
 }
 /* v141 三行标题要够宽才不挤成一条竖线：标题独占一行，按钮另起一行右对齐 */
 var acts=focusBtn+partBtn+prepBtn+courseBtn+(ro?'':(extra||''));
 return '<div class="row" style="flex-wrap:wrap;gap:4px 8px;"><span class="check '+(d?'on':'')+'" data-act="toggle-task" data-k="'+esc(key)+'">'+(d?'✓':(p>0?p+'%':''))+'</span><div style="flex:1 1 120px;min-width:0;">'+taskListTitleHTML(key,text,d)+(sub?'<div class="tiny muted">'+esc(sub)+'</div>':'')+'</div>'+(acts?'<div style="flex:1 1 100%;text-align:right;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">'+acts+'</div>':'')+'</div>';
}
// ============ 今日安排：闪卡 / 知识点聚合节点 ============
// 把时间轴上逐条铺开的到期闪卡 / 知识点，聚合成「总节点 → 模块 → 细分模块 → 逐道」的可展开树。
// 最底层逐道仍用原来的打卡 key（r+错题id / n+知识点id），所以打卡 / 看题 / 统计完全不丢。
function hubObjOf(r,kind){var id=String(r.key||'').slice(1);return kind==='flash'?(ST.mistakes.find(function(m){return m.id===id})||null):(ST.notes.find(function(n){return n.id===id})||null)}
function flashNoteHubHTML(kind,list,t2){
 if(!list.length)return '';
 var isFlash=kind==='flash';
 var totalMin=list.reduce(function(a,r){return a+(num(r.est)||0)},0);
 var doneCnt=list.filter(function(r){return isDone(t2,r.key)}).length;
 var startMin=Math.min.apply(null,list.map(function(r){return r.start}));
 var mods={},modOrder=[];
 list.forEach(function(r){
  var o=hubObjOf(r,kind);
  var mod=(o&&String(o.module||'').trim())||'未分模块';
  var sub=(o&&String(o.subModule||'').trim())||'';
  if(!mods[mod]){mods[mod]={};modOrder.push(mod)}
  if(!mods[mod][sub])mods[mod][sub]=[];
  mods[mod][sub].push({r:r,o:o});
 });
 var byMod=UI.reciteView==='module';
 var body='<div class="chips" style="margin-bottom:6px"><button class="chip '+(byMod?'':'on')+'" data-act="recite-view" data-v="mixed">打散背</button><button class="chip '+(byMod?'on':'')+'" data-act="recite-view" data-v="module">按模块</button></div>';
 if(!byMod){
  list.forEach(function(r){var o=hubObjOf(r,kind),dn=isDone(t2,r.key);
   var label=isFlash?((o&&o.qNo?'第'+esc(o.qNo)+'题':'错题')+(o&&o.sourceName?' · '+esc(o.sourceName):'')):esc((o&&o.term)||r.label||'知识点');
   var oid=o?o.id:String(r.key||'').slice(1);
   body+='<div class="row" style="padding:4px 0"><span class="check '+(dn?'on':'')+'" data-act="plan-done" data-key="'+esc(r.key)+'">'+(dn?'✓':'')+'</span><span class="grow tiny'+(dn?' done':'')+'">['+esc((o&&o.module)||'未分模块')+'] '+label+'</span><button class="toggle" data-act="'+(isFlash?'open-flash':'open-note-flash')+'" data-id="'+esc(oid)+'">看</button></div>';
  });
 }else{
 modOrder.forEach(function(mod){
  var subs=mods[mod],subKeys=Object.keys(subs),modBody='';
  subKeys.forEach(function(sub){
   var items=subs[sub],inner='';
   items.forEach(function(it){
    var dn=isDone(t2,it.r.key);
    var label=isFlash?((it.o&&it.o.qNo?'第'+esc(it.o.qNo)+'题':'错题')+(it.o&&it.o.sourceName?' · '+esc(it.o.sourceName):'')):esc((it.o&&it.o.term)||it.r.label||'知识点');
    var oid=it.o?it.o.id:String(it.r.key||'').slice(1);
    inner+='<div class="row" style="padding:4px 0"><span class="check '+(dn?'on':'')+'" data-act="plan-done" data-key="'+esc(it.r.key)+'">'+(dn?'✓':'')+'</span><span class="grow tiny'+(dn?' done':'')+'">'+label+'</span><button class="toggle" data-act="'+(isFlash?'open-flash':'open-note-flash')+'" data-id="'+esc(oid)+'">看</button></div>';
   });
   if(sub)modBody+=subGroup('hub-'+kind+'-'+mod+'-'+sub,sub+' · '+items.length,items.length+'',inner,true);
   else modBody+=inner;
  });
  var modCount=subKeys.reduce(function(a,k){return a+subs[k].length},0);
  body+=subGroup('hub-'+kind+'-'+mod,mod+' · '+modCount+(isFlash?'道':'条'),modCount+'',modBody,true);
 });
 }
 return taskGroup('hub-'+kind,(isFlash?'今日闪卡':'今日知识点'),isFlash?'🃏':'📚',isFlash?'teal':'purple',fmtMin(startMin)+' · '+list.length+(isFlash?'道':'条')+' · '+doneCnt+'✓',body,true);
}

function fmtSpan(m){m=Math.max(1,Math.round(m));return m>=60?(Math.floor(m/60)+' 小时'+(m%60?' '+pad(m%60)+' 分钟':'')):(m+' 分钟')}
function minOf(s){var p=String(s||'0:0').split(':');return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0)}
/* 某一分钟点 m(0..1439) 是否落在固定时段内；跨夜段(end<start,如 23:00-06:30)同时屏蔽深夜和凌晨 */
function fixedBusyAt(f,m){var s=minOf(f.start),e=minOf(f.end);if(e>s)return m>=s&&m<e;if(e<s)return m>=s||m<e;return false}
function defaultSchedule(){return {fixed:[{id:'f1',label:'睡觉',start:'00:00',end:'07:00'},{id:'f2',label:'起床洗漱',start:'07:00',end:'07:30'},{id:'f3',label:'早饭',start:'07:30',end:'08:00'},{id:'f4',label:'午饭午休',start:'12:00',end:'13:30'},{id:'f5',label:'晚饭休息',start:'18:00',end:'19:30'},{id:'f6',label:'睡觉',start:'23:00',end:'24:00'}]}}
function defaultPrefs(){return {morning:['focus','memory','light'],afternoon:['focus'],evening:['light','course']}}
function slotOf(min){return min<720?'morning':min<1080?'afternoon':'evening'}
function typeOfTask(label,module){
 var s=String(module||''),lb=String(label||'');
 if(s==='网课进度'||/网课|第\d+讲/.test(lb))return 'course';
 if(s==='闪卡'||s==='知识点'||s==='到期闪卡'||s==='到期知识点'||s==='背诵计划'||/成语|常识|公式|知识点|背诵/.test(lb))return 'memory';
 if(/限时训练|套卷|数量|资料分析|申论/.test(lb))return 'focus';
 return 'light';
}
function typeName(t){return t==='focus'?'高专注':t==='memory'?'背诵积累':t==='course'?'网课':'轻任务'}
var COLOR_CHOICES=[['#C05746','砖红'],['#E08A3C','琥珀橙'],['#D4B23C','芥末黄'],['#5E9E5E','草绿'],['#2E86AB','湖蓝'],['#8B5FA8','薰衣草紫'],['#C77B9E','藕粉'],['#7C8C96','雾灰']];
function defaultTypeColors(){return {focus:'#C05746',memory:'#2E86AB',course:'#8B5FA8',light:'#7C8C96',study:'#E08A3C'}}
function typeColor(t){var c=ST.typeColors||defaultTypeColors();return c[t]||defaultTypeColors()[t]||'#5F5E5A'}
function planData(d){var t=d||viewDay();ST.dayPlan=ST.dayPlan||{};ST.dayPlan[t]=ST.dayPlan[t]||{est:{},assign:{},removed:{},custom:[],actual:{}};return ST.dayPlan[t]}
function activeSchemes(d){var wd=weekday(d||viewDay());return (ST.scheduleSchemes||[]).filter(function(x){return x.enabled!==false&&(!x.days||!x.days.length||x.days.indexOf(wd)>=0)})}
/* 编辑固定时段永远落在真实今天，不受日期回看影响 */
function activeScheme(){var a=activeSchemes(today());return a[0]||(ST.scheduleSchemes||[])[0]||null}
function fixedOverlap(a,b){return minOf(a.start)<minOf(b.end)&&minOf(b.start)<minOf(a.end)}
/* 今日实际生效的固定时间：所有已启用且周几匹配的方案叠加；同一时段冲突时列表靠上的方案优先 */
function currentFixed(d){
 var act=activeSchemes(d||viewDay());
 if(!act.length)return (ST.scheduleSchemes||[]).length?[]:((ST.schedule&&ST.schedule.fixed)||defaultSchedule().fixed);
 var out=[];
 act.forEach(function(sc){(sc.fixed||[]).forEach(function(f){
  if(!f||!f.start||!f.end)return;
  if(out.some(function(g){return fixedOverlap(f,g)}))return;
  out.push(f);
 })});
 out.sort(function(a,b){return minOf(a.start)-minOf(b.start)});
 return out;
}
/* 编辑面板正在改的那套方案（与今日叠加结果分开，避免改到别的方案） */
function editScheme(){var all=ST.scheduleSchemes||[],sc=all.find(function(x){return x.id===UI.fixedScheme});return sc||all[0]||null}
function editFixed(){var sc=editScheme();return sc&&sc.fixed?sc.fixed:((ST.schedule&&ST.schedule.fixed)||defaultSchedule().fixed)}
function setEditFixed(arr){var sc=editScheme();if(sc)sc.fixed=arr;ST.schedule.fixed=arr}
function reIdFixed(arr){return (arr||[]).map(function(f){var o=JSON.parse(JSON.stringify(f));o.id=uid();return o})}
/* 跨午夜时段：晚段(到24:00)与凌晨段(从00:00)按同名配对，在时间轴上互相标注 */
function fixedDoneMap(d){ST.fixedDone=ST.fixedDone||{};ST.fixedDone[d]=ST.fixedDone[d]||{};return ST.fixedDone[d]}
function toggleFixedDone(id){var d=viewDay(),m=fixedDoneMap(d);if(m[id])delete m[id];else m[id]=true;save();renderWork();toast(m[id]?cnDate(d)+' 已打卡这段学习':cnDate(d)+' 已取消打卡')}
var PLAN_BANDS=[
 {key:'easy',name:'轻松',min:60,max:90,mid:75},
 {key:'standard',name:'标准',min:90,max:120,mid:105},
 {key:'focus',name:'专注',min:120,max:180,mid:150},
 {key:'sprint',name:'冲刺',min:180,max:240,mid:210}
];
function planBand(k){return PLAN_BANDS.find(function(b){return b.key===k})||PLAN_BANDS[1]}
function planMin(cfg){return (cfg.dailyMin&&cfg.dailyBand==null)?cfg.dailyMin:planBand(cfg.dailyBand).mid}
function planGoalMinutes(g){
 var m=(g.accuracyMod?20:0)+(g.lessons||[]).reduce(function(a,x){return a+x.n*45},0)+(g.topics||[]).reduce(function(a,x){return a+x.n*30},0)+(g.questions||0)*2+(g.papers||0)*120;
 return m;
}
/* 真实投入分钟：今日安排打卡填的实际分钟 + 背诵秒表；专注结束后也写进 dayPlan.actual，自动纳入 */
function realInvestedMinutes(from,to){
 var m=0;
 Object.keys(ST.dayPlan||{}).forEach(function(d){
  if(from&&d<from)return;if(to&&d>to)return;
  var a=(ST.dayPlan[d]||{}).actual||{};
  Object.keys(a).forEach(function(k){m+=Math.max(0,num(a[k])||0)});
 });
 [].concat(ST.mistakes||[],ST.notes||[]).forEach(function(o){
  (o.rounds||[]).forEach(function(r){
   if(!r||typeof r.sec!=='number'||!(r.sec>0))return;
   var d=r.date||'';if(from&&d&&d<from)return;if(to&&d&&d>to)return;
   m+=r.sec/60;
  });
 });
 return Math.round(m);
}
function allocDays(from,to,count){
 var D=Math.max(1,dayDiff(from,to)+1),out=[];
 for(var i=0;i<Math.max(0,count);i++)out.push(addDays(from,Math.min(D-1,Math.floor(i*D/Math.max(1,count)))));
 return out;
}
function planSources(){
 var out=[];
 ST.courses.forEach(function(c){
  var total=num(c.totalLessons)||1,next=Math.max(1,num(c.mainNext)||1);
  if(next<=total)out.push({type:'course',id:c.id,name:c.name,from:next,to:total,remain:total-next+1,unit:'讲'});
 });
 ST.materials.forEach(function(m){
  var list=(m.topics||[]).filter(function(t){return t.status!=='已搞定'});
  if(list.length)out.push({type:'material',id:m.id,name:m.name,topicIds:list.map(function(t){return t.id}),topicNames:list.map(function(t){return t.name}),remain:list.length,unit:'章'});
 });
 return out;
}
function planGoalsFor(stageKey,wi,weeks,cfg,sources,totalDays){
 var acc=stageKey==='base'?60:stageKey==='strong'?70:80;
 acc=Math.min(88,acc+Math.floor((wi-1)/2));
 var mod=cfg.focus&&cfg.focus.length?(XC.find(function(m){return m.key===cfg.focus[0]})||{}).name:'言语理解';
 var lessons=sources.filter(function(s){return s.type==='course'}).map(function(s){return {id:s.id,name:s.name,from:s.from,n:Math.max(1,Math.ceil(s.remain/Math.max(1,weeks)))}});
 var topics=sources.filter(function(s){return s.type==='material'}).map(function(s){return {id:s.id,name:s.name,n:Math.max(1,Math.ceil(s.remain/Math.max(1,Math.ceil(totalDays/30))))}});
 return {accuracy:acc,accuracyMod:mod||'言语理解',lessons:lessons,topics:topics,questions:Math.max(70,Math.floor(planMin(cfg)*.5*7/2)),papers:stageKey==='sprint'?1:0,score:null};
}
function planMilestones(start,target,stageRange,cfg){
 var ms=[],cur=new Date(start+'T00:00:00'),end=new Date(target+'T00:00:00');
 var D=Math.max(1,dayDiff(start,target)),weeks=Math.max(1,Math.ceil(D/7)),wi=0,sources=planSources(),guard=0;
 while(cur<end&&guard++<60){
  var from=fmt(cur),to=addDays(from,6);if(to>target)to=target;
  var st=stageRange.find(function(s){return from>=s.from&&from<=s.to})||stageRange[stageRange.length-1];
  wi++;
  ms.push({id:uid(),type:'week',name:'第'+wi+'周 · '+st.name+'期',from:from,to:to,stage:st.key,goals:planGoalsFor(st.key,wi,weeks,cfg,sources,D)});
  cur.setDate(cur.getDate()+7);
 }
 var y=cur.getFullYear(),m=cur.getMonth(),mg=0;
 cur=new Date(start+'T00:00:00');
 while(cur<end&&mg++<14){
  var last=new Date(cur.getFullYear(),cur.getMonth()+1,0),toM=fmt(last);
  if(toM>target)toM=target;
  var fromM=fmt(cur);
  if(toM>=fromM&&dayDiff(fromM,toM)>=6){
   var stM=stageRange.find(function(s){return fromM>=s.from&&fromM<=s.to})||stageRange[stageRange.length-1];
   ms.push({id:uid(),type:'month',name:(cur.getMonth()+1)+'月节点 · '+stM.name+'期',from:fromM,to:toM,stage:stM.key,goals:planGoalsFor(stM.key,Math.max(1,Math.ceil(dayDiff(start,fromM)/7)),weeks,cfg,sources,D)});
  }
  cur=new Date(cur.getFullYear(),cur.getMonth()+1,1);
 }
 return ms;
}
function milestoneNow(ms){
 if(!ms||!ms.length)return null;
 var t=today(),hit=ms.find(function(x){return t>=x.from&&t<=x.to});
 return hit||ms.find(function(x){return x.to>=t})||ms[ms.length-1];
}
function milestoneStat(ms){
 if(!ms)return [];
 var g=ms.goals||{},out=[],papers=realPapers().filter(function(p){return p.date>=ms.from&&p.date<=ms.to}),cut=(g.accuracyMod&&XC.find(function(m){return m.name===g.accuracyMod})||{}).key;
 var c=0,tc=0;
 papers.forEach(function(p){var d=p.modules&&p.modules[cut];if(d&&d.total){c+=d.correct||0;tc+=d.total}});
 if(g.accuracyMod)out.push({label:'正确率',now:tc?Math.round(c/tc*100)+'%':'未记录',goal:'≥'+g.accuracy+'%',ok:!!tc&&c/tc*100>=g.accuracy});
 (g.lessons||[]).forEach(function(x){var co=ST.courses.find(function(y){return y.id===x.id}),now=co?Math.max(0,(num(co.mainNext)||1)-(x.from||1)+1):0;out.push({label:x.name,now:now+'/'+x.n+' 讲',goal:x.n+' 讲',ok:now>=x.n})});
 (g.topics||[]).forEach(function(x){var ma=ST.materials.find(function(y){return y.id===x.id}),now=ma?(ma.topics||[]).filter(function(t){return t.status==='已搞定'}).length:0;out.push({label:x.name,now:now+'/'+x.n+' 章',goal:x.n+' 章',ok:now>=x.n})});
 var qs=papers.reduce(function(a,p){return a+Object.keys(p.modules||{}).reduce(function(s,k){return s+((p.modules[k]||{}).total||0)},0)},0);
 out.push({label:'刷题量',now:qs+' 道',goal:(g.questions||0)+' 道',ok:qs>=g.questions});
 if(g.papers)out.push({label:'模考',now:papers.length+' 套',goal:g.papers+' 套',ok:papers.length>=g.papers});
 if(g.score)out.push({label:'目标分',now:papers.length?String(papers[papers.length-1].score):'未记录',goal:'≥'+g.score,ok:!!papers.length&&papers[papers.length-1].score>=g.score});
 return out;
}
var PLAN_STAGES=[{key:'base',name:'基础'},{key:'strong',name:'强化'},{key:'sprint',name:'冲刺'}];
var PLAN_TPL={
 base:{politics:'政治理论：知识点梳理 + 20 题',common:'常识判断：专项 30 题 + 积累',verbal:'言语理解：逻辑填空 30 题 + 生词整理',math:'数量关系：基础题型 10 题 + 错题归因',judge:'判断推理：图形/定义专项 20 题',data:'资料分析：公式速记 + 15 题',shenlun:'申论：归纳概括 1 题 + 对照范文'},
 strong:{politics:'政治理论：限时 25 题 + 错因归类',common:'常识判断：限时 30 题 + 时政回顾',verbal:'言语理解：限时 40 题 + 错项分析',math:'数量关系：限时 15 题 + 速算训练',judge:'判断推理：限时 35 题 + 规律总结',data:'资料分析：限时 20 题（25 分钟）',shenlun:'申论：综合分析 / 提出对策 1 题 + 批改'},
 sprint:{politics:'政治理论：套卷错题回炉 + 背诵',common:'常识判断：高频考点速记 + 错题',verbal:'言语理解：整套限时 + 错项分析',math:'数量关系：取舍策略 + 高频题型',judge:'判断推理：整套限时 + 规律复盘',data:'资料分析：整套限时 + 速算巩固',shenlun:'申论：整卷限时 + 复盘'}
};
function methodText(k){return (ST.methods&&ST.methods[k])||kindMethod(k)||''}
function methodName(k){var all=[];activeSubjects().forEach(function(s){(s.modules||[]).forEach(function(m){all.push(m)})});var f=all.filter(function(m){return m.key===k})[0];return (f&&f.name)||(XC.find(function(m){return m.key===k})||{}).name||(k==='common'?'常识时政':'申论')}
var WHOLE_METHODS={
 common:'常识：跟近一年时政热点、重要会议政策、重大成果，碎片时间听新闻；文史、科技高频，刷题积累关键词，看过答案留印象即可。',
 verbal:'言语：不靠语感，先通读把握感情色彩与逻辑再对比选项；拿不准用排除法；主旨题划分层次（总分/因果/并列），抓主旨句并学会自己归纳。',
 data:'资料：先花 30 秒浏览每段首句标记核心，再看题干带关键词回材料定位；掌握截位直除、分数比较、假设分配，陕西计算量大，多练估算不死精算。',
 judge:'判断：目标正确率 80%+；图推盯位置规律、数量规律（尤其面数量）；逻辑判断主攻加强削弱，记住「搭桥」「拆桥」。',
 math:'数量：不追求全对，抓基础分不拖后腿；赋值法、方程法、代入排除练熟，遇到同类题快速上手，难题直接跳过。',
 shenlun:'申论：不死背模板，依托材料作答；概括找准问题/措施/成效条理写清；对策落地分层；公文熟通知、倡议书格式，要点全部来自材料。'
};
/* 具体行动池：任务标题只写「做什么 / 多少题 / 多少分 / 哪一类」，方法条文留在「方法速查」里，
   不再塞进任务名。每个模块多套动作按天轮换，避免 7 天复制粘贴。 */
var ACTION_POOL={
 data:['资料分析 · 增长率 / 增长量 10 题限时 15 分','资料分析 · 比重 / 平均数 10 题限时 15 分','资料分析 · 混合运算 10 题限时 15 分','资料分析 · 倍数 / 比值 10 题限时 15 分','资料分析 · 隔年增长 10 题限时 15 分','资料分析 · 综合判断 10 题限时 15 分','资料分析 · 速算专项 15 题限时 20 分'],
 judge:['判断推理 · 图形推理 15 题限时 18 分','判断推理 · 定义判断 15 题限时 18 分','判断推理 · 类比推理 15 题限时 15 分','判断推理 · 逻辑判断（加强削弱）12 题限时 20 分','判断推理 · 一拖五 1 组限时 12 分','判断推理 · 图推数量规律 12 题限时 15 分','判断推理 · 混合小测 20 题限时 25 分'],
 verbal:['言语理解 · 逻辑填空 20 题限时 18 分','言语理解 · 片段阅读 15 题限时 20 分','言语理解 · 语句排序 / 衔接 12 题限时 15 分','言语理解 · 标题填入 / 意图判断 15 题限时 18 分','言语理解 · 逻辑填空生词回炉 20 题','言语理解 · 主题句划练 15 题限时 18 分','言语理解 · 混合小测 25 题限时 25 分'],
 math:['数量关系 · 工程 / 效率 8 题限时 15 分','数量关系 · 行程问题 8 题限时 15 分','数量关系 · 排列组合 8 题限时 15 分','数量关系 · 经济利润 8 题限时 15 分','数量关系 · 几何 / 容斥 8 题限时 15 分','数量关系 · 代入排除练手 10 题','数量关系 · 高频题型混合 10 题限时 20 分'],
 politics:['政治理论 · 考点速记 20 题 + 错题标注','政治理论 · 时政表述 20 题 + 错因归类','政治理论 · 限时 25 题 + 回看错题'],
 common:['常识判断 · 文史高频 20 题 + 笔记 5 条','常识判断 · 科技生活 20 题 + 笔记 5 条','常识判断 · 法律国情 20 题 + 笔记 5 条'],
 shenlun:['申论 · 概括归纳真题 1 题（300 字内）','申论 · 提出对策真题 1 题 + 对照要点','申论 · 综合分析真题 1 题 + 改写','申论 · 公文（通知 / 倡议书）1 题','申论 · 文章写作提纲 1 篇（列 5 段要点）','申论 · 小题 3 道限时练','申论 · 整卷限时作答 + 批改']
};
function actOf(mod,dayIdx){var a=kindAction(mod);return a[dayIdx%a.length]}
/* 旧计划任务标题净化：去掉拼在括号里的大段方法条文，让历史计划也不再是"方法论列表" */
function cleanTaskText(t){
 var s=String(t||'');
 s=s.replace(/（[^）]{25,}）/g,'');            // 去掉超长括号（整段方法）
 s=s.replace(/方法\s*\/\s*速算\s*\/\s*排除法/g,'').replace(/方法\s*\/\s*速算/g,'');
 s=s.replace(/\s{2,}/g,' ').trim();
 return s||'专项练习';
}
/* 错题复盘轮换角度：即便只有几道错题，7 天也做不同的事 */
var REVIEW_ANGLES=['只重做这 1 道并写出最优解','归类错因（盲区 / 粗心 / 方法）后重做','隔天回炉：先盖答案再做','把这题讲给自己听 1 遍','同题型再找 2 道练手','对照解析标出卡住的那一步','整理进错题本并设 3 天后复习'];
var WHOLE_SUBJECTS=[{key:'xingce',name:'行测',total:450},{key:'common',name:'常识时政（行测内模块）',total:200},{key:'shenlun',name:'申论',total:250}];
var WHOLE_STAGE_INFO={
 base:{name:'启动打底',desc:'12 月启动打底：行测主攻资料 / 判断 / 言语，听课学方法 + 基础题，暂不硬啃数量；申论跟课搭框架、多看参考答案学找点，不用大量动笔；稳住节奏。'},
 strong:{name:'分模块强化',desc:'12 月初—1 月底：行测分模块刷题提量，形成资料—判断—言语—常识—数量的专属做题顺序；复盘梳理错因，错题本只记题干 + 最优解，每周集中复盘；申论每种题型动手，一天练 3 道小题。'},
 sprint:{name:'套卷冲刺',desc:'2 月初—考前：每天上午 9:00–11:00 严格计时做行测套卷，优先近 5 年陕西省考真题，预留涂卡时间、到点停笔；错题区分粗心 / 漏洞 / 难题怪题，总结高频考点与联考出题偏好。'}
};
function wholeExam(x){return x==='陕西省考'||x==='国考'||/^(陕西省考|国考)（/.test(String(x||''))}
function wholeSubs(cfg){
 var d=(cfg&&cfg.subMinutes)||{};
 function v(k,def){return d[k]==null?def:Math.max(0,Math.round(num(d[k])||0))}
 return {xingce:v('xingce',180),shenlun:v('shenlun',90),common:v('common',60)}
}
function wholeSplit(total,ws){
 var s=ws.reduce(function(a,b){return a+b},0),out=[],acc=0;
 for(var i=0;i<ws.length;i++){var v=Math.max(0,Math.round(total*ws[i]/s));out.push(v);acc+=v}
 out[out.length-1]+=total-acc;return out;
}
function wholeStageRange(start,target){
 var D=Math.max(1,dayDiff(start,target)),Y=+start.slice(0,4),b1=Y+'-12-31',b2=(Y+1)+'-01-31',cuts=[];
 if(start<b1&&target>b1)cuts.push({key:'base',to:b1});
 if(target>b2&&(!cuts.length||b2>cuts[0].to))cuts.push({key:'strong',to:b2});
 if(cuts.length){
  var out=[],from=start;
  cuts.forEach(function(c){if(c.to<=from||c.to>=target)return;out.push({from:from,to:c.to});from=addDays(c.to,1)});
  if(from<=target)out.push({from:from,to:target});
  if(out.length===3)return out.map(function(x,i){return {key:['base','strong','sprint'][i],from:x.from,to:x.to,days:dayDiff(x.from,x.to)+1}});
 }
 var ds=[Math.max(1,Math.round(D*.3)),Math.max(1,Math.round(D*.45)),0];ds[2]=D-ds[0]-ds[1];
 if(ds[2]<1){ds[2]=1;ds[1]=Math.max(1,D-ds[0]-1)}
 var out2=[],off=0;['base','strong','sprint'].forEach(function(k,i){var from=addDays(start,off),to=addDays(start,off+ds[i]-1);out2.push({key:k,from:from,to:to,days:ds[i]});off+=ds[i]});
 return out2;
}
function pickWholeMod(stageKey,idx,focus,weak){
 var pool=stageKey==='base'?['data','judge','verbal']:['data','judge','verbal','math'];
 var hot=(focus||[]).concat(weak||[]).filter(function(k){return pool.indexOf(k)>=0&&k!=='common'&&k!=='politics'});
 if(hot.length&&idx%3===2)return hot[(Math.floor(idx/3))%hot.length];
 return pool[idx%pool.length];
}
function shortTip(s){return s.length>36?s.slice(0,36)+'…':s}
function planWeakMods(){
 var acc={};XC.forEach(function(m){acc[m.key]={c:0,t:0}});
 realPapers().forEach(function(p){if(!p.modules)return;XC.forEach(function(m){var d=p.modules[m.key];if(d&&d.total){acc[m.key].c+=(d.correct||0);acc[m.key].t+=d.total}})});
 return XC.map(function(m){return {key:m.key,rate:pct(acc[m.key].c,acc[m.key].t)}}).filter(function(x){return x.rate!=null&&x.rate<.7}).sort(function(a,b){return a.rate-b.rate}).slice(0,3).map(function(x){return x.key});
}
function planStageDays(base,D){
 var r=base==='zero'?[.5,.35,.15]:base==='good'?[.3,.4,.3]:[.4,.35,.25];
 var a=Math.max(1,Math.round(D*r[0])),b=Math.max(1,Math.round(D*r[1])),c=D-a-b;
 if(c<1){c=1;if(D>2)a=Math.max(1,D-b-1)}
 return [a,b,c];
}
function planBuild(cfg){
 if(wholeExam(cfg.exam))return planBuildWhole(cfg);
 var start=today(),D=Math.max(1,dayDiff(start,cfg.target)),days=planStageDays(cfg.base,D);
 var daily=planMin(cfg),seqMods=planModsFor(cfg.subjectKey||'xingce'),seq=[];for(var r=0;r<5;r++)seqMods.forEach(function(m){seq.push(m.key)});
 var weak=(cfg.focus||[]).concat(planWeakMods()).filter(function(k){return seqMods.some(function(m){return m.key===k})}).filter(function(k,i,a){return a.indexOf(k)===i});
 weak.forEach(function(k){seq.push(k)});
 var id=uid(),tasks=[],di=0,stageRange=[];
 PLAN_STAGES.forEach(function(st,si){
  var from=addDays(start,di),to=addDays(start,di+days[si]-1);stageRange.push({key:st.key,name:st.name,from:from,to:to,days:days[si]});
  di+=days[si];
 });
 var milestones=planMilestones(start,cfg.target,stageRange,cfg),refs={},courseCursor={},matCursor={};
 var oldPid=ST.studyPlan&&ST.studyPlan.id,oldMs=(oldPid&&ST.studyPlan&&ST.studyPlan.milestones)||[];
 milestones.forEach(function(ms,i){
  if(!oldMs[i]||!oldMs[i].goals)return;
  var og=JSON.parse(JSON.stringify(oldMs[i].goals));
  og.lessons=(og.lessons||[]).map(function(x){var co=ST.courses.find(function(c){return c.id===x.id});return Object.assign({},x,{from:co?Math.max(1,num(co.mainNext)||1):(x.from||1)})});
  ms.goals=og;
 });
 milestones.filter(function(ms){return ms.type==='week'}).forEach(function(ms){
  (ms.goals.lessons||[]).forEach(function(x){
   var co=ST.courses.find(function(y){return y.id===x.id});if(!co)return;
   var from=courseCursor[x.id]!=null?courseCursor[x.id]:x.from,ds=allocDays(ms.from,ms.to,x.n),used=0;
   var per=Math.max(10,num(co.minPerLesson)||45),parts=Math.max(1,Math.ceil(per/Math.max(30,daily)));
   for(var k=0;k<x.n;k++){
    var lesson=from+k;if(lesson>(num(co.totalLessons)||1))break;
    var d=ds[k],chunk=Math.round(per/parts);
    for(var q=0;q<parts;q++){
     var dd=addDays(d,q),more=parts>1?('（'+(q+1)+'/'+parts+' · '+(q<parts-1?'剩余 '+(per-chunk*(q+1))+' 分，下一段继续':'收尾')+'）'):'';
     (refs[dd]=refs[dd]||[]).push({text:'网课 · '+co.name+' 第 '+lesson+' 讲 '+chunk+' 分'+more,est:chunk,ref:{type:'course',id:co.id,lesson:lesson,part:q+1,parts:parts},mod:'course',modName:'网课'});
    }
    used++;
   }
   courseCursor[x.id]=from+used;
  });
  (ms.goals.topics||[]).forEach(function(x){
   var ma=ST.materials.find(function(y){return y.id===x.id});if(!ma)return;
   var pending=(ma.topics||[]).filter(function(t){return t.status!=='已搞定'}),off=matCursor[x.id]||0,ds=allocDays(ms.from,ms.to,x.n),used=0;
   for(var k=0;k<x.n&&off+k<pending.length;k++){
    var tp=pending[off+k],d=ds[k];
    (refs[d]=refs[d]||[]).push({text:'资料 · '+ma.name+' · '+tp.name,est:30,ref:{type:'material',id:ma.id,topicId:tp.id},mod:'material',modName:'资料'});
    used++;
   }
   matCursor[x.id]=off+used;
  });
 });
 var oldPid=ST.studyPlan&&ST.studyPlan.id,oldByDay={};
 if(oldPid)ST.tasks.filter(function(x){return x.planId===oldPid}).forEach(function(x){(oldByDay[x.date]=oldByDay[x.date]||[]).push(x)});
 function newTask(date,o,slot){
  var old=oldByDay[date]&&oldByDay[date][slot];
  return Object.assign({id:old?old.id:id+'_'+date+'_'+slot,date:date,done:false,createdAt:Date.now(),planId:id,source:'备考计划',est:20},o);
 }
 var seqIdx=0;
 for(var d=0;d<D;d++){
  var date=addDays(start,d),slot=0,budget=daily;
  (refs[date]||[]).forEach(function(r){tasks.push(newTask(date,r,slot++));budget-=r.est});
  var st=stageRange.find(function(s){return date>=s.from&&date<=s.to})||stageRange[stageRange.length-1];
  if(st.key==='sprint'&&new Date(date+'T00:00:00').getDay()===0){
   tasks.push(newTask(date,{text:'冲刺 · 全真模考 1 套（严格计时 + 复盘）',est:Math.max(90,daily),mod:'mock',modName:'模考',stage:st.key},slot++));budget=0;
  }
  if(cfg.shenlun&&budget>=25){tasks.push(newTask(date,{text:PLAN_TPL[st.key].shenlun,est:25,mod:'shenlun',modName:'申论',stage:st.key},slot++));budget-=25}
  var n=Math.max(1,Math.min(4,Math.round(budget/25))),est=Math.max(10,Math.round(budget/n));
  var wkSeq=seq.slice(),wfocus=focusForWeek(date,cfg.focus||[]).filter(function(k){return k!=='common'&&k!=='politics'});
  if(wfocus.length)wkSeq=wfocus.concat(wkSeq.filter(function(k){return wfocus.indexOf(k)<0}));
  for(var s=0;s<n&&budget>0;s++){
   var mod=wkSeq[(seqIdx++)%wkSeq.length],name=kindModuleName(cfg.subjectKey||'xingce',mod);
   var tpl=kindTpl(st.key),txt=tpl[mod]||(name+'：专项练习 20 题 + 错题归因');
   tasks.push(newTask(date,{text:st.name+' · '+txt,est:est,mod:mod,modName:name,stage:st.key},slot++));
  }
 }
 if(cfg.replaceOld!==false)ST.tasks=ST.tasks.filter(function(x){return !x.planId});
 ST.tasks=tasks.concat(ST.tasks);
 ST.studyPlan={id:id,start:start,target:cfg.target,exam:cfg.exam,base:cfg.base,dailyBand:cfg.dailyBand||'standard',dailyMin:daily,shenlun:!!cfg.shenlun,focus:cfg.focus||[],reviewWeekday:cfg.reviewWeekday||0,weak:weak,ratio:days,stages:stageRange,milestones:milestones,createdAt:Date.now(),adjustChecked:''};
 save();return ST.studyPlan;
}
function planBuildWhole(cfg){
 var start=today(),target=cfg.target,D=Math.max(1,dayDiff(start,target));
 var sub=wholeSubs(cfg),total=sub.xingce+sub.common+sub.shenlun;
 var stages=wholeStageRange(start,target);
 var stageRange=stages.map(function(s){var info=WHOLE_STAGE_INFO[s.key];return {key:s.key,name:info.name,desc:info.desc,from:s.from,to:s.to,days:s.days}});
 var weak=(cfg.focus||[]).concat(planWeakMods()).filter(function(k,i,a){return a.indexOf(k)===i});
 var id=uid(),ms=planMilestones(start,target,stageRange,cfg);
 ms.forEach(function(m){
  var days=dayDiff(m.from,m.to)+1,st=stageRange.find(function(s){return m.from>=s.from&&m.from<=s.to})||stageRange[stageRange.length-1];
  m.goals.hours={xingce:Math.round(sub.xingce*days/60*10)/10,common:Math.round(sub.common*days/60*10)/10,shenlun:Math.round(sub.shenlun*days/60*10)/10};
  m.goals.stageKey=st.key;m.goals.stageDesc=st.desc;
 });
 var refs={},courseCursor={},matCursor={};
 ms.filter(function(m){return m.type==='week'}).forEach(function(m){
  (m.goals.lessons||[]).forEach(function(x){
   var co=ST.courses.find(function(y){return y.id===x.id});if(!co)return;
   var from=courseCursor[x.id]!=null?courseCursor[x.id]:x.from,ds=allocDays(m.from,m.to,x.n),used=0;
   var per=Math.max(10,num(co.minPerLesson)||45),parts=Math.max(1,Math.ceil(per/Math.max(30,total))),subKey=/申论/.test(co.name)?'shenlun':'xingce';
   for(var k=0;k<x.n;k++){
    var lesson=from+k;if(lesson>(num(co.totalLessons)||1))break;
    var d=ds[k],chunk=Math.round(per/parts);
    for(var q=0;q<parts;q++){
     var dd=addDays(d,q),more=parts>1?('（'+(q+1)+'/'+parts+' · '+(q<parts-1?'剩余 '+(per-chunk*(q+1))+' 分，下一段继续':'收尾')+'）'):'';
     (refs[dd]=refs[dd]||[]).push({text:'网课 · '+co.name+' 第 '+lesson+' 讲 '+chunk+' 分'+more,est:chunk,ref:{type:'course',id:co.id,lesson:lesson,part:q+1,parts:parts},mod:'course',modName:'网课',sub:subKey});
    }
    used++;
   }
   courseCursor[x.id]=from+used;
  });
  (m.goals.topics||[]).forEach(function(x){
   var ma=ST.materials.find(function(y){return y.id===x.id});if(!ma)return;
   var pending=(ma.topics||[]).filter(function(t){return t.status!=='已搞定'}),off=matCursor[x.id]||0,ds=allocDays(m.from,m.to,x.n),used=0,subKey=/申论/.test(ma.name)?'shenlun':'xingce';
   for(var k=0;k<x.n&&off+k<pending.length;k++){
    var tp=pending[off+k],d=ds[k];
    (refs[d]=refs[d]||[]).push({text:'资料 · '+ma.name+' · '+tp.name,est:30,ref:{type:'material',id:ma.id,topicId:tp.id},mod:'material',modName:'资料',sub:subKey});
    used++;
   }
   matCursor[x.id]=off+used;
  });
 });
 var oldPid=ST.studyPlan&&ST.studyPlan.id,oldByDay={};
 if(oldPid)ST.tasks.filter(function(x){return x.planId===oldPid}).forEach(function(x){(oldByDay[x.date]=oldByDay[x.date]||[]).push(x)});
 function newTask(date,o,slot){
  var old=oldByDay[date]&&oldByDay[date][slot];
  return Object.assign({id:old?old.id:id+'_'+date+'_'+slot,date:date,done:false,createdAt:Date.now(),planId:id,source:'备考计划',est:20},o);
 }
 var tasks=[],seqIdx=0;
 var reviewDay=cfg.reviewWeekday||0;
 // 真实数据池：让复盘任务结合错题 / 知识点 / 背诵，而不是通用模板
 var rpMistakes=(ST.mistakes||[]).filter(function(m){return m&&m.content}).slice(0,80);
 var rpNotes=(ST.notes||[]).filter(function(n){return n&&n.kind!=='word'&&n.kind!=='affair'&&n.term}).slice(0,80);
 var rpRecite=(ST.milestones||[]).slice(0,20);
 var SL_TOPICS=slPaperCfg().topics;
 var COMMON_TOPICS=['近一年时政要闻','重要会议与政策文件','科技 / 文史高频','重大成果与热点','法律与国情'];
 for(var d=0;d<D;d++){
  var date=addDays(start,d),slot=0,st=stageRange.find(function(s){return date>=s.from&&date<=s.to})||stageRange[stageRange.length-1];
  var dayIdx=dayDiff(start,date),dow=new Date(date+'T00:00:00').getDay(),isReviewDay=dow===reviewDay;
  var budget={xingce:sub.xingce,common:sub.common,shenlun:sub.shenlun};
  (refs[date]||[]).forEach(function(r){tasks.push(newTask(date,Object.assign({stage:st.key},r),slot++));budget[r.sub]-=r.est});
  var bx=Math.max(0,budget.xingce);
  if(bx>0){
   var p=wholeSplit(bx,[30,120,30]),wkFocus=focusForWeek(date,cfg.focus||[]),tipMod=pickWholeMod(st.key,seqIdx++,wkFocus,weak),modName=(XC.find(function(m){return m.key===tipMod})||{}).name||tipMod;
   // 行动全部具体化：题量 + 限时 + 对象；方法条文只在「方法速查」里查，不再进任务名
   if(p[0]>=10)tasks.push(newTask(date,{text:actOf(tipMod,dayIdx),est:p[0],mod:'course',modName:'行测技巧',sub:'xingce',stage:st.key},slot++));
   if(st.key==='sprint'&&p[1]>=10)tasks.push(newTask(date,{text:'全真模考 · 上午 9:00–11:00 完成 1 套行测真题（涂卡计时，到点停笔）',est:p[1],mod:'mock',modName:'模考',sub:'xingce',stage:st.key},slot++));
   else if(st.key!=='sprint'&&p[1]>=10)tasks.push(newTask(date,{text:actOf(tipMod,dayIdx+3),est:p[1],mod:tipMod,modName:modName,sub:'xingce',stage:st.key},slot++));
   var rpM=rpMistakes.length?rpMistakes[dayIdx%rpMistakes.length]:null;
   var rpLabel=rpM?(rpM.qNo?'第 '+rpM.qNo+' 题':'这道「'+String(rpM.content).slice(0,12)+'」'):'1 道 '+modName+' 错题';
   var rpText=(rpM?'复盘 '+rpLabel:'从错题本挑 '+rpLabel)+'：'+REVIEW_ANGLES[dayIdx%REVIEW_ANGLES.length];
   if(p[2]>=10)tasks.push(newTask(date,{text:'错题复盘 · '+rpText,est:p[2],mod:'review',modName:'复盘',sub:'xingce',stage:st.key},slot++));
  }
  var bc=Math.max(0,budget.common);
  if(bc>0){
   var pc=wholeSplit(bc,st.key==='sprint'?[1,1,1]:[1,1]);
   var ct=COMMON_TOPICS[dayIdx%COMMON_TOPICS.length];
   if(pc[0]>=10)tasks.push(newTask(date,{text:'常识时政 · '+ct+' 题库 15 题，错题摘 3 个关键词',est:pc[0],mod:'common',modName:'常识时政',sub:'xingce',subMod:'common',stage:st.key},slot++));
   if(pc[1]>=10)tasks.push(newTask(date,{text:'常识时政 · 听新闻 10 分钟，记 2 条'+ct+'要点',est:pc[1],mod:'common',modName:'常识时政',sub:'xingce',subMod:'common',stage:st.key},slot++));
   if(pc[2]>=10)tasks.push(newTask(date,{text:'常识时政 · '+ct+' 限时小测 15 题 + 回炉昨日错题',est:pc[2],mod:'common',modName:'常识时政',sub:'xingce',subMod:'common',stage:st.key},slot++));
  }
  var bs=Math.max(0,budget.shenlun);
  if(bs>0){
   var ps=wholeSplit(bs,[40,60,50]);
   var slAct=actOf('shenlun',dayIdx),slType=SL_TOPICS[dayIdx%SL_TOPICS.length];
   if(ps[0]>=10)tasks.push(newTask(date,{text:'申论 · 精读 '+slType+' 参考答案 1 篇，标出 5 个得分点',est:ps[0],mod:'shenlun',modName:'申论',sub:'shenlun',stage:st.key},slot++));
   if(ps[1]>=10)tasks.push(newTask(date,{text:slAct,est:ps[1],mod:'shenlun',modName:'申论',sub:'shenlun',stage:st.key},slot++));
   if(ps[2]>=10)tasks.push(newTask(date,{text:'申论 · 批改今天的'+slType+'这道题，按参考答案补漏并写 3 条改进',est:ps[2],mod:'shenlun',modName:'申论',sub:'shenlun',stage:st.key},slot++));
  }
  // 每周复盘日：加复盘 + 结合背诵里程碑
  if(isReviewDay){
   var reviewNote=rpNotes.length?rpNotes[dayIdx%rpNotes.length].term:'';
   var reciteName=rpRecite.length?rpRecite[dayIdx%rpRecite.length].name:'';
   tasks.push(newTask(date,{text:'周复盘 · 本周错题/知识点回炉'+(reviewNote?'（如：'+String(reviewNote).slice(0,20)+'）':'')+(reciteName?' + 背诵「'+reciteName+'」':''),est:Math.max(20,Math.round(total*.2)),mod:'review',modName:'复盘',stage:st.key},slot++));
  }
 }
 if(cfg.replaceOld!==false)ST.tasks=ST.tasks.filter(function(x){return !x.planId});
 ST.tasks=tasks.concat(ST.tasks);
 ST.studyPlan={id:id,start:start,target:target,exam:cfg.exam,mode:'whole',subMinutes:sub,subjectTotals:{xingce:450,common:200,shenlun:250},base:cfg.base||'normal',dailyBand:cfg.dailyBand||'standard',dailyMin:total,focus:cfg.focus||[],reviewWeekday:cfg.reviewWeekday||0,weak:weak,ratio:stages.map(function(s){return s.days}),stages:stageRange,milestones:ms,createdAt:Date.now(),adjustChecked:''};
 save();return ST.studyPlan;
}
/* v225 恢复期爬坡：计划起始日起第1/2/3周只显示 ramp<=1/2/3 的任务，第4周起全部显示。
   只影响「今日安排/今日任务」的展示，打卡/进度统计仍按全部任务算，关掉 ST.rampMode 即看全部。 */
function rampWeek(d){
 var pl=ST.studyPlan;if(!pl||!pl.start)return 99;
 var day=d||today(),diff=dayDiff(pl.start,day);
 if(diff<0)return 1;              // 计划开始前按第1周
 return Math.floor(diff/7)+1;
}
function rampVisible(x,d){
 if(!ST.rampMode)return true;
 var r=x&&x.ramp;
 if(r==null||r===0)return true;   // 无标记/模考日：照常显示
 var w=rampWeek(d);
 if(w>=4)return true;             // 第4周起全放开
 return r<=w;
}
/* v257 恢复期作息渐进：与 ramp 同源(studyPlan.start)，改为「每天小幅提前」而不是按周跳档。
   锚点（相对计划起始日天数）：第0天12:00 → 第7天11:30 → 第14天10:30 → 第21天09:00 → 第28天06:30。
   每7天为一段过渡期，段内逐日线性插值并取整到5分钟；睡觉时间与销卯宽限同步平滑前移。
   宽限实现：把原生销卯检查截止时间设为「起算+宽限」，期间任意时刻拍照都算已销卯，不扣80两。 */
var WAKE_ANCHORS=[
 {d:0, wake:720, bed:1560, grace:60},   /* 12:00 起 · 次日02:00 睡 */
 {d:7, wake:690, bed:1530, grace:60},   /* 11:30 起 · 次日01:30 睡 */
 {d:14,wake:630, bed:1470, grace:40},   /* 10:30 起 · 次日00:30 睡 */
 {d:21,wake:540, bed:1410, grace:20},   /* 09:00 起 · 23:30 睡 */
 {d:28,wake:390, bed:1380, grace:0}     /* 06:30 起 · 23:00 睡 */
];
function wakePlanOf(d){
 var day=d||today(),w=rampWeek(day),on=ST.wakeRamp!==false;
 var ov=(ST.wakeOnDate||{})[day];
 if(ov&&/^\d{1,2}:\d{2}$/.test(ov)){
  var om=minOf(ov),bm=(om-420+1440)%1440;
  return {week:w,on:on,active:true,wake:ov,bed:fmtMin(bm),early:fmtMin(om+10),grace:20,deadline:fmtMin(om+30),override:true};
 }
 /* v298：固定起床——从指定日起每天都按同一时间起，不再按渐进锚点一天早一天晚；单日 wakeOnDate 仍优先 */
 var hd=ST.wakeHold;
 if(hd&&hd.wake&&/^\d{1,2}:\d{2}$/.test(hd.wake)&&dayDiff(hd.from||day,day)>=0){
  var hm=minOf(hd.wake),hbm=(hm-420+1440)%1440;
  return {week:w,on:on,active:true,wake:hd.wake,bed:fmtMin(hbm),early:fmtMin(hm+10),grace:20,deadline:fmtMin(hm+30),override:true,hold:true};
 }
 var pl=ST.studyPlan,diff=(pl&&pl.start)?dayDiff(pl.start,day):28;
 if(!on||diff<0||diff>=28){
  return {week:w,on:on,active:false,wake:'06:30',bed:'23:00',early:'06:40',grace:0,deadline:'06:40'};
 }
 var i=0;while(i<WAKE_ANCHORS.length-2&&diff>WAKE_ANCHORS[i+1].d)i++;
 var a=WAKE_ANCHORS[i],b=WAKE_ANCHORS[i+1],f=(diff-a.d)/(b.d-a.d);
 var wm=Math.round((a.wake+(b.wake-a.wake)*f)/5)*5;
 var bm=Math.round((a.bed+(b.bed-a.bed)*f)/5)*5;
 var grace=Math.round((a.grace+(b.grace-a.grace)*f)/5)*5;
 return {week:w,on:on,active:true,wake:fmtMin(wm),bed:fmtMin(bm%1440),early:fmtMin(wm),
         grace:grace,deadline:fmtMin(wm+grace)};
}
/* 只变换今日时间轴的固定时段视觉，不动 ST.schedule.fixed 原始数据。
   恢复期工作日：睡觉=bed→wake、起床=wake→wake+60，过滤与起床块重叠的生活块（情况不变数据）。
   周末保留家教课与模考时段，不后移。 */
function wakeShiftFixed(list,d){
 var wp=wakePlanOf(d);
 if(!wp.active||weekday(d)>=6)return list;
 var wm=minOf(wp.wake),wakeEnd=wm+60;
 /* 跨午夜的睡觉块拆成「23:00–24:00」和「00:00–06:30」两段；去掉凌晨段，由晚段统一延到 wake，避免双重睡觉块 */
 list=list.filter(function(f){return !(/睡觉/.test(f.label||'')&&minOf(f.start)===0)});
 return list.map(function(f){
  var o=JSON.parse(JSON.stringify(f)),lb=o.label||'';
  if(/起床/.test(lb)){o.start=wp.wake;o.end=fmtMin(wakeEnd)}
  else if(/政治理论一讲/.test(lb)){o.start=wp.wake;o.end=fmtMin(wm+40)}
  else if(/早饭/.test(lb)){o.start=fmtMin(wm+40);o.end=fmtMin(wm+60)}
  else if(/睡觉/.test(lb)){o.start=f.start;o.end=wp.wake}
  return o;
 }).filter(function(f){
  var lb=f.label||'';if(/起床|睡觉/.test(lb))return true;
  var s=minOf(f.start),e=minOf(f.end);
  return !(s<wakeEnd&&e>wm);
 });
}
/* v227 恢复期工作日任务时段重排：按原顺序从「起床+60分」起顺序排布，
   跳过固定时段冲突，收尾任务固定22:30-23:00；不越界、不改 ST 原始数据。 */
function rampRangeBusy(fixed,s,e){
 for(var m=s;m<e;m+=5)if(fixed.some(function(f){return fixedBusyAt(f,m)}))return true;
 return false;
}
function rampTaskSchedule(d,fixed){
 var wp=wakePlanOf(d);
 if(!wp.active||weekday(d)>=6||ST.wakeRamp===false)return null;
 var tasks=collectTasks(d).filter(function(x){return x.timeStart!=null});
 if(!tasks.length)return null;
 var wm=minOf(wp.wake),cur=wm+60,map={};
 var order=tasks.slice().sort(function(a,b){return a.timeStart-b.timeStart});
 order.forEach(function(x){
  if(/^收尾/.test(x.text||x.label||''))return;
  var est=Math.max(1,num(x.est)||30),guard=0;
  while(rampRangeBusy(fixed,cur,cur+est)&&guard++<144){cur+=10}
  if(cur+est>22*60)return;
  map[x.key]={start:cur,end:cur+est};
  cur+=est+10;
 });
 order.forEach(function(x){
  if(/^收尾/.test(x.text||x.label||''))map[x.key]={start:22*60+30,end:23*60};
 });
 return map;
}
/* 把本周销卯截止时间同步给原生 APK（仅截止变化时写，不打断用户手动设置） */
function syncWakeRampEarly(){
 try{
  var WG=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard;
  if(!WG||!WG.enableEarly||!WG.getEarlyStatus)return;
  var wp=wakePlanOf(today()),key='kg-wake-deadline-'+today();
  /* wakeRamp=false 时 wakePlanOf 返回 06:40，关掉开关也会把截止同步回原设定 */
  if(localStorage.getItem(key)===wp.deadline)return;
  WG.getEarlyStatus().then(function(s){
   if(s.deadline===wp.deadline){localStorage.setItem(key,wp.deadline);return}
   WG.enableEarly({deadline:wp.deadline}).then(function(){localStorage.setItem(key,wp.deadline)}).catch(function(){});
  }).catch(function(){});
 }catch(e){}
}
function rampBannerHTML(d){
 var pl=ST.studyPlan;if(!pl||!ST.rampMode)return '';
 var w=rampWeek(d);if(w<1||w>3)return '';
 var all=ST.tasks.filter(function(x){return x.date===d&&!x.noSchedule&&!(x.ref&&x.ref.type==='review')});
 var shown=all.filter(function(x){return rampVisible(x,d)}),hid=all.length-shown.length;
 var mins=[290,380,500][w-1];
 return '<div class="card" style="margin-bottom:10px;padding:10px 12px;">'
  +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'
  +'<div style="font-size:13px;line-height:1.6"><b>恢复期 · 第 '+w+' 周</b>　今天只排 <b>'+mins+' 分钟</b>核心任务'+(hid?('，另有 '+hid+' 项留到后面几周'):'')+'。目标 210 分不变，先把每天坐下来这件事稳住。</div>'
  +'<button class="toggle" data-act="ramp-toggle">看全部任务</button></div>'
  +'<div class="tiny muted" style="margin-top:6px">第2周 380 分 · 第3周 500 分 · 第4周起恢复全部 650 分。状态好想多做，点「看全部任务」。</div>'
  +wakeRampTipHTML(d)+'</div>';
}
/* v257：作息逐日过渡文案，按本周锚点动态生成 */
function wakeRampTipHTML(d){
 var pl=ST.studyPlan;if(!pl||!pl.start||ST.wakeRamp===false)return '';
 var wp=wakePlanOf(d);if(!wp.active)return '';
 var w=wp.week,ws=wakePlanOf(addDays(pl.start,(w-1)*7)),we=wakePlanOf(addDays(pl.start,w*7));
 var step=Math.round((minOf(ws.wake)-minOf(we.wake))/6);
 var shiftTip=(weekday(d)<6)?'；<b>任务时段已从 07:30 整体顺延到 '+fmtMin(minOf(wp.wake)+60)+' 开始</b>':'';
 var hd=ST.wakeHold,fixed=!!(hd&&hd.wake&&dayDiff(hd.from||d,d)>=0);
 var tail=fixed?('📌 已固定 <b>'+esc(hd.wake)+' 起</b>（自 '+esc(hd.from||d)+' 起，不再跳档）')
             :('本周 '+ws.wake+' → '+we.wake+'（每天约提前 '+step+' 分），不突然跳档。');
 return '<div class="tiny muted" style="margin-top:6px;padding-top:6px;border-top:1px dashed #E6DFF0">🌅 作息：<b>'+wp.wake+' 起</b>、'+wp.bed+' 睡；销卯 '+wp.early+' 起算，<b>'+wp.deadline+' 前拍照都不扣 80 两</b>（宽限 '+wp.grace+' 分）'+shiftTip+'。'+tail
  +' <button class="toggle" data-act="wake-hold">📌 '+(fixed?'改固定起床':'固定起床')+'</button>'
  +(fixed?' <button class="toggle" data-act="wake-hold-clear">取消固定</button>':'')
  +' <button class="toggle" data-act="wake-toggle">改回原作息</button></div>';
}
/* v298：固定起床设置弹窗（从指定日起每天同一时间，避免渐进锚点造成隔天跳变） */
function wakeHoldSheet(){
 var hd=ST.wakeHold||{},wp=wakePlanOf(today());
 showSheet('<h2>📌 固定起床时间</h2><div class="note blue" style="margin-bottom:10px">从起始日起每天都按同一时间起、同一时间销卯（睡 7 小时、起床后 10 分起算销卯、30 分截止），不再按渐进锚点一天早一天晚。单日覆盖仍优先。</div>'
  +'<div class="grid2"><div class="field" style="margin:0"><label>起床时间</label><input id="wh-wake" type="time" value="'+esc(hd.wake||wp.wake||'08:30')+'"></div>'
  +'<div class="field" style="margin:0"><label>起始日期</label><input id="wh-from" type="date" value="'+esc(hd.from||today())+'"></div></div>'
  +'<div class="row" style="margin-top:12px;"><button class="btn primary grow" data-act="wake-hold-save">保存固定</button>'
  +(hd.wake?'<button class="btn" data-act="wake-hold-clear">取消固定</button>':'')
  +'<button class="btn" data-act="sheet-close">关闭</button></div>');
}
/* v225：计划任务匹配——生成计划用 planId===pl.id，AI 导入计划每次导入换新 planId，
   故改为「落在 studyPlan 起止范围内、且是 AI 计划/有 planId 的任务」都算，修好导入计划从不减量的问题。 */
function planTasksOf(pl){
 if(!pl)return [];
 var s=pl.start||'',e=pl.target||'';
 return ST.tasks.filter(function(x){
  if(!x.date||x.date<s||x.date>e)return false;
  return x.planId||x.source==='AI计划';
 });
}
function planAutoAdjust(){
 var pl=ST.studyPlan;if(!pl)return;
 var t=today(),list=planTasksOf(pl).filter(function(x){return x.date<t});
 if(!list.length)return;
 var dates=list.map(function(x){return x.date}).sort(),last=dates[dates.length-1];
 if(pl.adjustChecked===last)return;
 pl.adjustChecked=last;
 var day=list.filter(function(x){return x.date===last}),doneN=day.filter(function(x){return isDone(last,'t'+x.id)}).length,rate=doneN/day.length;
 /* v228：废掉「自动把任务预估时长 ×0.85」——实际耗时不会因昨天没做完而缩短，
    只会把 20/50/10/120 分压成 17/43/9/102 这类碎数字，且让到点提醒对不上真实耗时。
    减量统一由恢复期 ramp 分层（减任务条数）完成，这里只记录完成率供参考。 */
 if(rate<.7){
  pl.lastAdjust={date:t,rate:rate,until:'',noShrink:true};
 }
 save();
}
function planDrift(pl){
 if(!pl)return '';
 var t=today(),list=ST.tasks.filter(function(x){return x.planId===pl.id&&x.date>=t&&x.ref&&x.ref.type==='course'}),out='';
 list.some(function(x){var co=ST.courses.find(function(c){return c.id===x.ref.id});if(co&&(num(co.mainNext)||1)>x.ref.lesson){out=co.name+' 已看到第 '+(num(co.mainNext)||1)+' 讲，计划还排在第 '+x.ref.lesson+' 讲';return true}return false});
 return out;
}
// ============ 批量清理任务（按来源分类 / 多选 / 整组删） ============
function taskSourceKey(x){
 if(x.planId&&String(x.planId).indexOf('ai-')===0)return'AI计划';
 if(x.planId)return (x.source||'备考计划');
 if(x.source==='临时清单'||!x.source)return'手动 / 临时清单';
 return x.source;
}
function taskGroupedBySource(){
 var all=ST.tasks.slice(),map={},order=[];
 all.forEach(function(x){var k=taskSourceKey(x);if(!map[k]){map[k]=[];order.push(k)}map[k].push(x)});
 return order.map(function(k){return {key:k,list:map[k].sort(function(a,b){return a.date<b.date?-1:1})}});
}
function batchCleanSheet(){
 UI.cleanSel=UI.cleanSel||{};
 var groups=taskGroupedBySource(),selN=Object.keys(UI.cleanSel).filter(function(k){return UI.cleanSel[k]}).length;
 var h='<h2>批量清理任务</h2><div class="note" style="margin-bottom:10px;">任务按<b>来源</b>分类。勾选后可一次删除，也可整组删除；「保留」可只删选中的、留下没勾的。删除不可恢复，打卡记录会一起移除。</div>';
 /* 工具栏吸顶：几百条任务滚到哪儿都能直接全选/删除，不用再滑回底部 */
 h+='<div class="row cleanbar" style="gap:6px;margin-bottom:8px"><button class="btn sm" data-act="clean-sel-all">全选</button><button class="btn sm" data-act="clean-sel-none">清空选择</button><button class="btn sm danger" data-act="clean-apply" style="margin-left:auto">删除选中的 '+selN+' 条</button></div>';
 h+='<div class="tiny muted" style="text-align:right;margin-bottom:10px">已选 '+selN+' 条 · 共 '+ST.tasks.length+' 条</div>';
 if(!groups.length)h+='<div class="empty">当前没有任务</div>';
 groups.forEach(function(g){
  var gSel=g.list.filter(function(x){return UI.cleanSel[x.id]}).length;
  h+='<div class="tgroup"><div class="tgh" data-act="task-group-fold" data-g="clean:'+esc(g.key)+'"><span class="tgt">'+esc(g.key)+'</span><span class="tgn">'+g.list.length+' 项'+(gSel?' · 选 '+gSel:'')+'</span><span class="tga">▾</span></div><div class="tgb">';
  g.list.forEach(function(x){
   var on=!!UI.cleanSel[x.id],dn=isDone(x.date,'t'+x.id);
   h+='<div class="row" style="padding:5px 0"><span class="check '+(on?'on':'')+'" data-act="clean-pick" data-id="'+esc(x.id)+'">'+(on?'✓':'')+'</span><span class="grow"><span class="'+(dn?'done':'')+'" style="font-size:12px">'+esc(taskText(x))+'</span><span class="tiny muted" style="display:block">'+cnDate(x.date)+(x.est?' · '+x.est+' 分':'')+(dn?' · 已打卡':'')+'</span></span></div>';
  });
  h+='<button class="toggle" data-act="clean-group-del" data-g="'+esc(g.key)+'" style="margin-top:4px">删除整组（'+g.list.length+'）</button></div></div>';
 });
 h+='<div class="grid2" style="margin-top:12px"><button class="btn danger" data-act="clean-apply">删除选中的 '+selN+' 条</button><button class="btn" data-act="clean-invert">反选</button></div>';
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:6px">关闭</button>';
 showSheet(h);
}
function planCard(){
 var pl=ST.studyPlan;if(!pl)return '<div class="card"><div class="head"><h2>备考计划</h2><div><button class="toggle" data-act="batch-clean-sheet">批量清理</button> · <button class="toggle" data-act="ai-plan-sheet">导入AI计划</button> · <button class="btn sm primary" data-act="plan-sheet">生成计划</button></div></div><div class="tiny muted">选时长档位和目标日期自动排；或复制提示词让别的 AI 结合你的真实进度生成后导入。</div></div>';
 var all=ST.tasks.filter(function(x){return x.planId===pl.id}),doneN=all.filter(function(x){return isDone(x.date,'t'+x.id)}).length,pctAll=all.length?Math.round(doneN/all.length*100):0;
 var h='<div class="card"><div class="head" style="margin-bottom:8px"><h2>备考计划</h2><div><button class="toggle" data-act="batch-clean-sheet">批量清理</button> · <button class="toggle" data-act="ai-plan-sheet">导入AI计划</button> · <button class="toggle" data-act="plan-ms-sheet">里程碑</button> · <button class="toggle" data-act="plan-sheet">调整</button> · <button class="toggle" data-act="plan-del">删除</button></div></div>';
 var bd=planBand(pl.dailyBand);
 if(pl.mode==='whole'){
  var sm=pl.subMinutes||{xingce:180,common:60,shenlun:90},acc={xingce:0,common:0,shenlun:0};
  all.forEach(function(x){if(!isDone(x.date,'t'+x.id))return;var k=x.subMod==='common'?'common':(x.sub||'xingce');acc[k]=(acc[k]||0)+(num(x.est)||0)});
  h+='<div class="note blue" style="margin-bottom:8px"><b>整场考试总计划 · 行测 + 申论并行</b><br>每日配比：行测主体 '+sm.xingce+' 分 + 常识时政（行测内）'+sm.common+' 分 + 申论 '+sm.shenlun+' 分（合计 '+(sm.xingce+sm.common+sm.shenlun)+' 分）<br>目标总量：行测 450h / 常识时政 200h / 申论 250h · 已完成 '+Math.round((acc.xingce||0)/60)+'h / '+Math.round((acc.common||0)/60)+'h / '+Math.round((acc.shenlun||0)/60)+'h<br><span class="tiny muted">各阶段进度与目标统一在「本周打卡」页看，这里只管计划本身。</span></div>';
 }
 h+='<div class="tiny muted" style="margin-bottom:8px">'+esc(pl.exam)+' · 目标 '+cnDate(pl.target)+'（剩 '+Math.max(0,dayDiff(today(),pl.target))+' 天）'+(pl.mode==='whole'?'':' · 每天 '+bd.name+' '+bd.min+'–'+bd.max+' 分钟'+(pl.shenlun?' · 兼顾申论':''))+'</div>';
 h+='<div class="row"><span class="grow small">总进度 '+doneN+' / '+all.length+'</span><span class="small">'+pctAll+'%</span></div><div class="bar" style="margin:5px 0 10px"><i style="width:'+pctAll+'%;background:#1D9E75"></i></div>';
 if(pl.lastAdjust)h+='<div class="note amber" style="margin-top:9px">'+cnDate(pl.lastAdjust.date)+' 完成率仅 '+Math.round(pl.lastAdjust.rate*100)+'% · 未来 3 天任务已自动减量 15%</div>';
 var reviewDay=pl.reviewWeekday!=null?pl.reviewWeekday:(ST.settings&&ST.settings.reviewWeekday)||0;
 if(new Date().getDay()===reviewDay){
  var ws=addDays(today(),-6),week=all.filter(function(x){return x.date>=ws&&x.date<=today()}),wd=week.filter(function(x){return isDone(x.date,'t'+x.id)}).length;
  var nextAll=all.filter(function(x){return x.date>today()&&x.date<=addDays(today(),7)}),mods={};nextAll.forEach(function(x){mods[x.modName]=(mods[x.modName]||0)+1});
  var nk=weekKeyOf(addDays(today(),7)),nw=(ST.weekFocus&&ST.weekFocus[nk])||[];
  h+='<div class="note teal" style="margin-top:9px"><b>周复盘日 · 周'+['日','一','二','三','四','五','六'][reviewDay]+'</b> · 本周 '+wd+'/'+week.length+' 项（'+(week.length?Math.round(wd/week.length*100):0)+'%）<br><b>下周清单</b> · '+nextAll.length+' 项：'+Object.keys(mods).map(function(k){return k+' '+mods[k]}).join('、')+'<br><b>下周重点</b> · '+(nw.length?nw.map(function(k){return (XC.find(function(m){return m.key===k})||{}).name||k}).join(' → '):'未设（用全局重点）')+' · <button class="toggle" data-act="weekly-review">去复盘定下周重点</button></div>';
 }
 var days=[],todayT=today();
 for(var q=0;q<7;q++){
  var dt=addDays(todayT,q),list=all.filter(function(x){return x.date===dt});
  if(!list.length)continue;
  var mins=list.reduce(function(a,x){return a+(num(x.est)||0)},0);
  days.push({date:dt,list:list,mins:mins,wd:['日','一','二','三','四','五','六'][new Date(dt+'T00:00:00').getDay()]});
 }
 if(days.length){
  h+='<div class="divider" style="margin:10px 0 6px"></div><div class="small" style="font-weight:600;margin-bottom:6px;">接下来 7 天 <span class="tiny muted" style="font-weight:400">· 点日期展开当天事项</span></div>';
  days.forEach(function(day){
   var open=UI.planDay&&UI.planDay[day.date]!=null?UI.planDay[day.date]:(day.date===todayT);
   h+='<div style="margin-bottom:6px;border:1px solid #E8E8E2;border-radius:8px'+(day.date===todayT?';background:#F4FBF8;border-color:#9DD9C4':'')+'">';
   h+='<div class="row" data-act="plan-day-fold" data-v="'+day.date+'" style="justify-content:space-between;padding:8px 9px;cursor:pointer"><b style="font-size:12px">'+(day.date===todayT?'今天':day.date===addDays(todayT,1)?'明天':'周'+day.wd)+' '+cnDate(day.date)+'</b><span class="tiny muted">'+day.list.length+' 项 · '+Math.round(day.mins/60*10)/10+' 小时 <span style="display:inline-block;transition:transform .15s;'+(open?'transform:rotate(90deg)':'')+'">▸</span></span></div>';
   if(open){
    var byMod={};day.list.forEach(function(x){var k=x.modName||'任务';(byMod[k]=byMod[k]||[]).push(x)});
    h+='<div style="padding:0 9px 8px">';
    Object.keys(byMod).forEach(function(k){
     h+='<div class="tiny muted" style="margin:6px 0 3px;font-weight:600">'+esc(k)+'</div>';
     byMod[k].forEach(function(x){var dn=isDone(x.date,'t'+x.id),txt=cleanTaskText(taskText(x));if(txt.length>30)txt=txt.slice(0,30)+'…';h+='<div class="row" style="padding:2px 0"><span class="'+(dn?'done':'')+'" style="flex:1;font-size:12px">'+(dn?'✓ ':'· ')+esc(txt)+'</span><span class="tiny muted">'+(num(x.est)||0)+' 分</span></div>'});
    });
    h+='</div>';
   }
   h+='</div>';
  });
 }
 var ms=milestoneNow(pl.milestones||[]);
 if(ms){
  var st=milestoneStat(ms);
  var realH=Math.round(realInvestedMinutes(ms.from,ms.to)/60*10)/10;
  h+='<div class="note teal" style="margin-top:9px"><b>'+(ms.type==='month'?'本月':'本周')+'节点 '+cnDate(ms.from)+'–'+cnDate(ms.to)+'</b> · 实际投入 '+realH+' 小时 <span class="tiny muted">（真实记录：打卡耗时 + 背诵计时，未记的不算）</span><br>'+st.map(function(x){return '<span style="display:inline-block;margin-right:10px;line-height:1.9">'+esc(x.label)+' '+esc(x.now)+' / '+esc(x.goal)+(x.ok?' ✓':'')+'</span>'}).join('')+'</div>';
 }
 var drift=planDrift(pl);
 if(drift)h+='<div class="note amber" style="margin-top:8px">'+esc(drift)+' · <button class="toggle" data-act="plan-resync">按进度重排</button></div>';
 if(pl.mode==='whole'){
  h+='<div class="divider" style="margin:10px 0 6px"></div><div class="row" style="justify-content:space-between"><button class="toggle" data-act="plan-methods">'+(UI.methods?'收起方法速查 ▲':'方法速查（6 条）▼')+'</button>'+(UI.methods?'<button class="toggle" data-act="method-reset">恢复默认</button>':'')+'</div>';
  if(UI.methods)h+='<div style="margin-top:6px">'+Object.keys(WHOLE_METHODS).map(function(k){var nm=methodName(k),custom=!!(ST.methods&&ST.methods[k]);return '<div class="tiny muted" style="line-height:1.6;margin-bottom:6px"><b>'+esc(nm)+'</b>'+(custom?' <span class="pill gray" style="font-size:9px">已改</span>':'')+'　<button class="toggle" data-act="method-edit" data-k="'+k+'" style="font-size:9px;padding:1px 6px">编辑</button><br>'+esc(methodText(k))+'</div>'}).join('')+'</div>';
 }
 h+='</div>';return h;
}
// 每周重点：存 ST.weekFocus[ISO周]=[模块key...]，按 ISO 周动态覆盖全局重点
function weekKeyOf(d){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return '';
 var dt=new Date(d+'T00:00:00'),t=new Date(dt.valueOf());
 t.setDate(t.getDate()+4-(t.getDay()||7));
 var y0=new Date(t.getFullYear(),0,1),w=Math.ceil((((t-y0)/86400000)+1)/7);
 return t.getFullYear()+'-W'+String(w).padStart(2,'0');
}
function focusForWeek(d,globalFocus){
 var key=weekKeyOf(d),wf=ST.weekFocus&&ST.weekFocus[key];
 return (Array.isArray(wf)&&wf.length)?wf:(globalFocus||[]);
}
function weeklyFocusSheet(){
 var keys=Object.keys(ST.weekFocus||{}).sort(),cur=weekKeyOf(today());
 var h='<h2>分周设重点</h2><div class="note blue" style="margin-bottom:10px;">不用一次定完所有周。每周复盘日回来设"下周重点"即可；某周没设就用计划里的全局重点。点模块按顺序选，越靠前权重越高。</div>';
 function weekOpts(sel){
  var base=new Date(today()+'T00:00:00'),out=[];
  for(var i=-2;i<12;i++){var d=new Date(base.valueOf());d.setDate(d.getDate()+i*7);var k=weekKeyOf(fmt(d));if(out.indexOf(k)<0)out.push(k)}
  if(sel&&out.indexOf(sel)<0)out.unshift(sel);
  return out;
 }
 h+='<div class="field"><label>选择周</label><select id="wf-week" data-act="wf-week-change">'+weekOpts(cur).map(function(k){return '<option value="'+k+'" '+(k===cur?'selected':'')+'>'+k+(k===cur?'（本周）':'')+'</option>'}).join('')+'</select></div>';
 h+='<div id="wf-chips"></div>';
 h+='<div class="tiny muted" style="margin-top:10px;">已设置 '+keys.length+' 周：'+keys.slice(-6).map(function(k){return k+'('+(ST.weekFocus[k]||[]).length+')'}).join('、')+(keys.length>6?' …':'')+'</div>';
 h+='<button class="btn primary wide" data-act="wf-save" style="margin-top:10px">保存这周重点</button><button class="btn wide" data-act="wf-clear" style="margin-top:6px">清除这周（改回全局重点）</button>';
 showSheet(h);
 window._wfRender=function(){
  var wk=document.getElementById('wf-week');if(!wk)return;
  var sel=wk.value,arr=(ST.weekFocus&&ST.weekFocus[sel])||[];
  var box=document.getElementById('wf-chips');if(!box)return;
  box.innerHTML='<label class="tiny muted">'+sel+' 的重点（按顺序点选）</label><div class="days" style="margin-top:6px">'+XC.map(function(m){var oi=arr.indexOf(m.key);return '<button class="daychip focuschip '+(oi>=0?'on':'')+'" data-act="wf-toggle" data-v="'+m.key+'">'+(oi>=0?'<b>'+(oi+1)+'</b> ':'')+esc(m.name)+'</button>'}).join('')+'</div>';
 };
 window._wfRender();
}
function wfToggle(key){
 var wk=document.getElementById('wf-week');if(!wk)return;
 ST.weekFocus=ST.weekFocus||{};var arr=ST.weekFocus[wk.value]||(ST.weekFocus[wk.value]=[]);
 var ix=arr.indexOf(key);if(ix>=0)arr.splice(ix,1);else arr.push(key);
 window._wfRender();
}
function wfSave(){
 var wk=document.getElementById('wf-week');if(!wk)return;
 ST.weekFocus=ST.weekFocus||{};var arr=ST.weekFocus[wk.value]||[];
 if(!arr.length)delete ST.weekFocus[wk.value];
 save();weeklyFocusSheet();toast(arr.length?'已保存 '+wk+' 的重点':'已清除（本周用全局重点）');
}
function weeklyReviewSheet(){
 var wk=weekKeyOf(today()),nxt=new Date(today()+'T00:00:00');nxt.setDate(nxt.getDate()+7);var nk=weekKeyOf(fmt(nxt));
 var pl=ST.studyPlan||{},cur=ST.weekFocus&&ST.weekFocus[nk];
 var h='<h2>周复盘 · 定下周重点</h2><div class="note teal" style="margin-bottom:10px;">本周（'+wk+'）复盘一下，然后选下周（'+nk+'）的重点。没想好也可以跳过，下周继续用全局重点。</div>';
 h+='<div class="card tight" style="margin-bottom:10px"><div class="small" style="font-weight:600">下周重点'+(cur&&cur.length?'（已设 '+cur.length+' 项）':'（未设）')+'</div><div class="days" id="wr-chips" style="margin-top:6px"></div></div>';
 h+='<button class="btn primary wide" data-act="wr-save">保存下周重点</button><button class="btn wide" data-act="sheet-close" style="margin-top:6px">稍后再说</button>';
 showSheet(h);
 window._wrWeek=nk;window._wrRender=function(){
  var arr=(ST.weekFocus&&ST.weekFocus[window._wrWeek])||[],box=document.getElementById('wr-chips');if(!box)return;
  box.innerHTML=XC.map(function(m){var oi=arr.indexOf(m.key);return '<button class="daychip focuschip '+(oi>=0?'on':'')+'" data-act="wr-toggle" data-v="'+m.key+'">'+(oi>=0?'<b>'+(oi+1)+'</b> ':'')+esc(m.name)+'</button>'}).join('');
 };
 window._wrRender();
}
function wrToggle(key){
 ST.weekFocus=ST.weekFocus||{};var arr=ST.weekFocus[window._wrWeek]||(ST.weekFocus[window._wrWeek]=[]);
 var ix=arr.indexOf(key);if(ix>=0)arr.splice(ix,1);else arr.push(key);
 window._wrRender();
}
function wrSave(){
 var arr=ST.weekFocus[window._wrWeek]||[];if(!arr.length)delete ST.weekFocus[window._wrWeek];
 save();hideSheet();renderWork();toast(arr.length?'下周重点已设，排课时会自动用上':'下周沿用全局重点');
}
function planMilestoneSheet(){
 var pl=ST.studyPlan;if(!pl||!pl.milestones)return;
 var h='<h2>周 / 月里程碑</h2><div class="note" style="margin-bottom:10px;">节点目标可以直接改。预计投入按：一讲 45 分、一章 30 分、一道题 2 分、一套模考 120 分估算。'+(pl&&pl.mode==='whole'?'<br>整场计划另按每日配比计算三科小时目标（行测主体 / 常识时政 / 申论）。':'')+'</div>';
 pl.milestones.forEach(function(ms,i){
  var st=milestoneStat(ms);
  h+='<div class="card tight" style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><b>'+esc(ms.name)+'</b><span class="pill '+(ms.type==='month'?'teal':'gray')+'">'+(ms.type==='month'?'月':'周')+'</span></div>';
  h+='<div class="tiny muted" style="margin:5px 0">'+cnDate(ms.from)+' – '+cnDate(ms.to)+' · 预计 '+Math.round(planGoalMinutes(ms.goals)/60)+' 小时</div>';
  if(ms.goals.hours)h+='<div class="tiny muted" style="margin:3px 0">三科目标：行测 '+ms.goals.hours.xingce+'h · 常识时政 '+ms.goals.hours.common+'h · 申论 '+ms.goals.hours.shenlun+'h'+(ms.goals.stageDesc?'<br>'+esc(shortTip(ms.goals.stageDesc)):'')+'</div>';
  h+=st.map(function(x){return '<div class="row" style="padding:3px 0"><span class="grow tiny">'+esc(x.label)+'</span><span class="tiny '+(x.ok?'':'muted')+'">'+esc(x.now)+' / '+esc(x.goal)+(x.ok?' ✓':'')+'</span></div>'}).join('');
  h+='<div class="grid2" style="margin-top:6px"><div class="field" style="margin:0"><label>正确率目标 %</label><input id="g-acc-'+i+'" type="number" value="'+(ms.goals.accuracy||0)+'"></div><div class="field" style="margin:0"><label>刷题量目标</label><input id="g-q-'+i+'" type="number" value="'+(ms.goals.questions||0)+'"></div></div>';
  h+='<div class="grid2" style="margin-top:5px"><div class="field" style="margin:0"><label>模考场次</label><input id="g-p-'+i+'" type="number" value="'+(ms.goals.papers||0)+'"></div><div class="field" style="margin:0"><label>目标分（可选）</label><input id="g-s-'+i+'" type="number" value="'+(ms.goals.score||'')+'"></div></div>';
  h+='<button class="btn sm" data-act="plan-save-goal" data-i="'+i+'" style="margin-top:7px">保存目标</button></div>';
 });
 showSheet(h);
}
function planSaveGoal(i){
 var pl=ST.studyPlan;if(!pl||!pl.milestones||!pl.milestones[i])return;
 var g=pl.milestones[i].goals;
 g.accuracy=num(document.getElementById('g-acc-'+i).value)||0;
 g.questions=num(document.getElementById('g-q-'+i).value)||0;
 g.papers=num(document.getElementById('g-p-'+i).value)||0;
 var s=document.getElementById('g-s-'+i).value.trim();g.score=s?(num(s)||0):null;
 save();planMilestoneSheet();renderWork();toast('目标已保存');
}
function planResync(){
 var pl=ST.studyPlan;if(!pl)return;
 var cfg={exam:pl.exam,target:pl.target,base:pl.base,dailyBand:pl.mode==='whole'?null:(pl.dailyBand||'standard'),dailyMin:pl.dailyMin,shenlun:pl.shenlun,focus:pl.focus||[],subMinutes:pl.subMinutes||null};
 planBuild(cfg);renderWork();toast('已按当前资料进度重排，打卡记录保留');
}
function collectTasks(d){
 var t=d||viewDay(),pd=planData(t),tasks=[];
 function push(key,label,est,source){if(pd.removed[key])return;tasks.push({key:key,label:label,est:pd.est[key]||est,type:typeOfTask(label,source),source:source||''})}
 /* 逐条闪卡 / 知识点不再铺进今日安排时间轴：背书统一到「背诵」板块做，
    今日安排只保留 rp- 时段块标注「这个时段背 N 项」+「去背诵」入口，避免隐形任务占时间把别的挤到「排不下」。
    到期推送量仍由 flashQueue()/noteQueue() 决定，今日任务板块照常显示概览与完成数。 */
 ST.habits.filter(function(h){return habitDueOn(h,t)}).forEach(function(x){push('h'+x.id,x.text,10,'固定习惯')});
 ST.tasks.filter(function(x){return x.date===t&&!x.noSchedule&&!(x.ref&&x.ref.type==='review')&&rampVisible(x,t)}).forEach(function(x){
  push('t'+x.id,cleanTaskText(taskText(x)),x.est||15,x.source||'临时清单');
  var added=tasks[tasks.length-1];
  if(added&&added.key==='t'+x.id){
   if(x.timeStart!=null)added.timeStart=x.timeStart;
   /* v158：同讲次「先预习后网课」兜底——没给具体时间时按 phase 排序，别让 learn 抢到 preview 前面 */
   if(x.ref&&x.ref.type==='course'){
    added.phase=normalizePhase(x.ref.phase)||'learn';
    added.lesson=num(x.ref.lesson)||0;
    added.courseId=x.ref.id;
   }
  }
 });
 /* v139：资料库 / 网课不再自动塞进今日任务；除「安排的背诵」外，今日安排只来自 AI 制定的备考计划 */
 (pd.custom||[]).forEach(function(c){if(pd.removed[c.key])return;tasks.push({key:c.key,label:c.label,est:c.est,dispEst:c.dispEst,type:c.type||'focus',source:'今日安排',custom:c})});
 /* 命中当天的背诵时段已作为定时块写进时间轴，就不再重复插一条里程碑背诵任务 */
 var hasRp=(pd.custom||[]).some(function(c){return !pd.removed[c.key]&&(String(c.key).indexOf('rp-')===0||c.type==='recite'||/背诵时段/.test(String(c.label||'')))});
 if(!hasRp&&t===today())ST.milestones.forEach(function(ms){var q=reciteQueue(ms);if(q.need>0)push('b'+ms.id,'背诵 · '+ms.name+' '+q.need+'项',Math.max(5,q.need*2),'背诵计划')});
 return tasks;
}
function buildPlan(d){
 var t=d||viewDay(),pd=planData(t),tasks=collectTasks(t);
 var fixed=wakeShiftFixed(currentFixed(t),t);
 var rm=(typeof rampTaskSchedule==='function')?rampTaskSchedule(t,fixed):null;
 if(rm)tasks=tasks.map(function(x){var o=rm[x.key];if(!o)return x;var y={};for(var k in x)y[k]=x[k];y.timeStart=o.start;y.timeEnd=o.end;return y});
 var free=[],cur=null,wpp=wakePlanOf(t),wakeMin=wpp.active?minOf(wpp.wake):0;
 /* v297：凌晨 0 点～起床前一律不算可排程空档，避免无时段任务被塞到 0:00 开始 */
 for(var m=0;m<1440;m+=10){var busy=m<wakeMin||fixed.some(function(f){return fixedBusyAt(f,m)});if(!busy){if(!cur)cur={start:m,end:m+10};else cur.end=m+10}else if(cur){free.push(cur);cur=null}}
 if(cur)free.push(cur);
 free.forEach(function(b){b.used=b.start});
 var assigned=[],overflow=[],prefs=ST.prefs||defaultPrefs();
 /* 按 AI 给的时间先后排，避免后录的任务先占掉 used 把早时段挤掉 */
 tasks.slice().sort(function(a,b){
  var ta=a.timeStart!=null?a.timeStart:(a.custom&&a.custom.start!=null?a.custom.start:1440);
  var tb=b.timeStart!=null?b.timeStart:(b.custom&&b.custom.start!=null?b.custom.start:1440);
  return ta-tb;
 }).forEach(function(task){
  var c=task.custom,ts=c&&c.start!=null?c.start:(task.timeStart!=null?task.timeStart:null);
  if(ts==null)return;
  /* 固定时段占满全天时 free 为空，跳过定时任务的排程，不能取 free[0].start 让整个工作台崩掉 */
  if(!free.length)return;
  /* ts 必须落在空档内；落在固定时段里就顺延到下一个空档，不能倒挤到前面的时段 */
  var ci=-1;
  for(var i=0;i<free.length;i++){if(ts>=free[i].start&&ts<free[i].end){ci=i;break}}
  if(ci<0)for(var j=0;j<free.length;j++){if(free[j].start>ts){ci=j;break}}
  var cb=free[ci];if(!cb)return;
  var cs=Math.max(cb.start,Math.min(ts,cb.end-task.est));
  if(!c)cs=Math.max(cs,cb.used);                  /* AI 指定的时间任务彼此不重叠 */
  if(cs+task.est>cb.end)return;                   /* 这段塞不下就交给后面的通用排程兜底 */
  assigned.push({task:task,block:ci,start:cs,end:cs+task.est});cb.used=Math.max(cb.used,cs+task.est)
 });
 /* v158：同课程同讲次按「预习 preview → 网课 learn → 复盘 review」排序，
    避免没给具体时间的任务按 est 乱排、出现先网课后预习。不同课程/讲次仍按 est 降序（大块先占槽）。 */
 function taskOrder(a,b){
  var ak=a.courseId+':'+a.lesson,bk=b.courseId+':'+b.lesson;
  if(a.phase&&b.phase&&ak===bk){
   var pr={preview:0,learn:1,review:2};
   if(pr[a.phase]!==pr[b.phase])return pr[a.phase]-pr[b.phase];
  }
  return b.est-a.est;
 }
 function place(list,onlyPref){
  list.forEach(function(task){
   if(assigned.some(function(a){return a.task.key===task.key}))return;
   var forced=pd.assign[task.key];
   var order=forced!=null?[forced].concat(free.map(function(_,i){return i}).filter(function(i){return i!==forced})):free.map(function(_,i){return i});
   var placed=false;
   order.forEach(function(i){
    if(placed)return;
    var b=free[i],slot=slotOf(b.start),ok=!onlyPref||(prefs[slot]||[]).indexOf(task.type)>=0;
    if(ok&&b.used+task.est<=b.end){assigned.push({task:task,block:i,start:b.used,end:b.used+task.est});b.used+=task.est;placed=true}
   });
   if(!placed&&!onlyPref){
    /* v160：记录排不下原因，供明细里说明，便于用户判断是固定时段冲突还是空档不够 */
    var ts2=task.timeStart!=null?task.timeStart:(task.custom&&task.custom.start!=null?task.custom.start:null);
    var inFixed=ts2!=null&&fixed.some(function(f){return fixedBusyAt(f,ts2)});
    task.overflowWhy=inFixed?'指定时间被固定时段占用':'当天可用空档不足';
    overflow.push(task);
   }
  });
 }
 place(tasks.slice().sort(taskOrder),true);
 place(tasks.slice().sort(taskOrder),false);
 assigned.sort(function(a,b){return a.start-b.start});
 return {free:free,assigned:assigned,overflow:overflow};
}
/* v161：给「排不下」展开明细算这天的空档账，区分「排满」还是「空档被切碎」。纯计算不改动任何数据。 */
function planCapacity(plan){
 var free=(plan&&plan.free)||[],of=(plan&&plan.overflow)||[];
 var freeMin=0,usedMin=0,maxRemain=0;
 free.forEach(function(b){
  var u=b.used!=null?b.used:b.start;
  freeMin+=Math.max(0,b.end-b.start);
  usedMin+=Math.max(0,u-b.start);
  var r=b.end-u;if(r>maxRemain)maxRemain=r;
 });
 var minNeed=null;
 of.forEach(function(x){var e=num(x.dispEst)!=null?num(x.dispEst):num(x.est);if(e!=null&&e>0&&(minNeed==null||e<minNeed))minNeed=e});
 var why='';
 if(minNeed!=null){
  if(freeMin-usedMin<minNeed)why='今天可用时间基本排满，剩余不到 '+minNeed+' 分钟';
  else if(maxRemain<minNeed)why='空档被固定时段切成小段，最大的一段也只剩 '+maxRemain+' 分钟';
 }
 return {freeMin:freeMin,usedMin:usedMin,remainMin:Math.max(0,freeMin-usedMin),maxRemain:maxRemain,minNeed:minNeed,why:why};
}
/* ===== 阶段③ 背诵时段规划：选周几+时段，用实测典型耗时算这段能背几项，命中当天写入今日安排时间轴 ===== */
function recitePlanMins(kind){var s=timingStats(kind);return Math.max(1,Math.ceil(s.typical/60))}
function recitePlanCapacity(pl){
 var span=Math.max(0,minOf(pl.end)-minOf(pl.start)),per=recitePlanMins(pl.kind||'note');
 return {span:span,per:per,cap:Math.max(0,Math.floor(span/per))};
}
function recitePlanHitToday(){var wd=weekday(today());return (ST.recitePlans||[]).filter(function(p){return p.enabled!==false&&(p.days||[]).indexOf(wd)>=0})}
/* 当天命中的背诵时段决定这类内容最多推几项；没设时段才用「我的」里的每日上限 */
function reciteCapFor(kind){
 return recitePlanHitToday().filter(function(p){return (p.kind||'note')===kind}).reduce(function(a,p){return a+recitePlanCapacity(p).cap},0);
}
function flashLimit(){var cap=reciteCapFor('mistake');return cap>0?cap:Math.max(1,num(ST.settings&&ST.settings.dailyLimit)||5)}
function noteLimit(){var cap=reciteCapFor('note');return cap>0?cap:Math.max(1,num(ST.settings&&ST.settings.noteLimit)||3)}
function recitePlanSheet(){
 var h='<h2>背诵时段规划</h2><div class="note blue" style="margin-bottom:10px;">选好周几和时段，系统用你自己的<b>实测典型耗时</b>算这段最多能背几项；<b>命中当天会自动排进今日安排时间轴</b>，这段的容量就是当天这类内容的推送量。不想要可点「不安排」移除，不改备考计划。样本不足用默认值，背得越多越准。<br><span class="tiny muted">错题里程碑 / 知识点里程碑照常记总进度；它们的「每日用量」只在没设背诵时段时兜底，不再和这里重复推一遍。</span></div>';
 var m=recitePlanMins('mistake'),n=recitePlanMins('note');
 h+='<div class="tiny muted" style="margin-bottom:10px">当前实测：错题约 '+m+' 分钟/道 · 知识点约 '+n+' 分钟/条（可在背诵页「耗时统计」看样本）</div>';
 if(!(ST.recitePlans||[]).length)h+='<div class="empty" style="padding:10px">还没有规划，下面加一条</div>';
 (ST.recitePlans||[]).forEach(function(p,idx){
  var c=recitePlanCapacity(p),on=p.enabled!==false,hit=(p.enabled!==false)&&(p.days||[]).indexOf(weekday(today()))>=0;
  h+='<div class="card tight" style="margin-bottom:8px;'+(on?'':'opacity:.55')+'"><div class="row"><span class="pill '+(on?'teal':'gray')+'">'+(on?'启用中':'已停用')+'</span><span class="pill '+(hit?'teal':'amber')+'">'+(hit?'今天生效':'今天不生效')+'</span><button class="toggle" data-act="rp-toggle" data-i="'+idx+'">'+(on?'停用':'启用')+'</button></div><div class="row"><span class="grow small">'+(p.days||[]).slice().sort().map(function(d){return '周'+['一','二','三','四','五','六','日'][d-1]}).join(' ')+' · '+fmtMin(minOf(p.start))+'–'+fmtMin(minOf(p.end))+'</span></div>';
  h+='<div class="tiny muted" style="margin:5px 0">'+(p.kind==='mistake'?'错题':'知识点')+' · '+fmtSpan(c.span)+' ÷ '+c.per+' 分/项 = <b>能背 '+c.cap+' 项</b></div>';
  h+='<div class="row" style="gap:6px"><button class="toggle" data-act="rp-edit" data-i="'+idx+'">编辑</button><button class="toggle" data-act="rp-del" data-i="'+idx+'" style="color:var(--red)">删除</button></div></div>';
 });
 var d=UI.recitePlanEdit||{days:[weekday(today())],start:'7:00',end:'7:30',kind:'note'};
 /* 改周几/切标签会重渲染，先把当前输入同步回草稿，避免丢失 */
 var oldS=document.getElementById('rp-start'),oldE=document.getElementById('rp-end'),oldK=document.getElementById('rp-kind');
 if(oldS&&document.getElementById('sheet').contains(oldS)){d.start=oldS.value;d.end=oldE?oldE.value:d.end;d.kind=oldK?oldK.value:d.kind}
 UI.recitePlanEdit=d;
 h+='<div class="divider" style="margin:12px 0 8px"></div><h3>'+(d.id?'编辑':'新增')+'背诵时段</h3>';
 h+='<div class="tiny muted" style="margin-bottom:6px">选星期几（可多选）</div><div class="chips" style="margin-bottom:8px">'+[1,2,3,4,5,6,7].map(function(x){return '<button class="chip '+((d.days||[]).indexOf(x)>=0?'on':'')+'" data-act="rp-day" data-v="'+x+'">周'+['一','二','三','四','五','六','日'][x-1]+'</button>'}).join('')+'</div>';
 h+='<div class="grid2"><div class="field"><label>开始</label><input id="rp-start" type="time" value="'+esc(d.start)+'"></div><div class="field"><label>结束</label><input id="rp-end" type="time" value="'+esc(d.end)+'"></div></div>';
 h+='<div class="field"><label>背什么</label><select id="rp-kind"><option value="note" '+(d.kind==='note'?'selected':'')+'>知识点</option><option value="mistake" '+(d.kind==='mistake'?'selected':'')+'>错题</option></select></div>';
 var pv=recitePlanCapacity({start:d.start,end:d.end,kind:d.kind});
 h+='<div class="note teal" style="margin-bottom:10px">这段时间 '+fmtSpan(pv.span)+' ÷ 实测 '+pv.per+' 分/项 ≈ <b>能背 '+pv.cap+' 项</b></div>';
 h+='<button class="btn primary wide" data-act="rp-save">保存规划</button>';
 if(d.id)h+='<button class="btn wide" data-act="rp-cancel" style="margin-top:6px">取消编辑</button>';
 showSheet(h);
}
function recitePlanSave(){
 var d=UI.recitePlanEdit||{},days=(d.days||[]).slice().sort(),s=document.getElementById('rp-start').value,e=document.getElementById('rp-end').value,k=document.getElementById('rp-kind').value;
 if(!days.length){toast('至少选一天');return}
 if(!s||!e||minOf(e)<=minOf(s)){toast('结束时间要晚于开始');return}
 var rec={id:d.id||uid(),days:days,start:s,end:e,kind:k,enabled:d.enabled!==false};
 ST.recitePlans=ST.recitePlans||[];
 if(d.id){var i=ST.recitePlans.findIndex(function(x){return x.id===d.id});if(i>=0)ST.recitePlans[i]=rec;else ST.recitePlans.push(rec)}else ST.recitePlans.push(rec);
 save();UI.recitePlanEdit=null;recitePlanSheet();toast('规划已保存');
}
/* 把今天命中的背诵规划写成今日安排里的定时 custom 任务（当天只写一次） */
function applyRecitePlans(){
 var t=today(),pd=planData(),hits=recitePlanHitToday();if(!hits.length)return;
 pd.custom=pd.custom||[];pd.rpApplied=pd.rpApplied||{};
 hits.forEach(function(p){
  var c=recitePlanCapacity(p),cap=c.cap;if(cap<1)return;
  var label='背诵 · '+(p.kind==='mistake'?'错题':'知识点')+' '+cap+' 项';
  var key='rp-'+p.id;
  var exist=pd.custom.find(function(x){return x.key===key});
  /* 旧数据 est=整段时长会重复占位，每次打开都校正为 0（即使今天已写入过也要校正），并显示真实时长 */
  /* 改了时段起止也要同步到已写入的块，不能只改 label */
  if(exist){exist.est=0;exist.dispEst=c.span;exist.label=label;exist.start=minOf(p.start);exist.end=minOf(p.end);exist.kind=p.kind}
  if(pd.rpApplied[p.id])return;
  if(!exist&&!pd.removed[key]){
   /* est=0：时段块只标注「这个时间背 N 项」，不占排程空间；逐条闪卡/知识点仍排进这个时段，避免重复占位把别的任务挤到「排不下」 */
   pd.custom.push({key:key,label:label,est:0,dispEst:c.span,start:minOf(p.start),end:minOf(p.end),type:'recite',kind:p.kind});
  }
  pd.rpApplied[p.id]=true;
 });
 save();
}
/* 改了规划（保存/删除/启停）后，当天时间轴立刻重算。
   force=true 只在「规划本身变了」时传：此时旧块的「不安排」标记作废，否则改时间后 rp- 块永远回不来，
   时间轴会退回按里程碑在 0 点附近乱排，看着像「改了时间却没同步」。
   批量移除后走普通重排（force 缺省）仍保持移除，手动移除的普通任务也一律不受影响。 */
function resyncRecitePlans(force){
 var pd=planData();
 pd.custom=(pd.custom||[]).filter(function(x){return String(x.key).indexOf('rp-')!==0});
 if(force)Object.keys(pd.removed||{}).forEach(function(k){if(String(k).indexOf('rp-')===0)delete pd.removed[k]});
 pd.rpApplied={};applyRecitePlans();
}
/* ===== 批量移除「自动加入今日安排」：勾选多条一次性标 removed，可「恢复今天跳过的任务」还原 ===== */
function autoClearList(){
 var pool=collectTasks();
 return pool.filter(function(x){return x.source==='今日安排'});
}
function autoClearSheet(){
 var list=autoClearList();
 if(!list.length){toast('当前没有今日安排的任务');return}
 UI.autoClearSel=UI.autoClearSel||{};
 list.forEach(function(x){if(UI.autoClearSel[x.key]===undefined)UI.autoClearSel[x.key]=true});
 var sel=UI.autoClearSel,n=list.filter(function(x){return sel[x.key]}).length;
 var h='<h2>批量移除今日安排</h2><div class="note" style="margin-bottom:10px;">只影响<b>今天</b>的时间轴：勾选的 AI 计划任务今天不再排进来，备考计划本身不变。误删可用「恢复今天跳过的任务」还原。</div>';
 h+='<div class="row" style="gap:8px;margin-bottom:6px"><button class="toggle" data-act="auto-clear-all">全选</button><button class="toggle" data-act="auto-clear-none">全不选</button><span class="grow tiny muted">已选 '+n+' / '+list.length+'</span></div>';
 list.forEach(function(x){
  h+='<div class="row" style="padding:6px 0"><span class="check '+(sel[x.key]?'on':'')+'" data-act="auto-clear-pick" data-key="'+esc(x.key)+'">'+(sel[x.key]?'✓':'')+'</span><span class="grow"><span style="font-size:12px">'+esc(x.label)+'</span><span class="tiny muted" style="display:block">'+esc(x.source)+' · '+x.est+' 分钟</span></span></div>';
 });
 h+='<div class="grid2" style="margin-top:10px"><button class="btn primary" data-act="auto-clear-apply">移除选中（'+n+'）</button><button class="btn" data-act="auto-clear-close">取消</button></div>';
 showSheet(h);
}
function autoClearApply(){
 var list=autoClearList(),sel=UI.autoClearSel||{},pd=planData(),n=0;
 list.forEach(function(x){if(sel[x.key]&&!pd.removed[x.key]){pd.removed[x.key]=true;n++}});
 save();hideSheet();renderWork();toast(n?'今天已移除 '+n+' 项自动任务':'没有选中要移除的任务');
}
function schemesSheet(){
 var act=activeSchemes();
 var h='<h2>固定时间方案</h2><div class="note" style="margin-bottom:10px;">勾选启用哪些方案；每套可指定周几（不选=每天都生效）。多套会叠加，同一时段冲突时列表靠上的优先；没勾选的方案只保存、不使用。</div>';
 if(!ST.scheduleSchemes.length)h+='<div class="empty" style="padding:12px">还没有方案</div>';
 ST.scheduleSchemes.forEach(function(sc,i){
  var on=sc.enabled!==false,using=act.some(function(x){return x.id===sc.id});
  h+='<div class="qa" style="align-items:center;">'+
   '<span class="check '+(on?'on':'')+'" data-act="scheme-enable" data-id="'+sc.id+'">'+(on?'✓':'')+'</span>'+
   '<button class="toggle grow" data-act="edit-scheme" data-id="'+sc.id+'" style="text-align:left;">'+
    '<span style="font-size:13px;font-weight:600;">'+esc(sc.name)+(using?' <span class="pill teal">今天在用</span>':'')+'</span>'+
    '<span class="tiny muted" style="display:block;">'+((sc.days&&sc.days.length)?sc.days.slice().sort().map(function(d){return '周'+['一','二','三','四','五','六','日'][d-1]}).join(' '):'每天')+' · '+((sc.fixed||[]).length)+' 段'+(on?'':' · 未启用')+'</span>'+
   '</button>'+
   '<button class="btn sm" data-act="scheme-move" data-id="'+sc.id+'" data-v="-1"'+(i===0?' disabled':'')+'>↑</button>'+
   '<button class="btn sm" data-act="scheme-move" data-id="'+sc.id+'" data-v="1"'+(i===ST.scheduleSchemes.length-1?' disabled':'')+'>↓</button>'+
   '<button class="btn sm" data-act="del-scheme" data-id="'+sc.id+'" title="删除这套方案"'+(ST.scheduleSchemes.length<=1?' disabled':'')+' style="color:var(--red);border-color:#F0CFCF">×</button>'+
  '</div>';
 });
 h+='<button class="btn primary wide" data-act="add-scheme">+ 新建方案</button>';
 showSheet(h);
}
function flushSchemeName(id){
 var sc=ST.scheduleSchemes.find(function(x){return x.id===id}),inp=document.getElementById('sc-name');
 if(sc&&inp&&document.getElementById('sheet').contains(inp)){var nm=inp.value.trim();if(nm&&nm!==sc.name){sc.name=nm;save()}}
}
function schemeEditSheet(id){
 var sc=ST.scheduleSchemes.find(function(x){return x.id===id});if(!sc)return;
 flushSchemeName(id); // 重绘前先把输入框里改动过的名字写回，避免被冲掉
 var days=['一','二','三','四','五','六','日'];
 var h='<h2>'+esc(sc.name)+'</h2><div class="field"><label>方案名称</label><input id="sc-name" value="'+esc(sc.name)+'"></div>';
 h+='<button class="chip '+(sc.enabled!==false?'on':'')+'" data-act="scheme-enable" data-id="'+id+'" style="margin:10px 0">'+(sc.enabled!==false?'✓ 已启用 · 会参与今日安排':'未启用 · 只保存不使用')+'</button>';
 h+='<div class="field"><label>适用周几（可多选，不选=每天）</label><div class="days">'+days.map(function(d,i){var v=i+1;return '<button class="daychip '+((sc.days||[]).indexOf(v)>=0?'on':'')+'" data-act="scheme-day" data-id="'+id+'" data-v="'+v+'">'+d+'</button>'}).join('')+'</div></div>';
 h+='<div class="divider"></div><div class="small muted" style="margin-bottom:6px;">这套方案的固定时间（'+((sc.fixed||[]).length)+' 段）</div>';
 if(!(sc.fixed||[]).length)h+='<div class="note" style="margin-bottom:8px;">这套还没有固定时间。点下面按钮新建时间段；也可以直接复制当前正在用的固定时间。</div>';
 else h+='<div class="tiny muted" style="line-height:1.7;margin-bottom:8px;">'+sc.fixed.map(function(f){return esc(fmtMin(minOf(f.start)))+'–'+esc(fmtMin(minOf(f.end)))+' '+esc(f.label||'固定事项')+(f.study?' ✓可打卡':'')}).join('<br>')+'</div>';
 h+='<button class="btn wide" data-act="scheme-edit-fixed" data-id="'+id+'">'+(sc.fixed&&sc.fixed.length?'编辑这套的固定时间':'新建这套的固定时间')+'</button>';
 h+='<button class="btn wide" data-act="scheme-copy" data-id="'+id+'">复制当前固定时间到这套方案</button><button class="btn primary wide" data-act="scheme-save" data-id="'+id+'">保存方案</button>';
 if(ST.scheduleSchemes.length>1)h+='<button class="btn danger wide" data-act="del-scheme" data-id="'+id+'">删除这套方案</button>';
 showSheet(h);
 var inp=document.getElementById('sc-name');if(inp)inp.addEventListener('change',function(){flushSchemeName(id)});
}
function scheduleSheet(){
 var f=editFixed(),all=ST.scheduleSchemes||[],cur=editScheme();
 var h='<h2>编辑固定时间</h2><div class="note">正在改：<b>'+esc(cur?cur.name:'默认')+'</b> · 这里只改这一套，不会动别的方案。今日安排会叠加所有「已启用 + 周几匹配」的方案，同一时段冲突时方案列表靠上的优先。默认时段不排任务；想让某段自己学了打卡，就打开「计入学习」。</div>';
 if(all.length>1){
  h+='<div class="small muted" style="margin-bottom:6px;">切换要编辑的方案</div><div class="chips" style="margin-bottom:10px;">'+all.map(function(sc){return '<button class="chip '+((cur&&sc.id===cur.id)?'on':'')+'" data-act="fixed-edit-scheme" data-id="'+sc.id+'">'+esc(sc.name)+(sc.enabled===false?' ·未启用':'')+'</button>'}).join('')+'</div>';
 }
 h+='<button class="btn wide" data-act="schemes-sheet" style="margin-bottom:6px;">管理方案（勾选启用 / 周几 / 优先级）</button>';
 if(cur)h+='<button class="btn wide" data-act="scheme-back" data-id="'+cur.id+'" style="margin-bottom:10px;">← 返回「'+esc(cur.name)+'」方案设置</button>';
 f.forEach(function(x,i){var lv=(x.label&&x.label!=='固定事项')?esc(x.label):'';h+='<div class="grid3" style="gap:6px;margin-top:10px;align-items:end;"><div class="field" style="margin:0;"><label>事项</label><input id="fx-l-'+i+'" value="'+lv+'" placeholder="固定事项"></div><div class="field" style="margin:0;"><label>开始</label><input id="fx-s-'+i+'" type="time" value="'+esc(x.start)+'"></div><div class="field" style="margin:0;"><label>结束</label><input id="fx-e-'+i+'" type="time" value="'+esc(x.end)+'"></div></div><button class="chip '+(x.study?'on':'')+'" data-act="toggle-fixed-study" data-i="'+i+'" style="margin:6px 0 2px">'+(x.study?'✓ 计入学习 · 可打卡':'计入学习（打卡）')+'</button><button class="toggle" data-act="del-fixed" data-i="'+i+'">删除这段</button>'});
 h+='<button class="btn wide" data-act="add-fixed" style="margin-top:12px;">+ 加一段固定时间</button><button class="btn wide" data-act="fixed-ai-sheet" style="margin-top:6px;">AI 导入固定时间</button><button class="btn wide" data-act="prefs-sheet" style="margin-top:6px;">设置时段偏好</button><button class="btn wide" data-act="ai-import-sheet" style="margin-top:6px;">导入 AI 今日任务</button><button class="btn wide" data-act="restore-plan-items" style="margin-top:6px;">恢复今天跳过的任务</button><button class="btn primary wide" data-act="save-schedule">保存</button>';
 showSheet(h);
}
function addFixed(){var f=editFixed();saveScheduleInputs();f.push({id:uid(),label:'固定事项',start:'12:00',end:'13:00'});setEditFixed(f);save();scheduleSheet()}
function delFixed(i){var f=editFixed();saveScheduleInputs();f.splice(parseInt(i,10),1);setEditFixed(f);save();scheduleSheet()}
function saveScheduleInputs(){
 var f=editFixed();
 f.forEach(function(x,i){var l=document.getElementById('fx-l-'+i),a=document.getElementById('fx-s-'+i),b=document.getElementById('fx-e-'+i);if(l)x.label=l.value.trim()||'固定事项';if(a)x.start=a.value||'00:00';if(b)x.end=b.value||'01:00'});
}
function saveSchedule(){saveScheduleInputs();setEditFixed(editFixed());save();hideSheet();toast('固定时间已保存');go('work')}
function prefsSheet(){
 var p=ST.prefs||defaultPrefs(),types=[['focus','高专注'],['memory','背诵积累'],['light','轻任务'],['course','网课']];
 var h='<h2>时段偏好</h2><div class="note" style="line-height:1.8;">系统优先把某类任务放到勾选时段；放不下时仍会排到其他时段（想彻底不排，在「今日任务」里点「不安排」）。<br><br>类型由任务自动判定：<br><b>高专注</b>＝套卷 / 限时训练 / 数量 / 资料分析 / 申论<br><b>背诵积累</b>＝闪卡 / 知识点 / 背诵计划 / 常识 / 公式<br><b>网课</b>＝网课进度 / 第 N 讲<br><b>轻任务</b>＝其余（临时清单、固定习惯等）</div>';
 [['morning','早上 8:00–12:00'],['afternoon','下午 12:00–18:00'],['evening','晚上 18:00–24:00']].forEach(function(sl){
  h+='<div style="margin-top:12px;"><div class="small muted" style="margin-bottom:6px;">'+sl[1]+'</div><div class="chips">'+types.map(function(ty){return '<button class="chip '+((p[sl[0]]||[]).indexOf(ty[0])>=0?'on':'')+'" data-act="toggle-pref" data-slot="'+sl[0]+'" data-v="'+ty[0]+'">'+ty[1]+'</button>'}).join('')+'</div></div>';
 });
 h+='<div class="divider"></div><div class="small muted" style="margin:10px 0 4px;">时间轴竖线颜色 · 同类事情同色，点色块更换</div>';
 [['focus','高专注'],['memory','背诵积累'],['course','网课'],['light','轻任务'],['study','可打卡学习段']].forEach(function(k){
  var cur=typeColor(k[0]);
  h+='<div class="row" style="padding:5px 0;align-items:center;"><span class="small" style="width:80px;flex:none;">'+k[1]+'</span><span class="grow">'+
   COLOR_CHOICES.map(function(c){
    var on=String(cur).toLowerCase()===c[0].toLowerCase();
    return '<button data-act="set-type-color" data-v="'+k[0]+'" data-c="'+c[0]+'" title="'+c[1]+'" style="width:20px;height:20px;padding:0;border-radius:50%;background:'+c[0]+';border:2px solid '+(on?'var(--text)':'transparent')+';margin-right:6px;cursor:pointer;vertical-align:middle;"></button>';
   }).join('')+'</span></div>';
 });
 h+='<button class="btn primary wide" data-act="save-prefs">保存偏好</button>';
 showSheet(h);
}
function togglePref(slot,ty){var p=ST.prefs||defaultPrefs(),arr=p[slot]||[],ix=arr.indexOf(ty);if(ix>=0)arr.splice(ix,1);else arr.push(ty);p[slot]=arr;ST.prefs=p;save();prefsSheet()}
function aiImportSheet(){
 showSheet('<h2>导入 AI 时间表</h2><div class="note">把别的 AI 生成的时间表粘进来，每行一个任务，如：<br>08:00-09:30 资料分析限时训练<br>19:30 网课第7讲 45分钟</div><div class="field" style="margin-top:12px;"><textarea id="ai-plan-text" style="min-height:110px" placeholder="08:00-09:30 资料分析限时训练"></textarea></div><button class="btn primary wide" data-act="ai-import-apply">解析并替换今日安排</button>');
}
function parseRange(line){
 var str=String(line||'').trim().replace(/^\s*[-•*)·]+/,'').replace(/^\d+[.．、)]\s*/,'');
 var m=str.match(/(\d{1,2}):(\d{2})\s*[-–—~至到]+\s*(\d{1,2}):(\d{2})/),st,en,label;
 if(m){st=(parseInt(m[1],10)*60+parseInt(m[2],10));en=(parseInt(m[3],10)*60+parseInt(m[4],10));label=str.replace(/^\s*\d{1,2}:\d{2}\s*[-–—~至到]+\s*\d{1,2}:\d{2}\s*/,'')}
 else{
  var one=str.match(/(\d{1,2}):(\d{2})/);if(!one)return null;
  st=(parseInt(one[1],10)*60+parseInt(one[2],10));
  var dm=str.match(/(\d+)\s*分钟/);en=st+(dm?parseInt(dm[1],10):30);
  label=str.replace(/^\s*\d{1,2}:\d{2}\s*/,'');
 }
 label=label.replace(/^\s*[-•*:]\s*/,'').replace(/[（(]\s*\d+\s*分钟\s*[)）]/g,'').trim();
 return {st:st,en:en,label:label||'任务'};
}
function aiImportApply(){
 var txt=document.getElementById('ai-plan-text').value,pd=planData(today()),out=[];
 String(txt).split(/[\n\r]+/).forEach(function(line){
  var r=parseRange(line);if(!r)return;
  var est=r.en>r.st?r.en-r.st:30;
  out.push({key:'ai'+uid(),label:r.label,est:est,start:r.st,type:typeOfTask(r.label)});
 });
 if(!out.length){toast('没识别到任务，请按 08:00-09:30 任务 的格式写');return}
 pd.custom=out;save();hideSheet();toast('已导入 '+out.length+' 项任务');go('work');
}
var FIXED_AI_PROMPT='请把我的固定时间整理成下面这样的清单，每行一段：\n\n开始-结束 事项 [学习]\n\n格式要求：\n1. 每行只写一段，时间用 24 小时制，如 08:00-09:30。\n2. 时间后面跟事项名称，不要加别的说明。\n3. 只有要打卡记录学习的时段，在行尾加 [学习]；睡觉、吃饭、通勤这类不加，它们只占时间、不算学习。\n4. 跨午夜的时间（如 23:00-07:00）直接写，系统会自动拆成两段。\n5. 不要输出表格、编号或额外解释，只输出这些行。\n\n示例：\n23:00-07:00 睡觉\n07:00-07:30 起床洗漱\n08:30-10:30 行测资料分析限时训练 [学习]\n12:00-13:30 午饭午休\n19:30-21:30 申论批改复盘 [学习]';
function fixedAiSheet(){
 showSheet('<h2>AI 导入固定时间</h2><div class="note">每行一段：<b>开始-结束 事项</b>。<br>要打卡的学习时段在行尾加 <b>[学习]</b>，如「19:30-21:30 申论复盘 [学习]」；不加的只占时间、不算学习。<br>跨午夜自动拆两段；会替换现有固定时间。</div><div class="field" style="margin-top:12px;"><label>固定时间清单</label><textarea id="fixed-ai-text" style="min-height:130px" placeholder="23:00-07:00 睡觉&#10;19:30-21:30 申论复盘 [学习]"></textarea></div><details style="margin-bottom:10px"><summary class="toggle" style="font-size:12px">给 AI 的提示词（点开复制）</summary><div class="note" style="margin-top:6px;white-space:pre-wrap;font-size:11px" id="fixed-ai-prompt">'+esc(appendNeeds(FIXED_AI_PROMPT))+'</div></details><button class="btn wide" data-act="fixed-ai-copy-prompt" style="margin-bottom:6px">复制提示词</button><button class="btn primary wide" data-act="fixed-ai-apply">解析并替换固定时间</button>');
}
function fixedAiApply(){
 var txt=document.getElementById('fixed-ai-text').value,out=[];
 String(txt).split(/[\n\r]+/).forEach(function(line){
  var r=parseRange(line);if(!r)return;
  var study=/\[\s*(学习|计入学习|打卡)\s*\]|[（(]\s*(学习|计入学习|打卡)\s*[)）]/.test(line);
  var label=r.label.replace(/\[\s*(学习|计入学习|打卡)\s*\]|[（(]\s*(学习|计入学习|打卡)\s*[)）]/g,'').trim()||'学习';
  if(r.en>r.st)out.push({id:uid(),label:label,start:fmtMin(r.st),end:fmtMin(r.en),study:study});
  else{out.push({id:uid(),label:label,start:fmtMin(r.st),end:'24:00',study:study});out.push({id:uid(),label:label,start:'00:00',end:fmtMin(r.en),study:study})}
 });
 if(!out.length){toast('没识别到时间段');return}
 setEditFixed(out);save();hideSheet();toast('已生成 '+out.length+' 段固定时间（'+out.filter(function(x){return x.study}).length+' 段可打卡）');go('work');
}
function review5Sheet(id){
 var m=getMistake(id);if(!m)return;var r=m.review5||{};
 var val=function(k,fb){return esc(r[k]!=null?r[k]:(fb||''))};
 showSheet('<h2>五步复盘</h2><div class="note" style="margin-bottom:10px;">这道题反复出错，按五步写清楚，避免再犯。</div>'+
 '<div class="field"><label>1. 定位错因</label><textarea id="rv-root" style="min-height:50px;">'+val('root',m.reasonDetail)+'</textarea></div>'+
 '<div class="field"><label>2. 回看知识点</label><textarea id="rv-back" style="min-height:50px;">'+val('back',m.answer)+'</textarea></div>'+
 '<div class="field"><label>3. 独立重做</label><textarea id="rv-redo" style="min-height:50px;">'+val('redo','')+'</textarea></div>'+
 '<div class="field"><label>4. 总结规律</label><textarea id="rv-pattern" style="min-height:50px;">'+val('pattern',m.fixMethod)+'</textarea></div>'+
 '<div class="field"><label>5. 下次注意</label><textarea id="rv-next" style="min-height:50px;">'+val('next',m.concrete)+'</textarea></div>'+
 '<button class="btn primary wide" data-act="review5-save" data-id="'+id+'">保存复盘</button>');
}
function review5Save(id){
 var m=getMistake(id);if(!m)return;m.review5={root:document.getElementById('rv-root').value.trim(),back:document.getElementById('rv-back').value.trim(),redo:document.getElementById('rv-redo').value.trim(),pattern:document.getElementById('rv-pattern').value.trim(),next:document.getElementById('rv-next').value.trim()};
 m.reasonDetail=m.review5.root;m.fixMethod=m.review5.pattern;m.concrete=m.review5.next;save();hideSheet();toast('五步复盘已保存');
}
function findPlanItem(key){
 var plan=buildPlan(today()),it=null;plan.assigned.forEach(function(a){if(a.task.key===key)it=a.task});return it;
}
function planEdit(key){
 var it=findPlanItem(key);if(!it)return;var pd=planData(today());
 var isCus=(pd.custom||[]).some(function(c){return c.key===key});showSheet('<h2>编辑安排</h2><div class="note" style="margin-bottom:12px;">'+esc(it.label)+'</div><div class="field"><label>计划时长（分钟）</label><input id="pe-est" type="number" value="'+(pd.est[key]||it.est)+'"></div><button class="btn primary wide" data-act="plan-save" data-key="'+esc(key)+'">保存</button><button class="btn wide" data-act="plan-move" data-key="'+esc(key)+'">换到下一个时段</button><button class="btn danger wide" data-act="plan-remove" data-key="'+esc(key)+'">'+(isCus?'删除这项':'今天不安排这项')+'</button>');
}
function confirmActual(key){
 var t=today(),pd=planData(t),it=findPlanItem(key);
 var est=it?it.est:(pd.est[key]||15),cur=pd.actual&&pd.actual[key];
 UI.pendingKey=key;
 showSheet('<h2>记耗时</h2><div class="note" style="margin-bottom:12px;">'+(it?esc(it.label):'任务')+' · 计划 '+est+' 分钟。这里只记录实际用时，不影响打卡状态；不填就不计入真实投入。</div><div class="field"><label>实际用了多少分钟</label><input id="pa-act" type="number" value="'+(cur!=null?cur:est)+'"></div><button class="btn primary wide" data-act="confirm-actual">保存耗时</button>'+(cur!=null?'<button class="btn wide" data-act="log-time-clear">清除耗时</button>':'')+'<button class="btn wide" data-act="sheet-close">取消</button>');
}
function milestoneSheet(type,scope,total){
 var name=type==='mistake'?'错题里程碑':'知识点里程碑';
 showSheet('<h2>设里程碑</h2><div class="note" style="margin-bottom:10px;">范围：'+(type==='mistake'?'全部错题':'全部知识点')+' · 共 '+total+' 项。设完后每天按「到期 + 薄弱优先 + 跨模块打散」推送，不会连着背同一个模块。</div><div class="field"><label>名称</label><input id="ms-name" value="'+esc(name)+'"></div><div class="grid2"><div class="field"><label>目标数量</label><input id="ms-total" type="number" value="'+total+'"></div><div class="field"><label>截止日期</label><input id="ms-deadline" type="date" value="'+addDays(today(),7)+'"></div></div><div class="field"><label>每日背诵量（留空按剩余天数自动算）</label><input id="ms-daily" type="number" placeholder="如 10"></div><button class="btn primary wide" data-act="ms-save" data-scope="'+esc(scope)+'">创建里程碑</button>');
}
function msSave(scope){
 var type=document.getElementById('ms-name').value.trim(),tot=num(document.getElementById('ms-total').value)||0,dl=document.getElementById('ms-deadline').value,dv=num(document.getElementById('ms-daily').value)||0;
 if(!dl){toast('请选截止日期');return}
 var days=Math.max(1,dayDiff(today(),dl)),daily=dv||Math.max(1,Math.ceil(tot/days));
 ST.milestones.push({id:uid(),name:type||'里程碑',total:tot,done:0,deadline:dl,daily:daily,dailySet:dv,dailyLog:{},scope:scope,kind:inferMsKind(scope),createdAt:Date.now()});
 save();hideSheet();toast('里程碑已创建，每天 '+daily+' 项');UI.reciteMs=ST.milestones[ST.milestones.length-1].id;go('work');
}
function milestoneCard(){
 if(!ST.milestones.length)return '';
 var h='<div class="card"><div class="head" style="margin-bottom:8px;"><h2>里程碑</h2></div>';
 ST.milestones.forEach(function(ms){
  var left=Math.max(0,(ms.total||0)-(ms.done||0)),days=Math.max(0,dayDiff(today(),ms.deadline)),todayDone=(ms.dailyLog&&ms.dailyLog[today()])||0;
  var pr=ms.total?Math.round((ms.done||0)/ms.total*100):0;
  h+='<div style="margin-bottom:10px;"><div class="mod-line"><button class="toggle" data-act="ms-edit" data-id="'+ms.id+'">'+esc(ms.name)+'</button><span style="font-weight:600;">'+(ms.done||0)+'/'+ms.total+' · '+pr+'%</span></div><div class="bar"><i style="width:'+pr+'%;background:#1D9E75;"></i></div><div class="tiny muted">剩 '+left+' 项 · 还有 '+days+' 天 · 今天 '+todayDone+' / '+reciteDailyTarget(ms)+'</div><div class="tiny muted" style="margin-top:3px;">'+esc(reciteTargetNote(ms))+'</div><button class="btn sm" data-act="ms-bump" data-id="'+ms.id+'" style="margin-top:5px;">今天完成 +1</button>';
  var rq=reciteQueue(ms);
  if(rq.need>0&&rq.list.length)h+='<div class="tiny muted" style="margin-top:5px">今天背 '+rq.need+' 项：'+rq.list.slice(0,2).map(function(x){return esc(x.title)}).join('、')+(rq.list.length>2?'…':'')+'</div><button class="btn sm primary" data-act="go-recite" data-id="'+ms.id+'" style="margin-top:5px">开始背诵</button>';
  h+='</div>';
 });
 return h+'</div>';
}
function msEditSheet(id){
 var ms=ST.milestones.find(function(x){return x.id===id});if(!ms)return;
 var kd=msKind(ms),kindTxt=kd==='note'?'只推知识点':(kd==='mistake'?'只推错题':'错题+知识点混合');
 showSheet('<h2>编辑里程碑</h2><div class="note" style="margin-bottom:10px;">'+kindTxt+' · 改完立即生效，今天已背的量会保留。<b>设了背诵时段规划时，今天背多少由时段决定；这里的每日用量只在没设时段时生效。</b></div><div class="field"><label>名称</label><input id="me-name" value="'+esc(ms.name)+'"></div><div class="grid2"><div class="field"><label>目标数量</label><input id="me-total" type="number" value="'+ms.total+'"></div><div class="field"><label>截止日期</label><input id="me-deadline" type="date" value="'+esc(ms.deadline)+'"></div></div><div class="field"><label>每日背诵量（无时段规划时生效 · 留空按剩余天数自动算）</label><input id="me-daily" type="number" value="'+(ms.dailySet||'')+'" placeholder="如 10"></div><button class="btn primary wide" data-act="ms-save-edit" data-id="'+id+'">保存</button><button class="btn danger wide" data-act="ms-del" data-id="'+id+'">删除里程碑</button>');
}
/* 里程碑范围：知识点里程碑只推知识库，错题里程碑只推错题；旧里程碑按 scope 文案推断，都没有就混合 */
function inferMsKind(scope){var s=String(scope||'');if(/mistake|错题/i.test(s))return 'mistake';if(/note|知识点|词卡|时政/i.test(s))return 'note';return 'mixed'}
function msKind(ms){if(!ms)return 'mixed';if(ms.kind==='mistake'||ms.kind==='note')return ms.kind;return inferMsKind(ms.scope)}
/* 按模块轮转打散：同一模块不会连着出现，模块间按各自最优先的项排序 */
function interleaveByModule(list,modOf){
 var groups={},order=[];
 list.forEach(function(x){var k=modOf(x)||'未分模块';if(!groups[k]){groups[k]=[];order.push(k)}groups[k].push(x)});
 order.sort(function(a,b){var sa=groups[a][0]&&groups[a][0].score||0,sb=groups[b][0]&&groups[b][0].score||0;return (sb-sa)||a.localeCompare(b)});
 var out=[],i=0;
 while(out.length<list.length){for(var g=0;g<order.length;g++){var arr=groups[order[g]];if(i<arr.length)out.push(arr[i])}i++}
 return out;
}
/* 当天跳过的题只存在 ST.reciteSkip[日期]，下次打开/次日自动重新出现 */
function reciteSkips(){return (ST.reciteSkip&&ST.reciteSkip[today()])||{}}
/* 里程碑每日用量：有背诵时段规划时由时段容量决定，里程碑只记总进度；没设时段才用每日用量兜底 */
function reciteDailyTarget(ms){
 if(!ms)return 0;
 var k=msKind(ms),cap=0;
 if(k!=='note')cap+=reciteCapFor('mistake');
 if(k!=='mistake')cap+=reciteCapFor('note');
 return cap>0?cap:Math.max(1,ms.dailySet||ms.daily||1);
}
function reciteTargetNote(ms){
 var k=msKind(ms),byPlan=(k!=='note'&&reciteCapFor('mistake')>0)||(k!=='mistake'&&reciteCapFor('note')>0);
 return byPlan
  ? '今天背 '+reciteDailyTarget(ms)+' 项由背诵时段规划决定；里程碑只记总进度，每日用量作为未设时段时的兜底。'
  : '今天背 '+reciteDailyTarget(ms)+' 项（里程碑每日用量）；设了背诵时段后改由时段决定。';
}
/* v255 自选背诵范围：按书 / 按模块精确筛选（不是只把模块聚在一起） */
function reciteScopeOf(x){
 var m=x&&x.m,n=x&&x.n;
 return {module:String(x&&x.module||(m&&m.module)||(n&&n.module)||'').trim()||'未分模块',
  source:String((m&&(m.sourceName||m.source))||(n&&(n.source||n.sourceName))||'').trim()};
}
function reciteScopeMatch(x){
 var f=ST.reciteFilter||{},o=reciteScopeOf(x);
 if(f.module&&o.module!==f.module)return false;
 if(f.source&&o.source!==f.source)return false;
 return true;
}
function reciteScopeLabel(){
 var f=ST.reciteFilter||{};
 if(f.source)return '📖 '+f.source;
 if(f.module)return '🧩 '+f.module;
 return '📂 全部书 / 模块';
}
function reciteQueue(ms){
 if(!ms)return{need:0,list:[],left:0,newCnt:0,oldCnt:0};
 var t=today(),target=reciteDailyTarget(ms),done=(ms.dailyLog&&ms.dailyLog[t])||0,need=Math.max(0,target-done);
 /* v254 闪卡专注：默认连续推政治闪卡，不与其他模块交错（点「全部混背」可切回） */
 if(ST.flashcardOnly!==false&&msKind(ms)!=='mistake'){
  var fp=recitePool('note').filter(function(x){return x.n&&x.n.fcId&&reciteScopeMatch(x)});
  fp.sort(function(a,b){return (b.score-a.score)||String(a.due).localeCompare(String(b.due))});
  var fl=fp.slice(0,need);
  return{need:need,list:fl,left:fp.length,newCnt:fl.filter(function(x){return x.isNew}).length,oldCnt:fl.filter(function(x){return !x.isNew}).length};
 }
 var pool=recitePool(msKind(ms)).filter(reciteScopeMatch),picked=mixNewOld(pool,need);   /* 与今日安排同一待背池、同一 1:2 口径 */
 if(UI.reciteView==='module'&&picked.length){                  /* 「按模块」只重排展示顺序，不动 1:2 的数量 */
  var mods={},order=[];
  picked.forEach(function(x){var k=x.module||'未分模块';if(!mods[k]){mods[k]=[];order.push(k)}mods[k].push(x)});
  order.sort(function(a,b){function top(a){return Math.max.apply(null,a.map(function(x){return x.score||0}))}return (top(mods[b])-top(mods[a]))||a.localeCompare(b)});
  var flat=[];order.forEach(function(k){mods[k].sort(function(a,b){return (b.score-a.score)||String(a.due).localeCompare(String(b.due))});mods[k].forEach(function(x){flat.push(x)})});picked=flat;
 }
 return{need:need,list:picked,left:pool.length,newCnt:picked.filter(function(x){return x.isNew}).length,oldCnt:picked.filter(function(x){return !x.isNew}).length};
}
/* v252 批量复盘专属队列：勾选的错题/知识点设为今天到期，背诵页优先推这批，
   不被旧逾期的资料分析等题按 reciteScore 挤掉；背完或退出后自动回到常规队列。 */
function batchFocusList(){
 var f=ST.batchFocus;
 if(!f||f.date!==today()||!Array.isArray(f.ids)||!f.ids.length)return null;
 var src=f.scope==='note'?ST.notes:ST.mistakes,p=f.scope==='note'?'n':'r',sk=reciteSkips(),out=[];
 f.ids.forEach(function(id){
  /* v255：用户主动勾选/全选本书要复习的原题一律照推，即使已卡片化（cardLinked）也不静默换成闪卡 */
  var x=src.find(function(y){return y.id===id});if(!x)return;
  var k=p+id;if(isDone(today(),k)||sk[k])return;
  out.push({type:f.scope,id:id,key:k,
   title:f.scope==='note'?(x.term||'知识点'):((x.qNo?'第'+x.qNo+'题':'错题')+(x.sourceName?' · '+x.sourceName:'')),
   sub:x.sourceName||x.module||'',module:x.module||'未分模块',date:today(),due:today(),score:100,isNew:isNewItem(x)});
 });
 if(!out.length){ST.batchFocus=null;return null}
 return out;
}
function batchFocusAdvance(id,finishMsg){
 var f=ST.batchFocus;if(!f||f.date!==today()||!Array.isArray(f.ids))return;
 f.ids=f.ids.filter(function(x){return x!==id});
 if(!f.ids.length){ST.batchFocus=null;if(finishMsg)toast('本次批量复盘完成，已回到常规队列')}
}
function reciteSkipCurrent(){
 var ms=ST.milestones.find(function(x){return x.id===UI.reciteMs});
 var bf=batchFocusList(),q=bf?{list:bf}:(ms?reciteQueue(ms):null);
 var cur=q&&q.list[Math.min(UI.reciteIdx||0,Math.max(0,q.list.length-1))];if(!cur)return;
 studyTimerCancel();UI.pendingSec=0;UI.reciteShow=false;
 UI.reciteHist=UI.reciteHist||[];UI.reciteHist.push({type:cur.type,id:cur.id,msId:ms?ms.id:''});
 var t=today();ST.reciteSkip=ST.reciteSkip||{};ST.reciteSkip[t]=ST.reciteSkip[t]||{};
 ST.reciteSkip[t][(cur.type==='mistake'?'r':'n')+cur.id]=true;
 batchFocusAdvance(cur.id,false);
 save();renderRecite();toast('今天先跳过，明天再见');
}
function reciteRestoreToday(){
 var t=today();if(ST.reciteSkip)delete ST.reciteSkip[t];
 UI.reciteIdx=0;UI.reciteShow=false;save();renderRecite();toast('已恢复今天跳过的');
}
var RECITE_RATING=RATE_META;
/* v288：背诵分段实测流水（每次评分自动记账，供交卷时直接看「这一段背了多少」） */
function reciteLogAdd(type,id,rating,info){
 var obj=type==='mistake'?getMistake(id):ST.notes.find(function(x){return x.id===id});
 if(!ST.reciteLog||typeof ST.reciteLog!=='object'||Array.isArray(ST.reciteLog))ST.reciteLog={};
 var d=today(),arr=ST.reciteLog[d]||[];
 arr.push({ts:Date.now(),type:type,id:id,rating:normRating(rating),fc:!!(type==='note'&&obj&&obj.fcId),relearning:!!(info&&info.relearning)});
 if(arr.length>500)arr=arr.slice(-500);
 ST.reciteLog[d]=arr;
 var days=Object.keys(ST.reciteLog);if(days.length>7)days.sort().slice(0,days.length-7).forEach(function(k){delete ST.reciteLog[k]});
}
function reciteSessionStats(){
 var arr=(ST.reciteLog&&ST.reciteLog[today()])||[];
 if(!arr.length)return {total:0,fc:0,good:0,hard:0,again:0,minutes:0};
 var gap=15*60000,seg=[arr[arr.length-1]];
 for(var i=arr.length-2;i>=0;i--){if(seg[0].ts-arr[i].ts>gap)break;seg.unshift(arr[i])}
 var seen={};seg.forEach(function(x){seen[x.type+x.id]=x});
 var out={total:0,fc:0,good:0,hard:0,again:0,minutes:Math.max(1,Math.round((seg[seg.length-1].ts-seg[0].ts)/60000))};
 Object.keys(seen).forEach(function(k){var x=seen[k];out.total++;if(x.fc)out.fc++;if(x.rating in out)out[x.rating]++});
 return out;
}
function reciteRate(type,id,msId,rating){
 var obj=type==='mistake'?getMistake(id):ST.notes.find(function(x){return x.id===id});if(!obj)return;
 var info=applyRating(type,obj,rating);
 reciteLogAdd(type,id,rating,info);
 /* 「上一个」历史栈：记下刚背的这一项，供点快了回看（只读，不重复计数） */
 UI.reciteHist=UI.reciteHist||[];UI.reciteHist.push({type:type,id:id,msId:msId});
 var ms=ST.milestones.find(function(x){return x.id===msId});
 /* 回炉不占里程碑新进度，只算复习次数 */
 if(!info.relearning&&ms){ms.done=(ms.done||0)+1;ms.dailyLog=ms.dailyLog||{};ms.dailyLog[today()]=(ms.dailyLog[today()]||0)+1}
 batchFocusAdvance(id,!info.relearning);
 save();UI.reciteBack=null;
 UI.reciteIdx=info.relearning?0:((UI.reciteIdx||0)+1);
 UI.reciteShow=false;UI.lastReciteAt=Date.now();renderRecite();
 toast((info.relearning?'未过关 · ':'')+RATE_META[normRating(rating)].status+' · '+info.tip+(info.newWeak?' · 已进反复不会清单':''));
 if(UI.tab!=='work')renderWork();
}
/* 连续背题自动起表：评分后紧接着的下一题自动计时；隔太久（默认 3 分钟）没背则出现「开始计时」按钮 */
function reciteAutoContinue(){
 var last=UI.lastReciteAt||0,gap=Date.now()-last;
 return last>0&&gap<((ST.settings&&ST.settings.reciteAutoGap)||180)*1000;
}
function reciteRateCurrent(rating){
 if(UI.reciteBack)return; /* 回看只读，不能评分 */
 var ms=ST.milestones.find(function(x){return x.id===UI.reciteMs});
 var bf=batchFocusList(),q=bf?{list:bf}:(ms?reciteQueue(ms):null);
 var cur=q&&q.list[Math.min(UI.reciteIdx||0,Math.max(0,q.list.length-1))];
 if(cur)reciteRate(cur.type,cur.id,ms?ms.id:'',rating);
}
/* 回看上一个：从历史栈弹出，只读展示题目与答案，可继续往前翻 */
function recitePrev(){
 var h=UI.reciteHist||[];if(!h.length){toast('没有上一题了');return}
 var item=h.pop();UI.reciteBack=item;UI.reciteShow=true;studyTimerCancel();UI.pendingSec=0;renderRecite();
}
function reciteBackDone(){UI.reciteBack=null;UI.reciteShow=false;renderRecite()}
/* 知识点关联的错题：正面用错题的题干+解析，背面用知识点本身 */
function linkedMistakesOf(n){
 if(!n||!(n.links||[]).length)return [];
 return n.links.filter(function(l){return l&&l.type==='mistake'}).map(function(l){return getMistake(l.id)}).filter(function(x){return !!x});
}
function reciteCardBody(cur,m,n,show,lm){
 var h='',isM=cur.type==='mistake',frontQ=(UI.reciteFlip!=='k');
 var showQ=isM||(n&&lm&&frontQ),showTerm=n&&(!lm||!frontQ);
 /* 正面：错题题干 / 关联错题题干 / 知识点词条 */
 if(showQ&&(isM?m:lm)){
  var q=isM?m:lm;
  h+='<div class="row" style="margin-bottom:6px"><span class="pill blue">'+(isM?'错题':'关联错题 · 正面题目')+'</span><span class="tiny muted">'+esc(q.module||'')+(q.qNo?' · 第'+esc(q.qNo)+'题':'')+(q.sourceName?' · '+esc(q.sourceName):'')+'</span></div>';
  if(isM)h+=stemBlockHTML(m,'recite-stem');
  if(q.content)h+='<div style="font-size:13px;line-height:1.6;margin-bottom:8px">'+esc(q.content)+'</div>';
  if(q.imgId)h+='<img id="'+(isM?'recite-img':'recite-lmimg')+'" class="zoomimg" style="width:100%;max-height:260px;object-fit:contain;border-radius:10px;background:#F1EFE8;display:none;cursor:zoom-in" alt="题目（点开看大图）">';
 }
 if(showTerm&&n){
  h+='<div class="row" style="margin-bottom:6px">'+(n.fcId?'<span class="pill amber">闪卡 '+(n.cardType?esc(n.cardType):'')+'</span>':'<span class="pill teal">知识点</span>')+'<span class="tiny muted">'+esc(n.module||'')+(n.page?' · '+esc(n.page):'')+(n.pitfall?' · '+esc(n.pitfall):'')+'</span></div>';
  h+='<div style="font-size:16px;font-weight:600;margin-bottom:6px">'+esc(n.term||'知识点')+'</div>';
  if(n.example)h+='<div class="tiny muted" style="margin-bottom:8px">'+esc(n.example)+'</div>';
 }
 /* 背面：错题答案解析 +（关联了错题时）知识点释义；纯知识点则释义 */
 h+='<div id="recite-answer" style="display:'+(show?'block':'none')+';background:var(--bg);border-radius:11px;padding:11px;margin-top:6px">';
 var backQ=isM?m:(lm&&frontQ?lm:(lm&&!frontQ?lm:null));
 if(backQ&&backQ.answer!==undefined){
  h+='<div class="tiny muted" style="margin-bottom:4px">'+(isM?'错题':'关联错题')+' · 答案 / 解析</div>';
  h+='<div class="small">'+(backQ.answer?ansHTML(backQ.answer):'（这题没填文字解析）')+'</div>';
  var iid=isM?'recite-ansimg':'recite-lmansimg';
  if(backQ.answerImgId)h+='<img id="'+iid+'" class="zoomimg" style="width:100%;max-height:260px;object-fit:contain;border-radius:10px;background:#F1EFE8;margin-top:8px;display:none;cursor:zoom-in" alt="解析（点开看大图）">';
 }
 if(n&&(isM?false:true)){
  if(n.fcId){
   /* v254 闪卡背面分区展示：答案 / 错因 / 坑型 / 橙色重点 / 来源，不坨成一团 */
   var ls=String(n.meaning||'').split(/\n+/).map(function(s){return s.trim()}).filter(Boolean);
   var fAns=ls[0]||'（没填含义）',fWhy='';
   for(var fi=1;fi<ls.length;fi++){
    if(/^(★|🖍|📖|【来源】)/.test(ls[fi]))continue;
    fWhy+=(fWhy?'<br>':'')+esc(ls[fi]);
   }
   h+='<div class="tiny muted" style="margin-top:'+(backQ?'9px':'0')+';margin-bottom:4px">背面 · 答案</div>';
   h+='<div class="small" style="line-height:1.65">'+esc(fAns)+'</div>';
   if(fWhy)h+='<div style="margin-top:7px;font-size:12.5px;line-height:1.6;color:var(--ink)">'+fWhy+'</div>';
   if(n.pitfall)h+='<div style="margin-top:8px;padding:7px 9px;border-radius:8px;background:#FDF0E8;color:#A65A2B;font-size:12.5px;line-height:1.5">'+esc(n.pitfall)+'</div>';
   if(n.orange)h+='<div style="margin-top:6px;padding:7px 9px;border-radius:8px;background:#FFF6E0;color:#8A6218;font-size:12px;line-height:1.5">🖍 橙色重点：'+esc(n.orange)+'</div>';
   if(n.source||n.page)h+='<div class="tiny muted" style="margin-top:7px">📖 '+esc(n.source||'')+(n.page?' · '+esc(n.page):'')+'</div>';
  }else{
   h+='<div class="tiny muted" style="margin-top:'+(backQ?'9px':'0')+';margin-bottom:4px">知识点 · 释义'+(lm?'（本题背面）':'')+'</div>';
   h+='<div class="small">'+esc(n.meaning||'（没填含义）')+'</div>'+(n.example?'<div class="tiny muted" style="margin-top:6px">例：'+esc(n.example)+'</div>':'');
  }
 }
 if(!backQ&&!n)h+='<div class="small muted">（这题没填文字答案，看图片回忆）</div>';
 h+='</div>';
 return h;
}
function loadReciteImgs(m,lm){
 if(m){if(m.stemImgId)loadStemImg(m,'recite-stem');if(m.imgId)idbGet(m.imgId).then(function(src){var el=document.getElementById('recite-img');if(el&&src){el.src=src;el.style.display='block'}}).catch(function(){});if(m.answerImgId)idbGet(m.answerImgId).then(function(src){var el=document.getElementById('recite-ansimg');if(el&&src){el.src=src;el.style.display='block'}}).catch(function(){})}
 if(lm&&lm!==m){if(lm.imgId)idbGet(lm.imgId).then(function(src){var el=document.getElementById('recite-lmimg');if(el&&src){el.src=src;el.style.display='block'}}).catch(function(){});if(lm.answerImgId)idbGet(lm.answerImgId).then(function(src){var el=document.getElementById('recite-lmansimg');if(el&&src){el.src=src;el.style.display='block'}}).catch(function(){})}
}
/* 三档推送规则：评分档位 → 间隔 / 当天回炉 / 排队顺序，一处说明清楚 */
function rateRuleSheet(){
 var rows=[
  ['again','未过关','错题「不会做」· 知识点「不会」','今天回炉 1 次，明天再推','排最前','#FCEBEB','#A32D2D'],
  ['hard','半掌握','错题「会但做错」· 知识点「模糊」','上次间隔 ×1.5，至少 2 天后巩固','排中间','#FAEEDA','#854F0B'],
  ['good','过关','「会了」','上次间隔 ×2.5，至少 3 天后复习','排最后','#E1F5EE','#0F6E56']
 ];
 var h='<h2>三档怎么影响推送</h2><div class="note" style="margin-bottom:10px;">今天背几项由<b>背诵时段规划</b>定；其中新内容(没背过)和旧内容(背过)按<b>约 1:2</b> 分配（13 项 → 新 5 / 旧 8，不满一份算给新）。艾宾浩斯退居排序：评分决定<b>下次隔几天再见</b>、<b>在同类里排第几个</b>——未过关优先 → 半掌握 → 过关。打散背和按模块都按这个顺序。</div>';
 rows.forEach(function(r){
  h+='<div class="card tight" style="margin-bottom:8px"><div class="row"><span class="pill" style="background:'+r[5]+';color:'+r[6]+'">'+r[1]+'</span><span class="tiny muted">'+r[4]+'</span></div>'
   +'<div class="small" style="margin:5px 0">'+r[2]+'</div>'
   +'<div class="tiny muted">'+r[3]+'</div></div>';
 });
 h+='<div class="note blue" style="line-height:1.6">当天回炉只再推 1 次，连着不会也不会无限出现；回炉不算里程碑新进度，只算复习次数。跳过的题明天再来。<br><b>点「不会 / 不会做」会累计次数，满 3 次自动进「反复不会清单」</b>，次数继续叠加、按多少降序。<br>这套规则只管背诵 / 闪卡队列，不改备考计划。</div>';
 showSheet(h);
}
/* ===== v130 反复不会清单：点「不会」次数一直累加，满 3 次归到一张清单，按次数降序 ===== */
var WEAK_MIN=3;
function weakLapses(o){return Math.max(0,num(o&&o.srs&&o.srs.lapses)||0)}
function weakLastAgain(o){
 var rs=(o&&o.rounds)||[];
 for(var i=rs.length-1;i>=0;i--)if(rs[i]&&rs[i].rating==='again')return String(rs[i].date||'');
 return '';
}
/* min 不传就按 3 次门槛；传 1 用来取「还差一点」的项 */
function weakEntries(min){
 var out=[],lo=min||WEAK_MIN;
 (ST.mistakes||[]).forEach(function(m){
  var n=weakLapses(m);if(n<lo)return;
  out.push({type:'mistake',id:m.id,n:n,last:weakLastAgain(m),title:(m.module||'错题')+(m.qNo?' · 第'+m.qNo+'题':''),sub:String(m.content||m.answer||'（无文字）').replace(/\s+/g,' ').slice(0,46)});
 });
 (ST.notes||[]).forEach(function(n2){
  var v=weakLapses(n2);if(v<lo)return;
  out.push({type:'note',id:n2.id,n:v,last:weakLastAgain(n2),title:String(n2.term||'未命名知识点'),sub:String(n2.meaning||'').replace(/\s+/g,' ').slice(0,46)});
 });
 out.sort(function(a,b){return b.n-a.n||String(b.last).localeCompare(String(a.last))});
 return out;
}
function weakCount(){return weakEntries(WEAK_MIN).length}
function weakListSheet(){
 var list=weakEntries(WEAK_MIN),nearly=weakEntries(1).filter(function(x){return x.n<WEAK_MIN});
 var h='<h2>反复不会清单</h2><div class="note teal" style="margin-bottom:10px;line-height:1.7;">每次背诵点「不会 / 不会做」都记 1 次，次数一直往上叠、不清零；满 <b>'+WEAK_MIN+'</b> 次自动进这张清单，按次数从多到少排。点「看题」直达详情，反复出错的建议走「五步复盘」。</div>';
 if(!list.length)h+='<div class="card"><div class="empty">还没有满 '+WEAK_MIN+' 次的。继续背，满了会自动出现在这里。</div></div>';
 list.forEach(function(x,i){
  var col=x.n>=6?'#A32D2D':x.n>=4?'#854F0B':'#0F6E56',bg=x.n>=6?'#FCEBEB':x.n>=4?'#FAEEDA':'#E1F5EE';
  h+='<div class="card tight" style="margin-bottom:8px;"><div class="row" style="align-items:flex-start;gap:7px;">'
   +'<span style="width:30px;height:30px;flex:none;border-radius:50%;background:'+bg+';color:'+col+';display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;">'+x.n+'</span>'
   +'<div class="grow"><div class="small" style="font-weight:600;line-height:1.4">'+(i+1)+'. '+esc(x.title)+'</div><div class="tiny muted" style="line-height:1.5;margin-top:2px">'+esc(x.sub)+'<br>'+(x.type==='mistake'?'错题':'知识点')+(x.last?' · 最近不会 '+cnDate(x.last):'')+' · 共不会 '+x.n+' 次</div></div></div>'
   +'<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-act="weak-open" data-t="'+x.type+'" data-id="'+esc(x.id)+'">'+(x.type==='mistake'?'看题干解析':'看知识点')+'</button>'
   +(x.type==='mistake'?'<button class="btn sm" data-act="review5-sheet" data-id="'+esc(x.id)+'">五步复盘</button>':'')+'</div></div>';
 });
 if(nearly.length)h+='<details style="margin-top:10px"><summary class="tiny muted">还差一点：'+nearly.length+' 项背过 1–2 次（'+nearly.slice(0,5).map(function(x){return esc(x.title)+' '+x.n+' 次'}).join('、')+(nearly.length>5?'…':'')+'）</summary><div class="tiny muted" style="line-height:1.7;margin-top:6px">'+nearly.map(function(x){return esc(x.title)+' · '+x.n+' 次'}).join('<br>')+'</div></details>';
 showSheet(h);
}
function reciteScopeSheet(){
 var f=ST.reciteFilter||{},src={},mod={},all=(ST.mistakes||[]).concat(ST.notes||[]);
 all.forEach(function(o){
  var s=String((o.sourceName||o.source||'')).trim(),m=String(o.module||'').trim()||'未分模块';
  if(s)src[s]=(src[s]||0)+1;mod[m]=(mod[m]||0)+1;
 });
 function listHTML(map,k,cur){
  var keys=Object.keys(map).sort(function(a,b){return map[b]-map[a]});
  return keys.map(function(x){
   var on=cur===x;
   return '<button class="chip '+(on?'on':'')+'" style="margin:0 6px 6px 0" data-act="recite-scope-set" data-k="'+k+'" data-v="'+esc(x)+'">'+esc(x)+' <span class="tiny muted">'+map[x]+'</span></button>';
  }).join('');
 }
 var h='<h2>选要背的书 / 模块</h2><div class="note blue" style="margin-bottom:10px;line-height:1.7;">选好后，背诵页只从这本书或这个模块里推题，不会混进别的模块。<br>如果是从错题本/知识库点「批量复盘」专门复习某道题，仍按你勾选的原题来，不会被换成闪卡。</div>';
 h+='<div class="card tight"><div class="head"><h3>按书 / 来源</h3></div>'+(listHTML(src,'source',f.source)||'<div class="tiny muted">暂无来源</div>')+'</div>';
 h+='<div class="card tight" style="margin-top:8px"><div class="head"><h3>按模块</h3></div>'+(listHTML(mod,'module',f.module)||'<div class="tiny muted">暂无模块</div>')+'</div>';
 h+='<div class="row" style="margin-top:10px"><button class="btn wide" data-act="recite-scope-clear">清空筛选 · 背全部</button></div>';
 showSheet(h);
}
function renderRecite(){
 var ms=ST.milestones.find(function(x){return x.id===UI.reciteMs})||ST.milestones.find(function(x){return (x.done||0)<(x.total||0)})||ST.milestones[0];
 if(ms)UI.reciteMs=ms.id;
 var wc=weakCount();
 var page=document.getElementById('page-recite'),h='<div class="head"><h1>背诵</h1><div><button class="btn sm" data-act="weak-list-sheet">反复不会'+(wc?' '+wc:'')+'</button> <button class="btn sm" data-act="rate-rule-sheet">推送规则</button> <button class="btn sm" data-act="rp-sheet">时段规划</button> <button class="btn sm" id="recite-timing-btn" data-act="timing-sheet">耗时统计</button></div></div>';
 if(!ms){page.innerHTML=h+'<div class="empty">还没有里程碑。<br>在错题本或知识库点「里程碑」设一个目标，就能像背单词一样每天推题给你。</div>';return}
 if(ST.milestones.length>1)h+='<div class="chips">'+ST.milestones.map(function(x){return '<button class="chip '+(x.id===ms.id?'on':'')+'" data-act="recite-ms" data-id="'+x.id+'">'+esc(x.name)+'</button>'}).join('')+'</div>';
 var hasScope=!!(ST.reciteFilter&&(ST.reciteFilter.source||ST.reciteFilter.module));
 h+='<div class="chips"><button class="chip '+(ST.flashcardOnly!==false?'on':'')+'" data-act="fc-only-toggle">'+(ST.flashcardOnly!==false?'🎯 政治闪卡专注（连续背）':'🔀 全部混背')+'</button><button class="chip '+(hasScope?'on':'')+'" data-act="recite-scope-sheet">'+esc(reciteScopeLabel())+(hasScope?' ×':'')+'</button></div>';
 var bfList=batchFocusList(),q,done,target,msTitle,kindTxt,targetNote;
 if(bfList){
  var bf=ST.batchFocus,total=bf.total||bfList.length;
  q={need:bfList.length,list:bfList,left:bfList.length,newCnt:bfList.filter(function(x){return x.isNew}).length,oldCnt:bfList.filter(function(x){return !x.isNew}).length};
  done=total-bfList.length;target=total;
  msTitle='本次批量复盘 · '+(bf.name||'已选内容');
  kindTxt='优先推刚勾选的 '+(bf.scope==='note'?'知识点':'错题')+'，背完自动回到常规队列';
  targetNote='已把这 '+total+' 项设为今天到期，不按旧逾期题排序';
 }else{
  q=reciteQueue(ms);done=(ms.dailyLog&&ms.dailyLog[today()])||0;target=reciteDailyTarget(ms);
  msTitle=ST.flashcardOnly!==false&&msKind(ms)!=='mistake'?'政治闪卡专注':ms.name;
  kindTxt=ST.flashcardOnly!==false&&msKind(ms)!=='mistake'?'连续推政治闪卡，中间不插其他模块':(msKind(ms)==='note'?'只推知识点':(msKind(ms)==='mistake'?'只推错题':'错题和知识点混合推送'));
  targetNote=ST.flashcardOnly!==false&&msKind(ms)!=='mistake'?'点「全部混背」可切回常规队列（资料/言语/判断/数量）':reciteTargetNote(ms);
 }
 UI.reciteIdx=Math.min(UI.reciteIdx||0,Math.max(0,q.list.length-1));
 var dist={again:0,hard:0,good:0};
 q.list.forEach(function(x){var o=x.type==='mistake'?getMistake(x.id):ST.notes.find(function(y){return y.id===x.id});dist[lastRating(o)||'good']++});
 h+='<div class="card"><div class="head"><h2>'+esc(msTitle)+'</h2><span class="pill teal">今天 '+done+' / '+target+'</span></div><div class="bar"><i style="width:'+Math.min(100,Math.round(done/(target||1)*100))+'%;background:#1D9E75"></i></div><div class="tiny muted">'+(bfList?'已选 '+target+' 项 · 剩余 '+bfList.length+' 项':'总进度 '+(ms.done||0)+'/'+ms.total)+' · 新 '+q.newCnt+' / 旧 '+q.oldCnt+'（约 1:2）· 未过关优先 → 半掌握 → 过关 · '+kindTxt+'</div><div class="tiny muted" style="margin-top:3px;">'+esc(targetNote)+'</div>';
 var rs=reciteSessionStats();
 h+='<div class="tiny" style="margin-top:6px;padding:6px 9px;background:#F1FAF6;border-radius:9px;color:#2B6E58;">📊 本段实测：已背 <b>'+rs.total+'</b> 项'+(rs.fc?'（闪卡 '+rs.fc+' 张）':'')+' · 会了 '+rs.good+' / 模糊 '+rs.hard+' / 不会 '+rs.again+' · 用时约 '+rs.minutes+' 分</div>';
 h+='<div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><span class="pill" style="background:#FCEBEB;color:#A32D2D">未过关 '+dist.again+'</span><span class="pill" style="background:#FAEEDA;color:#854F0B">半掌握 '+dist.hard+'</span><span class="pill" style="background:#E1F5EE;color:#0F6E56">过关 '+dist.good+'</span></div>';
 h+=bfList?'<button class="toggle" data-act="batch-focus-exit" style="margin-top:6px">退出本次复盘，回到常规队列</button>'
  :'<button class="toggle" data-act="ms-edit" data-id="'+ms.id+'" style="margin-top:6px">调整目标 / 每日用量（无时段时生效）</button></div>';
 if(!hasScope)h+='<div class="chips" style="margin:8px 0 10px"><button class="chip '+(UI.reciteView!=='module'?'on':'')+'" data-act="recite-view" data-v="mixed">打散背</button><button class="chip '+(UI.reciteView==='module'?'on':'')+'" data-act="recite-view" data-v="module">按模块聚在一起</button></div>';
 /* 回看态：展示刚背过的上一项，只读，可继续往前翻 */
 if(UI.reciteBack){
  var bk=UI.reciteBack,bm=bk.type==='mistake'?getMistake(bk.id):null,bn=bk.type==='note'?ST.notes.find(function(x){return x.id===bk.id}):null;
  h+='<div class="card"><div class="head"><h2>回看上一题</h2><span class="pill amber">只读</span></div><div class="note blue" style="margin-bottom:8px">这是刚才背过的，看看就好，不会重复计入进度或计时。</div>';
  var blm=bn?linkedMistakesOf(bn)[0]:null;
  h+=reciteCardBody({type:bk.type,module:(bm&&bm.module)||(bn&&bn.module)||'',title:''},bm,bn,true,blm);
  h+='<div class="grid2" style="margin-top:10px"><button class="btn" data-act="recite-prev">再上一个</button><button class="btn primary" data-act="recite-back-done">返回继续</button></div></div>';
  loadReciteImgs(bm,blm);
  page.innerHTML=h;return;
 }
 if(!q.need||!q.list.length){
  var skN=Object.keys(reciteSkips()).length;
  h+='<div class="card"><div class="empty">'+(skN?'今天先到这，跳过的明天再见':'今天背完了 ✅ 明天再来')+'</div>'+(skN?'<button class="btn wide" data-act="recite-restore" style="margin-bottom:8px">恢复今天跳过的（'+skN+'）</button>':'')+'<button class="btn wide" data-act="go-work">回到工作台</button></div>';
  page.innerHTML=h;return
 }
 var cur=q.list[UI.reciteIdx],m=cur.type==='mistake'?getMistake(cur.id):null,n=cur.type==='note'?ST.notes.find(function(x){return x.id===cur.id}):null;
 if(!UI.reciteKey||UI.reciteKey!==cur.type+cur.id){UI.reciteKey=cur.type+cur.id;UI.pendingSec=0;studyTimerCancel();UI.flipLm=null}
 var lms=n?linkedMistakesOf(n):[],lm=lms[0]||null;
 if(UI.flipLm&&UI.flipLm.id===(n&&n.id)){var pick=lms.find(function(x){return x.id===UI.flipLm.lmId});if(pick)lm=pick}
 var lr=lastRating(cur.type==='mistake'?m:n),reheat=!!(ST.relearning&&ST.relearning[today()]&&ST.relearning[today()][(cur.type==='mistake'?'r':'n')+cur.id]);
 var stPill=lr?'<span class="pill" style="background:'+(lr==='again'?'#FCEBEB':lr==='hard'?'#FAEEDA':'#E1F5EE')+';color:'+(lr==='again'?'#A32D2D':lr==='hard'?'#854F0B':'#0F6E56')+'">上次'+RATE_META[lr].status+(lr==='again'?' · 累计不会 '+weakLapses(cur.type==='mistake'?m:n)+' 次':'')+(reheat?' · 今天回炉':'')+'</span>':'';
 h+='<div class="card"><div class="row" style="margin-bottom:8px"><span class="pill '+(cur.type==='mistake'?'blue':'teal')+'">'+(cur.type==='mistake'?'错题':'知识点')+'</span><span class="pill '+(cur.isNew?'teal':'gray')+'">'+(cur.isNew?'🆕新':'🔁复习')+'</span>'+stPill+'<span class="tiny muted">'+esc(cur.module||'未分模块')+'</span></div>';
 /* 关联错题且正面是题目时，不显示知识点名（那是背面答案，避免剧透） */
 var spoil=(cur.type==='note'&&lm&&UI.reciteFlip!=='k');
 if(!spoil&&cur.type==='mistake')h+='<div style="font-size:13px;font-weight:600;margin-bottom:6px">'+esc(cur.title)+'</div>'; /* v255：知识点/闪卡不再重复出标题，卡片体内统一 16px 一处 */
 if(lms.length>1)h+='<div class="tiny muted" style="margin-bottom:6px">这个知识点关联了 '+lms.length+' 道错题，当前看第 '+(lms.indexOf(lm)+1)+' 道</div>';
 if(lms.length>1)h+='<div class="chips" style="margin-bottom:8px">'+lms.map(function(x,i){return '<button class="chip '+(x===lm?'on':'')+'" data-act="recite-flip-lm" data-i="'+i+'">错题'+(i+1)+(x.qNo?' · 第'+esc(x.qNo)+'题':'')+'</button>'}).join('')+'</div>';
 if(lm)h+='<div class="row" style="margin-bottom:8px;gap:6px"><button class="chip '+(UI.reciteFlip==='q'?'on':'')+'" data-act="recite-flip" data-v="q">正面 · 题目/解析</button><button class="chip '+(UI.reciteFlip==='k'?'on':'')+'" data-act="recite-flip" data-v="k">正面 · 知识点</button></div>';
 h+=reciteCardBody(cur,m,n,UI.reciteShow,lm);
 h+='<div class="row" style="gap:6px;margin-top:8px"><button class="toggle" data-act="recite-edit" data-id="'+cur.id+'" data-k="'+cur.type+'">编辑这道'+(cur.type==='mistake'?'错题':'知识点')+'</button>';
 if((UI.reciteHist||[]).length)h+='<button class="toggle" data-act="recite-prev">← 上一个</button>';
 h+='</div>';
 h+='<div class="tiny muted" style="margin-top:8px">第 '+((UI.reciteIdx||0)+1)+' / '+q.list.length+' 项 · 还能背 '+q.left+' 项</div></div>';
 /* 连续背题：切到新题若距上次评分很近，自动起表；隔久了才给「开始计时」按钮 */
 var timing=!!UI.studyTimer;
 if(!UI.reciteShow&&!timing&&reciteAutoContinue()){studyTimerStart(cur.type,cur.id);timing=true}
 var bar='<div class="recite-bar on" id="recite-bar">';
 bar+='<div class="rb-timer">';
 if(timing)bar+='<span>本题已计时 <b id="rb-sec">00:00</b></span><button class="toggle" data-act="study-pause" id="rb-pause">'+(UI.studyTimer&&UI.studyTimer.running?'暂停':'继续')+'</button>';
 else bar+='<span>本题还没开始计时</span>';
 bar+='</div>';
 if(UI.reciteShow){
  bar+='<div class="grid2"><button class="btn" data-act="recite-hide">再遮住</button><button class="btn" data-act="recite-show">显示答案</button></div>';
  bar+='<div class="grid3" style="margin-top:7px"><button class="btn danger" data-act="recite-rate" data-v="again">'+(cur.type==='mistake'?'不会做':'不会')+'</button><button class="btn" data-act="recite-rate" data-v="hard" style="background:#FAEEDA;border-color:transparent;color:#854F0B">'+(cur.type==='mistake'?'会但做错':'模糊')+'</button><button class="btn primary" data-act="recite-rate" data-v="good">会了</button></div>';
  bar+='<div class="grid2" style="margin-top:7px"><button class="btn sm" data-act="recite-skip">跳过这道</button><button class="btn sm" data-act="recite-prev">← 上一个</button></div>';
 }else{
  if(!timing)bar+='<button class="btn wide" data-act="study-begin" data-kind="'+cur.type+'" data-id="'+esc(cur.id)+'" style="margin-bottom:7px;background:var(--tealbg);border-color:transparent;color:var(--teal);font-weight:600;">▶ 开始本题计时</button>';
  bar+='<div class="grid2"><button class="btn primary" data-act="recite-show">显示答案'+(timing?'（停表）':'')+'</button><button class="btn" data-act="recite-skip">跳过这道</button></div>';
 }
 bar+='</div>';
 h+=bar;
 page.innerHTML=h;
 page.style.paddingBottom='190px';
 loadReciteImgs(m,lm);
 if(timing)reciteBarTick();
}
function planSheet(){
 var pl=ST.studyPlan||{},f=(UI.planFocus=((pl.focus||[]).slice())),band=(UI.planBand=pl.dailyBand||'standard');
 UI.planReviewWd=null;
 var reviewWd=(pl.reviewWeekday!=null?pl.reviewWeekday:(ST.settings&&ST.settings.reviewWeekday)||0);
 var isKY=kindHasTables();
 var exams=isKY?activeSubjects().map(function(s){return s.name}):['陕西省考（行测 + 申论）','国考（行测 + 申论）','国考行测','陕西省考行测','国考申论','省考申论'];
 var curExam=(isKY?exams.indexOf(pl.exam)>=0:exams.indexOf(pl.exam)>=0)?pl.exam:exams[0],whole=!isKY&&wholeExam(curExam);
 var sub0=wholeSubs(pl.mode==='whole'?pl:{subMinutes:null});
 var cds=ST.countdowns.slice().sort(function(a,b){return a.date<b.date?-1:1});
 var picked=cds.find(function(c){return c.date===pl.target})||(pl.target?null:cds[0]);
 var targetVal=pl.target||(picked?picked.date:addDays(today(),60));
 var h='<h2>定制备考计划</h2><div class="note" style="margin-bottom:10px;">'+(isKY?'按当前考试品类（'+esc(activeKind().name)+'）选科目排：每天从该科模块里轮换安排基础 / 强化 / 冲刺任务，按阶段推进，每周 / 月设里程碑。网课、资料进度变化可一键重排，打卡不丢。科目和模块在「我的 → 考试品类」里改。':'一场考试按 <b>行测 + 申论两科并行</b> 排：行测内分技巧 / 模块刷题 / 常识时政 / 错题复盘，申论分听课 / 练题 / 批改。按 12 月打底、12 月初—1 月底强化、2 月初—考前冲刺三阶段推进，每周 / 月设里程碑。网课、资料进度变化可一键重排，打卡不丢。')+'</div>';
 h+='<div class="field"><label>目标日期来源（可直接沿用考试倒计时）</label><select id="pl-countdown"><option value="">自定义（手填日期）</option>'+cds.map(function(c){return '<option value="'+c.date+'" '+(picked&&c.id===picked.id?'selected':'')+'>'+esc(c.name)+' · '+cnDate(c.date)+'（'+(dayDiff(today(),c.date)>=0?'还有 '+dayDiff(today(),c.date)+' 天':'已结束')+'）</option>'}).join('')+'</select><div class="tiny muted" style="margin-top:4px;">'+(cds.length?'选倒计时会自动填入下面的目标日期；想自己定就选「自定义」。':'还没有倒计时，可先在工作台「考试倒计时」添加。')+'</div></div>';
 h+='<div class="field"><label>考试类型</label><select id="pl-exam">'+exams.map(function(x){return '<option '+(curExam===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div>';
 h+='<div class="field"><label>目标日期</label><input id="pl-target" type="date" value="'+targetVal+'"></div>';
 h+='<div class="field"><label>基础水平</label><select id="pl-base"><option value="zero"'+(pl.base==='zero'?' selected':'')+'>零基础（基础 50%）</option><option value="normal"'+(!pl.base||pl.base==='normal'?' selected':'')+'>一般（基础 40%）</option><option value="good"'+(pl.base==='good'?' selected':'')+'>较好（基础 30%）</option></select></div>';
 if(!isKY)h+='<div class="field" id="plan-whole-box"><label>每日时间分配（分钟）· 行测 + 申论并行</label><div class="grid3">'
  +'<div class="field" style="margin:0"><label>行测主体</label><input id="pl-xingce" type="number" min="0" value="'+sub0.xingce+'"></div>'
  +'<div class="field" style="margin:0"><label>常识时政<br><span class="tiny muted">行测内模块</span></label><input id="pl-common" type="number" min="0" value="'+sub0.common+'"></div>'
  +'<div class="field" style="margin:0"><label>申论</label><input id="pl-shenlun" type="number" min="0" value="'+sub0.shenlun+'"></div>'
  +'</div><div class="tiny muted" style="margin-top:4px" id="pl-total-tip">合计 '+(sub0.xingce+sub0.common+sub0.shenlun)+' 分钟 / 天 · 目标总量 行测 450h + 常识时政 200h + 申论 250h</div><button type="button" class="btn sm" data-act="plan-method-reset" style="margin-top:6px">恢复方法论配比（180 / 60 / 90）</button></div>';
 h+='<div class="field" id="plan-band-box"><label>每天能投入的时间（选大概范围就行，仅单科计划用）</label><div class="days">'+PLAN_BANDS.map(function(b){return '<button class="daychip planchip '+(band===b.key?'on':'')+'" data-act="plan-band" data-v="'+b.key+'">'+b.name+' '+b.min+'–'+b.max+' 分</button>'}).join('')+'</div></div>';
 var focusMods=isKY?(findSubject((activeSubjects().filter(function(s){return s.name===curExam})[0]||{}).key)||{modules:[]}).modules:XC;
 h+='<div class="field"><label>重点模块（按顺序点选 · 越靠前权重越高 +20%）</label><div class="days">'+focusMods.map(function(m){var oi=f.indexOf(m.key);return '<button class="daychip focuschip '+(oi>=0?'on':'')+'" data-act="plan-focus" data-v="'+m.key+'">'+(oi>=0?'<b>'+(oi+1)+'</b> ':'')+esc(m.name)+'</button>'}).join('')+'</div><div class="tiny muted" style="margin-top:5px;" id="plan-focus-tip">'+(f.length?'当前顺序：'+f.map(function(k){return (focusMods.find(function(m){return m.key===k})||{}).name||k}).join(' → '):'按点选先后决定优先级，排课时重点模块出现更频繁')+'</div></div>';
 h+='<div class="field"><label>每周复盘日（到这天提示复盘、定下周重点）</label><div class="days">'+['一','二','三','四','五','六','日'].map(function(d,i){var v=i+1;return '<button class="daychip reviewday '+(reviewWd===v?'on':'')+'" data-act="plan-reviewday" data-v="'+v+'">周'+d+'</button>'}).join('')+'</div><div class="tiny muted" style="margin-top:5px;">'+(ST.weekFocus&&Object.keys(ST.weekFocus).length?'已为 '+Object.keys(ST.weekFocus).length+' 周设过重点 · ':'')+'<button class="toggle" data-act="weekly-focus-sheet">分周设重点</button>（一次定不完全部，可每周复盘时再定）</div></div>';
 h+='<div class="field"><label>重新生成时，旧任务怎么处理</label><div class="days"><button class="daychip plreplace '+(UI.planReplace!==false?'on':'')+'" data-act="plan-replace" data-v="1">覆盖旧任务（推荐）</button><button class="daychip plreplace '+(UI.planReplace===false?'on':'')+'" data-act="plan-replace" data-v="0">保留旧任务，追加</button></div><div class="tiny muted" style="margin-top:4px;">之前设置不合理会堆出一堆重复任务，选「覆盖」会先清掉旧计划任务再生成；「追加」会保留旧的（适合只补几天）。</div></div>';
 if(!isKY)h+='<div class="field" id="plan-old-box"><label class="row" style="gap:8px;align-items:center"><input type="checkbox" id="pl-shenlun" '+(pl.shenlun?'checked':'')+' style="width:auto"> 每天安排一项申论任务</label></div>';
 h+='<div class="note blue" style="margin-bottom:10px;">网课讲次从「网课记录」读取、章节从「资料库」读取；薄弱模块从已有套卷成绩自动算（正确率 &lt;70%）。目前按你已有的超格资料和真题试卷排，新增资料后重排即可。</div>';
 h+='<button class="btn primary wide" data-act="plan-generate">生成计划</button>';
 showSheet(h);
 function syncPlanMode(){
  var ex=document.getElementById('pl-exam'),w=wholeExam(ex?ex.value:'');
  var wb=document.getElementById('plan-whole-box'),bb=document.getElementById('plan-band-box'),ob=document.getElementById('plan-old-box');
  if(wb)wb.style.display=w?'':'none';
  if(bb)bb.style.display=w?'none':'';
  if(ob)ob.style.display=w?'none':'';
 }
 function syncTotal(){
  var el=document.getElementById('pl-total-tip');if(!el)return;
  function nv(id){var x=document.getElementById(id);return x?(num(x.value)||0):0}
  var t=nv('pl-xingce')+nv('pl-common')+nv('pl-shenlun');
  el.textContent='合计 '+t+' 分钟 / 天（约 '+(Math.round(t/60*10)/10)+' 小时）· 目标总量 行测 450h + 常识时政 200h + 申论 250h';
 }
 syncPlanMode();syncTotal();
 var exSel=document.getElementById('pl-exam');if(exSel)exSel.addEventListener('change',function(){if(isKY){UI.planFocus=[];planSheet()}else syncPlanMode()});
 ['pl-xingce','pl-common','pl-shenlun'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('input',syncTotal)});
 var cdSel=document.getElementById('pl-countdown'),tzSel=document.getElementById('pl-target');
 if(cdSel&&tzSel){
  cdSel.addEventListener('change',function(){tzSel.value=cdSel.value});
  tzSel.addEventListener('change',function(){if(cdSel.value&&cdSel.value!==tzSel.value)cdSel.value=''});
 }
}
/* 资料库/网课两层分类渲染：模块 → 标签 → 条目，各层可折叠 */
/* 两个并列维度：view='module' 按模块分组；view='tag' 按自定义标签分组（一份可贴多个，跨模块归类） */
function groupedListHTML(items,kind,itemFn,keyKind,view){
 keyKind=keyKind||kind;view=view||'module';
 var groups=[];
 if(view==='tag'){
  tagLib().forEach(function(t){
   var arr=items.filter(function(x){return itemTags(x).indexOf(t.id)>=0});
   if(arr.length)groups.push({k:'t-'+t.id,label:esc(t.name),color:t.color,arr:arr,isTag:true,tagId:t.id});
  });
  var untagged=items.filter(function(x){return !itemTags(x).length});
  if(untagged.length)groups.push({k:'untagged',label:'未打标签',color:'#B4B2A9',arr:untagged,isTag:true});
 }else{
  var byMod={};items.forEach(function(x){var m=x.module||guessModule(x.name);(byMod[m]=byMod[m]||[]).push(x)});
  MODULES.filter(function(m){return byMod[m]}).forEach(function(m){groups.push({k:'m-'+m,label:esc(m),color:'',arr:byMod[m],isTag:false})});
  Object.keys(byMod).forEach(function(m){if(!MODULES.includes(m))groups.push({k:'m-'+m,label:esc(m),color:'',arr:byMod[m],isTag:false})});
 }
 if(!groups.length)return '<div class="empty" style="padding:12px">'+(view==='tag'?'还没有标签，先在标签管理里新建，再给资料贴上':'还没有内容')+'</div>';
 var h='';
 groups.forEach(function(g){
  var fk='view-'+keyKind+'-'+g.k,oFold=ST.cardFold[fk]!==true;
  var cls=g.isTag?'grp-tag':'grp-mod';
  var dot=g.isTag?'<span style="width:9px;height:9px;border-radius:50%;background:'+g.color+';flex:none;display:inline-block;"></span>':'';
  var style=g.isTag&&g.color?' style="border-left-color:'+g.color+'"':'';
  /* 记住这组的条目 id，「批量」按钮可整组预选 */
  UI.groupItems=UI.groupItems||{};UI.groupItems[fk]=g.arr.map(function(x){return x.id});
  var ops=g.isTag&&g.tagId?'<button class="toggle" data-act="tag-rename" data-id="'+g.tagId+'" style="margin-left:6px;">改标签</button>':'';
  ops+='<button class="toggle" data-act="batch-del-group" data-k="'+keyKind+'" data-g="'+fk+'" style="margin-left:6px;">批量删除</button>';
  h+='<div class="'+cls+'"'+style+' data-act="fold-grp" data-k="'+fk+'">'+(oFold?'▾':'▸')+' '+dot+' '+g.label+'<span class="gcnt">'+g.arr.length+' · '+(oFold?'收起':'展开')+'</span>'+ops+'</div>';
  if(!oFold)return;
  h+='<div class="grp-items">';g.arr.forEach(function(x){h+=itemFn(x)});h+='</div>';
 });
 return h;
}
function cardView(kind){ST.cardView=ST.cardView||{};return ST.cardView[kind]||'module'}
function cardViewSwitch(kind){var v=cardView(kind);return '<div style="display:flex;align-items:center;flex-wrap:wrap;margin:4px 0 8px;gap:5px;"><button class="btn sm '+(v==='module'?'primary':'')+'" data-act="card-view" data-k="'+kind+'" data-v="module">按模块</button><button class="btn sm '+(v==='tag'?'primary':'')+'" data-act="card-view" data-k="'+kind+'" data-v="tag">按标签</button><button class="toggle" data-act="batch-tag-sheet" data-v="'+kind+'" style="margin-left:auto;">批量打标签</button><button class="toggle" data-act="'+(kind==='courses'?'course-batch-sheet':'material-batch-sheet')+'" style="color:var(--red)">批量删除</button></div>'}
/* 渲染兜底：任何一块数据异常都不让工作台整页空白，先把数据规整再重试，仍失败则显示可诊断的卡片 */
function renderWork(){
 var err1=null,err2=null;
 try{renderWorkInner();return}catch(err){err1=err;console.error('[renderWork]',err)}
 try{normalize();renderWorkInner();return}catch(err){err2=err;console.error('[renderWork after normalize]',err)}
 var pw=document.getElementById('page-work'),err=err2||err1;
 if(pw&&!pw.innerHTML.trim()){
  var msg=String(err&&(err.message||err)),stk=String(err&&err.stack||'').split('\n').slice(1,4).map(function(s){return s.trim()}).join(' / ');
  pw.innerHTML='<div class="card" style="margin-top:10px"><h2>工作台暂时没能加载</h2><div class="tiny muted" style="margin:8px 0;">数据里有异常格式，已保护其他功能不受影响。可以先点下面按钮重试。</div><button class="btn primary" data-act="reroll-plan">重新渲染</button><div class="tiny muted" style="margin-top:10px;word-break:break-all;">'+esc(msg)+(stk?'<br>'+esc(stk):'')+'</div></div>';
 }
}
function renderWorkInner(){
 var t=viewDay(),ro=!viewIsToday(),td=today(),d=new Date(t+'T00:00:00'),wk=['日','一','二','三','四','五','六'][d.getDay()];
 planAutoAdjust();
 if(!ro)applyRecitePlans();   /* 回看别把「今天」的背诵时段写进历史日期 */
 var habits=ST.habits.filter(function(h){return habitDueOn(h,t)});
 var fq=flashQueue(),due=fq.list,nq=noteQueue(),notes=nq.list,manual=ST.tasks.filter(function(x){return x.date===t&&!(x.ref&&x.ref.type==='review')&&rampVisible(x,t)});
 /* 网课回看是「完成即消失」的待办：不受日期限制，每天出现在今日任务，打勾后不再出现 */
 var pendingRvs=[];
 ST.courses.forEach(function(c){(c.reviews||[]).forEach(function(rv){if(!rv.done)pendingRvs.push({c:c,rv:rv})})});
 ST.materials.forEach(function(m){(m.topics||[]).forEach(function(tp){(tp.reviews||[]).forEach(function(rv){if(!rv.done)pendingRvs.push({m:m,tp:tp,rv:rv})})})});
 var studyFixed=currentFixed(t).filter(function(f){return f.study}),fdMap=fixedDoneMap(t);
 var total=habits.length+due.length+notes.length+manual.length+studyFixed.length+pendingRvs.length,doneN=0;
 habits.forEach(function(h){doneN+=doneScore(t,'h'+h.id)});due.forEach(function(x){doneN+=doneScore(t,'r'+x.m.id)});notes.forEach(function(x){doneN+=doneScore(t,'n'+x.n.id)});manual.forEach(function(x){doneN+=doneScore(t,'t'+x.id)});
 studyFixed.forEach(function(f){if(fdMap[f.id])doneN+=1});
 var nc=ST.countdowns.slice().sort(function(a,b){return a.date<b.date?-1:1})[0];
 var weekStart=addDays(td,-((weekday(td)+6)%7));
 var weekPapers=realPapers().filter(function(p){return p.date>=weekStart&&p.date<=td}).length;
 var plan=buildPlan(t);
 var pool=collectTasks(t),auto=pool.filter(function(x){return x.source==='今日安排'}),reciteTasks=pool.filter(function(x){return x.source==='背诵计划'||x.source==='背诵规划'});
 total+=auto.length+reciteTasks.length;auto.forEach(function(x){doneN+=doneScore(t,x.key)});reciteTasks.forEach(function(x){doneN+=doneScore(t,x.key)});
 var pendingN=ST.milestones.reduce(function(a,ms){return a+reciteQueue(ms).need},0);
 var parts={};
 var h='<div class="head"><div><h1>工作台</h1><div class="small muted">'+(d.getMonth()+1)+'月'+d.getDate()+'日 周'+wk+(ro?' · 日期回看':'')+'</div></div><span class="pill teal">连续 '+streak()+' 天</span></div>';
 if(!ro)h+=guideBarHTML(t);
 if(pendingN&&!ro)h+='<div class="note" style="margin-bottom:10px">今天还有 <b>'+pendingN+'</b> 项背诵没完成 · <button class="toggle" data-act="go-recite">去背错题和知识点</button></div>';
 if(!ro)h+=rampBannerHTML(t);
 if(!ro)h+=wakeCheckGuideHTML(t);
 h+=classDrillHTML(t);
 if(!ro)h+=backupReminderHTML();
 parts.arrange='<div class="card" id="gd-arrange"><div class="head" style="margin-bottom:8px;"><h2>'+(ro?'那天安排':'今日安排')+'</h2><div>'+(ro?'<span class="pill amber">只可打卡</span>':'<button class="toggle" data-act="print-plan-sheet">打印</button> · <button class="toggle" data-act="scan-check-sheet">认勾</button> · <button class="toggle" data-act="ai-import-sheet">导入 AI</button> · <button class="toggle" data-act="schedule-sheet">固定时间</button> · <button class="toggle" data-act="reroll-plan">重排</button>')+'</div></div>';
 parts.arrange+=viewDateNavHTML();
 parts.arrange+='<div class="tiny muted" style="margin:-2px 0 8px;">'+(ro?'正在回看 '+cnDate(t)+' 的计划：点方框可以给那天补打卡，进度、专注和统计仍按今天；要改计划请先回今天。':'AI 备考计划里的任务和固定时段按时间排在这里；可打卡的学习段点左边方框记录。日历里没有的任务不会自动塞进来，要加就导入计划或手动添加。')+'</div>';
 if(!ro){
  var ovd=overdueTasks();
  if(ovd.length){
   var ods={};ovd.forEach(function(x){ods[x.date]=(ods[x.date]||0)+1});
   var odTxt=Object.keys(ods).sort().map(function(d){return cnDate(d)+' '+ods[d]+' 项'}).join('、');
   parts.arrange+='<div class="note amber" style="margin-bottom:8px;display:flex;justify-content:space-between;gap:8px;align-items:center;">'+
    '<span>有 <b>'+ovd.length+'</b> 项逾期未完成（原定 '+odTxt+'），仍留在原定日期不会自动推移</span>'+
    '<button class="toggle" data-act="overdue-sheet" style="flex:none;">查看处理</button></div>';
  }
  var rld=rolledTasks();
  if(rld.length){
   parts.arrange+='<div class="note" style="margin-bottom:8px;display:flex;justify-content:space-between;gap:8px;align-items:center;">'+
    '<span>有 <b>'+rld.length+'</b> 项是从别的日子挪过来的（之前自动顺延或手动改的），可还原回原定日</span>'+
    '<button class="toggle" data-act="rolled-sheet" style="flex:none;">查看还原</button></div>';
  }
 }
 var t2=t,pd2=planData(t),fixed2=wakeShiftFixed(currentFixed(t),t),fdone=fixedDoneMap(t);
 var rows=[];
 /* 背诵时段块 est=0，排程落点会被 10 分钟粒度钳制成 start=end（显示 07:40–07:40）；
    这里改用规划里的真实起止显示，元信息行才是用户设的时段，不再塞进标题括号。 */
 plan.assigned.forEach(function(a){
  var rc=a.task.custom,showReal=rc&&rc.type==='recite'&&rc.start!=null&&rc.end!=null;
  var pt=previewTaskOfKey(a.task.key),pg=pt?previewProgressOf(pt):null,tf=rowTitleFields(taskByKey(a.task.key));
  if(pg)pg.mats=tf.mats;
  rows.push({start:showReal?rc.start:a.start,end:showReal?rc.end:a.end,label:a.task.label,key:a.task.key,est:a.task.est,dispEst:a.task.dispEst,type:a.task.type,source:a.task.source,recite:showReal,kind:rc&&rc.kind,preview:pg&&pg.total>1?pg:null,label0:tf.label0,partTag:tf.partTag,doneMark:tf.doneMark,hi:tf.hi});
 });
 /* 跨午夜时段合并成一条：晚段(23:00-24:00 或结束小于开始)与同名凌晨段(00:00-xx)合成「23:00 – 次日 06:30」 */
 var fixedRows=[],skipMate={},mateEnd={};
 /* 第一遍先找出所有配对的凌晨段，避免遍历顺序导致凌晨段先被写入 */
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
  rows.push({start:f.startMin,end:f.startMin+f.est,label:f.label,est:f.est,type:'fixed',source:'固定时段',fixedId:f.id,study:f.study,hint:f.endHint});
 });
 rows.sort(function(x,y){return x.start-y.start});
 // 闪卡 / 知识点不再逐条铺在时间轴上，聚合成「总节点 → 模块 → 细分 → 逐道」的可展开树
 var flashRows=rows.filter(function(r){return r.source==='闪卡'||r.source==='到期闪卡'}),noteRows=rows.filter(function(r){return r.source==='知识点'||r.source==='到期知识点'});
 var flashHubAt=flashRows.length?flashRows[0].start:1e9,noteHubAt=noteRows.length?noteRows[0].start:1e9;
 var flashHubDone=false,noteHubDone=false;
 rows.forEach(function(r){
  if(r.source==='闪卡'||r.source==='到期闪卡'){
   if(!flashHubDone){flashHubDone=true;parts.arrange+=flashNoteHubHTML('flash',flashRows,t2)}
   return;
  }
  if(r.source==='知识点'||r.source==='到期知识点'){
   if(!noteHubDone){noteHubDone=true;parts.arrange+=flashNoteHubHTML('note',noteRows,t2)}
   return;
  }
  if(r.fixedId){
   var fon=!!fdone[r.fixedId],fc=r.study?typeColor('study'):'#E4E3DD';
   /* 固定时段可打卡的也给「开始专注」：预填就是这段固定时段本身的长度；回看态只读 */
   var fFocus=(r.study&&!ro)?'<button class="toggle" data-act="task-focus" data-key="fixed:'+esc(r.fixedId)+'" data-est="'+num(r.est)+'" data-label="'+esc(r.label)+'">⏱ 开始专注</button>':'';
   parts.arrange+='<div style="display:flex;gap:10px;align-items:flex-start;padding:'+(r.study?'7px':'5px')+' 0;border-top:.5px solid #EFEFE9;">'+
    '<span class="tiny muted" style="width:44px;flex:none;">'+fmtMin(r.start)+'</span>'+
    '<div style="flex:1;border-left:'+(r.study?'3px solid '+fc:'2px solid '+fc)+';padding-left:9px;min-width:0;">'+
     '<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">'+
      (r.study?'<span class="check '+(fon?'on':'')+'" data-act="fixed-done" data-id="'+esc(r.fixedId)+'" title="打卡这段学习">'+(fon?'✓':'')+'</span>':'<span style="width:18px;flex:none;"></span>')+
      '<span class="grow" style="'+(r.study?'font-size:12px;'+(fon?'color:var(--muted)':''):'font-size:11px;color:var(--muted);')+'">'+esc(r.label)+'</span>'+
      (fFocus?' · '+fFocus:'')+(r.study?'<span class="pill teal">可打卡</span>':'<span class="tiny muted" style="flex:none;">固定</span>')+
     '</div><div class="tiny muted" style="'+(r.study?'':'opacity:.7;')+'">'+(r.hint?fmtMin(r.start)+' – 次日 '+r.hint:fmtMin(r.start)+' – '+fmtMin(r.end))+' · '+fmtSpan(r.est)+'</div>'+
    '</div></div>';
   return;
  }
  var dn=isDone(t2,r.key),act=pd2.actual&&pd2.actual[r.key],color=typeColor(r.type);
  var rbtn=r.recite?'<button class="toggle" data-act="go-recite-kind" data-kind="'+esc(r.kind||'mistake')+'">去背诵</button>':
   (r.source==='背诵计划'?'<button class="toggle" data-act="go-recite" data-key="'+esc(r.key)+'">去背</button>':(ro?'':'<button class="toggle" data-act="plan-edit" data-key="'+esc(r.key)+'">编辑</button>'));
  var logBtn=(ro||r.recite)?'':'<button class="toggle" data-act="log-time" data-key="'+esc(r.key)+'">记耗时</button>';
  var slotMin=num(r.dispEst)||num(r.est)||num(r.end-r.start)||0;  /* 预填用这段安排的规定时长，背诵时段 est=0 时取时段长 */
  var focusBtn=ro?'<button class="toggle" data-act="task-focus" data-key="'+esc(r.key)+'" data-label="'+esc(r.label)+'">⏱ 开始专注</button>':'<button class="toggle" data-act="task-focus" data-key="'+esc(r.key)+'" data-est="'+slotMin+'" data-label="'+esc(r.label)+'">⏱ 开始专注</button>';
  /* 时间轴行的一键打开网课：时间轴是独立渲染，不走 taskRow，这里单独补按钮 */
  var tcourseBtn='';
  if(!ro&&window.KG_COURSE_LINKS){
   var tfx=taskByKey(r.key),tcn='';
   if(tfx&&tfx.ref&&tfx.ref.type==='course'){var tco=(ST.courses||[]).find(function(y){return y.id===tfx.ref.id});tcn=tco?tco.name:''}
   var tcp=window.KG_COURSE_LINKS.pick((r.hi||'')+' '+(r.label||'')+' '+(r.label0||''),tcn);
   if(tcp){
    var tl=tfx&&tfx.ref&&tfx.ref.lesson?tfx.ref.lesson:0;
    var tru=window.KG_COURSE_LINKS.roomUrl(tcp.code,tl);
    tcourseBtn='<button class="toggle" data-act="open-course" data-code="'+esc(tcp.code)+'" data-lesson="'+esc(tl)+'" title="'+esc(tcp.name+(tru?' · 第'+tl+'讲直达':(tcp.note?' · '+tcp.note:'')))+'">▶ 网课</button>';
   }
  }
  var pvBtn=r.preview?'<button class="toggle" data-act="preview-topics" data-key="'+esc(r.key)+'">看 '+r.preview.total+' 篇</button>':'';
  var tprepBtn=ro?'':'<button class="toggle" data-act="task-prep" data-k="'+esc(r.key)+'" data-label="'+esc(r.label||r.hi||'')+'" title="看这条要带什么资料、打印什么">📋 准备</button>';
  var pvBar=r.preview?('<div class="bar" style="margin-top:6px;height:5px;"><i style="width:'+Math.round(r.preview.done/r.preview.total*100)+'%;background:#1D9E75;"></i></div><div class="tiny muted" style="margin-top:2px;">资料已搞定 '+r.preview.done+' / '+r.preview.total+'</div>'):'';
  var rsRow=(t2===today()&&/背诵|闪卡/.test(String(r.label||'')))?reciteSessionStats():null;
  parts.arrange+='<div style="display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:.5px solid #EFEFE9;"><span class="tiny muted" style="width:44px;flex:none;">'+fmtMin(r.start)+'</span><div style="flex:1;border-left:3px solid '+color+';padding-left:9px;min-width:0;"><div style="display:flex;justify-content:space-between;gap:6px;align-items:center;"><span class="check '+(dn?'on':'')+'" data-act="plan-done" data-key="'+esc(r.key)+'">'+(dn?'✓':'')+'</span>'+taskTitleHTML(r,dn)+logBtn+rbtn+'</div><div class="tiny muted">'+fmtMin(r.start)+' – '+fmtMin(r.end)+' · '+fmtSpan(r.dispEst!=null?r.dispEst:r.est)+' · '+(r.recite?'背诵':typeName(r.type))+(r.source?' · 来自'+esc(r.source):'')+(act!=null?' · 实际 '+fmtSpan(act):' · 未记耗时')+(pvBtn?' · '+pvBtn:'')+(focusBtn?' · '+focusBtn:'')+(tcourseBtn?' · '+tcourseBtn:'')+(tprepBtn?' · '+tprepBtn:'')+(rsRow&&rsRow.total?' · <b style="color:#2E8B6B">📊 本段已背 '+rsRow.total+' 项</b>':'')+matRefTagHTML(r.label)+'</div>'+pvBar+'</div></div>';
 });
 if(!rows.length){
  parts.arrange+='<div class="empty" style="padding:14px;">'+(ro?cnDate(t)+' 还没有安排':'今天没有可排的任务')+'</div>';
  if(ro)parts.arrange+='<div class="row" style="gap:8px;margin-top:2px;"><button class="btn sm" data-act="view-shift" data-v="-1">前一天</button><button class="btn sm primary" data-act="view-today">回今天</button><button class="btn sm" data-act="view-shift" data-v="1">后一天</button></div>';
 }
 if(plan.overflow.length){
  var oc={};plan.overflow.forEach(function(x){var s=x.source||'其它';oc[s]=(oc[s]||0)+1});
  var od=Object.keys(oc).map(function(k){return k+' '+oc[k]}).join('、');
  var open=!!UI.overflowOpen;
  parts.arrange+='<div class="note" style="margin-top:8px;">'+
   '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">'+
    '<span>还有 <b>'+plan.overflow.length+'</b> 项今天排不下（'+od+'），没有自动顺延</span>'+
    '<button class="toggle" data-act="overflow-toggle" style="flex:none;">'+(open?'收起':'展开看是哪些')+'</button></div>';
  if(open){
   var cap=planCapacity(plan);
   parts.arrange+='<div class="tiny muted" style="margin:8px 0 6px;padding:6px 8px;background:#F7F7F2;border-radius:8px;">'+
    '今日可用空档 <b>'+fmtSpan(cap.freeMin)+'</b> · 已排 <b>'+fmtSpan(cap.usedMin)+'</b> · 剩余 <b>'+fmtSpan(cap.remainMin)+'</b>，其中最大一段空档 <b>'+fmtSpan(cap.maxRemain)+'</b>'+
    (cap.minNeed!=null?'。排不下的任务最短需要 '+fmtSpan(cap.minNeed):'')+
    (cap.why?'<br><span style="color:#A66;">'+esc(cap.why)+'</span>':'')+'</div>';
   parts.arrange+='<div style="margin-top:8px;">';
   plan.overflow.forEach(function(x){
    var mins=num(x.dispEst)!=null?num(x.dispEst):num(x.est)||0;
    parts.arrange+='<div class="row" style="padding:4px 0;border-top:.5px solid #EFEFE9;align-items:flex-start;">'+
     '<span class="grow tiny">'+esc(x.label)+(x.source?' · '+esc(x.source):'')+(x.overflowWhy?'<br><span class="muted">'+esc(x.overflowWhy)+'</span>':'')+'</span>'+
     '<span class="tiny muted" style="flex:none;">'+(mins?fmtSpan(mins):'')+'</span></div>';
   });
   parts.arrange+='<div class="tiny muted" style="margin-top:6px;">这些任务还在「今日任务」里，可以手动调整时间或改到别的日子；没排进时间轴不代表被删掉。</div></div>';
  }
  parts.arrange+='</div>';
 }
 var planMin=plan.assigned.reduce(function(a,b){return a+b.task.est},0),actMin=0,actN=0;
 plan.assigned.forEach(function(a){if(pd2.actual&&pd2.actual[a.task.key]!=null){actMin+=pd2.actual[a.task.key];actN++}});
 if(actN){
  var diff=actMin-planMin,adv='';
  var worst=null;
  plan.assigned.forEach(function(a){var av=pd2.actual&&pd2.actual[a.task.key];if(av==null)return;var d=av-a.task.est;if(!worst||Math.abs(d)>Math.abs(worst.d))worst={label:a.task.label,d:d}});
  if(worst&&Math.abs(worst.d)>=5)adv=worst.d>0?'「'+worst.label+'」比计划多 '+worst.d+' 分钟，明天可以少排一点。':'「'+worst.label+'」比计划少 '+(-worst.d)+' 分钟，明天可以多排一点。';
  parts.arrange+='<div class="note teal" style="margin-top:8px;">计划 '+planMin+' 分钟 · 实际 '+actMin+' 分钟 · 偏差 '+(diff>0?'+':'')+diff+' 分钟'+(adv?'<br>'+esc(adv):'')+'</div>';
 }
 parts.arrange+='<button class="btn wide" data-act="timer-sheet" style="margin-top:10px;">限时训练</button></div>';
 parts.plan=planCard();
 parts.week=weekCard();
 parts.milestone=milestoneCard();
 parts.metrics='<div class="grid3" style="margin-bottom:10px"><div class="metric"><div class="l">'+(ro?'那天任务':'今日任务')+'</div><div class="v">'+total+'</div></div><div class="metric"><div class="l">距最近考试</div><div class="v">'+(nc?dayDiff(td,nc.date):'—')+'</div></div><div class="metric"><div class="l">本周套卷</div><div class="v">'+weekPapers+'</div></div></div>';
 parts.tasks='<div class="card"><div class="head"><h2>'+(ro?'那天任务':'今日任务')+'</h2><span class="small muted">完成 '+(+doneN.toFixed(1))+' / '+total+'</span></div>';
 parts.tasks+='<div class="tiny muted" style="margin:-4px 0 8px;">'+(ro?'下面是 '+cnDate(t)+' 的任务快照，可补打卡；改任务请回今天。':'闪卡 / 知识点已按上方「今日安排」的时段推送，这里只做概览，点板块去安排里逐条背。')+'</div>';
 // 闪卡 / 知识点：联动今日安排的聚合节点，只显示时段+项数+完成数，不再逐条列内容
 var flashDone=due.filter(function(x){return isDone(t,'r'+x.m.id)}).length;
 var noteDone=notes.filter(function(x){return isDone(t,'n'+x.n.id)}).length;
 parts.tasks+=reciteLinkGroupHTML('flash',flashHubAt,due.length,flashDone,t,fq.rest,due);
 parts.tasks+=reciteLinkGroupHTML('note',noteHubAt,notes.length,noteDone,t,nq.rest,notes);
 // 分组2：固定习惯
 var habitBody='';
 if(!habits.length)habitBody='<div class="tiny muted" style="padding:4px 0;">暂无，去下方「管理周期任务」添加</div>';
 habits.forEach(function(x){habitBody+=taskRow('h'+x.id,x.text,'',x.type==='daily'?'每天':x.type==='weekly'?'每周 '+x.values.join('、'):'每月 '+x.values.join('、')+' 号',ro)});
 if(!ro)habitBody+='<div class="grid2" style="margin-top:9px"><button class="btn" data-act="habit-sheet">管理周期任务</button></div>';
 parts.tasks+=taskGroup('habit','固定习惯','📌','amber',habits.length+' 项',habitBody,habits.length===0);
 // 分组2.5：网课回看（无时间要求、完成即消失，日期只是标注）
 var rvBody='';
 if(!pendingRvs.length)rvBody='<div class="tiny muted" style="padding:4px 0;">暂无待回看，去「网课进度」的回看记录里加</div>';
 pendingRvs.forEach(function(x){
  var isC=!!x.c,key=(isC?'rv':'rvt')+x.rv.id;
  var label=isC?reviewLabel(x.c,x.rv):topicReviewLabel(x.m,x.tp,x.rv);
  var sub=(isC?'课表日期 '+rvDateText(x.rv.date):'资料专题 · '+x.tp.name)+' · 无时间要求，完成即消失';
  rvBody+=taskRow(key,label,'<button class="toggle" data-act="'+(isC?'manage-course':'manage-material')+'" data-id="'+esc(isC?x.c.id:x.m.id)+'">'+(isC?'去网课':'去资料')+'</button>',sub,ro);
 });
 parts.tasks+=taskGroup('review','回看 · 完成即消失','🎬','teal',pendingRvs.length+' 项',rvBody,pendingRvs.length===0);
 // 分组3：临时清单
 var manualBody='';
 if(!manual.length)manualBody='<div class="tiny muted" style="padding:4px 0;">拍照或语音建清单，也可以手动加</div>';
 manual.forEach(function(x){var ns=!!x.noSchedule;manualBody+=taskRow('t'+x.id,taskText(x),'<button class="toggle" data-act="task-schedule" data-id="'+x.id+'">'+(ns?'排进安排':'不排时间')+'</button><button class="btn sm danger" data-act="del-task" data-id="'+x.id+'">删</button>',ns?'随手记 · 不占时间轴':'',ro)});
 if(!ro)manualBody+='<div class="grid2" style="margin-top:9px"><button class="btn" data-act="import-sheet">清单导入</button><button class="btn" data-act="manual-task-sheet">手动添加</button></div>';
 parts.tasks+=taskGroup('manual','临时清单','📝','blue',manual.length+' 项',manualBody,manual.length===0);
 // 分组4：背诵计划
 var reciteBody='';
 if(!reciteTasks.length)reciteBody='<div class="tiny muted" style="padding:4px 0;">还没有设里程碑，去错题本或知识库设一个</div>';
 reciteTasks.forEach(function(x){reciteBody+=taskRow(x.key,x.label,'<button class="toggle" data-act="go-recite" data-key="'+esc(x.key)+'">去背</button>',x.est+' 分钟 · 到期 + 薄弱优先',ro)});
 parts.tasks+=taskGroup('recite','背诵计划 · 像背单词一样','🎯','purple',reciteTasks.length+' 项',reciteBody,reciteTasks.length===0);
 // 分组5：AI 备考计划排到今天的任务
 var autoBody='';
 if(!auto.length)autoBody='<div class="tiny muted" style="padding:4px 0;">今天没有 AI 计划安排的任务，导入备考计划后会排在这里</div>';
 auto.forEach(function(x){autoBody+=taskRow(x.key,x.label,'<button class="toggle" data-act="plan-remove" data-key="'+esc(x.key)+'">删除</button>',x.source+' · '+x.est+' 分钟',ro)});
 if(!ro){
  if(auto.length)autoBody+='<div class="grid2" style="margin-top:9px"><button class="btn" data-act="auto-clear-sheet">批量移除</button><button class="btn" data-act="restore-plan-items">恢复今天跳过的</button></div>';
  else if(Object.keys(pd2.removed||{}).some(function(k){return pd2.removed[k]}))autoBody+='<div style="margin-top:7px"><button class="toggle" data-act="restore-plan-items">恢复今天跳过的任务</button></div>';
 }
 parts.tasks+=taskGroup('auto','AI 计划的今日安排','🔄','gray',auto.length+' 项',autoBody,auto.length===0);
 parts.tasks+='</div>';
 parts.countdown='<div class="card"><div class="head"><h2>考试倒计时</h2><button class="btn sm" data-act="countdown-sheet">+ 添加</button></div>';
 if(!ST.countdowns.length)parts.countdown+='<div class="empty" style="padding:12px">还没有添加考试或模考日期</div>';
 ST.countdowns.slice().sort(function(a,b){return a.date<b.date?-1:1}).forEach(function(c){
  var dd=dayDiff(t,c.date);
  parts.countdown+='<div class="row"><div class="grow"><div style="font-size:13px">'+esc(c.name)+'</div><div class="tiny muted">'+cnDate(c.date)+(c.note?' · '+esc(c.note):'')+'</div></div><span class="pill '+(dd<0?'gray':dd<=7?'red':'blue')+'">'+(dd<0?'已结束':dd===0?'就是今天':'还有 '+dd+' 天')+'</span><button class="btn sm" data-act="countdown-edit" data-id="'+c.id+'">改</button><button class="btn sm danger" data-act="del-countdown" data-id="'+c.id+'">删</button></div>'
 });
 parts.countdown+='</div>';
 parts.focus=focusCardHTML();
 var mf=ST.cardFold.materials!==false,cf=ST.cardFold.courses!==false;
 var mtp=ST.materials.reduce(function(a,r){return a+(r.topics||[]).length},0),mdn=ST.materials.reduce(function(a,r){return a+(r.topics||[]).filter(function(x){return x.status==='已搞定'}).length},0);
 parts.materials='<div class="card"><div class="head" style="flex-wrap:wrap;gap:6px"><h2>资料库 · 专题清单</h2><div><button class="toggle" data-act="tag-lib-sheet"># 标签</button> · <button class="toggle" data-act="fold-card" data-v="materials">'+(mf?'展开 ▾':'收起 ▴')+'</button> · <button class="toggle" data-act="ai-import-kind" data-v="materials">AI 导入</button> · <button class="btn sm" data-act="material-sheet">+ 添加</button></div></div>';
 parts.materials+=cardViewSwitch('materials');
 if(mf){
  parts.materials+='<div class="tiny muted" style="padding:2px 0;">'+ST.materials.length+' 个专题组 · 已搞定 '+mdn+'/'+mtp+(ST.materials.length?' · 点「展开」看进度':' · 点「+ 添加」开始')+'</div>';
 }else{
  if(!ST.materials.length)parts.materials+='<div class="empty" style="padding:12px">按专题记进度，可以跳着学，不用一条线走完</div>';
  parts.materials+=groupedListHTML(ST.materials,'份资料',function(r){
   var tp=r.topics||[],done=tp.filter(function(x){return x.status==='已搞定'}).length,pr=tp.length?Math.round(done/tp.length*100):0;
   var note=syncMaterialProgressFromTasks(r)||r.lastNote;
   return '<div style="margin-bottom:10px"><div class="mod-line"><button class="toggle" data-act="manage-material" data-id="'+r.id+'" style="font-size:12px;font-weight:600;">'+esc(r.name)+'</button><span style="font-weight:600">'+done+'/'+tp.length+' · '+pr+'%</span></div><div class="bar"><i style="width:'+pr+'%;background:'+(pr>=70?'#1D9E75':pr>=40?'#BA7517':'#B4B2A9')+'"></i></div><div class="tiny muted">'+(note?'最近：'+esc(note)+(r.autoNote?' <span style="color:#1D9E75">· 打卡同步</span>':''):'还没记最近位置')+' · <button class="toggle" data-act="del-material" data-id="'+r.id+'">删除</button></div></div>';
  },'materials',cardView('materials'));
 }
 parts.materials+='</div>';
 var ctot=ST.courses.reduce(function(a,c){return a+(c.totalLessons||0)},0),cdone=ST.courses.reduce(function(a,c){return a+(c.covered||[]).length},0);
 parts.courses='<div class="card"><div class="head" style="flex-wrap:wrap;gap:6px"><h2>网课进度 · 主线 + 回看</h2><div><button class="toggle" data-act="tag-lib-sheet"># 标签</button> · <button class="toggle" data-act="fold-card" data-v="courses">'+(cf?'展开 ▾':'收起 ▴')+'</button> · <button class="toggle" data-act="ai-import-kind" data-v="courses">AI 导入</button> · <button class="btn sm" data-act="course-sheet">+ 添加</button></div></div>';
 parts.courses+=cardViewSwitch('courses');
 if(cf){
  parts.courses+='<div class="tiny muted" style="padding:2px 0;">'+ST.courses.length+' 门课 · 已看 '+cdone+'/'+ctot+' 讲'+(ST.courses.length?' · 点「展开」看进度':' · 点「+ 添加」开始')+'</div>';
 }else{
  if(!ST.courses.length)parts.courses+='<div class="empty" style="padding:12px">主线记「下次从第几讲」，回头补的课单独记，不污染主线</div>';
  parts.courses+=groupedListHTML(ST.courses,'门课',function(c){
   var cv=c.covered||[],tot=c.totalLessons||0,pr=tot?Math.round(cv.length/tot*100):0,pending=(c.reviews||[]).filter(function(x){return !x.done});
   return '<div style="margin-bottom:10px"><div class="mod-line"><button class="toggle" data-act="manage-course" data-id="'+c.id+'" style="font-size:12px;font-weight:600;">'+esc(c.name)+'</button><span style="font-weight:600">'+cv.length+'/'+tot+' · '+pr+'%</span></div><div class="bar"><i style="width:'+pr+'%;background:'+(pr>=70?'#1D9E75':pr>=40?'#BA7517':'#B4B2A9')+'"></i></div><div class="tiny muted">'+'单讲 '+(c.minPerLesson||45)+' 分 · 下次从第 '+esc(c.mainNext||1)+' 讲 · 待回看 '+pending.length+' 条 · <button class="toggle" data-act="del-course" data-id="'+c.id+'">删除</button></div></div>';
  },'courses',cardView('courses'));
 }
 parts.courses+='</div>';
 workOrder().forEach(function(id){if(parts[id])h+='<div class="wmod" id="wmod-'+id+'">'+parts[id]+'</div>'});
 h+='<button class="btn primary wide" data-act="new-paper">记一套卷</button>';
 document.getElementById('page-work').innerHTML=h;
 if(viewIsToday()&&(!UI.wakeStatus||Date.now()-(UI.wakeStatus.ts||0)>60000))setTimeout(refreshWakeStatus,50);
}

/* ============ 考场计时器 ============ */
var EXAM_MODS={xingce:XC.map(function(x){return {key:x.key,name:x.name}}),shenlun:SL.map(function(x){return {key:x.key,name:x.name}})};
var AUDIO_PROFILE={
 xingce:{skip:1817,examMin:120,start:'30:17',end:'2:30:17',pre:[[619,'播报考场规则'],[1217,'启封试卷'],[1517,'分发试卷及草稿纸']],marks:[[1800,'还剩 90 分钟'],[6300,'还剩 15 分钟']]},
 shenlun_guokao:{skip:1807,examMin:180,start:'30:07',end:'3:30:07',pre:[[607,'播报考场规则'],[1207,'启封试卷'],[1507,'分发试卷及草稿纸']],marks:[[1800,'还剩 150 分钟'],[9900,'还剩 15 分钟']]},
 shenlun_shaanxi:{skip:1807,examMin:180,start:'30:07',end:'3:30:07',pre:[[607,'播报考场规则'],[1207,'启封试卷'],[1507,'分发试卷及草稿纸']],marks:[[1800,'还剩 150 分钟'],[9900,'还剩 15 分钟']]}
};
function audioProfile(type){return type==='xingce'?AUDIO_PROFILE.xingce:AUDIO_PROFILE['shenlun_'+shenlunVariant()]}
/* 录音里「考生开始答题」前面有约 15 秒空白，开考时直接跳过去，不再干等 */
function examVoiceWait(){return 15}
/* 默认 0 秒：播报一响就起表。校准面板 0–90 秒，想等播报说完再起表才需要调大 */
function examLeadSec(){var v=ST.examCfg&&ST.examCfg.leadSec;return v==null?0:Math.max(0,Math.min(90,num(v)||0))}
function examElapsed(){var e=UI.exam;if(!e||!e.started||e.phase==='pre')return 0;return (e.endAt?e.endAt:Date.now())-e.startAt-e.pausedMs}
function examRemain(){var e=UI.exam;if(!e)return 0;return Math.max(0,e.totalMs-examElapsed())}
/* 播报阶段结束→正式起表。手动点或播报计时到点都走这里 */
function examBegin(){
 var e=UI.exam;if(!e||e.phase!=='pre')return;
 if(e.leadTimer){clearTimeout(e.leadTimer);e.leadTimer=null}
 e.phase='run';e.startAt=Date.now();e.pausedMs=0;e.fired={};
 examTick();renderExam();
}
/* 录音真正开始播（seek 完成）时调用，启动「播报说完再起表」的计时 */
function examLeadReady(){
 var e=UI.exam;if(!e||e.phase!=='pre'||e.leadArmed)return;
 e.leadArmed=true;
 var sec=examLeadSec();
 if(sec<=0){examBegin();return}  /* 默认不等：播报一响立刻起 120 分钟表 */
 e.leadTimer=setTimeout(function(){if(UI.exam===e&&e.phase==='pre')examBegin()},sec*1000);
 renderExamClock();
}
function fmtClock(ms){var s=Math.max(0,Math.floor(ms/1000)),m=Math.floor(s/60),ss=s%60;return (m<10?'0':'')+m+':'+(ss<10?'0':'')+ss}
function examModTime(k){var e=UI.exam;if(!e)return 0;var r=e.acc[k]||0;if(e.active===k&&!e.endAt&&!e.modPaused)r+=Date.now()-e.modSince;return r}
function examStart(type){
 var mins=(ST.examCfg&&ST.examCfg[type])||audioProfile(type).examMin;
 ST.examCfg=ST.examCfg||{};ST.examCfg.nodes=ST.examCfg.nodes||{};
 if(!ST.examCfg.nodes[type]||!ST.examCfg.nodes[type].length){
  var prof=audioProfile(type);
  if(prof&&prof.marks)ST.examCfg.nodes[type]=prof.marks.map(function(m){return {id:uid(),min:Math.round(m[0]/60),label:m[1],tone:'mid'}});
  save();
 }
 UI.exam={type:type,totalMs:mins*60000,started:true,phase:'pre',startAt:0,leadArmed:false,leadTimer:null,endAt:0,pausedMs:0,
  pausedAt:0,acc:{},active:null,modSince:0,modPaused:false,fired:{},playing:false};
 (subjectModules(type).length?subjectModules(type):(EXAM_MODS[type]||[])).forEach(function(m){UI.exam.acc[m.key]=0});
 playExamAudio(true);renderExam();
}
function examStartMod(k){
 var e=UI.exam;if(!e||e.endAt)return;
 if(e.active&&!e.modPaused){e.acc[e.active]=(e.acc[e.active]||0)+(Date.now()-e.modSince)}
 if(e.active===k&&!e.modPaused){e.modPaused=true;e.active=k;e.modSince=Date.now()}
 else{e.active=k;e.modSince=Date.now();e.modPaused=false}
 renderExam();
}
function examPauseMod(){
 var e=UI.exam;if(!e||!e.active||e.modPaused||e.endAt)return;
 e.acc[e.active]=(e.acc[e.active]||0)+(Date.now()-e.modSince);e.modPaused=true;renderExam();
}
function examTick(){
 var e=UI.exam;if(!e||!e.started)return;
 clearTimeout(e.t);
 if(e.endAt){renderExam();return}
 var rem=examRemain();
 var nodes=(ST.examCfg&&ST.examCfg.nodes&&ST.examCfg.nodes[e.type])||[];
 nodes.forEach(function(n){
  var at=Math.round(n.min*60000);if(at<=0||e.fired[n.id])return;
  if(examElapsed()>=at){e.fired[n.id]=true;toast(n.label);try{if(navigator.vibrate)navigator.vibrate(180)}catch(err){}if(n.tone)playTone(n.tone)}
 });
 if(rem<=0){examFinish(true);return}
 e.t=setTimeout(examTick,500);
 renderExamClock();
}
function renderExamClock(){
 var e=UI.exam;if(!e)return;
 var simEl=document.getElementById('exam-sim');
 if(simEl){var base=e.type==='xingce'?540:840,mm=Math.floor(base+examElapsed()/60000);simEl.textContent=('0'+Math.floor(mm/60)).slice(-2)+':'+('0'+(mm%60)).slice(-2)}
 var el=document.getElementById('exam-clock');if(!el)return;
 el.textContent=fmtClock(examRemain());
 if(examRemain()<=300000)el.classList.add('warn');else el.classList.remove('warn');
 var gs=document.getElementById('exam-mods');if(gs&&e.active){
  var t=document.getElementById('mod-time-'+e.active);if(t)t.textContent=fmtClock(examModTime(e.active));
 }
}
function playTone(kind){
 try{
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;var ac=new AC(),o=ac.createOscillator(),g=ac.createGain();
  o.connect(g);g.connect(ac.destination);o.type='sine';o.frequency.value=kind==='high'?1040:kind==='low'?520:780;
  g.gain.setValueAtTime(.0001,ac.currentTime);g.gain.exponentialRampToValueAtTime(.18,ac.currentTime+.02);
  g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+(kind==='long'?.8:.35));o.start();o.stop(ac.currentTime+(kind==='long'?.9:.4));
 }catch(e){}
}
function examAudioUrl(type){
 if(type==='shenlun')return 'exam-audio-shenlun-'+shenlunVariant();
 return 'exam-audio-xingce';
}
function playExamAudio(loop){
 var e=UI.exam;if(!e)return;var t=e.type,prof=audioProfile(t);
 idbGetAudio(examAudioUrl(t)).then(function(blob){
  /* 退出/交卷后异步读取才完成：绝不再起播，否则离开考场还会响 */
  if(UI.exam!==e||e.endAt)return;
  if(!blob){toast('本机还没有导入这段录音，倒计时直接开始');examBegin();return}
  if(e.audio){try{e.audio.pause()}catch(err){};if(e.audio.src&&e.audio.src.indexOf('blob:')===0)URL.revokeObjectURL(e.audio.src)}
  var a=new Audio();a.src=URL.createObjectURL(blob);a.loop=!!loop;a.volume=.85;e.audio=a;e.playing=true;
  var started=false;
  function beginPlay(){
   if(started||UI.exam!==e||e.endAt)return;started=true;
   try{a.play().catch(function(){e.playing=false;toast('点一下页面即可播放考场录音');examBegin()})}catch(err){e.playing=false;examBegin()}
   examLeadReady();
  }
  /* 直接跳到「考生开始答题」那一句，截去前面约 15 秒空白；播报一响就起表 */
  if(prof&&prof.skip){
   var voiceAt=prof.skip+examVoiceWait();
   var doSeek=function(){if(UI.exam!==e||e.endAt)return;try{a.currentTime=voiceAt}catch(err){beginPlay()}};
   a.addEventListener('seeked',beginPlay,{once:true});
   if(a.readyState>=1)doSeek();else a.addEventListener('loadedmetadata',doSeek,{once:true});
  }else beginPlay();
  var btn=document.querySelector('[data-act="exam-audio-toggle"]');if(btn)btn.textContent='暂停录音';
 }).catch(function(err){if(UI.exam!==e)return;toast('读取录音失败：'+((err&&err.message)||'请重新导入')+'，倒计时直接开始');examBegin()});
}
function examDelAudio(t){
 t=t||'xingce';var key=examAudioUrl(t);
 idbGet(key+'-meta').then(function(meta){
  if(!meta){toast('本机没有这段录音');return}
  confirmBox('删除本机这段录音？可释放约 '+Math.round(meta.size/1048576)+'MB 空间。',function(){
   idbDelAudio(key).then(function(){
    ST.examCfg=ST.examCfg||{};
    if(ST.examCfg.audioNames){delete ST.examCfg.audioNames[t];delete ST.examCfg.audioNames[key]}
    save();renderExam();toast('已删除本机录音');
   });
  });
 });
}
function refreshExamAudioRow(t){
 var row=document.getElementById('ex-audio-row');if(!row)return;
 function paint(meta,err){
  var r=document.getElementById('ex-audio-row');if(!r)return;
  var nk=examAudioUrl(t),custom=(ST.examCfg&&ST.examCfg.audioNames&&ST.examCfg.audioNames[nk])||'';
  var name=!meta?'未导入录音':String(custom||(meta&&meta.name)||'未命名录音').replace(/\.[^.]+$/,'');
  var label=meta?'<span class="pill teal">已存本机 '+Math.round(meta.size/1048576)+'MB</span>':'<span class="pill gray">未导入</span>';
  r.innerHTML='<div class="row"><span class="grow small">'+esc(name)+'</span>'+label+'</div>'+
   '<div class="row" style="margin-top:6px"><label class="btn sm" style="cursor:pointer">'+(meta?'更换录音':'导入录音')+'<input type="file" accept="audio/*" id="ex-audio" style="display:none" data-ex-type="'+t+'"></label>'+
   (meta?'<button class="btn sm danger" data-act="exam-audio-del">删除</button>':'')+'</div>'+
   (err?'<div class="tiny" style="color:#b42318;margin-top:6px">'+esc(err)+'</div>':'');
 }
 var done=false,timer=setTimeout(function(){if(!done){done=true;paint(null,'读取本机录音超时：本地文件预览可能禁用存储，请通过 http/https 打开页面')}},3500);
 idbGet(examAudioUrl(t)+'-meta').then(function(meta){if(done)return;done=true;clearTimeout(timer);paint(meta)})
 .catch(function(err){if(done)return;done=true;clearTimeout(timer);paint(null,'读取本机录音失败：'+((err&&err.message)||'存储不可用'))});
}
function stopExamAudio(){
 var e=UI.exam;if(!e)return;var a=e.audio,src=a&&a.src;
 e.audio=null;e.playing=false;
 if(!a)return;
 try{a.pause()}catch(err){}
 try{a.removeAttribute('src');a.load()}catch(err){}
 if(src&&src.indexOf('blob:')===0)URL.revokeObjectURL(src);
}
function examFinish(auto){
 var e=UI.exam;if(!e||e.endAt)return;
 if(e.active&&!e.modPaused)e.acc[e.active]=(e.acc[e.active]||0)+(Date.now()-e.modSince);
 clearTimeout(e.t);e.endAt=Date.now();stopExamAudio();
 var mode=subjectMode(e.type),sub=fallbackSubject(e.type),isX=mode==='mcq',mods=blankMods(e.type);
 if(isX){
  sub.modules.forEach(function(m){var d=mods[m.key],t=e.acc[m.key]||0;if(d)d.time=t>0?Math.max(.1,+(t/60000).toFixed(1)):null});
  if(e.type==='xingce')applyTier(mods,ST.tier||'70');
 }else{
  sub.modules.forEach(function(s){var t=e.acc[s.key]||0;mods[s.key]={score:null,full:null,time:t>0?Math.max(.1,+(t/60000).toFixed(1)):null}});
 }
 var d=new Date(),name=subjectName(e.type)+'模考 · '+(d.getMonth()+1)+'月'+d.getDate()+'日';
 var p={id:uid(),type:e.type,date:today(),name:name,source:'模考',score:null,note:'考场计时器生成 · 做题顺序自由记录',createdAt:Date.now(),draft:true,examTimes:true};
 if(isX)p.modules=mods;else p.shenlun=mods;
 ST.papers.push(p);save();renderExam();
 UI.examDone=p.id;
 showSheet('<h2>'+(auto?'考试时间到，已自动交卷':'已交卷')+'</h2><div class="note teal" style="margin-bottom:12px;">各模块实际用时已经填好，生成了一条待补录的模考。现在只需要补正确数，正确率会自动算。</div><div class="tiny muted" style="margin-bottom:12px;">'+esc(name)+' · '+(isX?'行测':'申论')+' · 总用时 '+fmtClock(examElapsed())+'</div><button class="btn primary wide" data-act="exam-fill">去补正确数</button><button class="btn wide" data-act="exam-done">稍后再补</button>');
}
function examAbort(){
 var e=UI.exam;if(!e)return;clearTimeout(e.t);if(e.leadTimer)clearTimeout(e.leadTimer);stopExamAudio();UI.exam=null;go('add');
}
function renderExam(){
 var e=UI.exam;
 if(!e||!e.started){
  var t=UI.examType||(activeSubjects()[0]||{}).key||'xingce',cfg=ST.examCfg||{},prof=audioProfile(t),sub=fallbackSubject(t);
  var mins=cfg[t]||sub.examMin||prof.examMin,v=t==='xingce'?xingceVariant():shenlunVariant();
  var h='<div class="head"><h1>考场计时器</h1><button class="btn sm" data-act="exam-back">返回记卷</button></div>';
  h+='<div class="note blue" style="margin-bottom:10px;">总时钟只管倒计时和录音；模块表你点哪个记哪个，切走自动停、回来接着累加。做题顺序完全自己定。</div>';
  h+='<div class="seg" style="margin-bottom:12px">'+activeSubjects().map(function(s){return '<button class="'+(t===s.key?'on':'')+'" data-act="exam-type" data-v="'+esc(s.key)+'">'+esc(s.name)+'</button>'}).join('')+'</div>';
  h+='<div class="card">'+((t==='xingce'||t==='shenlun')?'<div class="field"><label>考试版本</label><div class="seg"><button class="'+(v==='guokao'?'on':'')+'" data-act="exam-variant" data-v="guokao">国考</button><button class="'+(v==='shaanxi'?'on':'')+'" data-act="exam-variant" data-v="shaanxi">'+(t==='xingce'?'陕西省考':'省考申论')+'</button></div></div>':'');
  h+='<div class="tiny muted" style="margin-bottom:8px">当前题量：'+subjectModules(t).map(function(m){return m.name.slice(0,2)+' '+(m.total||0)}).join(' / ')+' · 合计 '+subjectModules(t).reduce(function(s,m){return s+(m.total||0)},0)+' 题</div>';
  h+='<div class="field"><label>考试时长（分钟）</label><input id="ex-mins" type="number" value="'+mins+'"></div><div class="row"><button class="btn sm" data-act="exam-save-mins">保存时长</button><span class="tiny muted">切换版本会恢复该版本默认时长，录音也分开存</span></div></div>';
  var vlabel=subjectName(t)+(t==='xingce'||t==='shenlun'?(v==='guokao'?'（国考）':'（省考）'):'');
  h+='<div class="card"><h2 style="margin-bottom:8px;">考场录音 <span class="tiny muted" style="font-weight:400">当前：'+vlabel+'</span></h2><div class="tiny muted" style="margin-bottom:10px;">录音文件选一次存进本机，之后一直在，不用每次导入。切换考试版本会切到该版本自己的录音。文件不上传，只有这台设备能读。</div>';
  h+='<div class="exam-audio" id="ex-audio-row" style="display:block"><span class="grow tiny muted">正在读取本机录音…</span></div>';
  h+='<div class="note blue" style="margin-top:10px;">录音节点：0:00–'+fmtClock(prof.pre[0][0]*1000)+' 考前准备；'+prof.pre.map(function(p){return fmtClock(p[0]*1000)+' '+p[1]}).join('；')+'；'+prof.start+' 开始答题，'+prof.end+' 播报考试结束（后面是收尾广播）。点开考后录音<b>直接跳到「考生开始答题」</b>（前面约 '+examVoiceWait()+' 秒空白已截掉），<b>播报一响就开始 '+prof.examMin+' 分钟倒计时</b>；想等播报说完再起表可校准（当前 '+examLeadSec()+' 秒）。</div>';
  h+='<button class="btn wide primary" data-act="exam-go" style="margin-top:10px">开考 · 开始计时</button></div>';
  h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>时间提示节点</h2><button class="btn sm" data-act="exam-node-sheet">添加节点</button></div>';
  var ns=(cfg.nodes&&cfg.nodes[t])||[];
  if(!ns.length){var pf=audioProfile(t);h+='<div class="tiny muted">还没有节点。首次开考会自动加入录音里的播报节点（'+(pf&&pf.marks?pf.marks.map(function(m){return m[1]}).join('、'):'还剩 15 分钟')+'），也可以自己加。</div>'}
  else h+=ns.map(function(n){return '<div class="row"><span class="pill gray">'+n.min+' 分</span><span class="grow small">'+esc(n.label)+'</span><button class="toggle" data-act="exam-node-del" data-id="'+n.id+'">删</button></div>'}).join('');
  h+='</div>';
  document.getElementById('page-exam').innerHTML=h;
  refreshExamAudioRow(t);
  return;
 }
 var mode=subjectMode(e.type),isX=mode==='mcq',mods=subjectModules(e.type);if(!mods.length)mods=EXAM_MODS[e.type]||[];
 if(e.phase==='pre'){
  var h3='<div class="head"><h1>考场计时</h1><span class="pill amber">播报中</span></div>';
  h3+='<div class="card" style="text-align:center"><div class="tiny muted">正在播放考场广播</div><div style="font-size:22px;font-weight:700;margin:10px 0;color:#B86A6A">考生开始答题…</div><div class="exam-clock" id="exam-clock" style="color:var(--muted)">'+fmtClock(e.totalMs)+'</div><div class="tiny muted" style="margin-top:6px">播报一响倒计时就开始；想等这句说完再起表，可在下面校准（当前 '+examLeadSec()+' 秒）。</div><button class="btn primary wide" data-act="exam-begin" style="margin-top:12px">立即开始 '+Math.round(e.totalMs/60000)+' 分钟计时</button><button class="btn sm" data-act="exam-lead-cal" style="margin-top:8px">播报等待 '+examLeadSec()+' 秒 · 调整</button></div>';
  document.getElementById('page-exam').innerHTML=h3;
  return;
 }
 var h2='<div class="head"><h1>考场计时中</h1><span class="pill '+(e.endAt?'gray':'red')+'">'+(e.endAt?'已交卷':'进行中')+'</span></div>';
 h2+='<div class="card" style="text-align:center"><div class="tiny muted">剩余时间</div><div class="exam-clock" id="exam-clock">'+fmtClock(examRemain())+'</div><div class="tiny muted" style="margin-top:4px">已用 '+fmtClock(examElapsed())+' · '+(isX?'行测':'申论')+'</div>';
 h2+='<div class="note teal" style="margin-top:8px">模拟考场时间 <b id="exam-sim" style="font-size:18px">09:00</b><span class="tiny muted"> · '+(isX?'09:00–11:00':'14:00–'+(audioProfile(e.type).examMin===180?'17:00':'16:30'))+'</span></div>';
 if(!e.endAt)h2+='<div class="grid2" style="margin-top:10px"><button class="btn sm" data-act="exam-audio-toggle">'+(e.playing?'暂停录音':'播放录音')+'</button><button class="btn sm danger" data-act="exam-finish">交卷</button></div>';
 h2+='</div>';
 h2+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>模块计时</h2><span class="tiny muted">'+(e.active&&!e.modPaused?'当前：'+modName(e.type,e.active):'点模块开始')+'</span></div><div class="exam-grid" id="exam-mods">';
 mods.forEach(function(m){
  var st=e.active===m.key?(e.modPaused?'pause':'run'):'',lab=e.active===m.key?(e.modPaused?'继续':'计时中'):'开始';
  h2+='<div class="exam-mod '+st+'"><div class="nm"><span>'+esc(m.name)+'</span><span class="pill '+(st==='run'?'teal':st==='pause'?'amber':'gray')+'">'+(st==='run'?'计时中':st==='pause'?'暂停':'未开始')+'</span></div><div class="tm" id="mod-time-'+m.key+'">'+fmtClock(examModTime(m.key))+'</div>';
  if(!e.endAt)h2+='<button class="btn '+(st==='run'?'':'primary')+'" data-act="exam-mod" data-k="'+m.key+'">'+(st==='run'?'暂停':lab)+'</button>';
  h2+='</div>';
 });
 h2+='</div><div class="tiny muted" style="margin-top:8px;">点另一个模块会停掉当前并开始新的；同一模块分几次做，时间累加。</div></div>';
 if(e.endAt)h2+='<div class="note teal" style="margin-bottom:10px;">已生成待补录模考。用时已填，正确数留空。 <button class="toggle" data-act="exam-fill">去补正确数</button></div>';
 document.getElementById('page-exam').innerHTML=h2;
}
function modName(type,key){var a=subjectModules(type);if(!a.length)a=EXAM_MODS[type]||[];var f=a.filter(function(x){return x.key===key})[0];return f?f.name:key}
function examNodeSheet(){
 var tp=UI.examType||'xingce',tone=UI.nodeTone||'mid';
 var h='<h2>添加时间节点</h2><div class="note blue" style="margin-bottom:12px;">总时钟走到这个时间点，会震动 + 响一声提示。录音里本身有播报的话，也可以只加震动节点。</div>';
 h+='<div class="grid2"><div class="field"><label>第几分钟</label><input id="en-min" type="number" value="115"></div><div class="field"><label>提示内容</label><input id="en-label" value="剩 5 分钟"></div></div>';
 h+='<div class="field"><label>提示音</label><div class="seg">'+[['low','低'],['mid','中'],['high','高'],['long','长']].map(function(x){return '<button class="'+(tone===x[0]?'on':'')+'" data-act="exam-node-tone" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div>';
 h+='<button class="btn primary wide" data-act="exam-node-add">保存节点</button><button class="btn wide" data-act="sheet-close">取消</button>';
 showSheet(h);
}
function examNodeAdd(){
 var min=num(document.getElementById('en-min').value),label=document.getElementById('en-label').value.trim();
 if(!min||min<=0){toast('请填第几分钟');return}
 ST.examCfg=ST.examCfg||{};ST.examCfg.nodes=ST.examCfg.nodes||{};
 var tp=UI.examType||'xingce';ST.examCfg.nodes[tp]=ST.examCfg.nodes[tp]||[];
 ST.examCfg.nodes[tp].push({id:uid(),min:min,label:label||'时间提示',tone:UI.nodeTone||'mid'});
 save();hideSheet();renderExam();toast('节点已添加');
}
function blankMods(type){var list=subjectModules(type||'xingce');if(!list.length)list=XC;var o={};list.forEach(function(m){o[m.key]={total:m.total,correct:null,time:null,planTime:null,planCorrect:null,planRate:null,subs:{}};(m.subs||[]).forEach(function(s){o[m.key].subs[s.key]={total:s.total,correct:null,time:null}})});return o}
function applyTier(mods,tier,subjKey){
 var t=kindTierGet(tier)||{},allM=[];activeSubjects().forEach(function(s){(s.modules||[]).forEach(function(m){allM.push(m)})});
 Object.keys(mods||{}).forEach(function(key){
  var d=mods[key],v=t[key];if(!d||!v)return;
  var m=allM.filter(function(x){return x.key===key})[0]||XC.find(function(x){return x.key===key})||{total:d.total,subs:[]};
  d.planCorrect=v.c;d.planTime=v.t;d.planRate=(v.rate!=null&&v.rate!=='')?num(v.rate)/100:pct(v.c,m.total);
  d.subs=d.subs||{};(m.subs||[]).forEach(function(s){var sv=v.subs&&v.subs[s.key];if(!sv)return;d.subs[s.key]=d.subs[s.key]||{total:s.total,correct:null,time:null};var sr=(sv.rate!=null&&sv.rate!=='')?num(sv.rate)/100:pct(sv.c,s.total);if(sr!=null)d.subs[s.key].planRate=sr;d.subs[s.key].planCorrect=sv.c;d.subs[s.key].planTime=sv.t});
 });return mods}
/* ===== v122 记练习册正确率：选资料库专题，填对题数/总题数，按档位联动计划正确率 ===== */
function renderPracticeAdd(){
 var mats=ST.materials||[],h='<div class="head"><h1>记练习册正确率</h1><button class="btn sm" data-act="add-mode" data-v="paper">← 记套卷</button></div>';
 h+='<div class="note teal" style="margin-bottom:10px">按资料库里的<b>专题</b>记正确率。选资料→选专题，填对了几道/共几道，自动算正确率；计划正确率按你选的分档自动带出，可手改。分析页切到「练习册」就能按书名看每个专题。</div>';
 if(!mats.length){document.getElementById('page-add').innerHTML=h+'<div class="card"><div class="empty">资料库还没有资料，先去「我的 → 资料库」添加一本书和专题</div></div>';return}
 var mi=UI.pracMat!=null&&mats[miIndex(mats,UI.pracMat)]?miIndex(mats,UI.pracMat):0,mat=mats[mi],topics=mat.topics||[];
 var ti=UI.pracTopic!=null&&topics[tiIndex(topics,UI.pracTopic)]?tiIndex(topics,UI.pracTopic):0,tp=topics[ti];
 var tier=UI.pracTier||ST.tier||'70',mk=matModKey(mat.module||mat.name),sub=tp?(tp.subKey||''):'';
 var plan=tierPlanRate(tier,mk,sub);
 h+='<div class="card"><div class="field"><label>① 选择练习册（资料库）</label><select id="pa-mat" onchange="pracPickMat(this.value)">'+mats.map(function(m,i){return '<option value="'+esc(m.id)+'" '+(i===mi?'selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select></div>';
 h+='<div class="field"><label>② 选择专题</label>'+(topics.length?'<select id="pa-topic" onchange="pracPickTopic(this.value)">'+topics.map(function(t,i){return '<option value="'+esc(t.id)+'" '+(i===ti?'selected':'')+'>'+esc(t.name)+'</option>'}).join('')+'</select>':'<div class="tiny muted">这本资料还没建专题，先去资料库加</div>')+'</div>';
 h+='<div class="tiny muted">这本书模块：'+esc(mat.module||guessModule(mat.name))+(mk?'（对应行测「'+(XC.find(function(x){return x.key===mk})||{}).name+'」）':'')+'</div></div>';
 h+='<div class="card"><div class="head" style="margin-bottom:6px"><h2>③ 目标档位</h2><span class="tiny muted">带出计划正确率</span></div><div class="seg">'+['70','75','80'].map(function(k){return '<button class="'+(k===tier?'on':'')+'" data-act="prac-tier" data-v="'+k+'">'+k+' 档</button>'}).join('')+'</div>';
 h+='<div class="grid3" style="margin-top:10px"><div><label>对题数</label><input id="pa-correct" type="number" inputmode="numeric" placeholder="如 32" value="'+esc(UI.pracCorrect||'')+'"></div><div><label>总题数</label><input id="pa-total" type="number" inputmode="numeric" placeholder="如 40" value="'+esc(UI.pracTotal||'')+'"></div><div><label>正确率</label><input id="pa-rate" readonly placeholder="自动算" style="background:#F4F7F4"></div></div>';
 h+='<div class="grid2" style="margin-top:8px"><div><label>计划正确率 %</label><input id="pa-plan" type="number" step="0.1" inputmode="decimal" value="'+(plan!=null?Math.round(plan*100):'')+'" placeholder="可手填"></div><div><label>记录日期</label><input id="pa-date" type="date" value="'+(UI.pracDate||today())+'"></div></div>';
 h+='<div class="field" style="margin-top:8px"><label>备注（选填）</label><input id="pa-note" placeholder="如：限时 25 分钟 / 第二遍" value="'+esc(UI.pracNote||'')+'"></div>';
 h+='<div class="tiny muted" style="margin-top:6px">'+(plan!=null?'已按 '+tier+' 档自动带出计划正确率 '+Math.round(plan*100)+'%，可手动改。':'该档位这个模块的计划正确率还没设，可手动填；去「我的 → 分档标准」可以补上。')+'</div></div>';
 if(tp&&practiceLogsOf(mat.id,tp.id).length){var hs=practiceLogsOf(mat.id,tp.id);h+='<div class="card tight"><div class="tiny muted" style="margin-bottom:6px">这个专题之前记过 '+hs.length+' 次：</div>'+hs.slice().reverse().slice(0,6).map(function(x){return '<div class="row"><span class="grow tiny">'+cnDate(x.date)+' · '+num(x.correct)+'/'+num(x.total)+'</span><b class="tiny">'+fmtPct(pct(num(x.correct),num(x.total)))+'</b></div>'}).join('')+'</div>'}
 h+='<button class="btn primary wide" data-act="save-practice" data-id="'+esc(mat.id)+'" data-v="'+esc(tp?tp.id:'')+'" style="margin-top:12px">保存这条正确率</button>';
 document.getElementById('page-add').innerHTML=h;
 var recalc=function(){var ce=document.getElementById('pa-correct'),te=document.getElementById('pa-total'),re=document.getElementById('pa-rate');if(!ce||!te||!re)return;var c=num(ce.value),t=num(te.value),r=pct(c,t);re.value=r==null?'':Math.round(r*100)+'%'};
 ['pa-correct','pa-total'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('input',recalc)});recalc();
}
function miIndex(mats,id){for(var i=0;i<mats.length;i++)if(mats[i].id===id)return i;return -1}
function tiIndex(tps,id){for(var i=0;i<tps.length;i++)if(tps[i].id===id)return i;return -1}
function pracPickMat(id){UI.pracMat=id;UI.pracTopic='';UI.pracCorrect='';UI.pracTotal='';renderPracticeAdd()}
function pracPickTopic(id){UI.pracTopic=id;renderPracticeAdd()}
function savePractice(mid,tid){
 var mat=(ST.materials||[]).find(function(x){return x.id===mid}),tp=mat&&(mat.topics||[]).find(function(x){return x.id===tid});
 if(!mat||!tp){toast('选题无效');return}
 var c=num(document.getElementById('pa-correct').value),t=num(document.getElementById('pa-total').value);if(!t){toast('请填总题数');return}
 var planEl=document.getElementById('pa-plan'),date=document.getElementById('pa-date').value||today();
 ST.practiceLogs=ST.practiceLogs||[];
 ST.practiceLogs.push({id:uid(),materialId:mid,topicId:tid,materialName:mat.name,topicName:tp.name,module:mat.module||'',subKey:tp.subKey||'',total:t,correct:c,tier:UI.pracTier||ST.tier||'70',planRate:planEl&&planEl.value!==''?num(planEl.value)/100:null,note:document.getElementById('pa-note').value.trim(),date:date,createdAt:Date.now()});
 UI.pracCorrect='';UI.pracTotal='';UI.pracMat=mid;UI.pracTopic=tid;UI.pracDate=date;
 save();renderPracticeAdd();toast('已记录 · 去「分析 → 练习册」看');
}
/* ===== v259 每日复盘填写界面与 AI 交接入口 ===== */
function drVal(v){return v==null||v===''?'':esc(v)}
function drCopy(text,msg){
 var s=String(text||'');
 function fallback(){var ta=document.createElement('textarea');ta.value=s;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(msg||'已复制')}catch(e){toast('复制失败，请长按文本框手动复制')}document.body.removeChild(ta)}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(function(){toast(msg||'已复制')}).catch(fallback)}else fallback();
}
function drCollectForm(){
 var g=function(id){var el=document.getElementById(id);return el?el.value:''};
 var xc=[];
 document.querySelectorAll('[data-xc-i]').forEach(function(row){
  var q=function(k){var el=row.querySelector('[data-xc-k="'+k+'"]');return el?el.value:''};
  xc.push({module:q('module'),total:drNum(q('total')),correct:drNum(q('correct')),minutes:drNum(q('minutes')),overtime:drNum(q('overtime'))});
 });
 return {
  wake:g('dr-wake'),done:drNum(g('dr-done')),total:drNum(g('dr-total')),xingce:xc,
  politics:{total:drNum(g('dr-pol-t')),correct:drNum(g('dr-pol-c')),minutes:drNum(g('dr-pol-m')),pitfalls:g('dr-pol-p')},
  shenlun:(function(){var old=(UI.drDraft&&UI.drDraft.shenlun&&UI.drDraft.shenlun.scores)||drOf(UI.drDate).shenlun.scores||{};return {type:g('dr-sl-type'),full:drNum(g('dr-sl-full')),score:drNum(g('dr-sl-score')),minutes:drNum(g('dr-sl-m')),scores:old,misses:g('dr-sl-miss')}})(),
  focusProjects:(UI.drDraft&&UI.drDraft.focusProjects)||drOf(UI.drDate).focusProjects||drFocusProjects(UI.drDate).items,
  recite:(UI.drDraft&&UI.drDraft.recite)||drOf(UI.drDate).recite||{cards:null,passed:''},
  note:g('dr-note'),source:'manual'
 };
}
function drSnapshot(){UI.drDraft=drCollectForm();return UI.drDraft}
/* v296：本机草稿自动暂存（不进 ST/云同步，切换日期或退出再回来不丢） */
var DR_DRAFT_KEY='kg-dr-draft-v1',drDraftTimer=null;
function drDraftAll(){try{var o=JSON.parse(localStorage.getItem(DR_DRAFT_KEY)||'{}');return (o&&typeof o==='object')?o:{}}catch(e){return {}}}
function drDraftLoad(date){return drDraftAll()[date]||null}
function drDraftSave(date,obj){if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;var a=drDraftAll();a[date]=obj;try{localStorage.setItem(DR_DRAFT_KEY,JSON.stringify(a))}catch(e){}}
function drDraftClear(date){var a=drDraftAll();delete a[date];try{localStorage.setItem(DR_DRAFT_KEY,JSON.stringify(a))}catch(e){}}
/* v313：换 AI 接手全流程向导，全部话术集中在一处、全部一键复制 */
function aiwCard(title,sub,key,btnLabel,extra){
 var txt=aiwText(key),sz=txt.length;
 var h='<div class="card" style="margin-bottom:10px"><div class="head" style="margin-bottom:6px"><h2>'+title+'</h2>'+(sub?'<span class="tiny muted">'+sub+'</span>':'')+'</div>';
 if(key==='skill'||key==='open'||key==='daily'||key==='writeback'||key==='jsonfmt'||key==='switch4'||key==='switch6'||key==='drillfmt'){
  h+='<div style="max-height:150px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-size:12px;line-height:1.65;border:1px solid var(--line);border-radius:10px;padding:9px 10px;background:var(--bg)">'+esc(sz>1400?txt.slice(0,1400)+'\n…（共 '+sz+' 字，点下方一键复制全文）':txt)+'</div>';
 }
 h+='<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn primary grow" data-act="aiw-copy" data-k="'+key+'">📋 '+(btnLabel||'一键复制')+'</button>'+(extra||'')+'</div></div>';
 return h;
}
function renderAIWizard(){
 var info=aiwStageInfo(),d=info.date,n=info.dayNo,w=info.win;
 var next4=(n<=14)?'2026-01-05':null,next6=(n<=42)?'2026-02-02':null;
 var h='<div class="head"><h1>🤖 换 AI 接手 · 一步步操作</h1><button class="btn sm" data-act="daily-back">返回记卷</button></div>';
 h+='<div class="note blue" style="margin-bottom:10px"><b>先定口径</b>：不是「246」也不是「248」，是 <b>2 / 4 / 6 天</b>三种重排窗口（246/248 是版本号）。今天 '+d+' 是恢复期第 '+n+' 天，当前单位 <b>'+w+' 天一轮</b>。本页所有话术与「每日复盘 · AI 交接」里的 skill / 交接包同源，<b>每一块都能一键复制</b>。</div>';
 h+='<div class="card" style="margin-bottom:12px"><div class="head" style="margin-bottom:6px"><h2>🧭 一图看懂怎么走</h2></div>'
  +'<div class="tiny" style="line-height:2">'
  +'<b>首次换 AI</b>：① 复制开场话术贴给新 AI → ② 复制 skill 全文贴给同一个 AI → ③ 点「复制给 AI」把交接包贴过去 → ④ 等方案，说「写进去」再落地。<br>'
  +'<b>以后每天</b>：填今日复盘 → 复制交接包贴给同一个 AI → 把 AI 的 ```json 块贴回「🤖 粘贴 AI 录入」。<br>'
  +'<b>窗口升级</b>：01-05 贴「2→4 话术」、02-02 贴「4→6 话术」，其余照旧。<br><b>写入题单</b>：方案确认后复制第⑨块导入话术 → AI 回 kaogong-drills json → App「今日题单 → ⬇ 导入题单」粘贴 → 逐日选合并/覆盖 → 完成入库。'
  +'</div></div>';
 h+='<div class="card" style="background:var(--purplebg);border-color:#DFD7EE;margin-bottom:10px"><div class="head" style="margin-bottom:4px"><h2 style="color:var(--purple)">第 1 步 · 首次换 AI（按顺序，3 段都贴给同一个新 AI）</h2></div><div class="tiny muted">不用讲历史，这三段贴完对方就能按同一口径接手。</div></div>';
 h+=aiwCard('① 开场话术','先发这段，让对方知道角色和窗口口径','open','一键复制开场话术');
 h+=aiwCard('② 完整 skill 全文','与「每日复盘 · AI 交接 → 📄 话术 skill」是同一份','skill','一键复制 skill 全文','<button class="btn sm" data-act="daily-skill-sheet">📄 打开原入口</button>');
 h+=aiwCard('③ 交接包（复盘＋错题＋知识点＋交卷实测）','点「复制给 AI」生成的就是这一份','pack','一键复制交接包','<button class="btn sm" data-act="daily-open">📋 去每日复盘</button>');
 h+='<div class="card" style="background:var(--tealbg);border-color:#B9E4D3;margin-bottom:10px"><div class="head" style="margin-bottom:4px"><h2 style="color:var(--teal)">第 2 步 · 以后每天怎么做（2 步循环）</h2></div><div class="tiny muted">同一个 AI 继续聊，不用重新贴 skill；每天只换交接包。</div></div>';
 h+=aiwCard('④ 日常复盘话术','填完今日复盘后贴这段＋交接包','daily','一键复制日常话术','<button class="btn sm" data-act="daily-open">📝 去填今日复盘</button><button class="btn sm" data-act="daily-copy-pack">📋 直接复制交接包</button>');
 h+=aiwCard('⑤ AI 输出的 json 怎么回来','AI 只输出 ```json 代码块 → 点「🤖 粘贴 AI 录入」','jsonfmt','一键复制 json 模板','<button class="btn sm" data-act="daily-import-sheet">🤖 打开粘贴录入</button>');
 h+='<div class="card" style="background:var(--amberbg);border-color:#F0DFCE;margin-bottom:10px"><div class="head" style="margin-bottom:4px"><h2 style="color:var(--amber)">第 3 步 · 窗口怎么转换（2 天 → 4 天 → 6 天）</h2></div><div class="tiny muted">到日期才贴对应话术；节奏没稳住就沿用上一档，别硬升。</div></div>';
 h+='<div class="card" style="margin-bottom:10px"><table style="width:100%;border-collapse:collapse;font-size:12px"><tr><th style="text-align:left;padding:5px 4px;border-bottom:1px solid var(--line)">阶段</th><th style="text-align:left;padding:5px 4px;border-bottom:1px solid var(--line)">起止</th><th style="text-align:left;padding:5px 4px;border-bottom:1px solid var(--line)">窗口</th><th style="text-align:left;padding:5px 4px;border-bottom:1px solid var(--line)">什么时候说</th></tr>'
  +'<tr><td style="padding:5px 4px;border-bottom:1px solid var(--line)">适应期</td><td style="padding:5px 4px;border-bottom:1px solid var(--line)">12-22 ~ 01-04</td><td style="padding:5px 4px;border-bottom:1px solid var(--line)"><b>2 天</b></td><td style="padding:5px 4px;border-bottom:1px solid var(--line)">首次接手</td></tr>'
  +'<tr><td style="padding:5px 4px;border-bottom:1px solid var(--line)">诊断期</td><td style="padding:5px 4px;border-bottom:1px solid var(--line)">01-05 ~ 02-01</td><td style="padding:5px 4px;border-bottom:1px solid var(--line)"><b>4 天</b></td><td style="padding:5px 4px;border-bottom:1px solid var(--line)">'+(next4?'01-05 当天贴「2→4」':'已进入 4 天窗口')+'</td></tr>'
  +'<tr><td style="padding:5px 4px">冲刺期</td><td style="padding:5px 4px">02-02 ~ 03-13</td><td style="padding:5px 4px"><b>6 天 / 1 周</b></td><td style="padding:5px 4px">'+(next6?'02-02 当天贴「4→6」':'已进入 6 天窗口')+'</td></tr></table></div>';
 h+=aiwCard('⑥ 2 天 → 4 天 转换话术','01-05 起贴给同一个 AI','switch4','一键复制 2→4 话术');
 h+=aiwCard('⑦ 4 天 → 6 天 转换话术','02-02 起贴给同一个 AI','switch6','一键复制 4→6 话术');
 h+='<div class="card" style="background:var(--purplebg);border-color:#DFD7EE;margin-bottom:10px"><div class="head" style="margin-bottom:4px"><h2 style="color:var(--purple)">第 4 步 · AI 给完方案，怎么让它落地</h2></div><div class="tiny muted">只在你确认后才写手机端；先方案、后写入。</div></div>';
 h+=aiwCard('⑧ 说「写进去」的回写话术','复制后发给 AI，约束只做增量、不动任务库','writeback','一键复制回写话术');
 h+=aiwCard('⑨ 题单导入格式（kaogong-drills）','方案确认后贴这段，AI 直接回可导入 json，贴进「⬇ 导入题单」','drillfmt','一键复制题单导入话术','<button class="btn sm" data-act="drill-import-sheet">⬇ 打开导入题单</button>');
 h+='<div class="note amber" style="margin-bottom:12px"><b>四条纪律</b>：① 不删任务、不动 905 条任务 id、不改编号索引；② 12:00–14:00 固定休息 0 条题单，时段不与「今日安排」撞车；③ 达标线一律百分比、申论看得分÷满分；④ 写入以活跃端（手机）为准，不要只改云端。</div>';
 document.getElementById('page-add').innerHTML=h;
}
function renderDailyReview(){
 if(!UI.drDate)UI.drDate=today();
 if(!UI.drDraft){var cached=drDraftLoad(UI.drDate);if(cached)UI.drDraft=cached}
 var r=UI.drDraft||drOf(UI.drDate),saved=!!((ST.dailyReviews||{})[UI.drDate]);
 /* v316：打开复盘即自动读取当天「开始专注」的真实项目时长，只填空值，手填过的不覆盖 */
 var fp=drFocusPrefill(UI.drDate,r);
 var at=drTaskStats(UI.drDate),isAuto=r.doneAuto!==false;
 var dv=isAuto?at.done:r.done,tv=isAuto?at.total:r.total,rate=drRate({done:dv,total:tv});
 var h='<div class="head"><h1>每日复盘 · AI 交接</h1><button class="btn sm" data-act="aiw-open">🧭 换 AI 全流程</button><button class="btn sm" data-act="daily-back">返回记卷</button></div>';
 h+='<div class="note blue" style="margin-bottom:10px"><b>草稿自动暂存</b>：切换日期或退出再回来，没点保存的内容仍在。点「开始专注」时会自动读取项目内容与限时，结束后按真实用时记下；进复盘页即自动把各项目时长预填到下方「用时(分)」，也可点「↻ 用专注记录刷新」。点「↻ 从题单预填」带出交卷的模块正确率与申论得分/题型；点「📋 粘贴评分自动填」把小程序批改文本贴进来自动拆出得分/满分＋题型＋遗漏要点；点「复制给 AI」打包话术＋近 7 天复盘＋最近导入错题/知识点＋题单实测。保存后自动云同步。</div>';
 h+='<button class="btn primary wide" data-act="daily-copy-pack" style="margin-bottom:8px">📋 复制给 AI（话术 + 数据，一键交接）</button>';
 h+='<div class="grid2" style="margin-bottom:12px"><button class="btn" data-act="daily-import-sheet">🤖 粘贴 AI 录入</button><button class="btn" data-act="daily-skill-sheet">📄 话术 skill</button></div>';
 h+='<div class="card"><div class="row" style="align-items:center"><span style="font-weight:600">复盘日期</span><input type="date" id="dr-date" value="'+esc(UI.drDate)+'" style="flex:1;margin-left:8px"><span class="pill '+(saved?'teal':'gray')+'">'+(saved?'已存':'未填')+'</span></div></div>';
 /* 1 起床 */
 h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>① 起床时间</h2><span class="tiny muted">与作息渐进对照</span></div><input type="time" id="dr-wake" value="'+drVal(r.wake)+'"></div>';
 /* v316 项目时长：从开始专注记录自动读取 */
 h+='<div class="card"><div class="head" style="margin-bottom:8px;flex-wrap:nowrap;gap:6px"><h2 style="white-space:nowrap">⏱ 项目时长</h2><div class="row" style="gap:6px;flex:none"><span class="pill '+(fp.items.length?'teal':'gray')+'">'+(fp.items.length?fp.total+' 分 · '+fp.count+' 次':'未记录')+'</span><button class="btn sm" data-act="daily-focus-refresh" style="white-space:nowrap">↻ 刷新</button></div></div>'
  +'<div class="tiny muted" style="margin-bottom:8px">按「开始专注」真实计时汇总，自动预填到 ③行测 / ④政治 / ⑤申论 的「用时(分)」；手改过的值不会被覆盖。</div>';
 if(!fp.items.length){
  h+='<div class="tiny muted">这天没有专注记录。学习时在「今日安排 / 今日题单」点「⏱ 开始专注」，结束记耗时后这里就会带出时长。</div>';
 }else{
  fp.items.forEach(function(x){
   h+='<div class="row" style="padding:5px 0;border-top:.5px solid var(--line)"><span class="grow small">'+esc(x.project)+'</span><span class="pill blue" style="margin:0 6px 0 0">'+esc(x.kind)+'</span><b class="small">'+num(x.minutes)+' 分</b><span class="tiny muted" style="margin-left:6px">'+num(x.logs)+' 次</span></div>';
  });
 }
 h+='</div>';
 /* 2 完成率（对应诊断口径前两项） */
 h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>② 任务完成率</h2><span class="pill '+(rate==null?'gray':(rate>=70?'teal':'amber'))+'">'+(rate==null?'未填':rate+'%')+'</span></div><div class="tiny muted" style="margin-bottom:8px">'+(isAuto?'自动读取「今日安排」打勾：'+at.done+' / '+at.total+' 条（手动改数字即转为手填）':'当前为手填；可点「恢复自动读取」改回按打勾计算。')+'</div><div class="grid2"><div class="field" style="margin:0"><label>已完成条数</label><input type="number" inputmode="numeric" id="dr-done" value="'+drVal(dv)+'" placeholder="—"></div><div class="field" style="margin:0"><label>应完成条数</label><input type="number" inputmode="numeric" id="dr-total" value="'+drVal(tv)+'" placeholder="—"></div></div><div class="row" style="margin-top:8px"><button class="btn sm grow" data-act="daily-done-refresh">↻ 用今日打勾刷新</button>'+(isAuto?'':'<button class="btn sm primary grow" data-act="daily-done-auto">恢复自动读取</button>')+'</div></div>';
 /* 3 行测各模块正确率与超时题数 */
 var xcRows=(r.xingce&&r.xingce.length)?r.xingce:[{module:'',total:null,correct:null,minutes:null,overtime:null}];
 h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>③ 行测刷题</h2><div class="row" style="gap:6px"><button class="btn sm" data-act="daily-prefill-drills">↻ 从题单预填</button><button class="btn sm" data-act="daily-xc-add">+ 加一条</button></div></div><div class="tiny muted" style="margin-bottom:8px">按模块分别记：题数 / 正确数 / 用时 / 超时题数，AI 据此判断输出问题还是取舍问题。「从题单预填」按今日交卷的得分（如 17/20）带出模块与正确数，用时暂按题单限时，可手改。</div>';
 xcRows.forEach(function(x,i){
  h+='<div class="card tight" data-xc-i="'+i+'" style="margin-bottom:8px"><div class="row" style="margin-bottom:6px"><select data-xc-k="module" style="flex:1"><option value="">选模块</option>'+(XC||[]).map(function(m){return '<option '+(x.module===m.name?'selected':'')+' value="'+esc(m.name)+'">'+esc(m.name)+'</option>'}).join('')+((x.module&&!(XC||[]).some(function(m){return m.name===x.module}))?'<option selected value="'+esc(x.module)+'">'+esc(x.module)+'</option>':'')+'</select><button class="btn sm danger" data-act="daily-xc-del" data-i="'+i+'">删</button></div>';
  h+='<div class="grid3"><div><label>总题</label><input type="number" inputmode="numeric" data-xc-k="total" value="'+drVal(x.total)+'" placeholder="—"></div><div><label>正确</label><input type="number" inputmode="numeric" data-xc-k="correct" value="'+drVal(x.correct)+'" placeholder="—"></div><div><label>用时(分)</label><input type="number" inputmode="decimal" data-xc-k="minutes" value="'+drVal(x.minutes)+'" placeholder="—"></div></div>';
  h+='<div class="row" style="margin-top:6px;align-items:center"><span class="tiny muted">超时题数</span><input type="number" inputmode="numeric" data-xc-k="overtime" value="'+drVal(x.overtime)+'" placeholder="0" style="width:72px"></div></div>';
 });
 h+='</div>';
 /* 4 政治理论 */
 var p=r.politics||{};
 h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>④ 政治理论</h2><button class="btn sm" data-act="daily-prefill-drills">↻ 从题单预填</button></div><div class="tiny muted" style="margin-bottom:8px">题带点 · 检测正确率 ≥80% 达标（15–20 题限时）</div><div class="grid3"><div><label>总题</label><input type="number" inputmode="numeric" id="dr-pol-t" value="'+drVal(p.total)+'" placeholder="—"></div><div><label>正确</label><input type="number" inputmode="numeric" id="dr-pol-c" value="'+drVal(p.correct)+'" placeholder="—"></div><div><label>用时(分)</label><input type="number" inputmode="decimal" id="dr-pol-m" value="'+drVal(p.minutes)+'" placeholder="—"></div></div><div class="field" style="margin-top:8px"><label>错因 / 坑型（一句就够）</label><input id="dr-pol-p" value="'+drVal(p.pitfalls)+'" placeholder="例：混淆的根本任务 / 时间陷阱"></div></div>';
 /* 5 申论 · 综尚所申批改口径 */
 var sl=r.shenlun||{};
 h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>⑤ 申论 · 批改得分</h2><div class="row" style="gap:6px"><button class="btn sm" data-act="daily-prefill-drills">↻ 从题单预填</button><button class="btn sm primary" data-act="daily-sl-paste">📋 粘贴评分自动填</button></div></div><div class="tiny muted" style="margin-bottom:8px">只记题型＋得分/满分＋遗漏要点；评分标准常变，不再填六项评分。</div>';
 h+='<div class="grid2"><div class="field" style="margin:0"><label>题型</label><select id="dr-sl-type"><option value="">选择题型</option>'+['归纳概括','综合分析','提出对策','应用文','大作文','整卷'].map(function(t){return '<option '+(sl.type===t?'selected':'')+' value="'+t+'">'+t+'</option>'}).join('')+((sl.type&&['归纳概括','综合分析','提出对策','应用文','大作文','整卷'].indexOf(sl.type)<0)?'<option selected value="'+esc(sl.type)+'">'+esc(sl.type)+'</option>':'')+'</select></div><div class="field" style="margin:0"><label>预计得分 / 满分</label><div class="row" style="gap:6px"><input type="number" step="0.1" inputmode="decimal" id="dr-sl-score" value="'+drVal(sl.score)+'" placeholder="得分"><span class="tiny muted">/</span><input type="number" step="0.1" inputmode="decimal" id="dr-sl-full" value="'+drVal(sl.full)+'" placeholder="满分"></div></div></div>';
 h+='<div class="field" style="margin-top:8px"><label>用时(分) <span class="tiny muted">（来自「开始专注」真实计时，可手改）</span></label><input type="number" step="0.1" inputmode="decimal" id="dr-sl-m" value="'+drVal(sl.minutes)+'" placeholder="—"></div>';
 h+='<div class="field" style="margin-top:8px"><label>遗漏要点 / 改进方向（可贴小程序「问题与改进建议」）</label><textarea id="dr-sl-miss" style="min-height:70px" placeholder="例：漏设立基金、红色力量、需求资源对接；分类交叉…">'+drVal(sl.misses)+'</textarea></div></div>';
 /* 备注（不再填背诵张数与检测达标：无实测个数，不臆测） */
 h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>补充 · 状态与备注</h2><span class="tiny muted">背诵个数不显示就留空</span></div><div class="field"><label>今天卡在哪 / 明天想怎么调（自由写）</label><textarea id="dr-note" style="min-height:66px" placeholder="例：资料分析前两篇超时，明天先限时再对答案；起床有点晚，中午补了 20 分钟">'+drVal(r.note)+'</textarea></div><button class="btn primary wide" data-act="daily-save" style="margin-top:10px">保存今日复盘</button></div>';
 /* 最近记录 */
 var rec=drRecent(7).slice().reverse(),allKeys=Object.keys(ST.dailyReviews||{});
 h+='<div class="card"><div class="head" style="margin-bottom:6px"><h2>最近复盘记录</h2><span class="tiny muted">共 '+allKeys.length+' 天</span></div>';
 if(!rec.length)h+='<div class="tiny muted">还没填过。上面填好点「保存今日复盘」，数据会自动同步到所有设备。</div>';
 rec.forEach(function(x){
  var rt=drRate(x),po=x.politics||{},slx=x.shenlun||{};
  h+='<div class="row" style="border-top:1px solid var(--line);padding:7px 0"><button class="toggle grow" data-act="daily-pick" data-v="'+x.date+'" style="text-align:left;text-transform:none"><b>'+x.date+'</b> · 起'+(x.wake||'—')+' · 完成'+(rt==null?'—':rt+'%')+' · 行测'+x.xingce.length+'条 · 政治'+(po.correct!=null&&po.total?po.correct+'/'+po.total:'—')+' · 申论'+(slx.score!=null?slx.score:'—')+'</button></div>';
 });
 h+='<div class="tiny muted" style="margin-top:8px">所有复盘都存在 <b>data.dailyReviews</b>，随云同步；我和别的 AI 直接读这段就能灵活排后面计划，不需要重新口述。</div></div>';
 document.getElementById('page-add').innerHTML=h;
 var pa=document.getElementById('page-add');
 if(pa)['input','change'].forEach(function(ev){
  pa.addEventListener(ev,function(e){
   var t=e.target;if(!t||!/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName))return;
   if(t.id==='dr-date'&&/^\d{4}-\d{2}-\d{2}$/.test(t.value)){
    drSnapshot();drDraftSave(UI.drDate,UI.drDraft);UI.drDate=t.value;UI.drDraft=null;renderAdd();return;
   }
   /* v316：手改任何项目用时即解除该项目的自动跟随，刷新不再覆盖 */
   if(UI.drFocusAuto){
    var ak=null;
    if(t.getAttribute&&t.getAttribute('data-xc-k')==='minutes'){
     var rr=t.closest('[data-xc-i]'),mn=rr&&rr.querySelector('[data-xc-k="module"]');
     if(mn&&mn.value)ak='xc|'+mn.value;
    }else if(t.id==='dr-pol-m')ak='政治理论';
    else if(t.id==='dr-sl-m')ak='申论';
    if(ak)delete UI.drFocusAuto[UI.drDate+'|'+ak];
   }
   clearTimeout(drDraftTimer);
   drDraftTimer=setTimeout(function(){try{drSnapshot();drDraftSave(UI.drDate,UI.drDraft)}catch(err){}},250);
  });
 });
}

function renderAdd(){
 if(UI.addMode==='practice'){renderPracticeAdd();return}
 if(UI.addMode==='daily'){renderDailyReview();return}
 if(UI.addMode==='aiw'){renderAIWizard();return}
 var p=UI.editPaper?getPaper(UI.editPaper):null,isX=UI.paperType==='xingce';
 var h='<div class="head"><h1>'+(p?'编辑套卷':'记一套卷')+'</h1>'+(p?'<button class="btn sm" data-act="cancel-edit">取消</button>':'')+'</div>';
 h+='<button class="btn wide" data-act="aiw-open" style="margin-bottom:8px;background:var(--purplebg);border-color:#DCDAF8;color:var(--purple)">🧭 换 AI 接手 · 一步步操作（首次 / 日常 / 2→4→6 窗口，全可一键复制）</button><button class="btn wide" data-act="daily-open" style="margin-bottom:10px;background:var(--tealbg);border-color:#B9E4D3;color:var(--teal)">📋 每日复盘 · AI 交接（手填 / 读取 / 录入）</button><button class="btn wide" data-act="add-mode" data-v="practice" style="margin-bottom:10px;background:var(--tealbg);border-color:#B9E4D3;color:var(--teal)">📘 记练习册正确率（按资料库专题）→</button>';
 h+='<button class="btn wide" data-act="mdcard-open" style="margin-bottom:10px;background:var(--purplebg);border-color:#CFCBF0;color:var(--purple)">📝 Markdown 答题卡（选 ABCD → 自动判分进记卷）</button>';
 var drafts=draftPapers();
 if(!p&&drafts.length){
  h+='<div class="card"><div class="head" style="margin-bottom:6px"><h2>待补录的模考</h2><span class="pill amber">'+drafts.length+' 套</span></div><div class="tiny muted" style="margin-bottom:8px;">用时已由计时器填好，只差正确数 / 分数。</div>';
  drafts.forEach(function(dp){h+='<div class="row"><span class="grow small">'+esc(dp.name)+' · '+esc(dp.date)+'</span><button class="btn sm" data-act="fill-draft" data-id="'+dp.id+'">去补录</button></div>'});
  h+='</div>';
 }
 if(!p)h+='<div class="card"><div class="head" style="margin-bottom:6px"><h2>考场计时器</h2><span class="pill teal">推荐</span></div><div class="tiny muted" style="margin-bottom:9px;">开考后点模块切换计时，交卷自动生成记卷草稿，用时不用手填。做题顺序自己定、切后台不漂移。</div><button class="btn primary wide" data-act="exam-open">进入考场计时</button></div>';
 if(!p)h+='<div class="seg" style="margin-bottom:12px">'+activeSubjects().map(function(s){return '<button class="'+(UI.paperType===s.key?'on':'')+'" data-act="add-type" data-v="'+esc(s.key)+'">'+esc(s.name)+'</button>'}).join('')+'</div>';
 if(isX){
  h+='<div class="card"><div class="head" style="margin-bottom:8px"><h2>目标档位</h2><span class="tiny muted">自动预填计划值</span></div><div class="seg">'+['70','75','80'].map(function(k){return '<button class="'+((p?String(p.tier||ST.tier):ST.tier)===k?'on':'')+'" data-act="pick-tier" data-v="'+k+'">'+k+' 分档</button>'}).join('')+'</div><div class="tiny muted" style="margin-top:8px;">选档后自动填计划正确数 / 用时 / 正确率，下面都可以手动改。</div></div>';
 }
 h+='<div class="card"><div class="grid2"><div class="field"><label>考试日期</label><input type="date" id="f-date" value="'+(p?p.date:today())+'"></div><div class="field"><label>考试来源</label><select id="f-source">'+SOURCES.map(function(s){return '<option '+(p&&p.source===s?'selected':'')+'>'+s+'</option>'}).join('')+'</select></div></div><div class="field"><label>试卷名称</label><input id="f-name" placeholder="如：2026 国考行测真题" value="'+esc(p?p.name:'')+'"></div><div class="field"><label>总分</label><input id="f-score" type="number" step="0.1" inputmode="decimal" value="'+esc(p?p.score:'')+'"></div></div>';
 if(isX){
  XC.forEach(function(m){
   var d=p&&p.modules&&p.modules[m.key]?p.modules[m.key]:(function(){if(!UI.draftMods)UI.draftMods=applyTier(blankMods(),ST.tier);return UI.draftMods[m.key]})(),open=!!UI.subAdd[m.key];
   h+='<div class="card tight"><div class="row" style="margin-bottom:8px"><div class="grow" style="font-weight:600;font-size:13px">'+m.name+'</div><button class="toggle" data-act="toggle-sub-add" data-v="'+m.key+'">'+(m.subs.length?(open?'收起子模块':'展开子模块'):'')+'</button></div>';
   h+='<div class="grid3"><div><label>总题数</label><input type="number" inputmode="numeric" data-m="'+m.key+'" data-k="total" value="'+esc(d?d.total:m.total)+'"></div><div><label>正确数</label><input type="number" inputmode="numeric" data-m="'+m.key+'" data-k="correct" value="'+esc(d&&d.correct!=null?d.correct:'')+'" placeholder="—"></div><div><label>用时(分)</label><input type="number" inputmode="decimal" data-m="'+m.key+'" data-k="time" value="'+esc(d&&d.time!=null?d.time:'')+'" placeholder="—"></div></div>';
   h+='<div class="grid3" style="margin-top:8px"><div><label>计划正确数</label><input type="number" inputmode="numeric" data-m="'+m.key+'" data-k="planCorrect" value="'+esc(d&&d.planCorrect!=null?d.planCorrect:'')+'" placeholder="—"></div><div><label>计划用时</label><input type="number" inputmode="decimal" data-m="'+m.key+'" data-k="planTime" value="'+esc(d&&d.planTime!=null?d.planTime:'')+'" placeholder="—"></div><div><label>计划正确率%</label><input type="number" step="0.1" inputmode="decimal" data-m="'+m.key+'" data-k="planRatePct" value="'+esc(d&&d.planRate!=null?Math.round(d.planRate*100):'')+'" placeholder="—"></div></div>';
   if(m.key==='politics')h+='<div class="tiny muted" style="margin-top:6px;">政治 + 常识计划用时合计 15 分钟</div>';
   if(open&&m.subs.length){h+='<div class="subbox">'+m.subs.map(function(s){var sd=d&&d.subs&&d.subs[s.key]?d.subs[s.key]:{};return '<div class="subrow"><span>'+s.name+'</span><input type="number" placeholder="总" data-m="'+m.key+'" data-s="'+s.key+'" data-k="total" value="'+esc(sd.total!=null?sd.total:s.total)+'"><input type="number" placeholder="对" data-m="'+m.key+'" data-s="'+s.key+'" data-k="correct" value="'+esc(sd.correct!=null?sd.correct:'')+'"><input type="number" placeholder="分" data-m="'+m.key+'" data-s="'+s.key+'" data-k="time" value="'+esc(sd.time!=null?sd.time:'')+'"></div>'}).join('')+'</div>'}
   h+='</div>';
  });
 }else{
  h+='<div class="head"><h2>五大题型</h2><span class="tiny muted">得分 / 满分 / 用时</span></div><div class="card">';
  SL.forEach(function(s){var d=p&&p.shenlun&&p.shenlun[s.key]?p.shenlun[s.key]:{};h+='<div class="subrow" style="grid-template-columns:1fr 62px 62px 62px"><span>'+s.name+'</span><input type="number" step="0.1" placeholder="得分" data-l="'+s.key+'" data-k="score" value="'+esc(d.score!=null?d.score:'')+'"><input type="number" step="0.1" placeholder="满分" data-l="'+s.key+'" data-k="full" value="'+esc(d.full!=null?d.full:'')+'"><input type="number" step="0.1" placeholder="用时" data-l="'+s.key+'" data-k="time" value="'+esc(d.time!=null?d.time:'')+'"></div>'});
  h+='</div>';
 }
 h+='<div class="card"><div class="field" style="margin:0"><label>备注</label><textarea id="f-note" placeholder="考场状态、做题顺序…">'+esc(p?p.note:'')+'</textarea></div></div>';
 h+='<button class="btn primary wide" data-act="save-paper">保存这套卷</button>';
 document.getElementById('page-add').innerHTML=h;
}

function realPapers(){return ST.papers.filter(function(p){return !p.draft})}
function draftPapers(){return ST.papers.filter(function(p){return !!p.draft})}
function filteredPapers(){return realPapers().filter(function(p){return p.type===UI.anaType&&(UI.source==='全部'||p.source===UI.source)}).sort(function(a,b){return a.date<b.date?-1:1})}
var INTERVIEW_LINE={
 '国考':{score:140,full:200},'陕西省考':{score:220,full:300}
};
function interviewLine(p){
 var src=String((p&&p.source)||(UI.source!=='全部'?UI.source:'')||'');
 var k=src.indexOf('陕西')>=0||src.indexOf('省考')>=0?'陕西省考':(src.indexOf('国考')>=0?'国考':'');
 return k?{key:k,score:INTERVIEW_LINE[k].score,full:INTERVIEW_LINE[k].full}:null;
}
function trendCard(list){
 var last=list[list.length-1],line=interviewLine(last),target=targetOfType(UI.anaType||'xingce');
 var h='<div class="card"><div class="head"><h2>历次成绩</h2><button class="btn sm" data-act="ana-compare-sheet">纵向对比</button></div>';
 if(line){
  var cur=last&&last.score,scale=last&&last.type==='shenlun'?150:100;
  var goal=line.score*scale/line.full,gap=cur!=null?cur-goal:null;
  h+='<div class="note blue" style="margin-bottom:8px">进面参考线：'+esc(line.key)+' '+line.score+'/'+line.full+'（折算到本卷 '+Math.round(goal)+' 分）'+(gap!=null?' · 最近一次'+(gap>=0?'高':'低')+' '+Math.abs(Math.round(gap))+' 分':'')+'</div>';
 }
 h+=trendSVG(list,target);
 if(line)h+='<div class="tiny muted" style="margin-top:6px">橙色虚线是自定义目标 '+target+' 分；进面线按来源自动切换，改目标分数去「我的」。</div>';
 h+='</div>';return h;
}
/* ===== v192 考后复盘单：一套卷 → 结论 + 下一步三件事 + 错因 + 自己的复盘 =====
   只基于已录入数据生成，不编数字；错因只统计本卷当天及前后 1 天录入的错题（宁缺毋滥）。 */
function postExamReview(p){
 if(!p||p.draft)return '';
 var isX=subjectMode(p.type)==='mcq',acts=[],reviewMods=subjectModules(p.type);
 if(isX){
  var mods=p.modules||{};
  reviewMods.forEach(function(m){
   var d=mods[m.key]||{},r=pct(d.correct,d.total),rg=(r!=null&&d.planRate!=null)?r-d.planRate:null,gap=(d.time!=null&&d.planTime!=null)?+(d.time-d.planTime).toFixed(1):null;
   if(rg!=null&&rg<-.15){var a=(ACTION_POOL[m.key]||[])[0]||'专项 30 题 + 错题归因';if(a.indexOf(m.name+' · ')===0)a=a.slice(m.name.length+3);acts.push({text:'补强 · '+m.name+'：'+fmtPct(r)+'（目标 '+fmtPct(d.planRate)+'）· '+a,mod:m.name,sev:-rg*100})}
   if(gap!=null&&gap>5)acts.push({text:'节奏 · '+m.name+' 超时 '+gap+' 分，下次限 '+d.planTime+' 分到点停笔',mod:m.name,sev:gap*2});
  });
 }else{
  var sl=[];reviewMods.forEach(function(s){var d=(p.shenlun||{})[s.key]||{},r=pct(d.score,d.full);if(r!=null&&r<.6)sl.push(s.name)});
  if(sl.length)acts.push({text:'补强 · 申论 '+sl.slice(0,2).join('、')+' 得分偏低：对照参考答案补要点，重写 1 遍',mod:'申论',sev:20});
  acts.push({text:'节奏 · 申论整卷限时重做 1 次，每道题卡表记录用时',mod:'申论',sev:8});
 }
 acts.sort(function(a,b){return b.sev-a.sev});
 var near=(ST.mistakes||[]).filter(function(m){
  var d=m.baseDate||'';if(!d&&m.createdAt)d=new Date(m.createdAt).toISOString().slice(0,10);
  return !!d&&Math.abs(dayDiff(d,p.date))<=1;
 });
 var cats={},codes={};
 near.forEach(function(m){(reasonsOf(m)||[]).forEach(function(r){
  var c=r.category||'未分类';cats[c]=(cats[c]||0)+1;
  if(r.reasonCode)codes[r.reasonCode]=(codes[r.reasonCode]||0)+1;
 })});
 var ck=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]}).slice(0,2);
 var topCode=Object.keys(codes).sort(function(a,b){return codes[b]-codes[a]})[0]||'';
 UI.reviewActions=acts;
 var fold=!!UI.reviewFold;
 var h='<div class="card" style="margin-bottom:10px"><div class="head" style="margin-bottom:6px"><h2>考后复盘单</h2><button class="toggle" data-act="review-fold">'+(fold?'展开 ▾':'收起 ▴')+'</button></div>';
 if(!fold){
  var lead=acts.length?acts[0].text.replace(/^(补强|节奏) · /,'').split('：')[0]:'数据还少，补录正确数和用时后会生成复盘';
  h+='<div class="note teal" style="margin-bottom:10px"><b>先动这一件：</b>'+esc(lead)+(acts.length>1?'　·　另有 '+(acts.length-1)+' 条待办':'')+'</div>';
  if(!acts.length)h+='<div class="tiny muted" style="margin-bottom:8px">这套卷还没填出明显短板，模块正确数和用时填得越全，这张单越准。</div>';
  acts.slice(0,3).forEach(function(x,i){
   h+='<div class="row" style="padding:6px 0;border-top:.5px solid var(--line)"><span class="grow small">'+esc(x.text)+'</span><button class="btn sm primary" data-act="review-add" data-i="'+i+'">加任务</button></div>';
  });
  if(ck.length){
   h+='<div class="tiny muted" style="margin:9px 0 4px">本卷前后 1 天录入的错题 '+near.length+' 道，主要错因：'+ck.map(function(c){return esc(c.replace(/^[一二三四]、/,'').replace(/（.*/,''))+' '+cats[c]+' 题'}).join(' · ')+'</div>';
   if(topCode)h+='<div class="row" style="gap:6px"><button class="btn sm" data-act="weak-recite" data-code="'+esc(topCode)+'">去背这类</button></div>';
  }
  var rv=p.review||{};
  h+='<div class="field" style="margin-top:10px"><label>我自己的复盘（下次怎么改，写一句就够）</label><textarea id="review-note-text" style="min-height:56px" placeholder="例：资料分析先做再检查，数量最后 10 分钟蒙完">'+esc(rv.text||'')+'</textarea><button class="btn sm primary" data-act="review-note-save" style="margin-top:6px">保存复盘</button>'+(rv.at?'<span class="tiny muted" style="margin-left:8px">上次 '+esc(cnDate(rv.at))+'</span>':'')+'</div>';
 }
 h+='</div>';return h;
}
function weakTaskCard(){
 if(subjectMode(UI.anaType)!=='mcq')return '';
 var acc={},cnt={},mods=subjectModules(UI.anaType);
 filteredPapers().forEach(function(p){if(!p.modules||p.type!==UI.anaType)return;mods.forEach(function(m){var d=p.modules[m.key];if(!d||d.total==null||d.correct==null)return;acc[m.key]=(acc[m.key]||0)+d.correct;cnt[m.key]=(cnt[m.key]||0)+d.total})});
 var weak=mods.map(function(m){return{name:m.name,key:m.key,rate:pct(acc[m.key],cnt[m.key]),n:cnt[m.key]||0}}).filter(function(x){return x.rate!=null&&x.n>=10&&x.rate<.6}).sort(function(a,b){return a.rate-b.rate});
 if(!weak.length)return '<div class="card"><h2 style="margin-bottom:6px">薄弱补强</h2><div class="tiny muted">暂无严重薄弱模块（累计 ≥10 题且正确率 &lt;60%）。多记几套卷就能自动识别。</div></div>';
 var h='<div class="card"><h2 style="margin-bottom:6px">薄弱补强</h2><div class="tiny muted" style="margin-bottom:8px">累计 ≥10 题且正确率 &lt;60%，一键加入今日任务。</div>';
 weak.forEach(function(x){h+='<div class="row" style="padding:5px 0;border-top:.5px solid var(--line)"><span class="grow small">'+esc(x.name)+' · '+fmtPct(x.rate)+'（'+Math.round(x.rate*x.n)+'/'+x.n+'）</span><button class="btn sm primary" data-act="weak-add" data-v="'+esc(x.name)+'">加入任务</button></div>'});
 h+='</div>';return h;
}
function compareSheet(){
 var list=filteredPapers();
 if(list.length<2){toast('至少两套卷才能对比');return}
 var opt=function(p,sel){return '<option value="'+p.id+'" '+(sel?'selected':'')+'>'+esc(p.name)+' · '+cnDate(p.date)+'</option>'};
 showSheet('<h2>纵向对比</h2><div class="note" style="margin-bottom:10px">选两次模考，对比各模块正确率和用时变化。</div><div class="field"><label>第一次</label><select id="cmp-a">'+list.map(function(p,i){return opt(p,i===0)}).join('')+'</select></div><div class="field"><label>第二次</label><select id="cmp-b">'+list.map(function(p,i){return opt(p,i===list.length-1)}).join('')+'</select></div><button class="btn primary wide" data-act="cmp-run">开始对比</button>');
}
function compareRun(){
 var a=getPaper(document.getElementById('cmp-a').value),b=getPaper(document.getElementById('cmp-b').value);
 if(!a||!b){toast('选两套卷');return}
 hideSheet();
 var isX=a.type==='xingce',mods=isX?XC:SL;
 var h='<h2>两次模考对比</h2><div class="tiny muted" style="margin-bottom:10px">'+esc(a.name)+'（'+cnDate(a.date)+'）→ '+esc(b.name)+'（'+cnDate(b.date)+'）</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="text-align:left;padding:5px">模块</th><th>正确率</th><th>变化</th><th>用时</th></tr></thead><tbody>';
 mods.forEach(function(m){
  var da=isX?(a.modules&&a.modules[m.key]):(a.shenlun&&a.shenlun[m.key]),db=isX?(b.modules&&b.modules[m.key]):(b.shenlun&&b.shenlun[m.key]);
  da=da||{};db=db||{};
  var ra=isX?pct(da.correct,da.total):pct(da.score,da.full),rb=isX?pct(db.correct,db.total):pct(db.score,db.full);
  var chg=(ra!=null&&rb!=null)?Math.round((rb-ra)*100):null,dc=(da.time!=null&&db.time!=null)?+(db.time-da.time).toFixed(1):null;
  h+='<tr><td style="padding:5px;border-top:.5px solid var(--line)">'+esc(m.name)+'</td><td style="text-align:center;border-top:.5px solid var(--line)">'+fmtPct(ra)+' → '+fmtPct(rb)+'</td><td style="text-align:center;border-top:.5px solid var(--line);color:'+(chg==null?'var(--muted)':chg>0?'#0F6E56':chg<0?'#E24B4A':'var(--muted)')+'">'+(chg==null?'—':(chg>0?'+':'')+chg+'pt')+'</td><td style="text-align:center;border-top:.5px solid var(--line)">'+(da.time!=null?da.time:'—')+' → '+(db.time!=null?db.time:'—')+(dc!=null?' ('+(dc>0?'+':'')+dc+')':'')+'</td></tr>';
 });
 h+='</tbody></table></div><button class="btn wide" data-act="sheet-close" style="margin-top:10px">关闭</button>';
 showSheet(h);
}
/* ===== v162 错因排查（方案 B）：只统计已录入错题，不造错误率 ===== */
/* 看一组错因下的具体题目（排行点题数 / 热力图点格子共用） */
/* 点热力图错因代码 → 显示这条错因的完整文字 + 改正方法 + 关联错题 */
function weakCodeInfoSheet(code){
 var d=DICT.find(function(x){return x[0]===code});
 var list=weakMistakes().filter(function(m){return allReasonCodes(m).indexOf(code)>=0});
 var h='<h2>'+esc(code)+(d?' · '+esc(d[1]):' · 自定义错因')+'</h2>';
 if(d){
  var CN_NUM=['一','二','三','四','五','六','七','八','九','十'];
  var ci=parseInt(String(code).split('.')[0],10)-1;
  if(ci<0||ci>=CATS.length)ci=-1;
  if(ci>=0)h+='<div class="tiny muted" style="margin-bottom:6px">归属：'+esc(catShort(CATS[ci]))+'</div>';
  if(d[2])h+='<div class="note teal" style="margin:8px 0">改正方法：'+esc(d[2])+'</div>';
 }else h+='<div class="tiny muted" style="margin-bottom:6px">这是你自己加的错因，没有内置解释。</div>';
 h+='<div class="small" style="margin:10px 0 6px;font-weight:600">相关错题 '+list.length+' 道</div>';
 if(!list.length)h+='<div class="empty" style="padding:12px">暂无错题</div>';
 list.forEach(function(m){h+='<button class="qa" data-act="view-mistake" data-id="'+m.id+'"><span class="grow">'+esc(m.module||'')+(m.qNo?' 第'+m.qNo+'题':'')+'<span class="tiny muted" style="display:block">'+esc((m.content||m.answer||'').slice(0,40))+'</span></span></button>'});
 showSheet(h);
}
/* 点热力图模块名 → 显示该模块错题，按错因聚合 */
function weakModInfoSheet(mod){
 var list=weakMistakes().filter(function(m){return (m.module||'未分模块')===mod});
 var h='<h2>'+esc(mod)+'</h2><div class="tiny muted" style="margin-bottom:8px">共 '+list.length+' 道错题</div>';
 if(!list.length)h+='<div class="empty" style="padding:12px">暂无错题</div>';
 var byCode={};list.forEach(function(m){allReasonCodes(m).forEach(function(c){(byCode[c]=byCode[c]||[]).push(m)})});
 Object.keys(byCode).forEach(function(c){
  h+='<div class="small" style="margin:9px 0 4px;font-weight:600">'+esc(reasonCodeText(c))+' · '+byCode[c].length+' 题</div>';
  byCode[c].forEach(function(m){h+='<button class="qa" data-act="view-mistake" data-id="'+m.id+'"><span class="grow">'+esc(m.subModule||m.module||'')+(m.qNo?' 第'+m.qNo+'题':'')+'</span></button>'});
 });
 showSheet(h);
}
function weakGroupSheet(code,mod){
 var list=weakMistakes().filter(function(m){
  if(code&&allReasonCodes(m).indexOf(code)<0)return false;
  if(mod&&(m.module||'未分模块')!==mod)return false;
  return true;
 });
 var h='<h2>'+esc(mod?mod+' · ':'')+esc(code||'这组')+'</h2><div class="tiny muted" style="margin-bottom:10px">共 '+list.length+' 题 · 以下是已录入的错题，点开看详情</div>';
 if(!list.length)h+='<div class="empty" style="padding:14px">没有匹配的错题</div>';
 list.forEach(function(m){h+='<button class="qa" data-act="view-mistake" data-id="'+m.id+'"><span class="grow">'+esc(m.module||'')+(m.subModule?' · '+esc(m.subModule):'')+(m.qNo?' 第'+m.qNo+'题':'')+'<span class="tiny muted" style="display:block">'+esc((m.content||m.answer||'').slice(0,40))+'</span></span></button>'});
 h+='<button class="btn wide" data-act="weak-recite" data-code="'+esc(code||'')+'" style="margin-top:8px">去背这组</button>';
 showSheet(h);
}
/* 把一组错因的错题送进背诵复习：直接把这些题设为今天到期、进入待背池（复用 SRS 的 due） */
function weakRecite(code){
 var ids={};weakGroups().forEach(function(o){if(o.code===code)o.ids.forEach(function(id){ids[id]=1})});
 var list=(ST.mistakes||[]).filter(function(m){return ids[m.id]});
 if(!list.length){toast('这组没有错题');return}
 var n=0;list.forEach(function(m){m.srs=m.srs||{due:today(),interval:0,reps:0,lapses:0};m.srs.due=today();m.due=today();n++});
 save();hideSheet();toast('已把 '+n+' 道题设为今天到期，去背诵板块即可背到');go('recite');
}
function weakMistakes(){
 var src=UI.weakSrc||'全部';
 return (ST.mistakes||[]).filter(function(m){return src==='全部'||(m.sourceType||'自由来')===src});
}
/* 错因聚合：按细分 reasonCode 归组，一题多因分别计；返回排行所需字段 */
function weakGroups(){
 var list=weakMistakes(),g={};
 list.forEach(function(m){
  var rs=reasonsOf(m),codes=allReasonCodes(m);
  codes.forEach(function(code){
   var r=rs.find(function(x){return (x.reasonCode||'未分类')===code})||{};
   var cat=r.category||'',src=m.sourceType||'自由来',date=m.baseDate||m.due||'',mod=m.module||'未分模块';
   if(!g[code])g[code]={code:code,cat:cat,n:0,ids:{},srcs:{},mods:{},last:'',hasCat:cat};
   var o=g[code];o.n++;o.ids[m.id]=1;o.srcs[src]=1;o.mods[mod]=1;if(date>o.last)o.last=date;
   if(!o.hasCat&&cat)o.hasCat=cat;
  });
 });
 return Object.keys(g).map(function(k){
  var o=g[k];o.qty=Object.keys(o.ids).length;o.srcN=Object.keys(o.srcs).length;
  o.ids=Object.keys(o.ids);o.srcList=Object.keys(o.srcs);
  return o;
 });
}
/* 优先级因子：复现次数(题数) + 还在复习队列未完成 + 最近 7 天又出现 */
function weakPriority(o){
 var inQueue=o.ids.filter(function(id){var m=getMistake(id);return m&&isNewItem(m)}).length;
 var recent=o.last?(dayDiff(o.last,today())<=7?1:0):0;
 return o.qty*2+inQueue*3+recent*4;
}
function weaknessCard(){
 var list=weakMistakes();
 if(!list.length)return '<div class="card"><h2 style="margin-bottom:6px">错因排查</h2><div class="tiny muted">还没有录入错题。记几道错题后，这里会告诉你错因聚集在哪、先补哪个。</div></div>';
 var groups=weakGroups().sort(function(a,b){return b.qty-a.qty||(b.last||'').localeCompare(a.last||'')});
 var srcSet={};list.forEach(function(m){srcSet[m.sourceType||'自由来']=1});
 var h='<div class="card"><div class="head" style="flex-wrap:wrap;gap:6px;margin-bottom:8px"><h2>错因排查</h2><span class="tiny muted">基于 '+list.length+' 道已录错题 · 不代表错误率</span></div>';
 h+='<div class="chips" style="margin-bottom:6px"><button class="chip '+((UI.weakSrc||'全部')==='全部'?'on':'')+'" data-act="weak-src" data-v="全部">全部来源</button>'+Object.keys(srcSet).map(function(s){return '<button class="chip '+((UI.weakSrc||'全部')===s?'on':'')+'" data-act="weak-src" data-v="'+esc(s)+'">'+esc(s)+'</button>'}).join('')+'</div>';
 var tab=UI.weakTab||'rank';
 h+='<div class="seg" style="margin-bottom:8px"><button class="'+(tab==='rank'?'on':'')+'" data-act="weak-tab" data-v="rank">错因排行</button><button class="'+(tab==='heat'?'on':'')+'" data-act="weak-tab" data-v="heat">错因 × 模块</button><button class="'+(tab==='todo'?'on':'')+'" data-act="weak-tab" data-v="todo">待攻克</button></div>';
 if(tab==='rank'){
  h+='<div class="tiny muted" style="margin-bottom:6px">按复现度排序：题数多、跨来源多、最近又出现的排前面。点一行看这组题。</div>';
  groups.slice(0,12).forEach(function(o,i){
   h+='<div class="row" style="padding:6px 0;border-top:.5px solid var(--line)"><span class="tiny muted" style="width:18px;flex:none;">'+(i+1)+'</span><span class="grow tiny"><b>'+esc(reasonCodeText(o.code))+'</b>'+(o.hasCat?'<span class="tiny muted" style="display:block">'+esc(catShort(o.hasCat))+'</span>':'')+'<span class="tiny muted" style="display:block">'+o.srcN+' 个来源'+(o.last?' · 最近 '+cnDate(o.last):'')+'</span></span><button class="btn sm" data-act="weak-group" data-code="'+esc(o.code)+'">'+o.qty+' 题</button></div>';
  });
  h+='<div class="tiny muted" style="margin-top:8px">来源覆盖：'+Object.keys(srcSet).map(function(s){var n=list.filter(function(m){return (m.sourceType||'自由来')===s}).length;return esc(s)+' '+n}).join(' · ')+'。录入多的来源会被放大，看数时留意。</div>';
 }else if(tab==='heat'){
  var mods=[],codes={};
  groups.slice(0,5).forEach(function(o){codes[o.code]=1});
  list.forEach(function(m){var md=m.module||'未分模块';if(mods.indexOf(md)<0)mods.push(md)});
  mods.sort(function(a,b){return list.filter(function(m){return (m.module||'未分模块')===b}).length-list.filter(function(m){return (m.module||'未分模块')===a}).length});
  var cs=Object.keys(codes),cells={};
  list.forEach(function(m){var md=m.module||'未分模块';allReasonCodes(m).forEach(function(c){if(codes[c])cells[md+'|'+c]=(cells[md+'|'+c]||0)+1})});
  h+='<div class="tiny muted" style="margin-bottom:6px">格内是已录错题数，颜色深浅=聚集程度，不是错误率。点格子看题；点上方错因代码看具体含义，点左侧模块名看该模块错题。</div><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:11px"><thead><tr><th style="text-align:left;padding:4px;color:var(--muted)">模块</th>'+cs.map(function(c){var d=DICT.find(function(x){return x[0]===c});return '<th style="padding:4px;color:var(--muted);white-space:nowrap"><button class="toggle" style="font-size:11px;color:var(--teal)" data-act="weak-code-info" data-c="'+esc(c)+'" title="'+(d?esc(d[1]):'自定义错因')+'">'+esc(c)+'</button></th>'}).join('')+'</tr></thead><tbody>';
  mods.slice(0,8).forEach(function(md){
   h+='<tr><td style="padding:4px;border-top:.5px solid var(--line);word-break:break-all;max-width:82px"><button class="toggle" style="font-size:11px;text-align:left;color:var(--teal)" data-act="weak-mod-info" data-s="'+esc(md)+'">'+esc(md)+'</button></td>'+cs.map(function(c){var n=cells[md+'|'+c]||0,bg=n>=4?'#AACDB6':n>=3?'#C6DFCD':n===2?'#DCEBE0':n===1?'#EDF4EE':'#F7F7F3';return '<td style="padding:4px;border-top:.5px solid var(--line);text-align:center;background:'+bg+'"><button class="toggle" data-act="weak-cell" data-s="'+esc(md)+'" data-c="'+esc(c)+'">'+(n||'·')+'</button></td>'}).join('')+'</tr>';
  });
  h+='</tbody></table></div><div class="tiny muted" style="margin-top:6px">一题多因会分别计入各格，格数之和可能大于题数。</div>';
 }else{
  var todo=groups.map(function(o){return{o:o,p:weakPriority(o)}}).sort(function(a,b){return b.p-a.p}).slice(0,6);
  h+='<div class="tiny muted" style="margin-bottom:6px">优先级 = 题数 + 还在复习队列 + 最近 7 天又出现。点「去背这组」把这一组错题送进背诵复习。</div>';
  todo.forEach(function(t,i){
   var o=t.o,inQ=o.ids.filter(function(id){var m=getMistake(id);return m&&isNewItem(m)}).length,recent=o.last&&dayDiff(o.last,today())<=7;
   h+='<div style="border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:8px"><div class="row" style="justify-content:space-between"><b class="small">'+esc(reasonCodeText(o.code))+'</b><span class="tiny" style="color:var(--clay,#B97965)">优先 '+(i+1)+'</span></div><div class="tiny muted" style="margin:3px 0 7px">'+esc(catShort(o.hasCat))+(o.qty?' · ':'')+o.qty+' 题 · '+inQ+' 道待背'+(recent?' · 最近又错':'')+(o.last?' · '+cnDate(o.last):'')+'</div><div class="row" style="gap:6px"><button class="btn sm" data-act="weak-recite" data-code="'+esc(o.code)+'">去背这组</button><button class="btn sm plain" data-act="weak-task-add" data-code="'+esc(o.code)+'">加入今日</button></div></div>';
  });
  h+='<div class="tiny muted">口径说明：这里统计的是已录错题里的错因堆积，不代表做题错误率；录入多的错因会被放大。</div>';
 }
 h+='</div>';return h;
}
function matrixCellSheet(sub,reason){
 var list=ST.mistakes.filter(function(m){return (m.subModule||m.module||'未分模块')===sub&&allReasonCodes(m).indexOf(reason)>=0});
 var h='<h2>'+esc(sub)+' · '+esc(reason)+'</h2><div class="tiny muted" style="margin-bottom:10px;">共 '+list.length+' 题</div>';
 list.forEach(function(m){h+='<button class="qa" data-act="open-mind" data-id="'+m.id+'"><span class="grow">'+esc(m.module||'')+(m.qNo?' 第'+esc(m.qNo)+'题':'')+'<span class="tiny muted" style="display:block;">'+esc((m.content||'').slice(0,40))+'</span></span></button>'});
 showSheet(h);
}
/* ===== v122 分析·练习册：选择练习册 → 展开专题看正确率（实际/计划/差距） ===== */
function renderPracticeAnalysis(){
 var mats=ST.materials||[],dr=draftPapers().length;
 var h='<div class="head"><h1>分析</h1><span class="small muted">练习册正确率'+(dr?' · '+dr+' 套卷待补录':'')+'</span></div>';
 h+='<div class="seg" style="margin-bottom:10px"><button class="'+((UI.anaMode||'paper')==='paper'?'on':'')+'" data-act="ana-mode" data-v="paper">📄 套卷</button><button class="'+((UI.anaMode||'paper')==='practice'?'on':'')+'" data-act="ana-mode" data-v="practice">📘 练习册</button></div>';
 h+='<div class="chips"><button class="chip '+((UI.pracTier||ST.tier||'70')==='70'?'on':'')+'" data-act="prac-tier" data-v="70">70 档</button><button class="chip '+((UI.pracTier||ST.tier||'70')==='75'?'on':'')+'" data-act="prac-tier" data-v="75">75 档</button><button class="chip '+((UI.pracTier||ST.tier||'70')==='80'?'on':'')+'" data-act="prac-tier" data-v="80">80 档</button></div>';
 if(!mats.length){document.getElementById('page-analysis').innerHTML=h+'<div class="card"><div class="empty">资料库还没有练习册</div></div>';return}
 var mi=miIndex(mats,UI.anaMat),mat=mats[mi>=0?mi:0];
 h+='<div class="card"><label>选择练习册</label><select id="ana-mat" onchange="anaPickMat(this.value)">'+mats.map(function(m,i){return '<option value="'+esc(m.id)+'" '+(m.id===mat.id?'selected':'')+'>'+esc(m.name)+'</option>'}).join('')+'</select><div class="tiny muted" style="margin-top:4px;">点书名展开，看每个专题的正确率；再点专题看历史记录。</div></div>';
 var topics=mat.topics||[],tier=UI.pracTier||ST.tier||'70',mk=matModKey(mat.module||mat.name);
 var latestList=topics.map(function(tp){var logs=practiceLogsOf(mat.id,tp.id),last=logs.length?logs[logs.length-1]:null;var actual=last?pct(num(last.correct),num(last.total)):null;var plan=last&&last.planRate!=null?last.planRate:tierPlanRate(tier,mk,tp.subKey||'');return {tp:tp,logs:logs,last:last,actual:actual,plan:plan}});
 var withData=latestList.filter(function(x){return x.actual!=null}),avg=withData.length?withData.reduce(function(a,x){return a+x.actual},0)/withData.length:null;
 h+='<div class="grid3" style="margin-bottom:10px"><div class="metric"><div class="l">专题数</div><div class="v">'+topics.length+'</div></div><div class="metric"><div class="l">已记</div><div class="v">'+withData.length+'</div></div><div class="metric"><div class="l">平均正确率</div><div class="v">'+fmtPct(avg)+'</div></div></div>';
 h+='<div class="card"><div class="head"><h2>'+esc(mat.name)+' · 专题正确率</h2><span class="tiny muted">'+tier+' 档计划</span></div>';
 if(!topics.length)h+='<div class="empty" style="padding:10px">这本书还没建专题</div>';
 latestList.forEach(function(x){
  var open=!!UI.pracFold[x.tp.id],gap=(x.actual!=null&&x.plan!=null)?x.actual-x.plan:null;
  var color=(gap!=null&&gap<-.15)?'#E24B4A':(gap!=null&&gap>=0)?'#1D9E75':'#BA7517';
  h+='<div style="margin-bottom:9px"><div class="mod-line"><button class="toggle" data-act="prac-fold" data-v="'+esc(x.tp.id)+'">'+(open?'▾ ':'▸ ')+esc(x.tp.name)+'</button><span style="font-weight:600;color:'+color+'">'+fmtPct(x.actual)+'</span></div>';
  h+='<div class="bar"><i style="width:'+Math.round((x.actual||0)*100)+'%;background:'+color+'"></i></div>';
  h+='<div class="tiny muted">实际 '+fmtPct(x.actual)+(x.last?'（'+num(x.last.correct)+'/'+num(x.last.total)+' · '+cnDate(x.last.date)+'）':'')+'　计划 '+fmtPct(x.plan)+(gap!=null?'　<span style="color:'+(gap<0?'#A32D2D':'#0F6E56')+'">'+(gap>0?'+':'')+Math.round(gap*100)+'pt</span>':'')+(x.logs.length>1?'　共 '+x.logs.length+' 次':'')+'</div>';
  if(open){
   h+='<div class="subbox">';
   if(!x.logs.length)h+='<div class="tiny muted" style="padding:4px 0">这个专题还没记过正确率，去「记卷 → 记练习册正确率」添加</div>';
   x.logs.forEach(function(l){h+='<div class="row"><span class="grow tiny">'+cnDate(l.date)+' · '+num(l.correct)+'/'+num(l.total)+'</span><b class="tiny">'+fmtPct(pct(num(l.correct),num(l.total)))+'</b>'+(l.planRate!=null?'<span class="tiny muted">计划 '+Math.round(num(l.planRate)*100)+'%</span>':'')+'</div>'+(l.note?'<div class="tiny muted" style="padding-left:6px">'+esc(l.note)+'</div>':'')});
   h+='</div>';
  }
  h+='</div>';
 });
 h+='</div><button class="btn primary wide" data-act="add-mode" data-v="practice" style="margin-top:10px">＋ 记一条练习册正确率</button>';
 document.getElementById('page-analysis').innerHTML=h;
}
function anaPickMat(id){UI.anaMat=id;renderPracticeAnalysis()}
function renderAnalysis(){
 if(UI.anaMode==='practice'){renderPracticeAnalysis();return}
 var list=filteredPapers(),p=UI.anaPaper?getPaper(UI.anaPaper):null;
 if(!p||p.type!==UI.anaType||!list.some(function(x){return x.id===p.id}))p=list[list.length-1]||null;
 var dr=draftPapers().length;
 var h='<div class="head"><h1>分析</h1><span class="small muted">共 '+list.length+' 套卷'+(dr?' · '+dr+' 套待补录':'')+'</span></div>';
 h+='<button class="btn wide" data-act="usage-sheet" style="margin-bottom:10px;background:var(--purplebg);border-color:#CFCBF0;color:var(--purple)">📱 使用时长与隐私（默认关 · 白名单 · 默认不同步）</button>';
 var at=activeTrack();
 var sp=shenlunPaper(),spc=slPaperCfg();
 h+='<div class="card" style="margin-bottom:10px;padding:10px 12px"><div class="row" style="align-items:center;gap:8px"><span class="tiny muted" style="flex:none">当前备考</span><div class="seg" style="flex:1;margin:0"><button class="'+(at==='guokao'?'on':'')+'" data-act="track-switch" data-v="guokao">国考</button><button class="'+(at==='shaanxi'?'on':'')+'" data-act="track-switch" data-v="shaanxi">陕西省考</button></div></div><div class="row" style="align-items:center;gap:8px;margin-top:8px"><span class="tiny muted" style="flex:none">申论卷种</span><div class="seg" style="flex:1;margin:0"><button class="'+(sp==='A'?'on':'')+'" data-act="sl-paper" data-v="A">A 省市级</button><button class="'+(sp==='B'?'on':'')+'" data-act="sl-paper" data-v="B">B 县乡</button><button class="'+(sp==='C'?'on':'')+'" data-act="sl-paper" data-v="C">C 执法</button></div></div><div class="tiny muted" style="margin-top:7px">切换只改题量 / 时长 / 目标线 / 申论练什么题型；卷库、错题、资料库全部共用，不会隐藏。目标线：行测 '+targetOfType('xingce')+' · 申论 '+targetOfType('shenlun')+'<br>当前申论（'+spc.en+'·'+spc.name+'）重心：'+spc.focus+'</div></div>';
 h+='<div class="seg" style="margin-bottom:10px"><button class="on" data-act="ana-mode" data-v="paper">📄 套卷</button><button data-act="ana-mode" data-v="practice">📘 练习册</button></div>';
 h+='<div class="seg" style="margin-bottom:10px">'+activeSubjects().map(function(s){return '<button class="'+(UI.anaType===s.key?'on':'')+'" data-act="ana-type" data-v="'+esc(s.key)+'">'+esc(s.name)+'</button>'}).join('')+'</div>';
 h+='<div class="chips"><button class="chip '+(UI.source==='全部'?'on':'')+'" data-act="ana-src" data-v="全部">全部</button>'+SOURCES.map(function(s){return '<button class="chip '+(UI.source===s?'on':'')+'" data-act="ana-src" data-v="'+s+'">'+s+'</button>'}).join('')+'</div>';
 h+=weaknessCard();
 h+=weakTaskCard();
 if(!list.length){document.getElementById('page-analysis').innerHTML=h+'<div class="card"><div class="empty">这个筛选下还没有套卷</div></div>';return}
 h+='<div class="card"><label>选择套卷</label><select id="sel-paper">'+list.map(function(x){return '<option value="'+x.id+'" '+(p&&x.id===p.id?'selected':'')+'>'+esc(x.name)+' · '+cnDate(x.date)+'</option>'}).join('')+'</select></div>';
 h+=postExamReview(p);
 if(subjectMode(p.type)==='mcq'){
  var tt=0,tc=0,tm=0,anaMods=subjectModules(p.type);anaMods.forEach(function(m){var d=(p.modules||{})[m.key]||{};if(d.total)tt+=d.total;if(d.correct!=null)tc+=d.correct;if(d.time!=null)tm+=d.time});
  h+='<div class="grid3" style="margin-bottom:10px"><div class="metric"><div class="l">分数</div><div class="v">'+fmtNum(p.score)+'</div></div><div class="metric"><div class="l">正确率</div><div class="v">'+fmtPct(pct(tc,tt))+'</div></div><div class="metric"><div class="l">用时</div><div class="v">'+(tm||'—')+'</div></div></div>';
  h+='<div class="card"><div class="head"><h2>模块对比</h2><span class="tiny muted">点模块看子板块</span></div>';
  var weak=[];
  anaMods.forEach(function(m){
   var d=(p.modules||{})[m.key]||{},r=pct(d.correct,d.total),gap=(d.time!=null&&d.planTime!=null)?d.time-d.planTime:null,rg=(r!=null&&d.planRate!=null)?r-d.planRate:null,open=!!UI.subAna[m.key];
   var color=(rg!=null&&rg<-.15)?'#E24B4A':(gap!=null&&gap>5)?'#BA7517':'#1D9E75';
   h+='<div style="margin-bottom:10px"><div class="mod-line"><button class="toggle" data-act="toggle-sub-ana" data-v="'+m.key+'">'+(m.subs.length?(open?'▾ ':'▸ '):'')+m.name+'</button><span style="font-weight:600">'+fmtPct(r)+'</span></div><div class="bar"><i style="width:'+Math.round((r||0)*100)+'%;background:'+color+'"></i></div><div class="tiny muted">用时 '+(d.time!=null?d.time:'—')+' / 计划 '+(d.planTime!=null?d.planTime:'—')+(gap!=null?'　<span style="color:'+(gap>5?'#A32D2D':'#0F6E56')+'">'+(gap>0?'+':'')+gap+' 分</span>':'')+'　正确率差 '+(rg!=null?(rg>0?'+':'')+Math.round(rg*100)+'pt':'—')+'</div>';
   if(open&&m.subs.length){h+='<div class="subbox">'+m.subs.map(function(s){var sd=d.subs&&d.subs[s.key]?d.subs[s.key]:{},sr=pct(sd.correct,sd.total);return '<div class="row" style="margin-bottom:5px"><span class="grow tiny">'+s.name+'</span><span class="tiny">'+fmtPct(sr)+'</span><span class="tiny muted">'+(sd.correct!=null?sd.correct:'—')+'/'+(sd.total||'—')+'　'+(sd.time!=null?sd.time:'—')+'分</span></div>'}).join('')+'</div>'}
   h+='</div>';
   var sev=Math.max(rg!=null?-rg*100:0,gap!=null?gap*2:0);if(sev>=10)weak.push({name:m.name,sev:sev});
  });
  h+='</div>';weak.sort(function(a,b){return b.sev-a.sev});
  if(weak.length)h+='<div class="note">短板提醒：优先回看 '+esc(weak.slice(0,3).map(function(x){return x.name}).join('、'))+'。</div>';
 }else{
  var sum=0,full=0,tm2=0,anaMods=subjectModules(p.type);anaMods.forEach(function(s){var d=(p.shenlun||{})[s.key]||{};if(d.score!=null)sum+=d.score;if(d.full!=null)full+=d.full;if(d.time!=null)tm2+=d.time});
  h+='<div class="grid3" style="margin-bottom:10px"><div class="metric"><div class="l">合计得分</div><div class="v">'+fmtNum(sum)+'</div></div><div class="metric"><div class="l">满分</div><div class="v">'+fmtNum(full,0)+'</div></div><div class="metric"><div class="l">用时</div><div class="v">'+(tm2||'—')+'</div></div></div><div class="card"><h2 style="margin-bottom:10px">五大题型</h2>';
  anaMods.forEach(function(s){var d=(p.shenlun||{})[s.key]||{},r=pct(d.score,d.full);h+='<div style="margin-bottom:10px"><div class="mod-line"><span>'+s.name+'</span><span style="font-weight:600">'+fmtNum(d.score)+' / '+fmtNum(d.full,0)+'　'+fmtPct(r)+'</span></div><div class="bar"><i style="width:'+Math.round((r||0)*100)+'%;background:'+(r!=null&&r<.6?'#BA7517':'#1D9E75')+'"></i></div><div class="tiny muted">用时 '+(d.time!=null?d.time:'—')+' 分钟</div></div>'});
  h+='</div>';
 }
 if(ST.mistakes.length){
  var big={},sub={};
  ST.mistakes.forEach(function(m){
   var rs=reasonsOf(m);if(!rs.length)rs=[{category:'未分类',reasonCode:''}];
   rs.forEach(function(r){
    var cat=r.category||'未分类',code=r.reasonCode||'';
    if(!big[cat])big[cat]={};big[cat][m.id]=1;
    var sk=code||cat+'|未细分';if(!sub[sk])sub[sk]={};sub[sk][m.id]=1;
   });
  });
  var keys=Object.keys(big).sort(function(a,b){var ia=CATS.indexOf(a),ib=CATS.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)});
  var rh='<div class="card"><h2 style="margin-bottom:4px">错因分布 · 全部错题</h2><div class="tiny muted" style="margin-bottom:9px">按一级错因归类，下面列出各细分错因的错题数</div>';
  keys.forEach(function(k,i){
   var n=Object.keys(big[k]).length,ci=CATS.indexOf(k),pre=ci>=0?String(ci+1)+'.':'';
   rh+='<div style="margin-bottom:'+(i<keys.length-1?9:0)+'px"><div class="row"><span class="grow small" style="font-weight:600">'+esc(k.replace(/（.*/,''))+'</span><span class="pill gray">'+n+' 题</span></div>';
   var codes=Object.keys(sub).filter(function(c){return c.indexOf(k+'|')===0||(pre&&c.indexOf(pre)===0)});
   codes.sort(function(a,b){var ia=DICT.findIndex(function(d){return d[0]===a}),ib=DICT.findIndex(function(d){return d[0]===b});return (ia<0?99:ia)-(ib<0?99:ib)});
   codes.forEach(function(code){
    var d=DICT.find(function(x){return x[0]===code});
    var nm=code.indexOf('|')>=0?'未细分':(d?(code+' '+d[1]):code),cn=Object.keys(sub[code]).length;
    rh+='<div class="row" style="margin:3px 0 0 16px"><span class="grow tiny muted">'+esc(nm)+'</span><span class="tiny muted">'+cn+' 题</span></div>';
   });
   rh+='</div>';
  });
  h+=rh+'</div>';
 }
 h+=trendCard(list);
 document.getElementById('page-analysis').innerHTML=h;
}

function mindSVG(m){
 var y=[30,82,134,186,238],hist=(m.rounds||[]).slice(-5).reverse(),cols=['#1D9E75','#BA7517','#185FA5','#A32D2D','#888780'];
 var s='<svg class="mind" viewBox="0 0 290 272">';
 y.forEach(function(v){s+='<path d="M82 136 Q125 136 168 '+(v+17)+'" fill="none" stroke="#D3D1C7" stroke-width="1.5"/>'});
 s+='<rect x="6" y="116" width="76" height="40" rx="12" fill="#E1F5EE" stroke="#1D9E75" stroke-width="1"/><text x="44" y="133" text-anchor="middle" font-size="12" fill="#0F6E56">'+esc((m.module||'错题').slice(0,5))+'</text><text x="44" y="147" text-anchor="middle" font-size="10" fill="#0F6E56">第'+esc(m.qNo||'—')+'题</text>';
 if(!hist.length){s+='<rect x="168" y="116" width="114" height="34" rx="10" fill="#FAEEDA" stroke="#E8C88E"/><text x="178" y="137" font-size="11" fill="#633806">还没复盘过</text>'}
 hist.forEach(function(r,i){
  var bg=r.status==='过关'?'#E1F5EE':(r.status==='半掌握'?'#FAEEDA':'#FCEBEB');
  s+='<rect x="168" y="'+y[i]+'" width="114" height="34" rx="10" fill="'+bg+'" stroke="#E4E4DD" stroke-width="1"/>';
  s+='<circle cx="180" cy="'+(y[i]+17)+'" r="4" fill="'+cols[i]+'"/>';
  s+='<text x="190" y="'+(y[i]+14)+'" font-size="11" fill="#2C2C2A">第'+(hist.length-i)+'次 · '+cnDate(r.date)+'</text>';
  var rl=r.rating==='again'?'不会做':r.rating==='hard'?'会但做错':r.rating==='good'?'会了':(r.rating||'过关');
  s+='<text x="190" y="'+(y[i]+27)+'" font-size="10" fill="#5F5E5A">'+esc(rl)+' · 下次 '+esc(r.interval||1)+' 天</text>';
 });
 return s+'</svg>';
}
function pdfImportSheet(){
 UI.pdfImp={qDoc:null,aDoc:null,qBoxes:{},aBoxes:{},qPage:1,aPage:1,module:'言语理解',startNo:1,qName:'题目PDF',aName:'答案PDF'};
 showSheet('<h2>PDF 框选录入</h2><div class="note">分别上传题目 PDF 和答案 PDF，在页面上框选题目与解析，按题号配对后批量入库。</div><div class="grid2" style="margin-top:12px;"><div class="field"><label>题目 PDF</label><input type="file" id="pdf-q-file" accept="application/pdf"></div><div class="field"><label>答案 PDF</label><input type="file" id="pdf-a-file" accept="application/pdf"></div></div><div class="grid2"><div class="field"><label>模块</label><select id="pdf-module">'+XC.map(function(m){return '<option>'+m.name+'</option>'}).join('')+'</select></div><div class="field"><label>起始题号</label><input id="pdf-start" type="number" value="1"></div></div><div id="pdf-status" class="tiny muted" style="margin-bottom:8px;">上传后显示页面</div><div class="grid2"><div><div class="tiny muted" style="margin-bottom:4px;">题目 PDF</div><div class="row" style="margin-bottom:4px;"><button class="btn sm" data-act="pdf-page" data-which="q" data-d="-1">上一页</button><span id="pdf-q-page" class="tiny">1</span><button class="btn sm" data-act="pdf-page" data-which="q" data-d="1">下一页</button></div><div style="position:relative;"><canvas id="pdf-base-q" style="width:100%;display:block;"></canvas><canvas id="pdf-over-q" style="width:100%;position:absolute;left:0;top:0;touch-action:none;"></canvas></div></div><div><div class="tiny muted" style="margin-bottom:4px;">答案 PDF</div><div class="row" style="margin-bottom:4px;"><button class="btn sm" data-act="pdf-page" data-which="a" data-d="-1">上一页</button><span id="pdf-a-page" class="tiny">1</span><button class="btn sm" data-act="pdf-page" data-which="a" data-d="1">下一页</button></div><div style="position:relative;"><canvas id="pdf-base-a" style="width:100%;display:block;"></canvas><canvas id="pdf-over-a" style="width:100%;position:absolute;left:0;top:0;touch-action:none;"></canvas></div></div></div><div id="pdf-box-list" class="tiny muted" style="margin:10px 0;">还没框选</div><button class="btn primary wide" data-act="pdf-generate">生成错题并入库</button>');
 if(!window.pdfjsLib){document.getElementById('pdf-status').textContent='PDF 组件未加载';return}
 pdfjsLib.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.js',location.href).href;
 ['q','a'].forEach(function(w){
  document.getElementById('pdf-'+w+'-file').addEventListener('change',function(e){
   var f=e.target.files[0];if(!f)return;var st=document.getElementById('pdf-status');st.textContent='正在读取'+(w==='q'?'题目':'答案')+' PDF…';
   f.arrayBuffer().then(function(ab){return pdfjsLib.getDocument({data:ab}).promise}).then(function(doc){UI.pdfImp[w+'Doc']=doc;UI.pdfImp[w+'Name']=f.name;st.textContent='PDF 已就绪，可框选';renderPdfSide(w,1)}).catch(function(err){st.textContent='PDF 读取失败：'+(err&&err.message||'')})
  });
 });
}
function renderPdfSide(which,pageNum){
 var imp=UI.pdfImp,doc=imp[which+'Doc'];if(!doc)return;
 pageNum=Math.max(1,Math.min(doc.numPages,pageNum));imp[which+'Page']=pageNum;
 var el=document.getElementById('pdf-'+which+'-page');if(el)el.textContent=pageNum+' / '+doc.numPages;
 doc.getPage(pageNum).then(function(page){
  var base=document.getElementById('pdf-base-'+which),vp0=page.getViewport({scale:1}),scale=Math.min(1.5,340/vp0.width),vp=page.getViewport({scale:scale});
  base.width=Math.round(vp.width);base.height=Math.round(vp.height);base.style.height='auto';
  page.render({canvasContext:base.getContext('2d'),viewport:vp}).then(function(){setupPdfOverlay(which,base)});
 });
}
function setupPdfOverlay(which,base){
 var ov=document.getElementById('pdf-over-'+which);if(!ov)return;
 ov.width=base.width;ov.height=base.height;ov.style.height='auto';var ctx=ov.getContext('2d'),imp=UI.pdfImp,key=which+'Boxes',boxes=imp[key][imp[which+'Page']]||(imp[key][imp[which+'Page']]=[]),drag=null;
 function draw(){ctx.clearRect(0,0,ov.width,ov.height);boxes.forEach(function(b,i){ctx.strokeStyle='#0F6E56';ctx.lineWidth=2;ctx.strokeRect(b.x,b.y,b.w,b.h);ctx.fillStyle='#0F6E56';ctx.font='12px sans-serif';ctx.fillText(String(i+1),b.x+3,b.y+14)});updatePdfBoxList()}
 function pt(e){var r=ov.getBoundingClientRect();return {x:(e.clientX-r.left)*ov.width/r.width,y:(e.clientY-r.top)*ov.height/r.height}}
 ov.onpointerdown=function(e){drag=pt(e);boxes.push({page:imp[which+'Page'],x:drag.x,y:drag.y,w:1,h:1});draw();try{ov.setPointerCapture(e.pointerId)}catch(err){}};
 ov.onpointermove=function(e){if(!drag)return;var q=pt(e),b=boxes[boxes.length-1];b.x=Math.min(drag.x,q.x);b.y=Math.min(drag.y,q.y);b.w=Math.abs(q.x-drag.x);b.h=Math.abs(q.y-drag.y);draw()};
 ov.onpointerup=function(){drag=null};draw();
}
function updatePdfBoxList(){
 var imp=UI.pdfImp,qn=0,an=0;
 Object.keys(imp.qBoxes).forEach(function(k){qn+=imp.qBoxes[k].length});Object.keys(imp.aBoxes).forEach(function(k){an+=imp.aBoxes[k].length});
 var el=document.getElementById('pdf-box-list');if(el)el.textContent='已框选：题目 '+qn+' 块 · 答案 '+an+' 块'+(qn!==an?'（数量不一致，将按题号配对，缺少解析留空）':'');
}
function pdfAllBoxes(which){var imp=UI.pdfImp,out=[];Object.keys(imp[which+'Boxes']).sort(function(a,b){return a-b}).forEach(function(pg){imp[which+'Boxes'][pg].forEach(function(b){out.push(Object.assign({},b,{page:parseInt(pg,10)}))})});return out}
function renderPdfCrop(doc,pageNum,box,scale){
 return doc.getPage(pageNum).then(function(page){var vp0=page.getViewport({scale:1}),s=Math.min(1.5,340/vp0.width),vp=page.getViewport({scale:s}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);return page.render({canvasContext:c.getContext('2d'),viewport:vp}).then(function(){var out=document.createElement('canvas'),sx=Math.round(box.x*s/scale),sy=Math.round(box.y*s/scale),sw=Math.max(1,Math.round(box.w*s/scale)),sh=Math.max(1,Math.round(box.h*s/scale));out.width=sw;out.height=sh;out.getContext('2d').drawImage(c,sx,sy,sw,sh,0,0,sw,sh);return out.toDataURL('image/jpeg',.85)})});
}
function pdfGenerate(){
 var imp=UI.pdfImp,qs=pdfAllBoxes('q'),as=pdfAllBoxes('a');if(!qs.length){toast('请先框选题目');return}
 var module=document.getElementById('pdf-module').value,start=num(document.getElementById('pdf-start').value)||1;
 var jobs=qs.map(function(qb,i){var ab=as[i]||null;return Promise.all([renderPdfCrop(imp.qDoc,qb.page,qb,Math.min(1.5,340/imp.qDoc.getPage(1).then?1:1)),ab?renderPdfCrop(imp.aDoc,ab.page,ab,Math.min(1.5,340/imp.aDoc.getPage(1).then?1:1)):Promise.resolve('')]).then(function(r){var id=uid(),qNo=String(start+i),m={id:id,examType:'xingce',sourceType:'PDF 导入',sourceName:imp.qName,sourceDetail:'PDF 第'+qb.page+'页',module:module,subModule:'',qNo:qNo,content:'（PDF 框选题）',answer:'（见解析图）',answerImgId:r[1]?'ans-'+id:'',category:'',reasonCode:'',reasonDetail:'',fixMethod:'',concrete:'',baseDate:today(),due:today(),srs:{due:today(),interval:0,reps:0,lapses:0},rounds:[],imgId:'img-'+id,review5:{},createdAt:Date.now()};return idbPut(m.imgId,r[0]).then(function(){return idbPut(m.answerImgId,r[1])}).then(function(){ST.mistakes.push(m)})})});
 Promise.all(jobs).then(function(){save();hideSheet();toast('已生成 '+qs.length+' 道错题');go('mistakes')}).catch(function(err){toast('生成失败：'+(err&&err.message||''))});
}
function packImportSheet(){
 var inp=document.createElement('input');inp.type='file';inp.accept='.json,.txt,application/json';inp.style.display='none';
 document.body.appendChild(inp);
 inp.addEventListener('change',function(){
  var f=inp.files[0];if(!f)return;var r=new FileReader();
  r.onload=function(){var pack;try{pack=JSON.parse(r.result)}catch(err){toast('文件解析失败');return}
   var items=pack&&pack.items;if(!items||!items.length){toast('框选包里没有条目');return}
   UI.incomingNotes=(pack.notes&&pack.notes.length)?pack.notes:null;
   toast('正在导入 '+items.length+' 道题…');
   applyPack(items,pack.stems||null,pack.stem||null);
  };
  r.readAsText(f);
 });
 inp.click();
}
/* 导出到电脑时把本机图片标记换成自带 dataURL 的 〔图D:...〕 */
function packAnswerWithImages(ans){
 var s=String(ans||''),keys=[];
 s=s.replace(/〔图:([^〕]+)〕/g,function(m,tok){var k=imKey(tok);if(keys.indexOf(k)<0)keys.push(k);return m});
 if(!keys.length)return Promise.resolve(s);
 return Promise.all(keys.map(function(k){return idbGet(k).catch(function(){return ''})})).then(function(vals){
  return s.replace(/〔图:([^〕]+)〕/g,function(m,tok){var k=imKey(tok),i=keys.indexOf(k),v=vals[i],w=imWidth(tok);return v?'〔图D:'+v+(w?'|'+w:'')+'〕':m});
 });
}
/* 电脑端导出的解析内嵌图用 〔图D:dataURL〕 携带，导入时落回本机图库并换成本地标记 */
function packInlineImgs(ans){var jobs=[],out=String(ans||'').replace(/〔图D:([^〕]+)〕/g,function(m,d){var k='ansi-'+uid(),w=imWidth(d);jobs.push(idbPut(k,imKey(d)).catch(function(){}));return '〔图:'+k+(w?'|'+w:'')+'〕'});return{answer:out,jobs:jobs}}
/* v186：共用题干分组导入。stems=[{id,label,img}] 每组各存一张图；每个条目按 it.stemId 只挂本组那张。
   兼容 v3 旧包的单例 stem（第三参数）：无 stems 时退回所有题共用一张。 */
function applyPack(items,stems,legacyStem){
 var stemKeys={},stemLabels={},stemPutJobs=[];
 (Array.isArray(stems)?stems:(stems?[stems]:[])).forEach(function(g){
  var img=(g&&g.img)||'';if(!img||String(img).indexOf('data:')!==0)return;
  var sid='stem-'+uid();stemKeys[g.id||'']=sid;stemLabels[sid]=(g.label||'');stemPutJobs.push(idbPut(sid,img).catch(function(){}));
 });
 /* v3 兜底：没有 stems 但有单例 stem */
 var legacyId='',legacyImg=(legacyStem&&legacyStem.img)||'';
 if(!stemPutJobs.length&&legacyImg&&String(legacyImg).indexOf('data:')===0){
  legacyId='stem-'+uid();stemLabels[legacyId]=(legacyStem.label||'');stemPutJobs.push(idbPut(legacyId,legacyImg).catch(function(){}));
 }
 function stemFor(it){var k=it&&it.stemId?(stemKeys[it.stemId]||''):legacyId;return{id:k,label:k?(stemLabels[k]||''):''}}
 Promise.all(items.map(function(it){
    var id=uid(),img=it.img||'',aimg=it.answerImg||'',converted=packInlineImgs(it.answer),sk=stemFor(it);
    var rs=(Array.isArray(it.reasons)&&it.reasons.length?it.reasons:[{category:it.category||'',reasonCode:it.reasonCode||'',reasonDetail:it.reasonDetail||'',fixMethod:it.fixMethod||'',concrete:it.concrete||''}]).map(function(r){return{category:r.category||'',reasonCode:r.reasonCode||'',reasonDetail:r.reasonDetail||'',fixMethod:r.fixMethod||'',concrete:r.concrete||''}}),rp=rs[0]||{};
    var paper=(ST.papers||[]).find(function(p){return p&&p.name&&p.name===(it.sourceName||'')});
    var m={id:id,examType:'xingce',sourceType:it.sourceType||'PDF 导入',sourceName:it.sourceName||'',sourceDetail:it.sourceDetail||'',module:it.module||'言语理解',subModule:it.subModule||'',qNo:it.qNo||'',freq:it.freq||'',difficulty:it.difficulty||'',content:it.content||'',ocrText:it.ocrText||'',ocrAnswer:it.ocrAnswer||'',answer:converted.answer,category:rp.category||'',reasonCode:rp.reasonCode||'',reasonDetail:rp.reasonDetail||'',fixMethod:rp.fixMethod||'',concrete:rp.concrete||'',reasons:rs,paperId:paper?paper.id:'',baseDate:paper?paper.date:today(),due:today(),srs:{due:today(),interval:0,reps:0,lapses:0},rounds:[],imgId:img?'img-'+id:'',answerImgId:aimg?'ans-'+id:'',stemImgId:sk.id,stemLabel:sk.label,review5:{},createdAt:Date.now()};
    var p1=img?idbPut(m.imgId,img):Promise.resolve(),p2=aimg?idbPut(m.answerImgId,aimg):Promise.resolve();
    return Promise.all(converted.jobs.concat([p1,p2])).catch(function(){}).then(function(){ST.mistakes.push(m);return m}).then(function(mm){
     (it.noteTerms||[]).forEach(function(t){
      var key=String(t==null?'':t).trim().replace(/[：:。.\s]+$/g,'').replace(/\s+/g,' ');
      if(!key)return;
      var n=(ST.notes||[]).find(function(x){var xt=String((x&&x.term)||'').trim().replace(/[：:。.\s]+$/g,'').replace(/\s+/g,' ');return xt===key});
      var fromPack=(UI.incomingNotes||[]).find(function(x){var xt=String((x&&x.term)||'').trim().replace(/[：:。.\s]+$/g,'').replace(/\s+/g,' ');return xt===key});
      if(!n){n=Object.assign({id:uid(),term:key,module:mm.module||'言语理解',links:[],srs:{due:today(),interval:0,reps:0,lapses:0},rounds:[],createdAt:Date.now()},fromPack||{});ST.notes.push(n)}
      else if(fromPack){Object.keys(fromPack).forEach(function(k){if(['id','links','srs','rounds','createdAt'].indexOf(k)<0)n[k]=fromPack[k]})}
      n.links=n.links||[];
      if(!n.links.some(function(l){return l&&l.type==='mistake'&&l.id===mm.id}))n.links.push({type:'mistake',id:mm.id});
     });
    });
   })).then(function(){return Promise.all(stemPutJobs)}).then(function(){UI.incomingNotes=null;save();hideSheet();toast('已导入 '+items.length+' 道错题'+(stemPutJobs.length?'（含 '+stemPutJobs.length+' 组共用题干）':''));go('mistakes')});}
/* v163 考频/难度小标签：有值才显示，颜色柔和低饱和 */
function fdTags(o){
 o=o||{};var h='';
 if(o.freq)h+='<span class="pill" style="background:#EAE4F8;color:#5B4BA8;font-size:10px">考频 '+esc(o.freq)+'</span> ';
 if(o.difficulty)h+='<span class="pill" style="background:#E3F1EA;color:#39705A;font-size:10px">难度 '+esc(o.difficulty)+'</span>';
 return h;
}
function sourceOfMistake(m){
 var s=String((m&&m.sourceName)||'').trim();
 if(!s)return '未标来源';
 // 来源名被误填成整段题目正文（很长/带大量标点）时，不当作分组名，归到「未标来源」，原数据不动
 if(s.length>30||(/[，。；：、]/.test(s)&&s.length>16))return '未标来源';
 return s;
}
function groupByModule(list){
 var map={},out=[];
 list.forEach(function(m){var name=String((m&&m.module)||'').trim()||'未分模块';if(!map[name]){map[name]={name:name,items:[]};out.push(map[name])}map[name].items.push(m)});
 out.sort(function(a,b){return b.items.length-a.items.length||a.name.localeCompare(b.name)});
 return out;
}
/* 第三级：细分模块。只有该模块下确实有条目填了 subModule 才细分；没填的归到「未分细分」，避免漏项 */
function groupBySubModule(list){
 var map={},out=[],has=false;
 list.forEach(function(m){var sb=String((m&&m.subModule)||'').trim();if(sb)has=true;var name=sb||'未分细分';if(!map[name]){map[name]={name:name,items:[]};out.push(map[name])}map[name].items.push(m)});
 if(!has)return null;
 out.sort(function(a,b){return (a.name==='未分细分'?1:0)-(b.name==='未分细分'?1:0)||b.items.length-a.items.length||a.name.localeCompare(b.name)});
 return out;
}
function sourceOfNote(n){
 // 批量设来源写入的显式来源优先；否则从关联的错题 / 网课推断
 var own=String((n&&n.sourceName)||'').trim();if(own)return own;
 var lk=(n&&n.links)||[];
 for(var i=0;i<lk.length;i++){
  var l=lk[i];if(!l||!l.id)continue;
  if(l.type==='mistake'){var m=(ST.mistakes||[]).find(function(x){return x.id===l.id});if(m&&m.sourceName)return String(m.sourceName).trim()}
  if(l.type==='course'){var c=(ST.courses||[]).find(function(x){return x.id===l.id});if(c&&c.name)return String(c.name).trim()}
 }
 return '未标来源';
}
function groupBySource(list){
 var map={},out=[];
 list.forEach(function(x){
  var name=x.__grp||sourceOfMistake(x);
  if(!map[name]){map[name]={name:name,items:[]};out.push(map[name])}
  map[name].items.push(x);
 });
 out.sort(function(a,b){return b.items.length-a.items.length||a.name.localeCompare(b.name)});
 return out;
}
/* 多选批量转移来源：任意勾选若干条目（可跨来源组），统一改到指定来源 */
function batchToggleMode(scope){
 UI.batchMode=(UI.batchMode===scope?false:scope);UI.batchSel={};
 (scope==='mistake'?renderMistakes:renderNotes)();
}
function batchPick(scope,id){
 if(!UI.batchSel[scope])UI.batchSel[scope]={};
 var set=UI.batchSel[scope];if(set[id])delete set[id];else set[id]=true;
 (scope==='mistake'?renderMistakes:renderNotes)();
}
function batchSelectAll(scope){
 var set=UI.batchSel[scope]||{};
 (UI.batchVisible[scope]||[]).forEach(function(id){set[id]=true});
 UI.batchSel[scope]=set;
 (scope==='mistake'?renderMistakes:renderNotes)();
}
function batchClearSel(scope){UI.batchSel[scope]={};(scope==='mistake'?renderMistakes:renderNotes)()}
/* v179：按书名整本勾选——不受当前来源筛选/搜索限制，按 sourceName 收集该书所有错题 */
function bookNameList(){
 var out=[];
 (ST.mistakes||[]).forEach(function(m){var n=String((m&&m.sourceName)||'').trim();if(n&&out.indexOf(n)<0)out.push(n)});
 return out.sort(function(a,b){return a.localeCompare(b,'zh')});
}
function batchBookSheet(scope){
 var names=bookNameList();
 if(!names.length){toast('还没有带书名的错题，先给错题填「来源名称」');return}
 var h='<h2>全选一本书</h2><div class="note" style="margin-bottom:10px">选中某本书后，会把这本书名下的<b>全部错题</b>一次性勾上，不受当前筛选和搜索影响。可继续叠加勾选别的书。</div>';
 names.forEach(function(n){
  var cnt=(ST.mistakes||[]).filter(function(m){return String((m&&m.sourceName)||'').trim()===n}).length;
  h+='<button class="btn wide" style="margin-bottom:6px;justify-content:space-between" data-act="batch-select-book" data-name="'+esc(n)+'"><span>'+esc(n)+'</span><span class="pill gray">'+cnt+' 道</span></button>';
 });
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:8px">取消</button>';
 showSheet(h);
}
function batchSelectBook(name){
 var n=String(name||'');if(!n)return;
 var set=UI.batchSel.mistake||{},added=0;
 (ST.mistakes||[]).forEach(function(m){if(String((m&&m.sourceName)||'').trim()===n&&!set[m.id]){set[m.id]=true;added++}});
 UI.batchSel.mistake=set;hideSheet();renderMistakes();
 toast('已选中「'+n+'」共 '+added+' 道'+(added?'（累加到已选）':''));
}
function batchSelectedList(scope){
 var set=UI.batchSel[scope]||{},ids=Object.keys(set).filter(function(k){return set[k]});
 var src=scope==='mistake'?ST.mistakes:ST.notes;
 return ids.map(function(id){return src.find(function(x){return x.id===id})}).filter(Boolean);
}
function batchMoveSheet(scope){
 var list=batchSelectedList(scope),isM=scope==='mistake';
 if(!list.length){toast('请先勾选要移动的'+(isM?'错题':'知识点'));return}
 UI.batchMoveScope=scope;
 var srcs=[];
 list.forEach(function(x){var s=isM?sourceOfMistake(x):sourceOfNote(x);if(s&&s!=='未标来源'&&srcs.indexOf(s)<0)srcs.push(s)});
 ST.papers.forEach(function(p){if(p.name&&srcs.indexOf(p.name)<0)srcs.push(p.name)});
 var srcOpts='';srcs.forEach(function(n){srcOpts+='<option value="'+esc(n)+'">'+esc(n)+'</option>'});
 var mods=moduleNames(true).concat(moduleNames(false));
 var firstMod=(list[0]&&list[0].module)||'';
 var modOpts='<option value="">模块不变</option>'+mods.map(function(m){return '<option value="'+esc(m)+'"'+(m===firstMod?' selected':'')+'>'+esc(m)+'</option>'}).join('');
 var subOpts='<option value="">细分不变</option>';
 var h='<h2>批量移动 / 转模块</h2><div class="note teal" style="margin-bottom:10px">已勾选 <b>'+list.length+'</b> '+(isM?'道错题':'条知识点')+'。可只改来源、只改模块，或两者一起改（把某本书的一个模块移到另一本书的另一个模块）。留空的项保持不变。</div>';
 h+='<div class="field"><label>目标来源 / 书名（留空=不改来源）</label><input id="bs-name" list="bs-src-list" placeholder="如：超格行测套卷二，留空则不改"><datalist id="bs-src-list">'+srcOpts+'</datalist></div>';
 if(isM){
  h+='<div class="grid2" style="margin-top:8px"><div class="field"><label>目标模块</label><select id="bs-module" onchange="batchMoveSubOpts()">'+modOpts+'</select></div>'
   +'<div class="field"><label>目标细分</label><select id="bs-sub">'+subOpts+'</select><input id="bs-sub-custom" placeholder="或自定义细分（留空=不变）" style="margin-top:5px"></div></div>';
  h+='<div class="tiny muted" style="margin:6px 0 12px">常见用法：先把要动的题勾上（可用「按模块全选」），这里选目标书名 + 目标模块 + 细分，确认后一次性归档到新位置。</div>';
 }else{
  h+='<div class="tiny muted" style="margin:6px 0 12px">只改来源名称，其它内容不动；移完这些条目会归到新来源下。</div>';
 }
 h+='<button class="btn primary wide" data-act="batch-source-save">确认移动这 '+list.length+' '+(isM?'道':'条')+'</button>';
 showSheet(h);
 if(isM)batchMoveSubOpts();
}
/* 模块下拉变化时，刷新「细分」可选项（含该模块 XC 预设细分 + 这些题已有的细分） */
function batchMoveSubOpts(){
 var ms=document.getElementById('bs-module'),ss=document.getElementById('bs-sub');if(!ms||!ss)return;
 var mod=String(ms.value||''),opts='<option value="">细分不变</option>',seen={};
 var presets=subNames(true,mod).concat(subNames(false,mod));
 (ST.mistakes||[]).forEach(function(m){if(mod&&String(m.module||'')===mod&&m.subModule&&seen[m.subModule]!==1){presets.push(m.subModule)}});
 presets.forEach(function(s){if(!s||seen[s])return;seen[s]=1;opts+='<option value="'+esc(s)+'">'+esc(s)+'</option>'});
 ss.innerHTML=opts;
}
function batchSourceSave(){
 var name=String((document.getElementById('bs-name')||{}).value||'').trim();
 var modEl=document.getElementById('bs-module'),subEl=document.getElementById('bs-sub');
 var mod=modEl?String(modEl.value||'').trim():'';
 var sub=subEl?String(subEl.value||'').trim():'';
 var subCustom=String((document.getElementById('bs-sub-custom')||{}).value||'').trim();
 if(subCustom)sub=subCustom;
 if(!name&&!mod&&!sub){toast('请至少填目标来源或目标模块');return}
 if(name==='未标来源'){toast('来源名不能是「未标来源」');return}
 var scope=UI.batchMoveScope||UI.batchMode||'mistake',list=batchSelectedList(scope),n=0;
 list.forEach(function(x){
  if(name){x.sourceName=name;if(scope==='mistake'&&!x.sourceType)x.sourceType='自由来源'}
  if(mod)x.module=mod;
  if(sub)x.subModule=sub;
  n++;
 });
 UI.batchSel[scope]={};UI.batchMoveScope=null;UI.batchMode=false;UI.foldGroups={}; /* v256：移动后清折叠，避免旧折叠键让新分组内容消失 */ save();hideSheet();
 var parts=[];if(name)parts.push('「'+name+'」');if(mod)parts.push(parts.length?'模块 '+mod:'模块「'+mod+'」');if(sub)parts.push('细分「'+sub+'」');
 toast('已把 '+n+' '+(scope==='mistake'?'道错题':'条知识点')+'移到 '+parts.join(' · '));
 (scope==='mistake'?renderMistakes:renderNotes)();
}
/* 按模块整块勾选：列出所有模块（含细分），点一个把它名下全部错题勾上，方便批量转模块 */
function batchModuleSheet(){
 var mods=groupByModule(ST.mistakes||[]);
 if(!mods.length){toast('还没有错题');return}
 var h='<h2>按模块全选</h2><div class="note" style="margin-bottom:10px">点某个模块，把它名下<b>全部错题</b>一次勾上（可叠加），再到批量栏点「移到来源 / 转模块」统一归档。</div>';
 mods.forEach(function(g){
  h+='<button class="btn wide" style="margin-bottom:6px;justify-content:space-between" data-act="batch-select-module" data-name="'+esc(g.name)+'"><span>'+esc(g.name)+(g.items[0]&&g.items[0].subModule?' · '+esc(g.items[0].subModule):'')+'</span><span class="pill gray">'+g.items.length+' 道</span></button>';
 });
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:8px">完成</button>';
 showSheet(h);
}
function batchSelectModule(name){
 var n=String(name||'');if(!n)return;
 var set=UI.batchSel.mistake||{},added=0;
 (ST.mistakes||[]).forEach(function(m){if(String((m&&m.module)||'').trim()===n&&!set[m.id]){set[m.id]=true;added++}});
 UI.batchSel.mistake=set;renderMistakes();
 toast('已选中模块「'+n+'」共 '+added+' 道（累加到已选，点「完成」返回）');
}
/* v162-12：多选批量复盘——把勾选的错题一起设为今天到期，送进背诵复习 */
/* v252：多选批量复盘——勾选的错题/知识点设为今天到期，并在背诵页优先推这批，
   不被旧逾期的资料分析等题按 reciteScore 挤掉；点「全选本书」即可整本背诵。 */
function batchRecite(scope){
 scope=scope||'mistake';
 var list=batchSelectedList(scope);
 if(!list.length){toast('请先勾选要复盘的'+(scope==='mistake'?'错题':'知识点'));return}
 var ids=[],names={};
 list.forEach(function(m){
  m.srs=m.srs||{due:today(),interval:0,reps:0,lapses:0};m.srs.due=today();m.due=today();
  ids.push(m.id);if(m.sourceName)names[m.sourceName]=1;
 });
 UI.batchSel[scope]={};UI.batchMode=false;
 var nm=Object.keys(names);
 ST.batchFocus={date:today(),scope:scope,ids:ids,total:ids.length,name:nm.length===1?nm[0]:('已选 '+ids.length+' 项')};
 var km=ST.milestones.find(function(x){return msKind(x)===scope})||ST.milestones.find(function(x){return msKind(x)==='mixed'})||ST.milestones[0];
 if(km)UI.reciteMs=km.id;
 UI.reciteIdx=0;UI.reciteShow=false;UI.reciteBack=null;UI.reciteKey='';
 save();hideSheet();
 toast('已锁定这 '+ids.length+' 项'+(scope==='mistake'?'原题':'内容')+'，背诵页只推这批，不换成闪卡');go('recite');
}
function batchBarHTML(scope){
 var list=batchSelectedList(scope),n=list.length,isM=scope==='mistake';
 return '<div class="batchbar"><div class="row" style="align-items:center;gap:6px;flex-wrap:wrap">'
  +'<button class="btn sm" data-act="batch-all" data-scope="'+scope+'">全选当前</button>'
  +(isM?'<button class="btn sm" data-act="batch-book" data-scope="'+scope+'">全选本书</button>':'')
  +(isM?'<button class="btn sm" data-act="batch-module" data-scope="'+scope+'">按模块全选</button>':'')
  +'<button class="btn sm" data-act="batch-clear" data-scope="'+scope+'">清空选择</button>'
  +'<span class="small muted">已选 <b style="color:var(--teal)">'+n+'</b> '+(isM?'道':'条')+'</span>'
  +'<span style="flex:1"></span>'
  +'<button class="btn sm primary" data-act="batch-move" data-scope="'+scope+'"'+(n?'':' disabled')+'>移到来源/转模块</button>'
  +'<button class="btn sm" data-act="batch-recite" data-scope="'+scope+'"'+(n?'':' disabled')+'>批量复盘</button>'
  +'<button class="btn sm" data-act="batch-mode" data-scope="'+scope+'">退出</button>'
  +'</div></div>';
}
function batchPickBox(scope,id){
 var set=UI.batchSel[scope]||{},on=!!set[id];
 return '<span class="check batchpick '+(on?'on':'')+'" data-act="batch-pick" data-scope="'+scope+'" data-id="'+esc(id)+'" title="点一下选中/取消">'+(on?'✓':'')+'</span>';
}
/* ===== v122 错题来源管理：4 类可增删改名，旧名错题自动跟随 ===== */
function srcTypesSheet(){
 var h='<h2>管理错题来源</h2><div class="note">现在是 4 类：套卷 / 习题册 / APP 刷题 / 自由来。可改名、增删、排序；改名后原来标这个来源的错题会自动跟着改。</div><div class="card tight">';
 srcTypes().forEach(function(s,i){h+='<div class="row" style="padding:7px 0;border-top:.5px solid #EFEFE9;"><span class="pill gray">'+(i+1)+'</span><input data-src-edit="'+i+'" value="'+esc(s)+'" style="flex:1;margin:0 6px"><button class="btn sm danger" data-act="src-del" data-v="'+i+'">删</button></div>'});
 h+='</div><div class="field" style="margin-top:12px"><label>新增来源</label><input id="src-new" placeholder="如：模考 AP P"></div><button class="btn wide" data-act="src-add">＋ 添加来源</button><button class="btn primary wide" data-act="src-save" style="margin-top:12px">保存（含改名）</button>';
 showSheet(h);
}
function mistakeDupKey(m){var c=String(m&&m.content||'').trim().slice(0,60);if(!c)return '';return c+'|'+String(m&&m.qNo||'')+'|'+String(m&&m.module||'')}
function mistakeDupMap(){var mp={};ST.mistakes.forEach(function(m){var k=mistakeDupKey(m);if(!k)return;mp[k]=(mp[k]||0)+1});return mp}
function renderMistakes(){
 var h='<div class="head"><h1>错题本</h1><div><button class="btn sm" data-act="batch-mode" data-scope="mistake">'+(UI.batchMode==='mistake'?'退出多选':'批量移动来源')+'</button> <button class="btn sm" data-act="export-sheet">导出</button> <button class="btn sm" data-act="ms-new" data-type="mistake">里程碑</button> <button class="btn sm" data-act="pack-import">导入框选包</button> <button class="btn sm" data-act="pdf-import-sheet">PDF 框选</button> <button class="btn primary sm" data-act="new-mistake">+ 记一道</button></div></div>';
 h+='<div class="chips"><button class="chip '+(UI.mistakeFilter==='全部'?'on':'')+'" data-act="mistake-filter" data-v="全部">全部来源</button>'+allSourceTypes().map(function(s){return '<button class="chip '+(UI.mistakeFilter===s?'on':'')+'" data-act="mistake-filter" data-v="'+esc(s)+'">'+esc(s)+'</button>'}).join('')+'<button class="chip" data-act="src-types-sheet">＋ 管理来源</button></div>';
 h+=searchBoxHTML('mistake',UI.searchMistake,0);
 var list=ST.mistakes.filter(function(x){return UI.mistakeFilter==='全部'||x.sourceType===UI.mistakeFilter});
 if(UI.searchMistake){var q=UI.searchMistake;list=list.filter(function(x){return fuzzyHit([x.module,x.subModule,x.sourceType,x.sourceName,x.sourceDetail,x.category,x.reasonCode,x.fixMethod,x.content,x.question,x.ocrText,x.ocrAnswer,x.answer].join(' '),q)||reasonsOf(x).some(function(r){return fuzzyHit([r.category,r.reasonCode,r.reasonDetail,r.fixMethod,r.concrete].join(' '),q)})})}
 if(UI.batchMode==='mistake'){UI.batchVisible.mistake=list.map(function(x){return x.id});h+=batchBarHTML('mistake')}
 var dmap=mistakeDupMap(),dupKeys=Object.keys(dmap).filter(function(k){return dmap[k]>1}),dupN=dupKeys.reduce(function(a,k){return a+dmap[k]},0);
 h+='<div class="chips" style="margin-top:-2px"><button class="chip '+(UI.groupMistake?'on':'')+'" data-act="group-mistake">按来源·模块·细分分组 '+(UI.groupMistake?'✓':'')+'</button>'+(UI.groupMistake?'<button class="chip" data-act="fold-all-groups" data-scope="mistake">'+(Object.keys(UI.foldGroups).some(function(k){return (k.indexOf('m:')===0||k.indexOf('m2:')===0||k.indexOf('m3:')===0)&&UI.foldGroups[k]})?'全部展开':'全部折叠')+'</button>':'')+'</div>';
 if(!list.length){h+='<div class="card"><div class="empty">还没有错题。教材、APP、网课里的错题都能记，录入后自动生成闪卡并按间隔安排复习。</div></div>'}
 else{
  h+='<div class="small muted" style="margin:2px 0 8px">共 '+list.length+' 道错题'+(UI.groupMistake?' · 分成 '+groupBySource(list).length+' 个来源 / '+Object.keys(list.reduce(function(a,m){a[m.module||'未分模块']=1;return a},{})).length+' 类模块':'')+'</div>';
  if(dupKeys.length)h+='<div class="note" style="margin:-2px 0 8px;padding:8px 10px;font-size:11.5px">发现 <b>'+dupKeys.length+'</b> 组重复错题（同一题存了多遍，共 '+dupN+' 条），已在下方标 <b>重复</b>。先只标不删，等你核对后再定。</div>';
  var renderM=function(m){
   var s='',d=DICT.find(function(x){return x[0]===m.reasonCode}),isDue=!!(m.srs&&m.srs.due&&m.srs.due<=today());
   s+='<div class="mistake" style="border:.5px solid var(--line);border-radius:12px;background:#fff;padding:11px 12px;margin-bottom:8px;">'+(UI.batchMode==='mistake'?batchPickBox('mistake',m.id):'')+'<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;"><div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:600;cursor:pointer" data-act="view-mistake" data-id="'+m.id+'">'+esc(m.module||'未分模块')+(m.subModule?' · '+esc(m.subModule):'')+(m.qNo?'　第'+esc(m.qNo)+'题':'')+(m.stemImgId?' <span class="pill" style="background:#F5E9CC;color:#7A5B12;font-size:10px">共用题干</span>':'')+((dmap[mistakeDupKey(m)]||0)>1?' <span class="pill amber" style="font-size:10px">重复 ×'+dmap[mistakeDupKey(m)]+'</span>':'')+'</div><div class="tiny muted" style="margin-top:3px">'+esc(m.sourceType||'')+' · '+esc(m.sourceName||'')+(m.sourceDetail?' · '+esc(m.sourceDetail):'')+' '+fdTags(m)+'</div></div>'+(m.imgId?'<img class="thumb" data-img="'+m.imgId+'" data-act="view-mistake" data-id="'+m.id+'" style="cursor:pointer" alt="错题">':'')+'</div>';
   s+='<div class="small" style="margin-top:7px;color:var(--muted2)">'+esc((m.category||'').replace(/（.*/,''))+(m.reasonCode?' · '+m.reasonCode+' '+esc(d?d[1]:''):'')+'</div>';
  var ivCur=(m.srs&&m.srs.interval)||0,rr=m.rounds||[],cntA=rr.filter(function(x){return x.status==='未过关'}).length,cntH=rr.filter(function(x){return x.status==='半掌握'}).length,cntG=rr.filter(function(x){return x.status==='过关'}).length;
  s+='<div class="tiny" style="margin-top:5px;color:#0F6E56">未过关 '+cntA+' · 半掌握 '+cntH+' · 过关 '+cntG+(ivCur?' · 下次间隔 '+ivCur+' 天':'')+' · '+(isDue?'<b>今日到期</b>':'下次 '+cnDate(m.srs&&m.srs.due||m.due||m.baseDate))+'</div>';
   if(reasonsOf(m).length>1)s+='<div class="tiny muted" style="margin-top:3px">另有 '+(reasonsOf(m).length-1)+' 项错因，点开查看</div>';
   if(m.fixMethod)s+='<div style="background:var(--tealbg);color:var(--teal);border-radius:9px;padding:7px 9px;font-size:12px;margin-top:7px;line-height:1.5">改正：'+esc(m.fixMethod)+'</div>';
   s+='<div style="display:flex;gap:6px;margin-top:9px;flex-wrap:wrap"><button class="btn sm primary" data-act="view-mistake" data-id="'+m.id+'">看题 · 解析</button><button class="btn sm" data-act="review5-sheet" data-id="'+m.id+'">五步复盘</button><button class="btn sm" data-act="open-mind" data-id="'+m.id+'">复盘历史'+(isDue?' · 今日到期':'')+'</button><button class="btn sm" data-act="edit-mistake" data-id="'+m.id+'">编辑</button><button class="btn sm danger" data-act="del-mistake" data-id="'+m.id+'">删</button></div></div>';
   return s;
  };
  if(UI.groupMistake){
   groupBySource(list).forEach(function(g){
    var key='m:'+g.name,fold=!!UI.foldGroups[key];
    h+='<div class="grphead '+(fold?'fold':'')+'" data-act="fold-group" data-k="'+esc(key)+'"><span class="ga">▾</span><span class="gt">'+esc(g.name)+'</span><span class="gc">'+g.items.length+' 道</span></div>';
    if(fold)return;
    var mods=groupByModule(g.items);
    h+='<div class="grpbody">';
    mods.forEach(function(mo){
     var mk='m2:'+g.name+'|'+mo.name,multi=mods.length>1,mf=(multi&&!!UI.foldGroups[mk]); /* v256：单模块时不渲染折叠头，不能让隐藏的折叠键把整组吞掉 */
     if(multi)h+='<div class="subgrphead '+(mf?'fold':'')+'" data-act="fold-group" data-k="'+esc(mk)+'"><span class="ga">▾</span><span class="gt">'+esc(mo.name)+'</span><span class="gc">'+mo.items.length+' 道</span></div>';
     if(mf)return;
     var subs=groupBySubModule(mo.items);
     if(!subs){h+=mo.items.slice().reverse().map(renderM).join('');return}
     // 细分层只要有细分值就显示小标题，让「图形推理」这类细分一眼可见（未分细分的散条目不单列标题）
     var subMulti=subs.some(function(s){return s.name!=='未分细分'});
     subs.forEach(function(sb){
      var sk='m3:'+g.name+'|'+mo.name+'|'+sb.name,sf=(subMulti&&!!UI.foldGroups[sk]); /* v256：同模块层，单细分强制展示 */
      if(subMulti)h+='<div class="subsubgrphead '+(sf?'fold':'')+'" data-act="fold-group" data-k="'+esc(sk)+'"><span class="ga">▾</span><span class="gt">'+esc(sb.name)+'</span><span class="gc">'+sb.items.length+' 道</span></div>';
      if(!sf)h+=sb.items.slice().reverse().map(renderM).join('');
     });
    });
    h+='</div>';
   });
  }else h+=list.slice().reverse().map(renderM).join('');
 }
 document.getElementById('page-mistakes').innerHTML=h;
 loadThumbs();
}
function loadThumbs(){
 document.querySelectorAll('img[data-img]').forEach(function(img){idbGet(img.getAttribute('data-img')).then(function(v){if(v)img.src=v}).catch(function(){})})
}
/* 共用题干：一道大题（资料分析材料 / 一拖五题干）下挂多道小题时，题干图只存一份、多题共享 */
function stemBlockHTML(m,imgId){
 if(!m||!m.stemImgId)return '';
 return '<div class="card tight" style="background:#FBF7EE;border:.5px solid #E7D9B5"><div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="pill" style="background:#F5E9CC;color:#7A5B12">共用题干'+(m.stemLabel?' · '+esc(m.stemLabel):'')+'</span></div>'
  +'<img id="'+imgId+'" class="zoomimg" src="" style="width:100%;max-height:300px;object-fit:contain;border-radius:10px;background:#fff;cursor:zoom-in" alt="共用题干（点开看大图）">'
  +'<div class="tiny muted" style="margin-top:5px">这是这一组小题共用的大题干。其他小题也挂着同一张图。</div></div>';
}
function loadStemImg(m,imgId){
 if(!m||!m.stemImgId)return;
 idbGet(m.stemImgId).then(function(src){var el=document.getElementById(imgId);if(el&&src)el.src=src}).catch(function(){});
}

function gameBodyHTML(){
 var g=ST.game;
 if(!g.props||typeof g.props!=='object')g.props={fine:0,time:0};  // 容错：外部旧备份可能缺 props
 if(g.props.fine==null)g.props.fine=0;if(g.props.time==null)g.props.time=0;
 var t=gmTitleOf(g.lv),nt=gmNextTitle(g.lv),day=gmEnsureDay();
 var h='';
 h+='<div class="gm-hero"><div class="gm-avatar"><span>'+t.avatar+'</span><span class="gm-lv">Lv.'+g.lv+'</span></div><div class="gm-main">'
   +'<div class="gm-name">备考者 · Lv.'+g.lv+'</div>'
   +'<div class="gm-title">'+esc(t.name)+' · '+esc(t.sub)+'</div>'
   +'<div class="gm-xpbar"><i style="width:'+Math.round(g.xp/g.xpMax*100)+'%"></i></div>'
   +'<div class="gm-xpnum">XP '+g.xp+' / '+g.xpMax+'　'+(nt?('距「'+nt.name+'」还差 '+(nt.lv-g.lv)+' 级（Lv.'+nt.lv+'）'):'已达最高称号')+'</div>'
   +'<div class="gm-bonus">💰 等级加成：任务银两 ×'+gmLvBonus().toFixed(2)+(gmLvBonus()>1?' · 升级就涨收益':' · 升到 Lv.3 开始涨')+'</div>'
   +'</div></div>';
 /* v203：等级路线图——真实权益（银两加成），看得见的进步空间 */
 (function(){
  var road=gmLevelRoadmap(),lv=g.lv,nx=null;
  for(var i=0;i<road.length;i++){if(road[i].lv>lv){nx=road[i];break}}
  h+='<div class="card" style="margin-bottom:10px"><div class="head" style="margin-bottom:6px"><h2>🗺 等级路线 · 21 级</h2><button class="btn sm" data-act="gm-road-toggle">'+(UI.gmRoadOpen?'收起 ▲':'展开 ▼')+'</button></div>';
  h+='<div class="tiny muted" style="line-height:1.7">当前 Lv.'+lv+' 银两 ×'+gmLvBonus().toFixed(2)+(nx?('　→　Lv.'+nx.lv+'「'+esc(nx.name)+'」×'+nx.bonus.toFixed(2)+'（累计 '+nx.xp+' XP）'):'　·　已到满级')+'。等级只影响任务银两收益和称号，不锁任何功能——升级就涨收益、回满精力（精力目前仅作展示，暂不消耗）。</div>';
  if(UI.gmRoadOpen){
   h+='<div style="margin-top:10px">';
   road.forEach(function(r){
    var reached=lv>=r.lv,cur=(r.lv===lv),next=(nx&&r.lv===nx.lv);
    h+='<div class="gm-road-row'+(reached?' reached':'')+(cur?' cur':'')+(next?' next':'')+'">'
     +'<span class="gm-road-av">'+r.avatar+'</span>'
     +'<div class="gm-road-mid"><div class="gm-road-t">Lv.'+r.lv+' '+esc(r.name)+(cur?' · 你在这':'')+(next?' · 下一个':'')+'</div>'
     +'<div class="gm-road-s">'+esc(r.sub)+' · 累计 '+r.xp+' XP</div></div>'
     +'<span class="gm-road-b">×'+r.bonus.toFixed(2)+'</span></div>';
   });
   h+='<div class="tiny muted" style="margin-top:8px">称号只在 Lv.1/3/6/10/15/21 更换；银两加成从 Lv.3 起每级递增，满级 ×2.60。经验来自任务打卡：每分钟约 1 XP（按科目系数浮动）。</div></div>';
  }
  h+='</div>';
 })();
 h+='<div class="gm-stats"><div class="gm-stat silver" data-act="silver-ledger" title="查看每一笔银两收支" style="cursor:pointer"><div class="v">'+g.silver+'</div><div class="l">银两 · 明细 📜</div></div>'
   +'<div class="gm-stat streak"><div class="v">'+gmStreakDays()+'</div><div class="l">连签天</div></div>'
   +'<div class="gm-stat hp" data-act="energy-sheet" title="精力 = 六维属性均值，点开看构成" style="cursor:pointer"><div class="v">'+g.hp+'</div><div class="l">精力 · 构成 📊</div></div>'
   +'<div class="gm-stat"><div class="v">'+g.bestStreak+'</div><div class="l">最佳连签</div></div></div>';
 // 每日打卡
 var totalToday=(ST.tasks||[]).filter(function(x){return String(x.date||'')===today()}).length;
 h+='<div class="gm-sect">今日打卡 <span>'+day.doneCount+' / '+totalToday+' 任务</span></div>';
 h+='<div class="gm-daily'+(day.fullBonus?' is-done':'')+'"><div class="top"><div class="t">'+(day.fullBonus?'今日全勤 · 已达标':(day.signed?'今日已签到':'今日签到 · 未打卡'))+'</div><div class="st">完成 '+day.doneCount+' / '+totalToday+'</div></div>'
   +'<div class="grid"><div class="cell'+(day.signed?' on':'')+'"><div class="v">+10</div><div class="l">签到奖 XP</div></div>'
   +'<div class="cell'+(day.fullBonus?' on':'')+'"><div class="v">+30</div><div class="l">全勤奖 XP</div></div>'
   +'<div class="cell"><div class="v">'+gmStreakDays()+'</div><div class="l">连签天</div></div></div>'
   +'<div class="gm-ladder">'+GM_CHAIN.map(function(d){return '<div class="ld'+(gmStreakDays()>=d?' reached':'')+'">连'+d+'天 +'+(d*5)+'两</div>'}).join('')+'</div></div>';
 // v290：六维属性已合并进「精力」，明细在精力卡弹窗查看
 // 今日任务定价一览
 var tl=(ST.tasks||[]).filter(function(x){return String(x.date||'')===today()});
 h+='<div class="gm-sect">今日任务定价 <span>按 est 自动算</span></div>';
 if(!tl.length){h+='<div class="tiny muted">今天还没有任务。去「工作台」导入 AI 计划或加任务后，这里会按每条的预计分钟自动算经验银两。</div>'}
 else{tl.forEach(function(t){
  var p=gmPrice(t),key=doneKey(today()),isd=!!key[String(t.id)],got=Math.round(p.silver*gmLvBonus());
  var btag=got!==p.silver?('（×'+gmLvBonus()+'）'):'';
  h+='<div class="gm-task'+(isd?' done':'')+'"><div class="ico">📌</div><div class="nm">'+esc(t.text||'任务')+'<small>'+p.est+'分 · '+p.subj+' → +'+p.xp+'XP +'+got+'两'+btag+'</small></div><div class="pay">'+(isd?'✓':'待打卡')+'</div></div>';
 })}
 // v197：经验兑换（把经验变成能花的钱）
 h+='<div class="gm-sect">经验兑换 <span>用 XP 换道具</span></div>';
 h+='<div class="gm-xchg">';
 GM_EXCHANGES.forEach(function(x){
  var can=g.xp>=x.cost;
  h+='<div class="gm-xrow"><div class="ei">'+x.icon+'</div><div class="en">'+x.name+'<small>'+x.desc+'</small></div>'
   +'<span class="own">持 '+(g.props[x.id]||0)+'</span>'
   +'<button class="btn sm" data-act="gm-exchange" data-id="'+x.id+'"'+(can?'':' disabled')+'>'+x.cost+' XP</button></div>';
 });
 h+='</div><div class="tiny muted" style="margin:6px 0 0">兑换后券存这里，值守 APP 的罚单/放风票会直接用同一份券抵扣，不用手动传。</div>';
 // v268：娱乐券（按分类时长自动扣）+ v200：账房（和备考成长共用同一份银两 g.silver）
 var e=entState(),ed=today(),autoOn=!!(ST.usage&&ST.usage.enabled&&e.enabled);
 var rate=Math.round((Number(e.refundRate)||ENT_REFUND_RATE)*100);
 h+='<div class="gm-sect">🎟 娱乐券 · 按时长自动扣 <span>'+(autoOn?'已接通分类时长':'未接通采集')+'</span></div>';
 h+='<div class="tiny muted" style="margin:-2px 0 7px;padding:6px 9px;background:#F6FAF7;border-radius:9px;"><b>购票闸门：</b>'+entLockHint()+' · 值守游戏票停售只影响 APK 游戏票，不影响这里买券。</div>';
 h+='<div class="gm-ledger">'
  +'<div class="gl-top"><div class="gl-coin">◈</div><div class="gl-bal"><div class="gl-num" id="gm-led-balance">'+g.silver+'</div><div class="gl-cap">当前银两 · 与备考成长同一份</div></div><div class="gl-today" id="gm-led-today">今日罚单 --</div></div>'
  +'<div class="gl-ticket" id="gm-led-ticket">游戏票 --</div>'
  +'<div id="gm-led-fines" class="gl-fines">今天还没有罚单</div>'
  +'<div class="row" style="margin:11px 0 7px"><span class="small" style="font-weight:600">券余额（三端共用）</span><span class="grow"></span><button class="btn sm '+(e.enabled?'primary':'')+'" data-act="ent-toggle">'+(e.enabled?'自动扣：开':'自动扣：关')+'</button></div>';
 ENT_TICKETS.forEach(function(t){
  var w=e.wallets[t.id],bal=Math.max(0,Math.floor(w.bal||0)),banned=entBanned(t.id,ed);
  var ov=(e.over[ed]||{})[t.id]||{mins:0,fined:0};
  var pct=bal>0?Math.min(100,Math.round(bal/t.mins*100)):0;
  h+='<div style="background:#fff;border:.5px solid #EFECE4;border-radius:11px;padding:9px 10px;margin-bottom:7px">'
   +'<div class="row"><div style="width:30px;height:30px;border-radius:9px;background:#F6F2FA;display:flex;align-items:center;justify-content:center;font-size:14px;flex:none">'+t.icon+'</div>'
   +'<div class="grow"><div class="small" style="font-weight:600">'+t.name+(banned?' <span style="color:var(--red);font-size:10px">今日停售</span>':'')+'</div>'
   +'<div class="tiny muted">'+t.desc+(ov.mins?' · 今日超 '+ov.mins+' 分':'')+'</div></div>'
   +'<span class="own" style="font-size:9.5px;color:#8B7CB4;background:#F0EAF8;border-radius:7px;padding:3px 7px;white-space:nowrap">'+(bal>0?bal+' / '+t.mins+' 分':'未买')+'</span></div>'
   +'<div style="height:6px;border-radius:6px;background:#F0EFEA;overflow:hidden;margin-top:7px"><i style="display:block;height:100%;width:'+pct+'%;border-radius:6px;background:'+(banned?'#D68C8C':'#E4B26C')+'"></i></div>'
   +'<div class="row" style="margin-top:7px"><button class="btn sm grow" data-act="ent-buy" data-id="'+t.id+'"'+(banned?' disabled':'')+'>买 '+t.mins+' 分 · '+t.price+' 两</button>'
   +(bal>0?'<button class="btn sm grow" data-act="ent-refund" data-id="'+t.id+'">提前收工 · 退 '+rate+'%</button>':'')+'</div></div>';
 });
 h+='<div class="tiny muted" style="margin:4px 2px 0">看多久扣多久：短剧/社区/聊天→刷手机，视频→看剧，游戏→打游戏；学习/音乐/阅读不扣。未购票只记账不扣钱；余额用完宽限 3 分，之后每超 5 分扣 10 两，当日超 15 分停售该类券。提前收工按剩余 '+rate+'% 退银两。</div>'
  +'<div class="tiny muted" style="margin:6px 2px 0">今日已扣 '+entTodaySpent(ed)+' 分 · 未购票 '+entTodayUnpaid(ed)+' 分 · 超额 '+entTodayOver(ed)+' 分</div>';
 /* v271/v272：旧账差值，三类各给单类平账按钮，默认次日生效 */
 var dr=e.debtRange||'all',debt=entDebtOf(dr),rdReady=entReconcileReady(),rdStart=e.startDay||'';
 h+='<div class="row" style="margin:13px 0 7px"><span class="small" style="font-weight:600">📒 旧账差值 · 平之前看的账</span><span class="grow"></span>'
  +[['today','今天'],['7d','近7天'],['all','全部']].map(function(x){
   return '<button class="btn sm'+(dr===x[0]?' primary':'')+'" data-act="ent-range" data-id="'+x[0]+'" style="padding:3px 8px;font-size:10px">'+x[1]+'</button>'
  }).join('')+'</div>';
 h+='<div style="background:#FBF9F4;border:.5px solid #EFECE4;border-radius:11px;padding:9px 10px">';
 debt.rows.forEach(function(r){
  var done=r.debt<=0;
  h+='<div style="padding:6px 0;border-bottom:.5px solid #F0EDE6"><div class="row"><div style="width:26px;font-size:14px;flex:none">'+r.icon+'</div>'
   +'<div class="grow"><div class="small" style="font-weight:600">'+r.name+(done?' <span style="color:#6D9A7E;font-weight:400">已平</span>':'')+'</div>'
   +'<div class="tiny muted">历史 '+r.hist+' 分'+(r.done?' · 已平 '+r.done+' 分':' · 待补 '+r.debt+' 分')+'</div></div>'
   +'<div class="small" style="font-weight:600;color:'+(done?'#6D9A7E':'#8B7CB4')+'">'+(done?'0 张':r.tickets+' 张 · '+r.fullCost+' 两')+'</div></div>'
   +(done?'':'<div class="row" style="margin-top:5px;padding-left:26px"><span class="grow"></span><button class="btn sm" data-act="ent-reconcile-one" data-id="'+r.id+'"'+(!rdReady||g.silver<r.fullCost?' disabled':'')+' style="padding:3px 10px;font-size:10px">'
    +(rdReady?'平这类'+(g.silver<r.fullCost?'（差 '+(r.fullCost-g.silver)+' 两）':''):'明天起可平')+'</button></div>')
   +'</div>';
 });
 var gap=Math.max(0,debt.fullCost-g.silver);
 h+='<div class="row" style="margin-top:8px"><div class="tiny muted">共 '+debt.days+' 天记录 · 全平需 <b>'+debt.fullCost+'</b> 两 · 当前 '+g.silver+' 两'+(gap?'（差 '+gap+' 两）':'（够）')+'</div>'
  +'<button class="btn sm primary" data-act="ent-reconcile"'+(debt.fullCost<=0||gap>0||!rdReady?' disabled':'')+'>'+(debt.fullCost<=0?'已平 ✅':rdReady?'一键平账':'明天起可平')+'</button></div>'
  +'<div class="tiny muted" style="margin-top:5px;line-height:1.6">'+(e.debtBaseline?('旧账自 '+e.debtBaseline+' 起重新记，之前历史已清零；'):'')+(rdReady?'平账已生效':'平账从 '+rdStart+' 起生效，今天账房先不动')+'；按各端分类分钟汇总（同设备同日去重）折算整张券，可单类平、不必一次全平；旧账锁定在 '+rdStart+' 之前，之后的新时长由券自动扣，不会重复扣。</div></div>';
 if(!autoOn)h+='<div class="note blue" style="margin:8px 0 0;line-height:1.7">本机时长采集未开启（或自动扣已关），暂不会按时长扣费。去「我的 → 📱 使用时长与隐私」开启采集；安卓还需系统「使用访问权限」。</div>';
 var lg=e.ledger.slice(-5).reverse();
 if(lg.length)h+='<div class="tiny muted" style="margin-top:8px;line-height:1.8"><b>最近流水</b><br>'+lg.map(function(x){
  var tn=(entDef(x.cat)||{}).name||(x.cat==='class'?'今日题单':(x.cat||'其他'));
  var mm=Math.max(0,Math.round(Number(x.mins)||0));
  var act=x.act==='buy'?'买券':x.act==='spend'?'按时长扣':x.act==='refund'?'退还':x.act==='unpaid'?'未购票记账':x.act==='reconcile'?'平旧账':x.act==='submit'?'交卷':x.act==='fine'?'暂扣':x.act==='grace'?'豁免补差':'超时';
  var tm=x.ts?new Date(x.ts):null,hm=tm?String(tm.getHours()).padStart(2,'0')+':'+String(tm.getMinutes()).padStart(2,'0'):'';
  return (hm?'<span style="color:#B0A594">'+hm+'</span> ':'')+esc(tn)+' '+(mm?(mm+'分 '):'')+act+(x.silver?(' '+(x.silver>0?'+':'')+x.silver+'两'):'')+(x.note?' · '+esc(x.note):'');
 }).join('<br>')+'</div>';
 h+='<details style="margin-top:9px"><summary class="tiny muted" style="cursor:pointer">旧版放风票（不支持自动扣时兜底，需拍照归位）</summary>'
  +'<div class="gm-xchg" style="margin-top:7px">'
  +'<div class="gm-xrow"><div class="ei">📱</div><div class="en">刷手机 30 分<small>到点归位，超时记罚单</small></div><span class="own">20 两</span><button class="btn sm" data-act="gm-buy" data-id="phone">赎票</button></div>'
  +'<div class="gm-xrow"><div class="ei">📺</div><div class="en">看一集剧<small>到点归位，超时记罚单</small></div><span class="own">35 两</span><button class="btn sm" data-act="gm-buy" data-id="drama">赎票</button></div>'
  +'<div class="gm-xrow"><div class="ei">🎮</div><div class="en">打一局游戏<small>到点归位，超时记罚单</small></div><span class="own">25 两</span><button class="btn sm" data-act="gm-buy" data-id="game">赎票</button></div>'
  +'</div><div class="gl-actions"><button class="btn sm" data-act="gm-ticket-return">归位打卡</button><button class="btn sm" data-act="gm-led-share">分享罚单卡</button><button class="btn sm" data-act="gm-led-reset">清空测试数据</button></div></details>'
  +'</div>';
 // v197：强制值守入口（合成后 APK 里跳到 guard.html）
 h+='<div class="gm-sect">监督值守 <span>到点自启 · 摄像头 · 到位打卡</span></div>';
 h+='<div class="card" style="margin-bottom:10px;background:linear-gradient(145deg,#EFEAF7,#F6EEF4);border-color:#E4DAF0"><div class="tiny muted" style="color:#8A7FA0;line-height:1.7">值守时段到点弹划不掉的通知，拍照销卯；摄像头盯着离席/瞌睡/低头；违规扣的银两和这里的账本是同一份。这些功能需要安卓 APP 的系统权限，网页版用不了。</div><button class="btn primary wide" style="margin-top:8px" data-act="go-guard">🛡 了解强制值守</button></div>';
 h+='<div class="card" style="margin-top:12px"><div class="tiny muted">累计（只增不减）：总专注 '+g.totalFocus+' 分 · 总做题 '+g.totalQ+' · 累计罚单 '+g.totalFine+' 两。银两 / 经验 / 属性都存在本机，随备份一起导出。值守和备考成长共用这一份账本。</div></div>';
 return h;
}
/* v217：电脑端账房显示——无原生插件时，从 ST.game.guardFines 填充账房 DOM */
function renderPcGuardLedger(){
 try{
  var g=ST.game;if(!g||!Array.isArray(g.guardFines))return;
  var day=today();  /* 本地日期，和 Python 值守端/手机 Java 一致（不用 UTC 的 toISOString） */
  var mine=g.guardFines.filter(function(x){return x.date===day});
  var sum=mine.reduce(function(a,b){return a+(b.amount||0)},0);
  var b=document.getElementById('gm-led-balance');if(b)b.textContent=g.silver;
  var st=document.querySelector('.gm-stat.silver .v');if(st)st.textContent=g.silver;
  var t=document.getElementById('gm-led-today');if(t)t.textContent=mine.length?('今日罚单 '+mine.length+' 次 · 扣 '+sum+' 两'):'今日无罚单';
  var tk=document.getElementById('gm-led-ticket');if(tk)tk.innerHTML=(g.guardBannedDate===day?'<span style="color:var(--red)">值守游戏票今日停售（娱乐券仍可买）</span>':'值守游戏票可售');
  var fl=document.getElementById('gm-led-fines');
  if(fl){var last=mine.slice(-3).reverse();fl.innerHTML=last.length?last.map(function(x){return '<div class="gl-fine-row"><span>'+(x.time||'')+' '+(x.reason||'')+'</span><b>-'+(x.amount||0)+'</b></div>'}).join(''):'今天还没有罚单';}
 }catch(e){}
}
/* v217：电脑端强制值守罚单结算——读本地 guard_data.json 的事件，按手机版账本规则扣进 ST.game.silver。
   只有电脑端本地服务(8092)能 fetch 到 guard_data.json；网站版/APK 404 静默跳过，互不干扰。 */
function settlePcGuard(){
 try{
  if(location.protocol==='file:')return;  // 本地双击打开读不到，跳过
  fetch('./guard_data.json',{cache:'no-store'}).then(function(r){
   if(!r||!r.ok)return null;return r.json();
  }).then(function(d){
   if(!d||!Array.isArray(d.events)||!d.events.length)return;
   var g=ST.game;g.guardEvents=g.guardEvents||[];g.guardFines=g.guardFines||[];
   var day=today(),changed=false;  /* 本地日期，和 Python 值守端/手机 Java 一致 */
   /* 同类 60 秒节流：从已结算流水重建 lastTs，重载后依然有效（不能用局部空对象，否则重载后节流失效重复扣） */
   var lastTs={};
   g.guardFines.forEach(function(x){if(x.ts&&x.type){if(!lastTs[x.type]||x.ts>lastTs[x.type])lastTs[x.type]=x.ts}});
   d.events.forEach(function(ev){
    if(!ev||ev.source!=='pc'||!ev.id)return;
    if(g.guardEvents.indexOf(ev.id)>=0)return;  // 已结算，防重复扣
    var type=ev.type||'cam_away',ts=ev.ts||0;
    if(lastTs[type]&&ts-lastTs[type]<60000)return;  // 同类 60 秒节流（同手机 Ledger）
    lastTs[type]=ts;
    var amount=Math.max(0,parseInt(ev.amount,10)||20);
    var reason=ev.reason||'值守离席',when=ev.date||day,hm=ev.time||'';
    // 免罚券先抵消：不扣银两、不记当日累计，记一笔"券抵消"流水
    if(g.props.fine>0){
     g.props.fine--;
     g.guardFines.push({date:when,time:hm,ts:ts,type:type,reason:reason+'（免罚券抵消）',amount:0,balance:g.silver});
    }else{
     g.silver=Math.max(0,g.silver-amount);
     g.totalFine=(g.totalFine||0)+amount;
     silverLog(-amount,'值守罚单',reason);
     g.guardFines.push({date:when,time:hm,ts:ts,type:type,reason:reason,amount:amount,balance:g.silver});
     // 当天累计满 100 → 停售游戏票
     var todayFine=g.guardFines.filter(function(x){return x.date===day&&x.amount>0}).reduce(function(a,b){return a+b.amount},0);
     if(todayFine>=100)g.guardBannedDate=day;
    }
    g.guardFines=g.guardFines.slice(-200);
    g.guardEvents.push(ev.id);
    g.guardEvents=g.guardEvents.slice(-500);
    changed=true;
   });
   if(changed){
    save();  // 触发云同步，把罚单和银两同步到手机
    if(UI.tab==='game'||(UI.tab==='me'&&UI.meSettingsOpen)){try{renderGame()}catch(e){}}
    toast('账房已记 '+d.events.length+' 笔值守罚单（已云同步）');
   }
  }).catch(function(){});
 }catch(e){}
}
/* v260：APK 值守罚单明细打通共享账本（不重复扣银两：银两仍以 totalDeduct 增量为准，详见 refreshGameLedger） */
/* v274：各设备 Java 账本独立，改按 apkKey 去重单向扣银两，绝不用 totalDeduct 绝对差反向返还 */
function apkGuardArr(s){var arr=[];try{arr=JSON.parse(s.fines||'[]')}catch(e){}return Array.isArray(arr)?arr:[]}
function apkGuardKey(x){return (x.date||'')+'|'+(x.time||'')+'|'+(x.type||'')+'|'+(Number(x.amount)||0)+'|'+(x.reason||'')}
function apkGuardSyncSilver(s,arr){
 var g=ST.game,changed=false;
 if(!g.apkDeductKeys||typeof g.apkDeductKeys!=='object'||Array.isArray(g.apkDeductKeys))g.apkDeductKeys={};
 if(!g.apkDeductInit){
  (g.guardFines||[]).forEach(function(x){if(x.apkKey)g.apkDeductKeys[x.apkKey]=true});
  g.apkDeductInit=true;
 }
 arr.forEach(function(x){
  if(!x||!x.date)return;
  var key=apkGuardKey(x);
  if(g.apkDeductKeys[key])return;
  var amt=Number(x.amount)||0;
  if(amt>0){g.silver=Math.max(0,g.silver-amt);g.ledgerDeduct=(g.ledgerDeduct||0)+amt;silverLog(-amt,'APK值守罚单',x.reason||'离席罚单')}
  g.apkDeductKeys[key]=true;changed=true;
 });
 return changed;
}
function settleApkGuard(){
 try{
  var WG=(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard)||null;
  if(!WG||!WG.getLedger)return;
  WG.getLedger().then(function(s){
   if(!s)return;
   var g=ST.game;g.guardFines=Array.isArray(g.guardFines)?g.guardFines:[];g.props=g.props||{fine:0,time:0};
   var arr=apkGuardArr(s),changed=false;
   if(apkGuardSyncSilver(s,arr))changed=true;
   /* 免罚券反向同步：Java 端消费后把差额同步回共享 props.fine */
   if(g.apkPropFine!=null&&(s.propFine||0)<g.apkPropFine){g.props.fine=Math.max(0,g.props.fine-(g.apkPropFine-(s.propFine||0)));changed=true}
   g.apkPropFine=s.propFine||0;
   /* 罚单明细去重写入共享 ST.game.guardFines，随云同步到手机/平板/电脑 */
   var seen={};g.guardFines.forEach(function(x){if(x.apkKey)seen[x.apkKey]=true});
   arr.forEach(function(x){
    if(!x||!x.date)return;
    var key=apkGuardKey(x);
    if(seen[key])return;seen[key]=true;
    g.guardFines.push({date:x.date,time:x.time||'',ts:Date.parse(x.date+'T'+(x.time||'00:00')+':00')||0,type:x.type||'cam_away',reason:x.reason||'值守罚单',amount:Number(x.amount)||0,balance:g.silver,apkKey:key,source:'apk'});
    changed=true;
   });
   if(changed){
    g.guardFines=g.guardFines.slice(-200);save();
    if(UI.tab==='game'||(UI.tab==='me'&&UI.meSettingsOpen)){try{renderGame()}catch(e){}}
    toast('账房已同步 '+arr.length+' 笔 APK 值守罚单（已云同步）');
   }
  }).catch(function(){});
 }catch(e){}
}
/* v199：账房数据异步填充（APK 里走原生插件，网页版留空不影响） */
function refreshGameLedger(){
 try{
  if(!(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard)){
   renderPcGuardLedger();  // 电脑端：从本地结算的 ST.game.guardFines 显示
   return;
  }
  var WG=window.Capacitor.Plugins.WatchGuard;
  if(!WG.getLedger)return;
  WG.getLedger().then(function(s){
   if(!s)return;
   /* v274：银两统一——以 g.silver 为唯一显示源；按 apkKey 去重单向扣，不按 Java totalDeduct 绝对差反向返还 */
   var g=ST.game,fines=apkGuardArr(s);
   if(apkGuardSyncSilver(s,fines))save();
   // 两处银两显示同步成同一个数
   var b=document.getElementById('gm-led-balance');if(b)b.textContent=g.silver;
   var st=document.querySelector('.gm-stat.silver .v');if(st)st.textContent=g.silver;
   var t=document.getElementById('gm-led-today');if(t)t.textContent=(s.todayCount||0)?('今日罚单 '+s.todayCount+' 次 · 扣 '+s.todayFine+' 两'):'今日无罚单';
   var tk=document.getElementById('gm-led-ticket');if(tk)tk.innerHTML=(s.ticketBanned?'<span style="color:var(--red)">值守游戏票今日停售（罚单满100两，娱乐券仍可买）</span>':'值守游戏票可售');
   var fl=document.getElementById('gm-led-fines');
   if(fl){var arr=[];try{arr=JSON.parse(s.fines||'[]')}catch(e){};var day=new Date().toISOString().slice(0,10);var mine=arr.filter(function(x){return x.date===day}).slice(-3).reverse();fl.innerHTML=mine.length?mine.map(function(x){return '<div class="gl-fine-row"><span>'+(x.time||'')+' '+(x.reason||'')+'</span><b>-'+(x.amount||0)+'</b></div>'}).join(''):'今天还没有罚单';}
  }).catch(function(){});
 }catch(e){}
}
function renderGame(){
 document.getElementById('page-game').innerHTML='<div class="head"><h1>备考成长</h1><button class="btn sm" data-act="game-help">规则</button></div>'+gameBodyHTML();
 refreshGameLedger();
}
function syncCardHTML(){
 if(!window.SYNC)return '<div class="tiny muted">同步模块未加载。</div>';
 var s=SYNC.status();
 if(!s.available)return '<div class="tiny muted">当前环境未配置云同步（本机/私有环境可用）。手机 APK 和本地打开时自动启用。</div>';
 var on=s.enabled, running=s.running;
 var badge=running?'<span class="pill amber">同步中…</span>':(on?'<span class="pill teal">已开启</span>':'<span class="pill gray">已关闭</span>');
 var last=s.lastPush||s.lastPull;
 var when=last?new Date(last).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'还没同步过';
 var res=s.lastResult?(s.lastResult.ok?'上次成功 · '+(s.lastResult.dir==='push'?'上传':'拉取'):'上次失败 · '+esc(String(s.lastResult.error||'').slice(0,24))):'';
 var h='<div class="row" style="margin-bottom:8px"><span class="grow tiny">'+badge+' <span class="muted">设备：'+esc(s.device)+'</span></span><button class="btn sm" data-act="sync-toggle">'+(on?'关闭':'开启')+'自动同步</button></div>';
 h+='<div class="tiny muted" style="margin-bottom:8px">'+when+' · '+esc(res)+'</div>';
 h+='<div class="row"><button class="btn sm primary" data-act="sync-push">上传本机→云</button><button class="btn sm" data-act="sync-pull">拉取云→本机</button></div>';
 h+='<div class="row" style="margin-top:8px"><button class="btn sm primary" style="width:100%" data-act="kindle-sync-now">📲 立即同步至 Kindle</button></div>';
 h+='<div class="tiny muted" style="margin-top:7px">自动同步：改动后约1.5秒上传，每30秒拉取一次、切回前台也拉取。手机记、电脑看，双向自动。覆盖前会留本地备份。</div>';
 return h;
}
/* v219：使用清单——日/周/月怎么走，一页看清。默认收起，点标题展开。
   v220：整份清单可编辑（不限补充）。用【小节标题】分行，展示时渲染成小标题。 */
function guideDefaultText(){return '核心：每天走三阶段闭环 → 每周全真模考 → 每月看阶段达成。值守账本和游戏化是套在外面的监督层，不用单独管。\n'
 +'【每天 · 三阶段闭环】\n'
 +'① 打开「工作台 → 今日安排」，按时间轴逐条做、逐条勾。\n'
 +'② 每讲网课分三条：资料预习 → 网课(点▶直达) → 复盘归因，三条都勾才算闭环。\n'
 +'③ 限时训练到点停笔 →「记卷」记用时/正确率 → 上午复盘归类错因。\n'
 +'④ 错题当天录进「错题」页（带考频/难度/错因）→「背诵」页设明日复习。\n'
 +'⑤ 勾选自动联动资料进度、算游戏化银两、更新日周月目标。\n'
 +'【每周 · 模考—复盘】\n'
 +'周六下午、晚间休息；周日全真模考（9:00–11:00 行测涂卡计时 + 申论限时手写）。\n'
 +'考完到「记卷」记分 → 看「日/周/月目标」本周达成（行测分/申论分/六模块正确率/闭环组数/刷题量/模考套数）。\n'
 +'「分析」页热力图找薄弱：≥10 题且正确率<60% 的，一键加入今日任务；定下周重点。\n'
 +'【每月 · 阶段推进】\n'
 +'看「当前阶段」卡片：基础 40% → 强化 35% → 冲刺 25%，冲刺期换真题全真模考。\n'
 +'核对月指标：行测/申论分、闭环组数、资料专题已搞定数、错题录入数。\n'
 +'月末把资料专题标「已搞定」、用知识脑图梳理、导出一次备份。\n'
 +'【手机 / 电脑分工】\n'
 +'手机：随身带，看安排、背诵、录错题、拍照认勾；APK 的摄像头值守最全。\n'
 +'电脑：坐下用，看/打印资料、分析热力图、周日模考计时；09:00/14:00/19:30 值守窗口自动弹，离席罚单进账房。\n'
 +'两边靠 GitHub 私有仓库自动同步，改完等几秒即可。\n'
 +'目标线 210（行测115 + 申论95）；APP 目标卡片按陕西 300 分制显示，看分差时对照这两个数。';}
var GUIDE_COLORS=['teal','blue','purple','amber','rose','teal'];
function guideRenderText(txt){
 var lines=String(txt||'').split(/\r?\n/),h='',sec=0;
 lines.forEach(function(ln){
  var s=String(ln).trim();
  if(!s)return;
  var m=s.match(/^【(.+)】$/);
  if(m){h+='<div class="tiny" style="font-weight:600;color:var('+(GUIDE_COLORS[sec%GUIDE_COLORS.length])+');margin:'+(sec?'12':'8')+'px 0 3px">'+esc(m[1])+'</div>';sec++;return}
  if(sec===0){h+='<div class="note teal" style="margin-bottom:8px">'+esc(s)+'</div>';return}
  h+='<div class="tiny muted" style="line-height:1.75">'+esc(s)+'</div>';
 });
 return h||'<div class="tiny muted">（空）</div>';
}
function usageGuideHTML(){
 var open=!!UI.meGuideOpen,edit=!!UI.meGuideEdit;
 var customized=ST.guideText!=null&&String(ST.guideText).trim()!=='';
 var h='<div class="card" style="margin-bottom:10px"><div class="head" style="margin-bottom:0"><h2 style="color:#6A5C89">🧭 怎么用好这个 APP</h2><span style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm primary" data-act="guide-manual">❓ 操作说明书 / 流程图</button><button class="btn sm" data-act="me-guide-edit">'+(edit?'完成':'✎ 编辑')+'</button><button class="btn sm" data-act="me-guide-toggle">'+(open?'收起 ▲':'展开 ▼')+'</button></span></div>';
 h+='<div style="'+((open||edit)?'':'display:none;')+'margin-top:10px">';
 if(edit){
  h+='<div class="note blue" style="margin-bottom:8px">整份清单都能改：直接改文字、删条目、加你自己的流程。小节用【标题】单独成行。保存后完全按你的版本显示，随备份同步。</div>';
  h+='<textarea id="guide-custom" rows="20" placeholder="写下你的用法清单……" style="width:100%;box-sizing:border-box;line-height:1.7;resize:vertical">'+esc((ST.guideText!=null&&String(ST.guideText).trim())?ST.guideText:guideDefaultText())+'</textarea>';
  h+='<div class="row" style="margin-top:8px"><button class="btn primary grow" data-act="me-guide-save">保存</button><button class="btn" data-act="me-guide-reset">恢复默认</button></div>';
  h+='</div></div>';
  return h;
 }
 h+=guideRenderText(customized?ST.guideText:guideDefaultText());
 if(customized)h+='<div class="tiny muted" style="margin-top:8px">已按你编辑的版本显示 · 点「✎ 编辑」可继续改或恢复默认</div>';
 h+='</div></div>';
 return h;
}
function renderMe(){
 var h='<div class="head"><h1>我的</h1></div>';
 h+=usageGuideHTML();
 h+='<div class="grid3" style="margin-bottom:10px"><div class="metric"><div class="l">套卷</div><div class="v">'+ST.papers.length+'</div></div><div class="metric"><div class="l">错题</div><div class="v">'+ST.mistakes.length+'</div></div><div class="metric"><div class="l">周期任务</div><div class="v">'+ST.habits.length+'</div></div></div>';
 h+='<div class="head" style="margin:14px 0 8px"><h2 style="color:#6A5C89">🌱 备考成长</h2><button class="btn sm" data-act="game-help">规则</button></div>';
 h+=gameBodyHTML();
 var sopen=!!UI.meSettingsOpen;
 h+='<div class="card" style="margin-top:14px"><div class="head" style="margin-bottom:0"><h2>⚙ 设置</h2><button class="btn sm" data-act="me-settings-toggle">'+(sopen?'收起 ▲':'展开 ▼')+'</button></div>';
 h+='<div id="me-settings-body" style="'+(sopen?'':'display:none;')+'margin-top:12px">';
 h+='<div class="card"><div class="head"><h2>今日上限</h2><span class="small muted">每天最多复盘几道闪卡</span></div><div class="row"><input id="set-limit" type="number" value="'+esc(ST.settings.dailyLimit||5)+'" style="flex:1"><button class="btn primary" data-act="save-limit">保存</button></div></div>';
 h+='<div class="card"><div class="head"><h2>每日知识点上限</h2><span class="small muted">和错题的 5 道分开</span></div><div class="row"><input id="set-note-limit" type="number" value="'+esc(ST.settings.noteLimit||3)+'" style="flex:1"><button class="btn primary" data-act="save-note-limit">保存</button></div></div>';
 var anti=srsAntiEnabled();
 h+='<div class="card"><div class="head"><h2>考试品类</h2><button class="btn sm primary" data-act="kind-manage">管理</button></div><div class="tiny muted">当前：'+esc(activeKind().name)+' · '+activeSubjects().map(function(s){return esc(s.name)}).join(' / ')+'。可自己加科目、模块和题量，模考计时 / 分析页 / AI 导入会跟着切；计划模板和目标档位下一版接。</div></div>';
 h+='<div class="card"><div class="head"><h2>复习防堆积</h2><button class="btn sm '+(anti?'primary':'')+'" data-act="toggle-srs-anti">'+(anti?'已开启':'已关闭')+'</button></div><div class="tiny muted">到期越久的题不再越排越前、永远还不清；超过每天上限的会摊到后面几天。断更 3 天以上再打开，过期的复习自动平摊，不会看到一大堆积压。不想自动调整可关掉，保持原样。当前：今天到期 '+dueTodayCount('mistake')+' 道错题 · '+dueTodayCount('note')+' 条知识点。</div></div>';
 h+='<div class="card"><div class="head"><h2>背诵耗时</h2><button class="btn sm" data-act="timing-sheet">看统计</button></div><div class="tiny muted">错题 / 知识点的典型耗时，自动剔除异常值。排课时按这个速度估算能背多少。</div></div>';
 h+='<div class="card"><div class="head"><h2>目标分数</h2><span class="small muted">成绩趋势参考线 · 双考试双线</span></div>';
 ['guokao','shaanxi'].forEach(function(tk){
  h+='<div class="tiny muted" style="margin:7px 0 5px">'+trackName(tk)+'</div><div class="grid2">';
  [['xingce','行测'],['shenlun','申论']].forEach(function(tp){
   h+='<div class="field" style="margin:0"><label>'+tp[1]+'目标</label><input id="set-target-'+tk+'-'+tp[0]+'" type="number" step="0.1" value="'+esc(targetOfType(tp[0],tk))+'"></div>';
  });
  h+='</div>';
 });
 h+='<button class="btn primary" data-act="save-targets" style="margin-top:10px">保存目标分</button></div>';
 var tmods=[];(kindHasTables()?activeSubjects():[{modules:XC}]).forEach(function(s){(s.modules||[]).forEach(function(m){tmods.push(m)})});
 h+='<div class="card"><div class="head" style="margin-bottom:6px"><h2>70 / 75 / 80 分档标准</h2><button class="btn sm" data-act="tier-sheet">编辑</button></div><div class="tiny muted">'+(kindHasTables()?'当前品类「'+esc(activeKind().name)+'」的分档。记卷 / 模考选档自动带出目标值。':'记卷时选档自动预填计划正确数、用时和正确率。政治+常识合计 15 分钟。')+'</div>'+['70','75','80'].map(function(k){var t=kindTierGet(k)||{};return '<div class="row"><span class="pill gray">'+k+' 档</span><span class="grow tiny muted">'+tmods.map(function(m){return m.name.slice(0,2)+' '+(t[m.key]&&t[m.key].c!=null?t[m.key].c:'—')+'/'+m.total}).join('　')+'</span></div>'}).join('')+'</div>';
 var lb=localStorage.getItem('kg-last-backup')||'';
h+='<div class="card"><h2 style="margin-bottom:9px">☁ 云同步</h2>'+syncCardHTML()+'</div>';
h+='<div class="card"><h2 style="margin-bottom:9px">数据管理 / 云备份</h2><div class="note blue" style="margin-bottom:10px">数据只存在这台手机的浏览器里。换手机或清理浏览器前，先备份。备份文件含错题图片和考场录音，可传到夸克网盘（只存你自己的网盘，不上传公开仓库）。</div><button class="qa" data-act="backup-sheet"><span class="ico" style="background:var(--tealbg);color:var(--teal)">云</span><span>备份到夸克网盘</span></button><div class="tiny muted" style="margin:-4px 0 9px 41px;">'+(lb?'上次备份 '+esc(lb.slice(0,16).replace('T',' ')):'还没备份过，建议现在做一次')+'</div><button class="qa" data-act="export"><span class="ico" style="background:var(--bluebg);color:var(--blue)">出</span><span>直接导出备份 JSON</span></button><button class="qa" data-act="import"><span class="ico" style="background:var(--purplebg);color:var(--purple)">入</span><span>从备份文件恢复</span></button><input type="file" id="import-file" accept="application/json" style="display:none"><div class="row" style="margin-top:10px;align-items:center;gap:8px;"><span class="tiny muted" style="flex:1;">备份提醒间隔（0 = 关闭）</span><input id="set-backup-remind" type="number" min="0" max="90" value="'+backupRemindDays()+'" style="width:64px;"><button class="btn sm primary" data-act="save-backup-remind">保存</button></div><div class="tiny muted" style="margin-top:3px;">超过天数没备份，工作台顶部会提醒一次；点「立即备份」直接生成文件。</div><button class="btn danger wide" data-act="clear-all" style="margin-top:10px">清空全部数据</button></div>';
 h+='<div class="card"><h2 style="margin-bottom:8px;">像 APP 一样全屏</h2><div class="note blue">用手机 Chrome 打开这个地址 → 右上角菜单 → 「添加到主屏幕」或「安装应用」，然后从桌面图标打开，就没有浏览器工具栏了。WorkBuddy 内置浏览器里点安装可能不生效。</div></div>';

h+='<div class="card"><h2 style="margin-bottom:8px;">电脑端 PDF 框选工具</h2><div class="note blue" style="margin-bottom:10px">电脑上打开下面的地址，上传题目 PDF 和答案 PDF，用鼠标拖框选题目 → 导出框选包 JSON → 回到「错题本 → 导入框选包」传到手机。手机屏幕小，批量录题用电脑更省力。</div><div class="row"><input id="tool-url" readonly value="https://eiheiha.github.io/kaogong-workbench/pdf-tool.html" style="flex:1;font-size:12px" onclick="this.select()"><button class="btn primary" data-act="copy-tool-url">复制</button></div><button class="btn sm" data-act="export-library" style="margin-top:10px;">导出套卷 + 知识点 + 资料/练习册给电脑</button><div class="tiny muted" style="margin-top:6px;">导出的 JSON 在电脑工具页顶部导入：套卷、资料库书名都能作为新题默认来源，知识点可关联错题，练习册专题正确率在电脑端也能查看。</div></div>';

 h+='<div class="card"><div class="head" style="margin-bottom:6px"><h2>📱 使用时长与隐私</h2><button class="btn sm primary" data-act="usage-sheet">打开</button></div><div class="tiny muted">默认关闭、默认不同步；只统计白名单内 App / 进程，记录留在本机 kg-usage-local，银行/支付/相册/短信/浏览器硬性排除。可授权、改白名单、一键清空。</div></div>';
 h+='<div class="card"><h2 style="margin-bottom:8px;">让 AI 帮我做词表 / 时政考点</h2><div class="note" style="margin-bottom:10px">这里存着两段提示词，复制给任意 AI 就能按统一格式生成词表或考点，回来一键导入。不用再翻文档、也不怕忘。</div><button class="btn primary wide" data-act="word-import-sheet">导入词表</button><button class="btn wide" data-act="affair-import-sheet" style="margin-top:8px;">导入时政 / 内置考点（8 条）</button><button class="btn wide" data-act="prompt-sheet" style="margin-top:8px;">打开提示词（可一键复制）</button></div>';
 h+='</div></div>'; // 收起设置折叠区

 /* v203：操作记录台——最近删除可撤销，只显示有记录时 */
 var ul=ST.undoLog||[];
 if(ul.length){
  h+='<div class="card" style="margin-top:14px"><div class="head" style="margin-bottom:8px"><h2>↩ 操作记录台</h2><button class="btn sm" data-act="undo-clear">清空记录</button></div>'
   +'<div class="tiny muted" style="margin-bottom:8px">误删的任务 / 错题 / 知识点 / 网课资料，点「撤销」放回。最多留最近 20 条，重启还在。</div>';
  ul.slice(0,8).forEach(function(r){
   h+='<div class="row" style="align-items:center;gap:8px;padding:7px 0;border-top:1px solid var(--line)"><div class="grow"><div class="small" style="font-weight:600">'+esc(r.label)+'</div><div class="tiny muted">'+undoAge(r.time)+' · '+((r.items||[]).length)+' 项</div></div><button class="btn sm primary" data-act="undo-restore" data-id="'+esc(r.id)+'">撤销</button></div>';
  });
  if(ul.length>8)h+='<div class="tiny muted" style="margin-top:6px">还有 '+(ul.length-8)+' 条更早记录…</div>';
  h+='</div>';
 }
 h+='<div class="small muted" style="text-align:center;padding:8px 0 20px">考公罗盘 · 本地离线版 '+APP_VER+'</div>';
 document.getElementById('page-me').innerHTML=h;
 refreshGameLedger();
}

function generateList(text){
 return String(text||'').split(/[\n\r]+|[、；;，,]+|(?:\d+[.．、])|(?:\d+\))/).map(function(s){return s.replace(/^(?:第?\d+[.．、)]|[-•·])\s*/,'').trim()}).filter(function(s){return s.length>0&&s.length<80});
}
function listEditor(items,act){
 return '<div id="list-items">'+items.map(function(x,i){return '<div class="row" style="margin-bottom:6px"><span class="check on">✓</span><input class="list-item" value="'+esc(x)+'" style="flex:1"></div>'}).join('')+'</div><button class="btn wide" data-act="'+act+'">加入今日任务</button>';
}
function collectList(){return Array.prototype.map.call(document.querySelectorAll('.list-item'),function(i){return i.value.trim()}).filter(Boolean)}
function addTasks(items){var t=today();items.forEach(function(x){ST.tasks.push({id:uid(),text:x,date:t,done:false,noSchedule:true,createdAt:Date.now()})});save();hideSheet();go('work');toast('已加入今日任务 '+items.length+' 项（随手记，不排时间）')}

function importSheet(){
 showSheet('<h2>清单导入</h2><div class="note blue">把清单照片发给禾也识别，或直接用手机输入法的语音打字，把整理好的内容粘到下面。一行一条，自动拆成今日任务。</div><div class="field" style="margin-top:12px;"><label>清单内容</label><textarea id="import-text" style="min-height:90px" placeholder="1. 晨读成语&#10;2. 图推 20 题&#10;3. 整理错题"></textarea></div><div class="tiny muted" style="margin-bottom:8px;">拆条结果（可改）</div>'+listEditor([],'save-import-tasks'));
 document.getElementById('import-text').addEventListener('input',function(){
  var box=document.getElementById('list-items');
  box.innerHTML=generateList(this.value).map(function(x){return '<div class="row" style="margin-bottom:6px;"><span class="check on">✓</span><input class="list-item" value="'+esc(x)+'" style="flex:1;"></div>'}).join('');
 });
}
function habitSheet(){
 var d=UI.habitDraft||{name:'',type:'daily',values:[]},t=d.type;
 var days=['一','二','三','四','五','六','日'];
 var h='<h2>'+(d.id?'编辑周期任务':'新建周期任务')+'</h2><div class="field"><label>任务名称</label><input id="h-name" value="'+esc(d.name)+'" placeholder="如：图推 20 题"></div>';
 h+='<div class="field"><label>重复周期</label><div class="seg" id="h-type">'+[['daily','每天'],['weekly','每周'],['monthly','每月']].map(function(x){return '<button class="'+(t===x[0]?'on':'')+'" data-act="habit-type" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div>';
 if(t==='weekly')h+='<div class="field"><label>选择周几（可多选）</label><div class="days">'+days.map(function(x,i){var v=i+1;return '<button class="daychip '+(d.values.indexOf(v)>=0?'on':'')+'" data-act="habit-val" data-v="'+v+'">'+x+'</button>'}).join('')+'</div></div>';
 if(t==='monthly')h+='<div class="field"><label>选择几号（可多选）</label><div class="days">'+Array.from({length:31},function(_,i){var v=i+1;return '<button class="daychip '+(d.values.indexOf(v)>=0?'on':'')+'" data-act="habit-val" data-v="'+v+'">'+v+'</button>'}).join('')+'</div></div>';
 h+='<button class="btn primary wide" data-act="save-habit">'+(d.id?'保存修改':'添加任务')+'</button>';
 if(d.id)h+='<button class="btn danger wide" data-act="del-habit" data-id="'+d.id+'">删除这个任务</button>';
 showSheet(h);
}
function tierSheet(){
 var kk=activeKind(),isKY=kindHasTables();
 var mods=[];(isKY?activeSubjects():[{modules:XC}]).forEach(function(s){(s.modules||[]).forEach(function(m){mods.push(m)})});
 var h='<h2>编辑分档标准</h2><div class="note">'+(isKY?'当前品类「'+esc(kk.name)+'」的每个模块，按 70 / 75 / 80 三档填计划正确数、用时和正确率。记套卷 / 模考选档后自动带出目标值。':'先填大模块，再展开填细分（如判断推理 → 图推/定义/类比）。细分填了就按细分算计划正确率，没填用大模块。记套卷、记练习册都按这里带出。<br>计划用时单位：分钟；政治+常识合计 15 分钟。')+'</div>';
 ['70','75','80'].forEach(function(k){
  var tv=kindTierGet(k);
  h+='<div style="margin-top:14px"><div class="head" style="margin-bottom:6px"><h2>'+k+' 分档</h2><span class="small muted">正确数 / 用时 / 正确率%</span></div><div class="card tight"><div class="tiergrid" style="margin-bottom:4px;color:var(--muted)"><span>模块</span>'+mods.map(function(m){return '<span>'+m.name.slice(0,2)+'</span>'}).join('')+'</div>';
  h+='<div class="tiergrid"><span>正确</span>'+mods.map(function(m){return '<input type="number" style="padding:5px 2px;font-size:12px;text-align:center" data-tier="'+k+'" data-m="'+m.key+'" data-k="c" value="'+(((tv||{})[m.key]||{}).c==null?'':((tv||{})[m.key]||{}).c)+'">'}).join('')+'</div>';
  h+='<div class="tiergrid" style="margin-top:4px"><span>用时</span>'+mods.map(function(m){var v=((tv||{})[m.key]||{}).t;return '<input type="number" style="padding:5px 2px;font-size:12px;text-align:center" data-tier="'+k+'" data-m="'+m.key+'" data-k="t" value="'+(v==null?'':v)+'">'}).join('')+'</div>';
  h+='<div class="tiergrid" style="margin-top:4px"><span>正确率%</span>'+mods.map(function(m){var v=((tv||{})[m.key]||{}).rate;return '<input type="number" step="0.1" style="padding:5px 2px;font-size:12px;text-align:center" data-tier="'+k+'" data-m="'+m.key+'" data-k="rate" placeholder="自动" value="'+(v==null?'':v)+'">'}).join('')+'</div>';
  mods.forEach(function(m){if(!(m.subs||[]).length)return;var d=((tv||{})[m.key]||{}).subs||{};h+='<div style="margin-top:8px;padding:7px 8px;background:#F6FAF7;border-radius:8px;"><div class="tiny" style="font-weight:600;margin-bottom:5px;color:var(--teal)">'+m.name+' · 细分（'+m.subs.length+' 项）</div>';
   m.subs.forEach(function(s){var sd=d[s.key]||{};h+='<div class="subrow" style="margin-bottom:4px"><span style="font-size:11px">'+s.name+' <span class="muted tiny">/'+s.total+'题</span></span>'
    +'<input type="number" placeholder="对" title="计划对题数" data-tier="'+k+'" data-m="'+m.key+'" data-s="'+s.key+'" data-k="c" value="'+(sd.c==null?'':sd.c)+'">'
    +'<input type="number" placeholder="分" title="计划用时(分钟)" data-tier="'+k+'" data-m="'+m.key+'" data-s="'+s.key+'" data-k="t" value="'+(sd.t==null?'':sd.t)+'">'
    +'<input type="number" step="0.1" placeholder="%" title="计划正确率%" data-tier="'+k+'" data-m="'+m.key+'" data-s="'+s.key+'" data-k="rate" value="'+(sd.rate==null?'':sd.rate)+'"></div>'});
   h+='</div>'});
  h+='</div></div>';
 });
 h+='<button class="btn primary wide" data-act="save-tiers" style="margin-top:14px">保存分档标准</button>';
 showSheet(h);
}
function blobToDataURL(bl){return new Promise(function(res){var r=new FileReader();r.onload=function(){res(r.result)};r.onerror=function(){res('')};r.readAsDataURL(bl)})}
function buildBackupFile(){
 return idbAll().then(function(all){
  var imgs={},jobs=[];
  Object.keys(all||{}).forEach(function(k){
   var val=all[k];
   if(val instanceof Blob)jobs.push(blobToDataURL(val).then(function(d){imgs[k]=d}));
   else imgs[k]=val;
  });
  return Promise.all(jobs).then(function(){
   var out=JSON.parse(JSON.stringify(ST));
   out.app='kaogong-workbench';out.backupVersion=2;out.exportedAt=new Date().toISOString();out._images=imgs;
   return {blob:new Blob([JSON.stringify(out)],{type:'application/json'}),name:'考公工作台备份-'+today()+'.json',images:Object.keys(imgs).length,stats:{mistakes:(ST.mistakes||[]).length,notes:(ST.notes||[]).length,papers:(ST.papers||[]).length}};
  });
 })
}
function markBackup(){try{localStorage.setItem('kg-last-backup',new Date().toISOString())}catch(e){}}
/* v141 备份提醒：距上次备份超过设定天数，工作台顶部给一条柔和提醒；只提醒 + 一键生成备份文件，不假装后台自动上传。
   设置 0 天 = 关闭提醒。上次备份时间取导出/分享时记录的 kg-last-backup。 */
function backupRemindDays(){var v=num((ST.settings||{}).backupRemindDays);return isNaN(v)?7:v}
function backupReminderHTML(){
 var days=backupRemindDays();if(!days||days<=0)return '';
 var last=localStorage.getItem('kg-last-backup')||'',gap=last?Math.floor((Date.now()-new Date(last).getTime())/86400000):null;
 var due=!last||(isFinite(gap)&&gap>=days);if(!due)return '';
 var txt=!last?'还没备份过':('距上次备份已 '+Math.max(0,gap)+' 天');
 return '<div class="note amber" style="margin-bottom:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;"><span style="flex:1;min-width:140px;">💾 '+txt+' · 数据只在这台手机，建议备份一次</span><button class="toggle" data-act="backup-sheet">立即备份</button><button class="toggle" data-act="backup-remind-off">不再提醒</button></div>';
}
function exportData(){toast('正在整理备份…');buildBackupFile().then(function(b){saveBlob(b.blob,b.name);markBackup();toast('已导出完整备份（含图片和录音）')}).catch(function(e){toast('导出备份失败：'+((e&&e.message)||'存储读取失败'))})}
function backupSheet(){
 toast('正在整理备份…');
 buildBackupFile().then(function(b){
  UI.backupFile=b;
  var can=false;
  try{var f=new File([b.blob],b.name,{type:'application/json'});can=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}
  var last=localStorage.getItem('kg-last-backup')||'';
  var h='<h2>备份到夸克网盘</h2><div class="note blue" style="margin-bottom:10px">夸克网盘没有开放自动同步接口，App 不能后台直传。这里把错题、知识点、图片、录音打成一个备份文件，点「分享到夸克网盘」上传；换手机后从夸克下载这个文件，在下面「导入备份」选它即可。</div>';
  h+='<div class="card tight"><div class="row"><span>错题</span><b>'+b.stats.mistakes+' 道</b></div><div class="row"><span>知识点</span><b>'+b.stats.notes+' 条</b></div><div class="row"><span>套卷</span><b>'+b.stats.papers+' 套</b></div><div class="row"><span>图片 / 录音块</span><b>'+b.images+' 个</b></div><div class="row"><span>文件大小</span><b>'+(b.blob.size/1048576).toFixed(2)+' MB</b></div><div class="tiny muted" style="margin-top:6px">'+(last?'上次备份：'+esc(last.slice(0,16).replace('T',' ')):'还没有备份过，建议现在做一次')+'</div></div>';
  h+='<button class="btn primary wide" data-act="backup-download" style="margin-top:10px">下载备份文件</button>';
  if(can)h+='<button class="btn wide" data-act="backup-share">分享到夸克网盘</button>';
  else h+='<div class="tiny muted" style="margin:6px 0 10px">当前浏览器不支持直接分享文件，请用「下载备份文件」后手动上传到夸克网盘。</div>';
  h+='<button class="btn wide" data-act="backup-import">从备份文件恢复</button><button class="btn wide" data-act="sheet-close">关闭</button>';
  showSheet(h);
 }).catch(function(e){toast('整理备份失败：'+((e&&e.message)||'存储读取失败'))})
}
function cleanSourceName(s){var v=String(s||'').trim().replace(/\s+/g,' ');if(!v||v.length>40)return '';if(v.length>24&&/[，。；？！、：]/.test(v))return '';if(/^\d/.test(v)&&/[一二三四五六七八九十]、/.test(v))return '';return v}
/* v143 历史错因样本：手机出错因包给电脑，供自动裁题后按「同模块+相似题干」推荐候选错因。只带文本摘要，不带图片。 */
function buildReasonHints(){
 var out=[],seen={};
 (ST.mistakes||[]).forEach(function(m){
  if(!m)return;
  var rs=reasonsOf(m);if(!rs.length)return;
  var txt=String(m.content||'').replace(/〔[^〕]*〕/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
  rs.forEach(function(r){
   var cat=r.category||'',code=r.reasonCode||'';if(!cat&&!code)return;
   var key=(m.module||'')+'|'+(m.subModule||'')+'|'+code+'|'+txt;
   if(seen[key])return;seen[key]=1;
   out.push({module:m.module||'',sub:m.subModule||'',cat:cat,code:code,detail:String(r.reasonDetail||'').slice(0,60),fix:String(r.fixMethod||'').slice(0,90),text:txt,src:m.sourceName||''});
  });
 });
 return out.slice(0,600);
}
function exportLibrary(){var sources=[];function add(s){var v=cleanSourceName(s);if(v&&sources.indexOf(v)<0)sources.push(v)}
 (ST.papers||[]).forEach(function(p){add(p&&p.name)});(ST.mistakes||[]).forEach(function(m){add(m&&m.sourceName)});
 (ST.materials||[]).forEach(function(m){add(m&&m.name)});
 var notes=(ST.notes||[]).map(function(n){var o={};Object.keys(n||{}).forEach(function(k){if(['links','srs','rounds','id','createdAt'].indexOf(k)<0)o[k]=n[k]});o.term=n.term||'';return o}).filter(function(n){return n.term});
 var materials=(ST.materials||[]).map(function(m){return{id:m.id,name:m.name,module:m.module||'',topics:(m.topics||[]).map(function(t){return{id:t.id,name:t.name,status:t.status||'',subKey:t.subKey||'',position:t.position||''}})}}).filter(function(m){return m.name});
 var logs=(ST.practiceLogs||[]).map(function(x){return{id:x.id,materialId:x.materialId,topicId:x.topicId,materialName:x.materialName||'',topicName:x.topicName||'',module:x.module||'',subKey:x.subKey||'',total:num(x.total),correct:num(x.correct),tier:x.tier||'',planRate:x.planRate==null?null:num(x.planRate),note:x.note||'',date:x.date||'',createdAt:x.createdAt||Date.now()}}).filter(function(x){return x.total&&x.correct!=null});
 return Promise.all(notes.map(function(n){return packAnswerWithImages(n.images||'').then(function(imgs){var o=Object.assign({},n);if(imgs)o.images=imgs;else delete o.images;return o})})).then(function(ns){
  var reasonHints=buildReasonHints();
  var out={app:'kaogong-workbench',type:'library',version:5,createdAt:new Date().toISOString(),sources:sources,papers:(ST.papers||[]).map(function(p){return{id:p.id,name:p.name,date:p.date,source:p.source}}),notes:ns,materials:materials,practiceLogs:logs,reasonHints:reasonHints};
  var blob=new Blob([JSON.stringify(out)],{type:'application/json'}),nm='考公资料给电脑-'+today()+'.json';
  deliverBlob(blob,nm).then(function(o){toast((o&&o.native?'已保存到 '+o.path+'：':'已导出 ')+sources.length+' 个来源、'+ns.length+' 个知识点、'+materials.length+' 本资料、'+logs.length+' 条练习册记录、'+reasonHints.length+' 条历史错因')}).catch(function(){toast('导出失败')});
 }).catch(function(){toast('导出失败：图片读取出错')})}

/* ============ 打印日计划：设置面板 + 多页打印页（规划=今日安排，清单=今日任务） ============ */
/* 与定稿预览 print_preview_v164.html 同一套样式，下面每条 CSS 都对齐，别随意改 */
var PRINT_CSS=[
":root{--paper:#FFFFFF;--grid:#EDF1EA;--line:#E4E8E1;--frame:#D8DED5;--ink:#303530;--sub:#707870;--mut:#A2A9A1;--teal:#2F7A62;--tealbg:#E7F4EE;--purple:#5A54A5;--purplebg:#EEEdfa;--amber:#A86E1D;--amberbg:#FCF2DF;--blue:#3E7196;--bluebg:#E9F2F8;--rose:#A96479;--rosebg:#F9EDF1}",
"*{box-sizing:border-box;margin:0;padding:0}",
'body{background:#F1F3EF;color:var(--ink);font-family:"PingFang SC","Microsoft YaHei",sans-serif;display:flex;flex-direction:column;align-items:center;gap:12px;padding:14px 12px}',
".paper{width:210mm;height:297mm;position:relative;overflow:hidden;padding:7mm;background:#fff;border-radius:12px;background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:7mm 7mm;box-shadow:0 10px 32px rgba(40,50,40,.12);flex:0 0 auto;margin:0}",
".fid{position:absolute;width:4mm;height:4mm;background:#111;border-radius:.6mm;z-index:5}",
".fid[data-c=tl]{left:4mm;top:4mm}",
".fid[data-c=tr]{right:4mm;top:4mm}",
".fid[data-c=br]{right:4mm;bottom:4mm}",
".fid[data-c=bl]{left:4mm;bottom:4mm}",
'.hand{font-family:"Kaiti SC","STKaiti","KaiTi","楷体",serif}',
".hd{height:7mm;display:grid;grid-template-columns:119mm 77mm;align-items:center}",
".hd-l,.hd-r{display:flex;align-items:center;gap:2mm;min-width:0}",
".hd-r{justify-content:flex-start}",
".chip{display:inline-flex;align-items:center;gap:1.5mm;border-radius:999px;padding:2px 9px;font-size:10px;font-weight:600;white-space:nowrap;flex:0 0 auto}",
".chip.g{background:var(--tealbg);color:var(--teal)}",".chip.p{background:var(--purplebg);color:var(--purple)}",
".date-v{font-size:11px;letter-spacing:.5px;color:var(--ink);border-bottom:1px solid var(--frame);padding-bottom:1px}",
".week{font-size:10px;color:var(--sub);white-space:nowrap}",
".core{display:flex;align-items:center;gap:2mm;flex:1;min-width:0}",
".core .txt{font-size:11px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
".main{display:grid;grid-template-columns:112mm 7mm 77mm;height:269mm}",
".tt{grid-column:1;display:flex;flex-direction:column}",".sd{grid-column:3;display:flex;flex-direction:column}",
".head{height:8mm;display:grid;grid-template-columns:70mm 7mm 35mm;align-items:center;background:var(--purplebg);border-radius:8px 8px 0 0;border:1px solid #E3E1F4;border-bottom:0;font-size:12px;color:var(--purple);font-weight:700}",
".head span{text-align:center}.head .en{font-style:italic;font-weight:400;color:#9A96C4;font-size:10px}",
".head.side-head{display:flex;justify-content:space-between;padding:0 5mm}",
".tt-body{position:relative;flex:1;border:1px solid var(--frame);border-top:0;border-radius:0 0 8px 8px;background:rgba(255,255,255,.35)}",
".sd-body{position:relative;flex:1;border:1px solid var(--frame);border-top:0;border-radius:0 0 8px 8px;display:flex;flex-direction:column;background:rgba(255,255,255,.35);overflow:hidden}",
".vline{position:absolute;top:0;bottom:0;border-left:1px solid #D8DED5}",".vline.a{left:70mm}.vline.b{left:77mm}",
".actual{position:absolute;left:77mm;right:0;top:0;bottom:0;background:rgba(231,244,238,.3)}",
".hr{position:absolute;left:70mm;width:7mm;text-align:center;line-height:1;font-size:12px;font-weight:700;color:#9AA09A;transform:translateY(-.5mm)}",
".fx{position:absolute;left:1.5mm;width:67mm;display:flex;align-items:center;gap:2px;z-index:2;padding:0 3px;background:rgba(255,255,255,.5);border-left:2px solid #E2E7E0;border-radius:4px;font-weight:400;font-size:11px;color:#A6ADA5;white-space:nowrap;overflow:hidden}",
".fx.study{background:rgba(231,244,238,.2);border-left-color:#DDE6DF;color:#A9BDAF}",
".fx.recite{background:rgba(238,237,250,.22);border-left-color:#E2DDF0;color:#B5AECB}",
".fx.chk{color:#4C6E58;font-weight:500}",
".fx.xs{font-size:11px;padding:0 2px;border-radius:3px;overflow:visible;z-index:5;width:auto;max-width:66mm;background:#fff;border:1px solid var(--line);border-left:2px solid #E2E7E0;box-shadow:0 1px 2px rgba(50,60,50,.05)}",
".fx .fcb{width:12px;height:12px;border:1.6px solid #C5654E;border-radius:2px;background:#fff;flex:0 0 auto}",
".fx .fno{font-size:10px;font-weight:700;color:#C5654E;margin-right:2px}",
".fx .ft{margin-left:auto;font-size:10px;color:#A8AEA6}",
".tcard{position:absolute;left:1.5mm;width:67mm;border-radius:7px;padding:2.5px 5px 2.5px 4px;border:1px solid rgba(0,0,0,.03);border-left:3px solid;overflow:hidden;box-shadow:0 1px 2px rgba(50,60,50,.04)}",
".tcard.teal{background:var(--tealbg);border-left-color:var(--teal)}",".tcard.amber{background:var(--amberbg);border-left-color:var(--amber)}",
".tcard.purple{background:var(--purplebg);border-left-color:var(--purple)}",".tcard.blue{background:var(--bluebg);border-left-color:var(--blue)}",
/* v171：阶段单字徽章——预=预习资料，课=网课，复=复盘，背=背诵 */
".ph{display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;flex:0 0 auto;border-radius:3px;font-size:9px;font-weight:700;line-height:1;letter-spacing:0}",
".ph.pre{background:var(--tealbg);color:var(--teal);border:1px solid #BFDCCE}",
".ph.learn{background:var(--amberbg);color:var(--amber);border:1px solid #E8D2AA}",
".ph.rev{background:var(--purplebg);color:var(--purple);border:1px solid #D2CFEA}",
".ph.mem{background:var(--bluebg);color:var(--blue);border:1px solid #C7DCEA}",
".tcard.mini .ph,.li .ph{width:11px;height:11px;font-size:8px}",
".tcard .cb{width:12px;height:12px;border:1.5px solid #8E968D;border-radius:2px;background:#fff;flex:0 0 auto}",
".tc-top{display:flex;align-items:center;gap:3px;font-size:11px;line-height:1.2;white-space:nowrap}",
".code{font-size:11px;color:var(--sub);background:#fff;border:1px solid var(--line);border-radius:4px;padding:0 3px;flex:0 0 auto}",
".tm{font-weight:800;color:var(--ink)}",".du{color:var(--sub)}",".rec{margin-left:auto;color:var(--mut);font-size:11px}",
".tc-nm{font-size:11px;line-height:1.25;color:var(--ink);margin-top:2px;overflow:hidden;word-break:break-all;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}",
".tcard.mini{display:flex;align-items:center;gap:3px;padding:0 4px;font-size:10px;line-height:1.1;overflow:hidden;white-space:nowrap}",
".tcard.mini .cb{width:10px;height:10px;border-radius:2px;flex:0 0 auto}",
".tcard.mini .tc-nm{margin:0;font-size:10px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:clip;flex:1;min-width:0}",
".tcard.mini.two,.tcard.mini.wrap{white-space:normal;align-items:flex-start;padding:2px 4px}",
".tcard.mini.two .tc-nm{white-space:normal;font-size:9px;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}",
".tcard.mini.wrap .tc-nm{white-space:normal;font-size:9px;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5}",
".tcard.mini.two .code,.tcard.mini.two .tm,.tcard.mini.wrap .code,.tcard.mini.wrap .tm{font-size:9px}",
".tcard.mini .code{font-size:10px;padding:0 2px}",".tcard.mini .tm{font-size:10px}",
".lists{flex:1;display:flex;flex-direction:column;min-height:0}",
".li{flex:0 0 7mm;height:7mm;position:relative;overflow:hidden}",
".li .cb{position:absolute;left:1mm;top:50%;transform:translateY(-50%);width:4.4mm;height:4.4mm;border:1.6px solid #A9B1A7;border-radius:2px;background:#fff}",
'.li .in{position:absolute;left:7mm;right:0;top:0;height:7mm;display:flex;align-items:center;gap:4px;font-family:"Kaiti SC","STKaiti","KaiTi","楷体",serif;font-size:12px;color:#454B44}',
".li .code{font-size:7px;color:#9AA09A;padding:0 2px;flex:0 0 auto}",
".li .nm{flex:1;min-width:0;color:#454B44;white-space:normal;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;word-break:break-all;line-height:1.2;font-size:11px}",
".li .min{color:var(--mut);font-size:10px;width:7mm;flex:0 0 7mm;height:7mm;display:flex;align-items:center;justify-content:center;border-left:1px solid #D8DED5;margin-left:1mm;margin-right:-1px;align-self:stretch}",
".sum{flex:0 0 auto;border-top:1px solid var(--frame);background:#FAFBF8;padding:1.5mm 4mm}",
".sum .row{display:flex;align-items:center;gap:4px;height:9mm;font-size:12px;color:#5A625A;border-bottom:1px solid #EEF1EB}",".sum .row:last-child{border-bottom:0}",
".sum .lab{width:12mm;flex:0 0 auto;color:#5A625A;font-weight:600;font-size:12px}",
".faces{display:flex;gap:2px;align-items:center}",".face{width:16px;height:16px;display:inline-block}",
".fchk{width:10px;height:10px;border:1px solid #C8CEC5;border-radius:2px;background:#fff;display:inline-block;margin-left:1px}",
".cups{display:flex;gap:2px;align-items:center}.cup{width:10px;height:13px;border:1px solid #A9C9B6;border-radius:2px 2px 4px 4px;background:var(--tealbg)}",
".ml{font-size:11px;color:#7A827A}",".blank{border-bottom:1px solid #C9D0C6;min-width:11mm;height:12px;flex:1}",
".rv{flex:0 0 auto;border-top:1px solid var(--frame);background:#fff;padding:1mm 4mm}",
".rv h5{font-size:12px;color:var(--purple);font-weight:700;line-height:7mm;display:flex;align-items:center;gap:3px}",
'.rv h5:before{content:"";width:5px;height:5px;border-radius:50%;background:var(--purple)}',
".rv .q{display:flex;align-items:center;gap:4px;font-size:11px;color:#5A625A;height:8mm}",
".rv .q i{width:13px;height:13px;border-radius:50%;background:var(--purplebg);color:var(--purple);font-size:8px;font-style:normal;display:flex;align-items:center;justify-content:center;flex:0 0 auto}",
".rv .q .ln{flex:1;border-bottom:1px solid #D8DED5;height:10px}",
".hab{flex:0 0 auto;border-top:1px solid var(--frame);background:var(--amberbg);padding:1mm 4mm 1.5mm}",
".hab .hh{display:flex;align-items:center;justify-content:space-between;height:6.5mm}",
".hab .hh b{font-size:12px;color:#9A6A18;font-weight:700;display:flex;align-items:center;gap:3px}",
'.hab .hh b:before{content:"";width:5px;height:5px;border-radius:50%;background:#D9A64E}',
".hab .hint{font-size:9px;color:#A98B5B}",".hab .chips{display:flex;gap:2mm;flex-wrap:wrap}",
".hbitem{display:inline-flex;align-items:center;gap:3px;background:#fff;border:1px solid #EAD9B8;border-radius:999px;padding:2px 8px;font-size:11px;color:#7A633F}",
".hbitem .cb{width:11px;height:11px;border:1.5px solid #BFA471;border-radius:3px;background:#fff}",
".hbitem .hc{font-size:8px;color:#B39B76}",
".foot{height:7mm;display:flex;align-items:center;justify-content:space-between;font-size:7.5px;color:var(--mut)}",
".tip{background:var(--amberbg);border:1px solid #EAD9B8;border-radius:999px;padding:1px 7px;color:#9A6A18;font-size:7.5px}",
"@page{size:A4;margin:0}",
"@media print{*,*::before,*::after{box-shadow:none!important}body{background:#fff;padding:0;gap:0;display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact}.paper{background-image:repeating-linear-gradient(0deg,var(--grid) 0 1px,transparent 1px 7mm),repeating-linear-gradient(90deg,var(--grid) 0 1px,transparent 1px 7mm)!important;background-size:auto!important;box-shadow:none;border-radius:0;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;page-break-after:always;break-after:page}.paper:last-child{page-break-after:auto;break-after:auto}}"
].join("\n");

function defaultPrintForm(){var t=today();return {mode:2,from:t,to:addDays(t,1)}}
function printDays(f){
 var from=f.from||today(),to=f.to||from;
 var out=[],d=from,guard=0;
 while(d<=to&&guard<60){out.push(d);d=addDays(d,1);guard++}
 return out;
}
function printPlanSheet(){
 var f=UI.printForm||defaultPrintForm();UI.printForm=f;
 var h='<h2>打印日计划</h2><div class="note blue" style="margin-bottom:10px">A4 一天一页，连续打印。规划来自「今日安排」，清单来自「今日任务」。手勾后拍照认勾可写回 App。</div>';
 h+='<div class="small" style="margin:10px 0 6px">一次打印几天</div>';
 h+='<div class="chips" style="margin-bottom:6px">'
  +'<button class="chip '+(f.mode===2?'on':'')+'" data-act="print-mode" data-v="2">2 天 · 常用</button>'
  +'<button class="chip '+(f.mode===4?'on':'')+'" data-act="print-mode" data-v="4">4 天</button>'
  +'<button class="chip '+(f.mode===0?'on':'')+'" data-act="print-mode" data-v="0">自定义</button></div>';
 h+='<div class="tiny muted" style="margin-bottom:10px">选 2 / 4 天后，结束日按起始日自动往后数；自定义可自己选任意区间。</div>';
 h+='<div class="grid2"><div class="field"><label>起始日</label><input id="pp-from" type="date" value="'+esc(f.from)+'" onchange="readPrintForm()"></div>'
  +'<div class="field"><label>结束日'+(f.mode?' · 自动':'')+'</label><input id="pp-to" type="date" value="'+esc(f.to)+'" '+(f.mode?'disabled':'')+' onchange="readPrintForm()"></div></div>';
 h+='<div id="pp-range" class="tiny muted" style="margin:8px 0 12px"></div>';
 h+='<div class="grid2"><button class="btn" data-act="print-preview">打印预览</button><button class="btn primary" data-act="print-go">生成打印页</button></div>'
  +'<button class="btn wide" data-act="print-export-pdf" style="margin-top:6px">导出 PDF · 矢量清晰版（手机用这个）</button>';
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:8px">关闭</button>';
 showSheet(h);refreshPrintRange();
}
function readPrintForm(){
 var g=function(id){var e=document.getElementById(id);return e?e.value:''};
 var f=UI.printForm||defaultPrintForm();
 f.from=g('pp-from')||f.from;f.to=g('pp-to')||f.to;
 if(f.mode===2)f.to=addDays(f.from,1);
 else if(f.mode===4)f.to=addDays(f.from,3);
 if(f.to<f.from)f.to=f.from;
 UI.printForm=f;refreshPrintRange();return f;
}
function refreshPrintRange(){
 var box=document.getElementById('pp-range');if(!box)return;
 var f=UI.printForm||defaultPrintForm(),ds=printDays(f);
 box.innerHTML='共 '+ds.length+' 天：'+cnDate(ds[0])+' – '+cnDate(ds[ds.length-1])+'（'+ds[0]+' 至 '+ds[ds.length-1]+'）';
}
function fmtMin(m){m=Math.round(m);return pad(Math.floor(m/60))+':'+pad(m%60)}
/* v171：阶段只用单字区分，规划和清单都挂同一枚徽章。
   预=资料预习，课=网课，复=复盘，背=背诵；拿不到阶段就不硬猜，留空不误导。 */
function printPhaseFromText(s){
 s=String(s||'');
 if(/^(资料\s*·\s*)?预习/.test(s))return {c:'预',cls:'pre',bg:'teal'};
 if(/^复盘/.test(s))return {c:'复',cls:'rev',bg:'purple'};
 if(/^网课/.test(s))return {c:'课',cls:'learn',bg:'amber'};
 if(/背诵|闪卡|知识点/.test(s))return {c:'背',cls:'mem',bg:'blue'};
 return null;
}
function printPhaseOf(task){
 var key=String((task&&task.key)||''),src=null;
 if(key.indexOf('t')===0)src=(ST.tasks||[]).find(function(x){return 't'+x.id===key});
 var rf=(src&&src.ref)||(task&&task.ref)||{};
 var ph=rf.phase||(src&&src.phase)||(task&&task.phase)||'';
 var ty=rf.type||(task&&task.type)||'';
 var tx=(src&&src.text)||(task&&task.label)||'';
 if(ph==='preview')return {c:'预',cls:'pre',bg:'teal'};
 if(ph==='review')return {c:'复',cls:'rev',bg:'purple'};
 if(ph==='learn'||ty==='course')return {c:'课',cls:'learn',bg:'amber'};
 if(ty==='memory')return {c:'背',cls:'mem',bg:'blue'};
 return printPhaseFromText(tx);
}
function printClsOf(t){var p=printPhaseOf(t);return p?p.bg:'teal'}
function printPhaseTag(p){
 if(!p)return '';
 var name={pre:'预习',learn:'网课',rev:'复盘',mem:'背诵'}[p.cls]||'';
 return '<span class="ph '+p.cls+'" title="'+name+'">'+p.c+'</span>';
}
function printFixedOf(d){
 return currentFixed(d).map(function(f){
  var s=f.start||'',e=f.end||'';
  if(minOf(e)<=minOf(s))e='24:00';                 /* 跨午夜（睡觉 23:00–06:30）当天只画到 24:00 */
  var lb=String(f.label||'固定事项');
  var cls=f.study?'study':(/背诵|晨读/.test(lb)?'recite':'');
  return {s:s,e:e,label:s+'–'+e+' '+lb,cls:cls,check:!!f.study,id:f.id||''};
 });
}
/* v166：打印卡片文案用「AI 原文 + 讲次日期」，不再显示看不懂的「第 N 讲」。
   原始 text 里本就写着讲册/专题/篇号/题目（如「超大杯刷题12（第70–75篇）」「挑战图推700题（三）」），
   但 App 展示时经 taskText() 改写成「网课 · 超大杯刷题营 第 31 讲」把这些弄丢了。
   这里从 ST.tasks 取回原文，清洗掉执行细节和「第 N 讲」编号，再从课程表补讲次日期。 */
function printLabel(task){
 var key=String((task&&task.key)||''),raw='',ref=null;
 if(key.indexOf('t')===0){
  var src=(ST.tasks||[]).find(function(x){return 't'+x.id===key});
  if(src){raw=String(src.text||'');ref=src.ref||null}
 }
 if(!raw)raw=String((task&&task.label)||'');
 var s=raw;
 /* 去阶段前缀：资料 · 预习 / 网课 / 复盘，只留具体内容 */
 s=s.replace(/^(资料\s*·\s*预习|网课|复盘)\s*[·：:]\s*/,'');
 /* 括号处理：纯执行细节（倍速/对答案/限时/分钟写/分段）整段丢；
    含篇号/题号/序号的定位括号则整段保留（如「第70–75篇」「（三）」），前面补空格分隔。 */
 function cleanParen(m,inner){
  /* 先抠定位信息：第70–75篇 / 第3题 / 第2套 / （三） 这类保留 */
  var loc=inner.match(/第\s*[\d零一二三四五六七八九十百]+\s*(?:[–\-~至到]\s*[\d零一二三四五六七八九十百]+\s*)?(?:篇|题|套|页|道)/);
  if(loc)return ' '+loc[0];
  if(/^[（(][一二三四五六七八九十百\d]+[)）]$/.test(m))return ' '+m;  /* 纯序号（三）/（2） */
  if(/倍速|对答案|限时|分钟写|\d+\/\d+/.test(inner))return '';         /* 纯执行细节丢 */
  return ' '+m;
 }
 s=s.replace(/（([^）]*)）/g,cleanParen).replace(/\(([^)]*)\)/g,cleanParen);
 /* 去「第 N 讲」编号（用户看不出是哪讲），保留紧跟其后的讲册/专题 */
 s=s.replace(/第\s*[0-9零一二三四五六七八九十百]+\s*讲[\s·:：、]*/g,'');
 /* 分段尾巴（1/2）（2/2） */
 s=s.replace(/（\s*\d+\s*\/\s*\d+\s*）/g,'').replace(/\(\s*\d+\s*\/\s*\d+\s*\)/g,'');
 /* 讲次日期：从课程表该讲的 date 补（如 9月26日），去重 */
 var dt='';
 if(ref&&ref.type==='course'&&ref.lesson){
  var c=(ST.courses||[]).find(function(y){return y.id===ref.id});
  if(c){var ls=(c.lessons||[]).find(function(y){return num(y.no)===num(ref.lesson)});
   if(ls&&ls.date)dt=String(ls.date).trim();
   if(!s)c&&(s=String(c.name||''));
  }
 }
 s=s.replace(/\s{2,}/g,' ').replace(/^[·：:\s]+|[·：:\s]+$/g,'').trim();
 if(dt&&s.indexOf(dt)<0)s=(s?dt+' · '+s:dt);
 return s||String((task&&task.label)||'专项练习');
}
function printTasksOf(d){
 var plan=buildPlan(d);
 return (plan.assigned||[]).map(function(a,i){
  var t=a.task,lab=printLabel(t),rc=t&&t.custom;
  var showReal=rc&&rc.type==='recite'&&rc.start!=null&&rc.end!=null;
  var est=num(t.dispEst)!=null?num(t.dispEst):(num(t.est)||Math.max(1,Math.round((a.end-a.start))));
  return {code:'A'+pad(i+1),key:String((t&&t.key)||''),start:fmtMin(showReal?rc.start:a.start),end:fmtMin(showReal?rc.end:a.end),est:est,
   label:lab,short:lab.length>16?lab.slice(0,16)+'…':lab,text:lab,cls:printClsOf(t),phase:printPhaseOf(t)};
 });
}
function printListOf(d){
 var out=[],seen={};
 function add(x,p){x=String(x||'').trim();if(x&&!seen[x]){seen[x]=1;out.push({label:x,phase:p||printPhaseFromText(x)})}}
 /* v235：清单与左栏「今日规划」严格同源、一一对应，都来自 buildPlan(d).assigned */
 printTasksOf(d).forEach(function(t){add(t.label,t.phase)});
 return out.slice(0,24);
}
function printHabitsOf(d){
 var on=ST.focusHabitLog[d]||[];
 return (ST.focusHabits||[]).map(function(hb,i){return {id:hb.id,code:'H'+(i+1),name:hb.name,on:on.indexOf(hb.id)>=0}});
}
function printEsc(x){return String(x==null?'':x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function printPageHTML(d){
 var FIXED=printFixedOf(d),TASKS=printTasksOf(d),LISTS=printListOf(d),HABITS=printHabitsOf(d);
 var dateV=d.replace(/-/g,' / '),weekV='周'+['日','一','二','三','四','五','六'][new Date(d+'T00:00:00').getDay()];
 /* v166：今日核心只写模块，不写具体篇号/数量。
    模块取课程/资料的 module 字段（资料分析、判断推理…），没有就按阶段映射成 网课 / 资料 / 复盘。 */
 var coreSeen={},coreMods=[];
 (buildPlan(d).assigned||[]).forEach(function(a){
  var tk=a.task,key=String((tk&&tk.key)||''),m='';
  if(key.indexOf('t')===0){
   var src=(ST.tasks||[]).find(function(x){return 't'+x.id===key});
   if(src){
    var rf=src.ref||{},co=rf.type==='course'&&(ST.courses||[]).find(function(y){return y.id===rf.id});
    var mt=rf.type==='material'&&(ST.materials||[]).find(function(y){return y.id===rf.id});
    m=(co&&co.module)||(mt&&mt.module)||'';
    if(!m)m=rf.phase==='preview'?'资料':rf.phase==='review'?'复盘':rf.phase==='learn'?'网课':'';
   }
  }
  if(!m&&tk&&tk.phase)m=tk.phase==='preview'?'资料':tk.phase==='review'?'复盘':tk.phase==='learn'?'网课':'';
  /* 兜底：手动清单 / 无 ref 的任务，按文案关键词归模块，保证核心区不空 */
  if(!m){
   var lb=String((tk&&tk.label)||'');
   m=/背诵|闪卡|知识点/.test(lb)?'背诵':/复盘|错题/.test(lb)?'复盘':/资料|预习/.test(lb)?'资料':/网课|第\s*\d+\s*讲/.test(lb)?'网课':/模考|套卷|真题/.test(lb)?'套卷':(tk&&tk.type==='memory'?'背诵':'');
  }
  m=String(m).trim();if(m&&!coreSeen[m]){coreSeen[m]=1;coreMods.push(m)}
 });
 var core=coreMods.slice(0,4).join(' · ');
 /* 左栏时间轴。v169：刻度 6–23（17 小时铺满 tt-body≈261mm），每小时 UNIT 更宽，
    卡片有更多垂直空间；超出 23:00 的部分（睡觉段）裁到 23:00。 */
 var UNIT=15.2,body='';
 body+='<div class="hd"><span class="hd-l"><span class="chip p">今日核心</span><span class="core"><span class="txt hand">'+printEsc(core)+'</span></span></span>'
  +'<span class="hd-r"><span class="chip g">日期</span><span class="date-v hand">'+dateV+'</span><span class="week hand">'+weekV+'</span></span></div>';
 body+='<div class="main"><div class="tt"><div class="head"><span>规划</span><span class="en">time</span><span>实际</span></div><div class="tt-body"><div class="actual"></div><div class="vline a"></div><div class="vline b"></div>';
 function pmin(t){var a=t.split(':');return Math.min((+a[0])*60+(+a[1]),1380)}  /* 23:00 封顶 */
 function pos(t){return (pmin(t)-360)/60*UNIT}
 function hgt(s,e){return Math.max(0,(pmin(e)-pmin(s))/60*UNIT)}
 for(var hh=6;hh<=23;hh++)body+='<div class="hr" style="top:'+((hh-6)*UNIT)+'mm">'+hh+'</div>';
 /* v166：固定时段与任务卡统一按「视觉高度」排布。
    旧逻辑用时间高度做 style.height，但 xs/mini 卡被内容撑开后远高于时间高度（overflow:visible），
    于是 A01/A02 两个 0 分钟卡互压、F9 压住 A04 顶边。这里把所有条目合成一列按期望时间排序，
    逐个顺延到前一个的可见盒之外，保证任意两个盒子不重叠；卡片仍可超出原时间格（用户允许）。 */
 var NARROW=4.5,MIN_FX=3.0,MIN_TK=2.9,MINI_AT=8.5,MAXB=258,fidx=0,tailFixed=[];
 /* v169：刻度放大到 6–23，卡片「空隙自适应」——
    - 后面到下一张有余量 → 撑高、显示完整专题名（该宽就宽）；
    - 密集短卡（后方没空隙）→ 精简成一行窄卡（该窄就窄）；
    - 顶部锚定自己的时间刻度，只在真正挤到一起时小幅下移，遇到空隙立刻归位，
      误差不跨空隙累积；完整文案仍在 title 与右侧清单。 */
 function printTextLines(s,maxCh){s=String(s||'');var w=0,ln=1;
  for(var i=0;i<s.length;i++){var c=s.charCodeAt(i),cw=c>255?1:0.55;if(w+cw>maxCh){ln++;w=cw}else w+=cw}return ln}
 /* 极短卡精简标签：只删日期前缀和"＋方法卡/＋错题归类"尾巴，保留讲册/专题/题号全文，
    不再 slice 截断、不产生省略号；放不下由 CSS 单行 clip 处理，完整文案仍在 title 与右侧清单。 */
 function printTightLabel(s){
  s=String(s||'');
  s=s.replace(/^\d{1,2}月\d{1,2}日\s*[·:：]\s*/,'');
  s=s.replace(/[＋+]\s*方法卡.*$/,'').replace(/[：:]\s*错题归类.*$/,'');
  return s.trim()||'任务';
 }
 /* 两行短卡：只去冗余日期前缀，保留「错题归类＋方法卡」等尾巴 */
 function printDateLessLabel(s){
  s=String(s||'').replace(/^\d{1,2}月\d{1,2}日\s*[·:：]\s*/,'');
  return s.trim()||'任务';
 }
 var items=[];
 FIXED.forEach(function(f){
  var h=hgt(f.s,f.e),xs=h<NARROW;
  /* 23:00 之后的跨夜段（睡觉）时间格为 0，不进主排布，改画成框底小字，避免占掉末尾短卡的空间 */
  if(h<=0.01){tailFixed.push(f);return}
  items.push({k:'f',d:f,anchor:pos(f.s),h:xs?Math.max(h,MIN_FX):h,xs:xs});
 });
 TASKS.forEach(function(t){
  var h=hgt(t.start,t.end),mini=h<MINI_AT;
  items.push({k:'t',d:t,anchor:pos(t.start),h:h,mini:mini});
 });
 items.sort(function(a,b){return a.anchor-b.anchor||(a.k==='f'?-1:1)});
 /* v183：短卡长标题显示不全的根因是只看「到下一张的空隙」——A04 自身 30min 已够两行，
    却因下一张贴着被压成单行；A03 只有 10min，但前面有空档可借。
    新顺序：自身时长够→直接用全文；不够→借下方空隙；再不够→从上方空档小幅上移；
    都不够才退回一行精简标签。全程仍按 cursor 避让，0 重叠。 */
 var prevBottom=-99;
 items.forEach(function(it,i){
  var next=items[i+1],room=next?(next.anchor-it.anchor):(MAXB-it.anchor);
  it.room=room;
  if(it.k==='f'){
   if(it.xs)it.h=Math.min(Math.max(it.h,MIN_FX),Math.max(MIN_FX,room-0.25));
   prevBottom=it.anchor+it.h;return;
  }
  var t=it.d,lb=String(t.label||t.text||''),lines=printTextLines(lb,it.mini?14:21);
  var fullH,oneH;
  /* v231：单行 mini 卡文字行框约 14px，MIN_TK=2.9mm 会裁掉 3px 字脚，提到 4.1mm 留足上下余量 */
  /* v234：mini 卡长标题不再横向裁切，按实际行数放开 2–5 行高度，后续卡片顺延 */
  if(it.mini){oneH=4.1;fullH=Math.max(4.4,2.2+Math.min(lines,5)*2.9)}
  /* v228：普通卡实际需要 tc-top(约13px)+两行 tc-nm(约30px)+padding ≈ 50px ≈ 13.2mm，
     旧公式 3.4+lines*3.2 对 43min(10.9mm) 的卡片估低了，第二行被 overflow:hidden 裁掉造成叠字。
     提到 4.9+lines*4.3（两行 13.5mm），单行退化至少 8.8mm，保证文字完整不裁切。 */
  else{fullH=Math.max(it.h,4.9+Math.min(lines,2)*4.3);oneH=Math.max(it.h,8.8)}
  /* v229：普通卡(非mini)一律给足两行所需高度，绝不因「到下一张空隙不够」而压矮——
     压矮会让 .tc-nm 被 overflow:hidden 裁掉（A02 10.9mm/需13.2mm、A05 3.35mm/需13.2mm），
     紧挨下一张时视觉上像字叠在一起。后续卡片由下面的 cursor 顺延自动避让；
     mini 卡仍允许在挤不下时退化成单行精简标签（单行高度 MIN_TK 足够）。 */
  var baseH=it.h,own=baseH>=fullH-0.4,below=room>=fullH+0.3,up=0,above=false;
  if(!it.mini){
   it.h=Math.min(fullH,MAXB-it.anchor);it.full=true;
  }else{
   /* v234：一律给足行数所需高度，绝不退化成单行 nowrap（会横向截断文字） */
   it.h=Math.min(fullH,MAXB-it.anchor);it.full=true;
  }
  if(it.h<MIN_TK-0.5)it.h=Math.min(MIN_TK,MAXB-it.anchor);
  prevBottom=it.anchor-(it.up||0)+it.h;
 });
 /* 顶部锚定 + 只向下顺延：绝不把卡片压矮，遇到空隙自动归位，不跨空隙累积 */
 var cursor=-99;
 items.forEach(function(it){
  it.top=Math.max(it.anchor-(it.up||0),cursor+0.25);
  /* v229：贴底时优先整体上移保住卡片高度（后面还有整簇上移吃空隙），不再压矮文字 */
  if(it.top+it.h>MAXB)it.top=Math.max(cursor+0.25,MAXB-it.h);
  cursor=it.top+it.h;
 });
 /* v183：末尾一簇仍越过 23 刻度时，把整簇一起上移，吃掉的只是簇上方真实空隙，
    相对间距不变，既不重叠也不压缩徽章高度。 */
 if(cursor>MAXB){
  var over=cursor-MAXB;
  for(var q=0;q<items.length&&over>0.001;q++){
   var gap=items[q].top-((q?items[q-1].top+items[q-1].h:-99)+0.25);
   if(gap<=0.05)continue;
   var take=Math.min(gap,over);
   for(var j=q;j<items.length;j++)items[j].top-=take;
   over-=take;
  }
 }
 items.forEach(function(it){
  var top=it.top,h=it.h;
  if(it.k==='f'){
   var f=it.d,tag=f.check?'<span class="fcb"></span><span class="fno">F'+(++fidx)+'</span>':'';
   body+='<div class="fx '+f.cls+(f.check?' chk':'')+(it.xs?' xs':'')+'" style="top:'+top+'mm;height:'+h+'mm" title="'+printEsc(f.label)+'">'+tag+'<span>'+printEsc(f.label)+'</span></div>';
  }else{
   var t=it.d,lb=t.label||t.text;
   /* v183：短卡一律去掉冗余日期前缀（整页顶部已有日期）；两行卡保留全文尾巴，
      只有退化成单行才进一步删「错题归类＋方法卡」尾巴。 */
   if(it.mini)lb=printDateLessLabel(lb);
   var lines=printTextLines(lb,it.mini?14:21);
   var two=it.mini?(lines>=3?' wrap':(lines>=2||h>=5.5?' two':'')):'';  /* v234：3行以上放开到5行，杜绝横向截断 */
   var ph=printPhaseTag(t.phase);
   body+='<div class="tcard '+t.cls+(it.mini?' mini':'')+two+'" style="top:'+top+'mm;height:'+h+'mm" data-id="'+t.code+'" title="'+printEsc(t.text)+'">'
    +(it.mini?'<span class="cb"></span>'+ph+'<span class="code">'+t.code+'</span><span class="tm">'+t.start+'–'+t.end+'</span><span class="tc-nm">'+printEsc(lb)+'</span>'
         :'<div class="tc-top"><span class="cb"></span>'+ph+'<span class="code">'+t.code+'</span><span class="tm">'+t.start+'–'+t.end+'</span><span class="du">'+t.est+'min</span></div><div class="tc-nm">'+printEsc(lb)+'</div>')
    +'</div>';
  }
 });
 /* 跨夜段（23:00 睡觉）画成框底小字，不占主排布空间 */
 tailFixed.forEach(function(f){
  body+='<div class="fx '+f.cls+(f.check?' chk':'')+'" style="top:'+MAXB+'mm;height:3mm" title="'+printEsc(f.label)+'"><span>'+printEsc(f.label)+'</span></div>';
 });
 body+='</div></div><div class="sd"><div class="head side-head"><span>任务清单</span><span class="en">list · 实际min</span></div><div class="sd-body"><div class="lists">';
 for(var li=0;li<Math.max(LISTS.length+1,8);li++){var x=LISTS[li]||{};  /* v236：只留实际条目+1行备用，不再铺24个空框 */
  body+='<div class="li"><span class="cb"></span><div class="in">'+printPhaseTag(x.phase)+'<span class="code">L'+(li+1)+'</span><span class="nm">'+printEsc(x.label||'')+'</span><span class="min"></span></div></div>';
 }
 var faceSvg=[
  '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="7" fill="#FBE7C6"/><path d="M5 6.3q1.2-.9 2.4 0M8.6 6.3q1.2-.9 2.4 0" stroke="#A8824A" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M5.3 9.6q2.7 2.6 5.4 0" stroke="#A8824A" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="7" fill="#EAF2D9"/><circle cx="5.6" cy="7" r=".7" fill="#6F8A55"/><circle cx="10.4" cy="7" r=".7" fill="#6F8A55"/><path d="M5.8 9.8q2.2 1.8 4.4 0" stroke="#6F8A55" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="7" fill="#E7E4F6"/><circle cx="5.6" cy="7" r=".7" fill="#7C74AE"/><circle cx="10.4" cy="7" r=".7" fill="#7C74AE"/><path d="M6 10.2h4" stroke="#7C74AE" stroke-width=".9" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="7" fill="#DEEAF2"/><circle cx="5.6" cy="7" r=".7" fill="#5E8098"/><circle cx="10.4" cy="7" r=".7" fill="#5E8098"/><path d="M5.7 10.5q2.3-1.8 4.6 0" stroke="#5E8098" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="7" fill="#F8E2E7"/><path d="M5 6q1.2 1 2.4 0M8.6 6q1.2 1 2.4 0" stroke="#B07080" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M5.8 11q2.2-2.4 4.4 0" stroke="#B07080" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>'
 ];
 body+='</div><div class="sum">'
  +'<div class="row"><span class="lab hand">情绪</span><span class="faces">'+faceSvg.map(function(s){return '<span class="face">'+s+'</span><span class="fchk"></span>'}).join('')+'</span></div>'
  +'<div class="row"><span class="lab hand">作息</span><span class="hand">早安</span><span class="blank" style="min-width:12mm"></span><span class="hand">晚安</span><span class="blank" style="min-width:12mm"></span></div>'
  +'<div class="row"><span class="lab hand">喝水</span><span class="cups"><span class="cup"></span><span class="cup"></span><span class="cup"></span><span class="cup"></span></span><span class="ml">550ml/杯</span></div>'
  +'<div class="row"><span class="lab hand">奖励</span><span class="blank"></span></div></div>'
  +'<div class="rv"><h5>今日反思</h5><div class="q"><i>1</i><span>最大收获？</span><span class="ln"></span></div><div class="q"><i>2</i><span>哪里超时？</span><span class="ln"></span></div><div class="q"><i>3</i><span>明天调整？</span><span class="ln"></span></div></div>'
  +'<div class="hab"><div class="hh"><b>习惯打卡</b><span class="hint">手勾 → 拍照 → 同步 APP</span></div><div class="chips">'
  +HABITS.map(function(x){return '<span class="hbitem" data-hid="'+x.id+'"><span class="cb"'+(x.on?' style="background:#D9A64E;border-color:#B98A32"':'')+'></span>'+printEsc(x.name)+'<span class="hc">'+x.code+'</span></span>'}).join('')
  +'</div></div></div></div></div>';
 body+='<div class="foot"><span class="tip">手勾完成 → 拍照 → 自动识别打卡（A=学习 F=固定时段 L=清单 H=习惯）</span><span>考公工作台 · 日计划打印</span></div>';
 /* v181：四角实心黑方块定位标（仿答题卡 fiducial）——认勾时检测这四个黑块做透视校正，
    不受暖光/阴影/桌面颜色影响，根治白纸角检测在暖光下失效导致的下半页串位。方块在 padding 区，不遮挡内容。 */
 body+='<span class="fid" data-c="tl"></span><span class="fid" data-c="tr"></span><span class="fid" data-c="br"></span><span class="fid" data-c="bl"></span>';
 return '<div class="paper">'+body+'</div>';
}
/* v165：手机上 blob 打印页是固定 210mm（约 794px）宽。若用 width=device-width，
   窄屏会把「规划」左栏裁到屏幕外（用户截图里只看到卡片尾巴）。改成固定 viewport 宽 800px，
   让手机浏览器把整张 A4 等比缩放到可见宽度（像看一张图片）；桌面/打印不受影响，
   @media print 里 paper 仍是 100% A4 原尺寸出纸。 */
function buildPrintHTML(f){
 var ds=printDays(f);
 return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=800, initial-scale=1"><title>日计划打印打卡</title><style>'+PRINT_CSS+'</style></head><body>'
  +ds.map(printPageHTML).join('')+'</body></html>';
}
function openPrintDoc(auto){
 var f=UI.printForm||defaultPrintForm(),html=buildPrintHTML(f);
 var blob=new Blob([html],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob);
 var w=window.open(url,'_blank');
 if(!w){toast('弹窗被拦截，请允许本站弹窗后重试');URL.revokeObjectURL(url);return}
 if(auto){
  var t=setInterval(function(){if(w.document&&w.document.readyState==='complete'){clearInterval(t);try{w.focus();w.print()}catch(e){}}},200);
  setTimeout(function(){clearInterval(t)},6000);
 }
 setTimeout(function(){URL.revokeObjectURL(url)},60000);
}

/* ============ v173 直出 PDF：打印页渲染成图片塞进 jsPDF，手机不用碰打印对话框 ============ */
function printPDFName(f){
 var ds=printDays(f);return '日计划-'+ds[0].replace(/-/g,'')+'-'+ds[ds.length-1].replace(/-/g,'')+'.pdf';
}
/* 用隐藏 iframe 跑同一份打印页 HTML，html2canvas 逐页截图，jsPDF 一天一页 A4。
   和浏览器「打印→存 PDF」不同：手机上不依赖打印对话框的版面设置，点一下直接下载。 */
function renderPrintPDF(f,pg){
 pg=pg||function(){};
 pg(8,'正在准备页面','加载截图组件');
 return loadVendor('html2canvas.min.js',function(){return !!window.html2canvas})
  .then(function(){pg(14,'正在准备页面','加载 PDF 组件');return loadVendor('jspdf.umd.min.js',function(){return !!(window.jspdf&&window.jspdf.jsPDF)})})
  .then(function(){
   pg(20,'正在排版页面','生成打印页');
   var html=buildPrintHTML(f);
   return new Promise(function(res,rej){
    var fr=document.createElement('iframe');
    fr.style.cssText='position:fixed;left:-99999px;top:0;width:820px;height:1300px;border:0';
    fr.srcdoc=html;
    var tm=setTimeout(function(){try{fr.remove()}catch(e){};rej(new Error('打印页渲染超时'))},20000);
    fr.onload=function(){setTimeout(function(){
     try{
      var papers=fr.contentDocument.querySelectorAll('.paper');
      if(!papers.length)throw new Error('没有可导出的打印页');
      var total=papers.length;
      pg(28,'页面已就绪','共 '+total+' 页 · 截图模式');
      var jsPDF=window.jspdf.jsPDF,pdf=new jsPDF({unit:'mm',format:'a4',compress:true}),chain=Promise.resolve();
      Array.prototype.forEach.call(papers,function(paper,i){
       chain=chain.then(function(){
        if(i)pdf.addPage();
        return window.html2canvas(paper,{scale:2,backgroundColor:'#fff',logging:false,useCORS:true,windowWidth:820,windowHeight:1300}).then(function(cv){
         pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,210,297,undefined,'FAST');
         pg(28+62*(i+1)/total,'正在生成第 '+(i+1)+'/'+total+' 页','截图模式 · 文字版失败后的兼容模式');
        });
       });
      });
      chain.then(function(){pg(94,'正在写入文件','共 '+total+' 页');clearTimeout(tm);fr.remove();res(pdf)}).catch(function(e){clearTimeout(tm);fr.remove();rej(e)});
     }catch(e){clearTimeout(tm);try{fr.remove()}catch(x){};rej(e)}
    },150)};
    document.body.appendChild(fr);
   });
  });
}
/* ============ v175 矢量 PDF：按打印页 DOM 位置直接画文字和框，不再截图 ============
   旧版把页面截图塞进 PDF（JPEG），所以打印有噪点、文字选不中。
   这版用 pdf-lib 读同一份打印页的真实 DOM 坐标，把文字、框线、底色画成 PDF 对象；
   中文字体用开源 Droid Sans Fallback（TrueType，各 PDF 阅读器都能正常渲染），
   数字/字母用 PDF 内置 Helvetica，两者按字符分段绘制，中文可选中且不出噪点。 */
function printFontkit(){return window.fontkit&&window.fontkit.create?window.fontkit:(window.fontkit&&window.fontkit.default&&window.fontkit.default.create?window.fontkit.default:null)}
/* v184：默认加载 1MB 精简字体（GB2312 汉字+常用符号），比原 4MB 全量字体嵌入快约 4 倍。
   导出前扫描页面文本，若有精简字体不含的生僻字则自动回退全量字体，保证不缺字。 */
function loadPrintFontBytes(lite){
 var key=lite?'__PRINT_FONT_LITE__':'__PRINT_FONT_FULL__';
 if(window[key])return Promise.resolve(window[key]);
 var url=lite?'vendor/fonts/DroidSansFallbackLite.ttf':'vendor/fonts/DroidSansFallbackFull.ttf';
 return fetch(url).then(function(r){
  if(!r||!r.ok)throw new Error('中文字体加载失败');return r.arrayBuffer()
 }).then(function(b){window[key]=b;return b});
}
/* 扫描打印页文本，检测精简字体是否缺字（生僻汉字）。
   只检测 CJK 汉字区——符号/ASCII 本就不由 Droid 字体绘制（走 Helvetica 或绘制时替换），
   且部分符号全量字体也不含，检测它们会导致无意义的回退。 */
function printFontMissing(doc,liteFontObj){
 var all='',walk=function(el){
  if(el.nodeType===3)all+=el.nodeValue||'';
  else if(el.nodeType===1&&el.nodeName!=='SCRIPT'&&el.nodeName!=='STYLE')Array.prototype.forEach.call(el.childNodes,walk);
 };
 Array.prototype.forEach.call(doc.querySelectorAll('.paper'),walk);
 for(var i=0;i<all.length;i++){
  var cp=all.codePointAt(i);
  if((cp>=0x3400&&cp<=0x9FFF)&&!liteFontObj.hasGlyphForCodePoint(cp))return true;
  if(cp>0xFFFF)i++;
 }
 return false;
}
function renderPrintPDFVector(f,pg){
 pg=pg||function(){};
 pg(5,'正在准备组件','加载矢量 PDF 组件');
 return loadVendor('pdf-lib.min.js',function(){return !!(window.PDFLib&&window.PDFLib.PDFDocument)})
  .then(function(){pg(12,'正在准备组件','加载字体组件');return loadVendor('fontkit.umd.min.js',function(){return !!printFontkit()})})
  .then(function(){pg(20,'正在加载中文字体','首次导出需下载约 1MB 字体');return loadPrintFontBytes(true)})
  .then(function(fontBytes){
   pg(27,'正在排版打印页','生成 A4 页面');
   return new Promise(function(res,rej){
    var fr=document.createElement('iframe');
    fr.style.cssText='position:fixed;left:-99999px;top:0;width:820px;height:1300px;border:0';
    fr.srcdoc=buildPrintHTML(f);
    var tm=setTimeout(function(){try{fr.remove()}catch(e){};rej(new Error('矢量 PDF 渲染超时'))},90000);
    fr.onload=function(){setTimeout(function(){
     (async function(){
      var PDFLib=window.PDFLib,fk=printFontkit();
      var doc=await PDFLib.PDFDocument.create();doc.registerFontkit(fk);
      var fontLite=await doc.embedFont(fontBytes);                   /* v184：1MB 精简字体，嵌入快约 4 倍 */
      var liteObj=fk.create(fontBytes);
      var ascii=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      var asciiBold=await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
      var papers=fr.contentDocument.querySelectorAll('.paper');
      if(!papers.length)throw new Error('没有可导出的打印页');
      var font=fontLite;                                            /* 默认精简；生僻字时回退全量 */
      if(printFontMissing(fr.contentDocument,liteObj)){
       pg(30,'检测到生僻字','改用完整字体，稍候…');
       var fullBytes=await loadPrintFontBytes(false);
       font=await doc.embedFont(fullBytes);
      }
      var total=papers.length;
      pg(40,'页面已就绪','共 '+total+' 页 · 文字版');
      for(var i=0;i<papers.length;i++){
       pg(40+48*i/total,'正在绘制第 '+(i+1)+'/'+total+' 页','矢量文字与勾框');
       await drawPrintPaperVector(doc,font,ascii,asciiBold,papers[i],fr.contentWindow);
       pg(40+48*(i+1)/total,'已绘制第 '+(i+1)+'/'+total+' 页','矢量文字与勾框');
      }
      pg(94,'正在写入 PDF 文件','共 '+total+' 页');
      var bytes=await doc.save();clearTimeout(tm);fr.remove();
      pg(98,'文件已生成','共 '+total+' 页');
      res({blob:new Blob([bytes],{type:'application/pdf'}),pages:papers.length});
     })().catch(function(e){clearTimeout(tm);try{fr.remove()}catch(x){};rej(e)});
    },120)};
    document.body.appendChild(fr);
   });
  });
}
/* v275：通用矢量 PDF 渲染器（供 MD 真题试卷/答题卡复用同一套 DroidSans 矢量引擎）。
   文字、框线、圆点全部矢量；内嵌 PNG/JPEG 原图不二次栅格化；无淡格线。 */
/* v276：宋体子集（GB2312 + 真题实际用字，约 2.5MB），用于 MD 真题矢量 PDF，贴近原卷印刷字体 */
function loadSimSunBytes(){
 if(window.__SIM_SUN_LITE__)return Promise.resolve(window.__SIM_SUN_LITE__);
 return fetch('vendor/fonts/SimSunLite.ttf').then(function(r){
  if(!r||!r.ok)throw new Error('宋体字体加载失败');return r.arrayBuffer()
 }).then(function(b){window.__SIM_SUN_LITE__=b;return b});
}
function renderVectorPapers(papers,win,pg,opt){
 pg=pg||function(){};
 opt=opt||{};
 var wantSong=opt.font==='simsun';
 return loadVendor('pdf-lib.min.js',function(){return !!(window.PDFLib&&window.PDFLib.PDFDocument)})
  .then(function(){return loadVendor('fontkit.umd.min.js',function(){return !!printFontkit()})})
  .then(function(){return wantSong?loadSimSunBytes():loadPrintFontBytes(true)})
  .then(function(fontBytes){
   return (async function(){
    var PDFLib=window.PDFLib,fk=printFontkit();
    var doc=await PDFLib.PDFDocument.create();doc.registerFontkit(fk);
    var fontLite=await doc.embedFont(fontBytes),liteObj=fk.create(fontBytes);
    var ascii=await doc.embedFont(PDFLib.StandardFonts.Helvetica);
    var asciiBold=await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    var font=fontLite;
    if(printFontMissing(win.document,liteObj)){
     if(wantSong){try{font=await doc.embedFont(await loadPrintFontBytes(false))}catch(e){}}
     else font=await doc.embedFont(await loadPrintFontBytes(false));
    }
    for(var i=0;i<papers.length;i++){
     pg(Math.round(30+60*i/papers.length),'绘制第 '+(i+1)+'/'+papers.length+' 页');
     await drawPrintPaperVector(doc,font,ascii,asciiBold,papers[i],win,{grid:false});
    }
    pg(96,'正在生成 PDF');
    var bytes=await doc.save();
    pg(100,'已生成');
    return {blob:new Blob([bytes],{type:'application/pdf'}),pages:papers.length};
   })();
  });
}
window.KG_VECTOR_PDF={renderPapers:renderVectorPapers,deliver:deliverBlob};
async function drawPrintPaperVector(doc,font,ascii,asciiBold,paper,win,opt){
 opt=opt||{};
 var PDFLib=window.PDFLib,PW=595.28,PH=841.89,page=doc.addPage([PW,PH]);
 var pr=paper.getBoundingClientRect(),sx=PW/pr.width,sy=PH/pr.height;
 function pc(v){
  v=String(v||'').trim();if(!v||v==='transparent')return null;
  var m=v.match(/^rgba?\(([^)]+)\)$/i);
  if(m){var a=m[1].split(/[,/]/).map(function(x){return parseFloat(x)});return {r:a[0]||0,g:a[1]||0,b:a[2]||0,a:a.length>3?a[3]:1}}
  if(v.charAt(0)==='#'){var h=v.slice(1);if(h.length===3)h=h.split('').map(function(c){return c+c}).join('');return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),a:1}}
  return null;
 }
 function flat(c){if(!c)return null;var a=c.a==null?1:c.a;if(a<=0)return null;return {r:Math.round(c.r*a+255*(1-a)),g:Math.round(c.g*a+255*(1-a)),b:Math.round(c.b*a+255*(1-a)),a:1}}
 function col(v){var c=flat(pc(v));return c?PDFLib.rgb(c.r/255,c.g/255,c.b/255):null}
 /* v176：打印加深——屏幕上的浅灰字/浅边框在纸上发虚，只压文字与边框的亮度，背景和网格不动 */
 function ink(v,k){
  var c=flat(pc(v));if(!c)return null;
  k=k==null?.72:k;
  return PDFLib.rgb(Math.round(c.r*k)/255,Math.round(c.g*k)/255,Math.round(c.b*k)/255);
 }
 function R(r){return {x:(r.left-pr.left)*sx,y:PH-(r.top-pr.top+r.height)*sy,w:r.width*sx,h:r.height*sy}}
 function bw(cs,s){var w=parseFloat(cs['border'+s+'Width']);return (!w||cs['border'+s+'Style']==='none')?0:w}
 function drawBox(el,cs,r){
  if(el===paper)return;
  var rr={left:Math.max(r.left,pr.left),top:Math.max(r.top,pr.top),right:Math.min(r.right,pr.right),bottom:Math.min(r.bottom,pr.bottom)};
  if(rr.right<=rr.left||rr.bottom<=rr.top)return;
  var q=R({left:rr.left,top:rr.top,width:rr.right-rr.left,height:rr.bottom-rr.top}),bg=col(cs.backgroundColor);
  if(bg)page.drawRectangle({x:q.x,y:q.y,width:q.w,height:q.h,color:bg});
  ['Left','Right','Top','Bottom'].forEach(function(s){
   var w=bw(cs,s);if(!w)return;
   var c=ink(cs['border'+s+'Color'],.68)||PDFLib.rgb(.55,.55,.55),t=Math.min(w*(s==='Top'||s==='Bottom'?sy:sx),s==='Top'||s==='Bottom'?q.h:q.w);
   if(s==='Left')page.drawRectangle({x:q.x,y:q.y,width:t,height:q.h,color:c});
   else if(s==='Right')page.drawRectangle({x:q.x+q.w-t,y:q.y,width:t,height:q.h,color:c});
   else if(s==='Top')page.drawRectangle({x:q.x,y:q.y+q.h-t,width:q.w,height:t,color:c});
   else page.drawRectangle({x:q.x,y:q.y,width:q.w,height:t,color:c});
  });
 }
 function clipOf(el){
  var c={left:pr.left,top:pr.top,right:pr.right,bottom:pr.bottom};
  for(var p=el;p&&p!==paper.parentElement;p=p.parentElement){
   var st=win.getComputedStyle(p);
   if(/hidden|clip/.test(st.overflowX)||/hidden|clip/.test(st.overflowY)){
    var q=p.getBoundingClientRect();
    c.left=Math.max(c.left,q.left);c.top=Math.max(c.top,q.top);c.right=Math.min(c.right,q.right);c.bottom=Math.min(c.bottom,q.bottom);
   }
  }
  return c;
 }
 function runFont(ch,bold){return ch.charCodeAt(0)>255?font:(bold?asciiBold:ascii)}
 function trimWith(f,s,maxW,size){
  s=String(s||'');
  if(f.widthOfTextAtSize(s,size)<=maxW)return s;
  while(s.length>1&&f.widthOfTextAtSize(s,size)>maxW)s=s.slice(0,-1);
  return f.widthOfTextAtSize(s,size)<=maxW?s:'';
 }
 function drawTextNode(node,el,cs){
  var text=String(node.nodeValue||'');if(!text||!/[^\s]/.test(text))return;
  var c=ink(cs.color,.66)||PDFLib.rgb(.18,.18,.18),fs=parseFloat(cs.fontSize)||11,size=fs*sy;
  var bold=parseInt(cs.fontWeight,10)>=600||cs.fontWeight==='bold',clip=clipOf(el);
  /* v222：尊重 CSS 的 -webkit-line-clamp——被 clamp 隐藏的行在 DOM 里仍有字符坐标，
     PDF 逐字符绘制时必须跳过，否则超长文案的多余行会画到相邻条目上造成叠字。 */
  var clamp=parseInt(cs.webkitLineClamp,10)||0;
  var rg=win.document.createRange(),line='',left=0,top=null,lineNo=0;
  function flush(){
   if(!line)return;
   var xPx=Math.max(left,clip.left),base=top+fs*.80;
   if(xPx<clip.right&&base>=clip.top&&top<=clip.bottom+1&&(!clamp||lineNo<=clamp)){
    var s=String(line).replace(/\s+/g,' ').replace(/[–—−]/g,'-'),y=PH-(base-pr.top)*sy,i=0;
    while(i<s.length&&xPx<clip.right){
     var f=runFont(s.charAt(i),bold),j=i+1;
     while(j<s.length&&runFont(s.charAt(j),bold)===f)j++;
     var run=trimWith(f,s.slice(i,j),(clip.right-xPx)*sy,size);
     if(!run)break;
     page.drawText(run,{x:(xPx-pr.left)*sx,y:y,size:size,font:f,color:c});
     xPx+=f.widthOfTextAtSize(run,size)/sx;i=j;
    }
   }
   line='';top=null;
  }
  for(var i=0;i<text.length;i++){
   rg.setStart(node,i);rg.setEnd(node,i+1);
   var q=rg.getBoundingClientRect();
   if(!q.width&&!q.height){line+=text[i];continue}
   if(top===null||Math.abs(q.top-top)>1.2){flush();line=text[i];left=q.left;top=q.top;lineNo++}
   else line+=text[i];
  }
  flush();
 }
 function drawSvg(svg){
  var vb=(svg.getAttribute('viewBox')||'0 0 16 16').split(/[\s,]+/).map(Number),vW=vb[2]||16,vH=vb[3]||16,sr=svg.getBoundingClientRect();
  function P(x,y){return{x:sr.left+(x-vb[0])*sr.width/vW,y:sr.top+(y-vb[1])*sr.height/vH}}
  Array.prototype.forEach.call(svg.querySelectorAll('circle'),function(c){
   var q=c.getBoundingClientRect(),fc=col(c.getAttribute('fill')||win.getComputedStyle(c).fill);
   if(fc&&q.width)page.drawCircle({x:(q.left+q.width/2-pr.left)*sx,y:PH-(q.top+q.height/2-pr.top)*sy,size:Math.max(q.width,q.height)/2*sx,color:fc});
  });
  /* v184：表情的眉毛/嘴巴在 SVG 里是 path（二次贝塞尔/直线），旧版只画 circle 会丢表情，
     只剩圆圈和眼睛点。这里把 path 按 viewBox→屏幕比例采样成短线段画出来，恢复完整笑脸。 */
  Array.prototype.forEach.call(svg.querySelectorAll('path'),function(pa){
   var d=pa.getAttribute('d')||'';if(!d)return;
   var stroke=col(pa.getAttribute('stroke')||win.getComputedStyle(pa).stroke);if(!stroke)return;
   var th=Math.max(.6,(parseFloat(pa.getAttribute('stroke-width'))||.9)*sr.width/vW*sx);
   var toks=d.match(/[MmLlHhVvQqZz]|-?\d*\.?\d+/g)||[],i=0,cx=0,cy=0;
   function nx(){return parseFloat(toks[i++])}
   function seg(x0,y0,x1,y1){
    var a=P(x0,y0),b=P(x1,y1);
    page.drawLine({start:{x:(a.x-pr.left)*sx,y:PH-(a.y-pr.top)*sy},end:{x:(b.x-pr.left)*sx,y:PH-(b.y-pr.top)*sy},thickness:th,color:stroke});
   }
   function quad(x0,y0,c1x,c1y,x1,y1){var px=x0,py=y0;
    for(var k=1;k<=10;k++){var t=k/10,m=1-t,a=m*m,b=2*m*t,c=t*t,xx=a*x0+b*c1x+c*x1,yy=a*y0+b*c1y+c*y1;seg(px,py,xx,yy);px=xx;py=yy}}
   while(i<toks.length){
    var op=toks[i++];
    if(op==='M'){cx=nx();cy=nx()}
    else if(op==='m'){cx+=nx();cy+=nx()}
    else if(op==='L'){var lx=nx(),ly=nx();seg(cx,cy,lx,ly);cx=lx;cy=ly}
    else if(op==='l'){var ldx=nx(),ldy=nx(),lx2=cx+ldx,ly2=cy+ldy;seg(cx,cy,lx2,ly2);cx=lx2;cy=ly2}
    else if(op==='Q'){var qx=nx(),qy=nx(),ex=nx(),ey=nx();quad(cx,cy,qx,qy,ex,ey);cx=ex;cy=ey}
    else if(op==='q'){var dx1=nx(),dy1=nx(),dx2=nx(),dy2=nx(),sx0=cx,sy0=cy;quad(cx,cy,sx0+dx1,sy0+dy1,sx0+dx2,sy0+dy2);cx=sx0+dx2;cy=sy0+dy2}
    else if(op==='H'){var hx=nx();seg(cx,cy,hx,cy);cx=hx}
    else if(op==='h'){var hdx=nx(),hx2=cx+hdx;seg(cx,cy,hx2,cy);cx=hx2}
    else if(op==='V'){var vy=nx();seg(cx,cy,cx,vy);cy=vy}
    else if(op==='v'){var vdy=nx(),vy2=cy+vdy;seg(cx,cy,cx,vy2);cy=vy2}
    else if(op==='Z'||op==='z'){}
   }
  });
 }
 async function walk(el){
  if(el.nodeName==='svg'){drawSvg(el);return}
  if(el.nodeName==='SCRIPT'||el.nodeName==='STYLE')return;
  var cs=win.getComputedStyle(el),q=el.getBoundingClientRect();
  /* 真题图表：嵌入原始 PNG/JPEG 位图，不做二次截图，保证原图清晰度 */
  if(el.nodeName==='IMG'){
   var src=el.getAttribute('src')||'';
   var m=/^data:image\/(png|jpeg|jpg);base64,([\s\S]+)$/i.exec(src);
   if(m&&q.width>0&&q.height>0){
    try{
     var bin=atob(m[2]),arr=new Uint8Array(bin.length);
     for(var k=0;k<bin.length;k++)arr[k]=bin.charCodeAt(k);
     var im=/png/i.test(m[1])?await doc.embedPng(arr):await doc.embedJpg(arr);
     page.drawImage(im,{x:(q.left-pr.left)*sx,y:PH-(q.top+q.height-pr.top)*sy,width:q.width*sx,height:q.height*sy});
    }catch(e){}
   }
   return;
  }
  /* 跨零点固定时段可能在 DOM 里算出超高白底，画出来会盖住页眉；这类只保留文字不画底 */
  var hugeFx=String(el.className||'').indexOf('fx')>=0&&q.height>pr.width/210*40;
  if(q.width>0&&q.height>0&&!hugeFx)drawBox(el,cs,q);
  for(var i=0;i<el.childNodes.length;i++){
   var n=el.childNodes[i];
   if(n.nodeType===3)drawTextNode(n,el,cs);
   else if(n.nodeType===1)await walk(n);
  }
 }
 /* 淡格线：矢量画，不出噪点；试卷/答题卡不画网格 */
 if(opt.grid!==false){
  var grid=col('#EDF1EA'),step=7/25.4*72;
  for(var gx=0;gx<=PW+.1;gx+=step)page.drawLine({start:{x:gx,y:0},end:{x:gx,y:PH},thickness:.35,color:grid});
  for(var gy=0;gy<=PH+.1;gy+=step)page.drawLine({start:{x:0,y:gy},end:{x:PW,y:gy},thickness:.35,color:grid});
 }
 for(var ci=0;ci<paper.childNodes.length;ci++){var cn=paper.childNodes[ci];if(cn.nodeType===1)await walk(cn)}
}
/* v220：把生成的文件落到用户能拿到的地方（PDF/JSON/Excel 通用）。
   APK(WebView) 里 <a download>+blob: 不会真正存文件，必须走原生 WatchGuard.saveFile 写盘；
   网页/电脑端仍用 <a download>（插进 DOM 再 click，部分浏览器要求）。 */
function deliverBlob(blob,name){
 var WG=(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard)||null;
 if(WG&&(WG.saveFile||WG.savePdf)){
  return new Promise(function(res,rej){
   var r=new FileReader();
   r.onload=function(){
    var durl=String(r.result||''),data=durl.indexOf(',')>=0?durl.slice(durl.indexOf(',')+1):'';
    var call=WG.saveFile||WG.savePdf;
    call.call(WG,{data:data,name:name}).then(function(out){
     res({native:true,path:out&&out.path||'下载/考公罗盘',size:out&&out.size||blob.size});
    }).catch(function(e){rej(e)});
   };
   r.onerror=function(){rej(new Error('读取文件失败'))};
   r.readAsDataURL(blob);
  });
 }
 return new Promise(function(res,rej){
  try{
   var url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download=name;a.style.display='none';document.body.appendChild(a);a.click();
   setTimeout(function(){try{a.remove()}catch(e){};URL.revokeObjectURL(url)},60000);
   res({native:false});
  }catch(e){rej(e)}
 });
}
function deliverPDF(blob,name){return deliverBlob(blob,name)}
function exportPrintPDF(){
 readPrintForm();var f=UI.printForm||defaultPrintForm();
 pdfProgShow(2,'正在读取设置','准备导出日计划 PDF');
 var cb=function(p,s,d){pdfProgShow(p,s,d)};
 renderPrintPDFVector(f,cb).then(function(r){
  return deliverPDF(r.blob,printPDFName(f)).then(function(out){
   pdfProgShow(100,'导出完成','已生成 '+r.pages+' 页 · 文字版');
   setTimeout(pdfProgHide,700);
   toast(out&&out.native?('PDF 已保存到 '+out.path+'（'+r.pages+' 页）'):('PDF 已导出 '+r.pages+' 页 · 文字版'));
  });
 }).catch(function(e){
  pdfProgHide();
  toast('清晰版失败，改用兼容模式：'+(e&&e.message||e));
  pdfProgShow(4,'切换兼容模式','截图方式重新生成');
  renderPrintPDF(f,cb).then(function(pdf){
   return new Promise(function(res,rej){
    var blob=pdf.output?pdf.output('blob'):null;
    if(blob&&blob.size)res(blob);else rej(new Error('兼容模式未生成文件'));
   }).then(function(blob){return deliverPDF(blob,printPDFName(f))});
  }).then(function(out){
   pdfProgShow(100,'导出完成','兼容模式 · '+printDays(f).length+' 页');
   setTimeout(pdfProgHide,700);
   toast(out&&out.native?('PDF 已保存到 '+out.path):('兼容模式 PDF 已导出 '+printDays(f).length+' 页'));
  }).catch(function(err){pdfProgHide();toast('PDF 导出失败：'+(err&&err.message||err))});
 });
}

/* ============ v172 拍照认勾：手勾打印页 → 拍照 → 写回 App（只补勾，不撤销已有打卡） ============ */
var SCAN={d:null,img:null,pts:[],boxes:[],results:[],scale:2,cv:null,dispW:0,dispH:0};
/* 四点求透视矩阵：std 坐标 → 照片坐标。反向采样时用 std 像素反算照片像素。 */
function scanHomography(std,photo){
 var A=[],b=[],r,c;
 for(var i=0;i<4;i++){
  var x=std[i].x,y=std[i].y,u=photo[i].x,v=photo[i].y;
  A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);
  A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);
 }
 for(c=0;c<8;c++){
  var piv=c;for(r=c+1;r<8;r++)if(Math.abs(A[r][c])>Math.abs(A[piv][c]))piv=r;
  if(piv!==c){var tp=A[piv];A[piv]=A[c];A[c]=tp;var tb=b[piv];b[piv]=b[c];b[c]=tb}
  var dg=A[c][c];if(Math.abs(dg)<1e-9)return null;
  for(r=c+1;r<8;r++){var f=A[r][c]/dg;for(var k=c;k<8;k++)A[r][k]-=f*A[c][k];b[r]-=f*b[c]}
 }
 var h=new Array(8);
 for(r=7;r>=0;r--){var s=b[r];for(c=r+1;c<8;c++)s-=A[r][c]*h[c];h[r]=s/A[r][r]}
 return [h[0],h[1],h[2],h[3],h[4],h[5],h[6],h[7],1];
}
/* 把照片按四角拉正成标准 A4 图，返回 canvas（坐标与打印页 CSS 像素同尺度） */
function scanWarp(img,pts,W,H,stdPts){
 var s=SCAN.scale||2,out=document.createElement('canvas');
 out.width=Math.round(W*s);out.height=Math.round(H*s);
 // stdPts：参照点在标准坐标里的位置（黑块校正时=四角黑块中心的标准坐标）；默认=纸四角
 var std=stdPts||[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}];
 var Hm=scanHomography(std,pts);
 if(!Hm)throw new Error('四角点无法校正，请重拍一张更平整的照片');
 var sc=document.createElement('canvas');sc.width=img.naturalWidth;sc.height=img.naturalHeight;
 var sctx=sc.getContext('2d');sctx.drawImage(img,0,0);
 var src=sctx.getImageData(0,0,sc.width,sc.height).data,sw=sc.width,sh=sc.height;
 var octx=out.getContext('2d'),dst=octx.createImageData(out.width,out.height),D=dst.data;
 for(var y=0;y<out.height;y++){
  var sy=y/s;
  for(var x=0;x<out.width;x++){
   var sx=x/s,den=Hm[6]*sx+Hm[7]*sy+1;
   var u=(Hm[0]*sx+Hm[1]*sy+Hm[2])/den,v=(Hm[3]*sx+Hm[4]*sy+Hm[5])/den;
   if(u<0||v<0||u>=sw-1||v>=sh-1)continue;
   var u0=Math.floor(u),v0=Math.floor(v),fu=u-u0,fv=v-v0;
   var i0=(v0*sw+u0)*4,i1=i0+4,i2=i0+sw*4,i3=i2+4,oi=(y*out.width+x)*4;
   for(var k=0;k<3;k++)D[oi+k]=src[i0+k]*(1-fu)*(1-fv)+src[i1+k]*fu*(1-fv)+src[i2+k]*(1-fu)*fv+src[i3+k]*fu*fv;
   D[oi+3]=255;
  }
 }
 octx.putImageData(dst,0,0);return out;
}
/* 用同一份打印代码在隐藏 iframe 里量出每个勾选框的中心坐标——卡片位置随任务时间变，不能硬编码 */
function scanMeasure(d){
 return new Promise(function(res,rej){
  var fr=document.createElement('iframe');
  fr.style.cssText='position:fixed;left:-99999px;top:0;width:900px;height:1300px;border:0';
  fr.srcdoc=buildPrintHTML({mode:0,from:d,to:d});
  var done=false,tm=setTimeout(function(){if(!done){done=true;try{fr.remove()}catch(e){};rej(new Error('模板渲染超时'))}},8000);
  fr.onload=function(){setTimeout(function(){
   if(done)return;done=true;clearTimeout(tm);
   try{
    var doc=fr.contentDocument,paper=doc&&doc.querySelector('.paper');
    if(!paper)throw new Error('打印页没渲染出来');
    var pr=paper.getBoundingClientRect(),W=pr.width,H=pr.height,boxes=[];
    function add(e,kind,code,label,extra){
     var r=e.getBoundingClientRect(),o={kind:kind,code:code||'',label:label||'',
      cx:r.left+r.width/2-pr.left,cy:r.top+r.height/2-pr.top,w:r.width,h:r.height};
     if(extra)for(var kk in extra)o[kk]=extra[kk];
     boxes.push(o);
    }
    Array.prototype.forEach.call(doc.querySelectorAll('.tcard .cb'),function(e,i){
     var card=e.closest('.tcard');add(e,'A','A'+pad(i+1),card.getAttribute('title')||'',{idx:i});
    });
    Array.prototype.forEach.call(doc.querySelectorAll('.fx .fcb'),function(e,i){
     var fx=e.closest('.fx'),no=fx.querySelector('.fno');add(e,'F',no?no.textContent:'F'+(i+1),fx.getAttribute('title')||'',{idx:i});
    });
    Array.prototype.forEach.call(doc.querySelectorAll('.li > .cb'),function(e,i){
     var li=e.closest('.li'),code=li.querySelector('.code'),nm=li.querySelector('.nm');
     add(e,'L',code?code.textContent:'L'+(i+1),nm?nm.textContent:'',{idx:i});
    });
    Array.prototype.forEach.call(doc.querySelectorAll('.hbitem .cb'),function(e,i){
     var hb=e.closest('.hbitem'),hc=hb.querySelector('.hc');
     add(e,'H',hc?hc.textContent:'H'+(i+1),hb.textContent.replace(hc?hc.textContent:'' ,''),{idx:i,id:hb.getAttribute('data-hid')||''});
    });
    fr.remove();res({w:W,h:H,boxes:boxes});
   }catch(e){try{fr.remove()}catch(x){};rej(e)}
  },60)};
  document.body.appendChild(fr);
 });
}
/* 框内取样判勾。
   真实照片会踩两个坑：①固定时段空框的红棕边框 #C5654E(197,101,78) 恰好满足旧的“红笔”条件 r>g+38&&r>b+18；
   ②拍照噪点让灰框也越过 6% 阈值。
   新口径：只看框中心区（四周 30% 留给边框，绝不采样），只认深墨迹（严格黑/蓝/红），
   再要求墨迹在中心区铺成一条贯穿的笔画（跨足够多的行和列），零散噪点/边线都过不了。 */
/* v183 修正：暖光照片里空框的红棕边框/阴影 RGB 约 (93~123, 75~107, 54~92)，
   旧 mx<125 会把它当黑笔，导致 H2/H3 空框误判为涂满；收紧为 mx<78，真涂黑约 (14,13,12)。
   v180 涂满方框识别：用户把要打卡的小方框整个涂满（深色实心块），不再打细勾。
   涂满块面积大、颜色深，拍照变形、打印缩放、轻微错位都能认出，比细勾稳得多。
   做法：每个模板框在中心附近小范围滑动搜索，取"涂满度"(深色占比)最高的位置；
   再做全局竞争，一个涂满块只归属最近的一个框，避免同一次涂满触发一串误判。 */
function scanInkPixel(r,g,bl){
 var mx=Math.max(r,g,bl),mn=Math.min(r,g,bl);
 /* 黑笔=近中性灰（三通道差≤26，含抗锯齿灰边）或极深像素；
    暖光下红棕空框/阴影三通道差约 30~40，被排除；真涂黑约 (14,13,12)。 */
 var black=(mx<60)||(mx<125&&mx-mn<=26);
 var blue =bl>g+30&&bl>r+18&&bl>105&&mx<235;          // 蓝笔（蓝墨明显高过红绿）
 var red  =r>g+70&&r>bl+55&&r>140&&g<105&&bl<110;     // 红笔：真红笔深而饱和；红棕边框靠"面积"而非单点排除
 return black||blue||red;
}
/* 以 (cx,cy) 为中心、半宽 hw 半高 hh 的窗口内深色像素：占比(fill) + 笔画跨度(rows/cols)。
   fill 高=涂满；fill 中但成笔画=细勾兼容；两者都无=空框。 */
function scanFillAt(D,W,H,cx,cy,hw,hh){
 var dark=0,tot=0,rowHit={},colHit={};
 for(var y=Math.round(cy-hh);y<=Math.round(cy+hh);y++){
  if(y<0||y>=H)continue;
  for(var x=Math.round(cx-hw);x<=Math.round(cx+hh);x++){
   if(x<0||x>=W)continue;
   var i=(y*W+x)*4;
   if(scanInkPixel(D[i],D[i+1],D[i+2])){dark++;rowHit[y]=1;colHit[x]=1}
   tot++;
  }
 }
 return {fill:tot?dark/tot:0,rows:Object.keys(rowHit).length,cols:Object.keys(colHit).length};
}
function scanDetectBoxes(canvas,boxes){
 var ctx=canvas.getContext('2d'),D=ctx.getImageData(0,0,canvas.width,canvas.height).data,s=SCAN.scale||2,W=canvas.width,H=canvas.height;
 // 1) 每个模板框在中心附近滑动搜索，取涂满度最高的位置（容忍打印缩放/点角偏差）
 boxes.forEach(function(b){
  var cx=b.cx*s,cy=b.cy*s,rw=Math.max(8,b.w*s),rh=Math.max(8,b.h*s);
  // 采样窗口固定在框内部中心（涂满块正好盖住框）；只留极小搜索半径容忍拍照糊。
  // 半径不能大：框右侧紧跟任务文字，窗口滑出去会把文字当墨迹误判空框。
  var hw=Math.max(2,Math.round(rw*0.30)),hh=Math.max(2,Math.round(rh*0.30));
  var R=Math.max(1,Math.round(Math.min(rw,rh)*0.12));
  var best={fill:0,rows:0,cols:0,x:cx,y:cy};
  for(var dy=-R;dy<=R;dy++)for(var dx=-R;dx<=R;dx++){
   var f=scanFillAt(D,W,H,cx+dx,cy+dy,hw,hh);
   if(f.fill>best.fill)best={fill:f.fill,rows:f.rows,cols:f.cols,x:cx+dx,y:cy+dy};
  }
  b.fill=best.fill;b.rows=best.rows;b.cols=best.cols;b.bx=best.x;b.by=best.y;b.ratio=best.fill;b.on=false;
 });
 // 2) 全局竞争：标记强度降序，一个标记只归属最近的一个框，避免同一次标记触发相邻框误判
 var sorted=boxes.slice().sort(function(a,b){return b.fill-a.fill}),claimed=[];
 sorted.forEach(function(b){
  // 涂满(≥0.40) 或 细勾兼容(0.12~0.40 且墨迹铺成笔画 跨≥2行≥2列合计≥6格)
  var isFill=b.fill>=0.40, isStroke=b.fill>=0.12&&b.rows>=2&&b.cols>=2&&(b.rows+b.cols)>=6;
  if(!isFill&&!isStroke)return;
  var dup=claimed.some(function(o){
   return Math.abs(o.bx-b.bx)<Math.max(o.w,b.w)*s*0.9 && Math.abs(o.by-b.by)<Math.max(o.h,b.h)*s*0.9;
  });
  if(dup)return;
  b.on=true;claimed.push(b);
 });
}
/* v180 自动找纸的四角：白纸(亮、低饱和)与桌面背景对比强，逐行/逐列找边界后拟合四条边求交点。
   比手点准，根治"点角点歪导致 warp 变形、框位置串位"。检测失败返回 null 回退手动点角。 */
function scanAutoCorners(im){
 try{
  var SW=400,SH=Math.round(im.naturalHeight*SW/im.naturalWidth);
  var c=document.createElement('canvas');c.width=SW;c.height=SH;
  var cx=c.getContext('2d');cx.drawImage(im,0,0,SW,SH);
  var D=cx.getImageData(0,0,SW,SH).data;
  function white(x,y){var i=(y*SW+x)*4,r=D[i],g=D[i+1],b=D[i+2],l=(r*299+g*587+b*114)/1000;return l>145&&(Math.max(r,g,b)-Math.min(r,g,b))<65}
  // 逐行找白纸左右边界（要求该行白纸占宽 >50%，滤掉桌面浅色块）
  var rows=[],whiteTotal=0;
  for(var y=0;y<SH;y++){var lo=-1,hi=-1,n=0;for(var x=0;x<SW;x++)if(white(x,y)){if(lo<0)lo=x;hi=x;n++}
   whiteTotal+=n; if(n>SW*0.5)rows.push({y:y,l:lo,r:hi})}
  if(rows.length<SH*0.4)return null;
  // 整张几乎都是白/浅色（浅色桌面或纯色图）→ 没有可辨的纸边，回退手动
  if(whiteTotal/(SW*SH)>0.92)return null;
  // 逐列找白纸上下边界
  var tops=[],bots=[];
  for(var x=0;x<SW;x++){var top=-1,bot=-1,n=0;for(var y=0;y<SH;y++)if(white(x,y)){if(top<0)top=y;bot=y;n++}
   if(n>SH*0.4){tops.push({x:x,y:top});bots.push({x:x,y:bot})}}
  if(tops.length<SW*0.4)return null;
  function fitXY(pts){// y = a*x+b
   var n=pts.length,sx=0,sy=0,sxx=0,sxy=0;
   pts.forEach(function(p){sx+=p.x;sy+=p.y;sxx+=p.x*p.x;sxy+=p.x*p.y});
   var d=n*sxx-sx*sx;if(Math.abs(d)<1e-9)return null;return {a:(n*sxy-sx*sy)/d,b:(sy-(n*sxy-sx*sy)/d*sx)/n}}
  function fitYX(pts){// x = a*y+b
   var n=pts.length,sy=0,sx=0,syy=0,syx=0;
   pts.forEach(function(p){sy+=p.y;sx+=p.x;syy+=p.y*p.y;syx+=p.y*p.x});
   var d=n*syy-sy*sy;if(Math.abs(d)<1e-9)return null;var a=(n*syx-sy*sx)/d;return {a:a,b:(sx-a*sy)/n}}
  var left=fitYX(rows.map(function(o){return {x:o.l,y:o.y}})),right=fitYX(rows.map(function(o){return {x:o.r,y:o.y}}));
  var top=fitXY(tops),bot=fitXY(bots);
  if(!left||!right||!top||!bot)return null;
  function meet(v,h){// v: x=a*y+b ; h: y=a*x+b
   var d=1-v.a*h.a;if(Math.abs(d)<1e-4)return null;var x=(v.a*h.b+v.b)/d;return {x:x,y:h.a*x+h.b}}
  var TL=meet(left,top),TR=meet(right,top),BR=meet(right,bot),BL=meet(left,bot);
  if(!TL||!TR||!BR||!BL)return null;
  var k=im.naturalWidth/SW,pts=[TL,TR,BR,BL].map(function(p){return {x:p.x*k,y:p.y*k}});
  // 合理性校验：四点要构成凸四边形、面积够大
  var area=Math.abs((pts[2].x-pts[0].x)*(pts[3].y-pts[1].y)-(pts[3].x-pts[1].x)*(pts[2].y-pts[0].y))/2;
  if(area<im.naturalWidth*im.naturalHeight*0.25)return null;
  return pts;
 }
 catch(e){return null}
}
/* v181 定位标检测：找打印页四角的实心黑方块（fiducial）。
   黑块特征：很暗(亮度<80)、接近正方形、面积在 4mm 方块对应范围、位于画面四角象限。
   文字/涂满勾细长或不在四角，被排除。返回 [TL,TR,BR,BL] 原图坐标；找不到返回 null（回退白纸角/手动）。 */
function scanFindFiducials(im){
 try{
  var SW=400,SH=Math.round(im.naturalHeight*SW/im.naturalWidth);
  var c=document.createElement('canvas');c.width=SW;c.height=SH;
  var cx=c.getContext('2d');cx.drawImage(im,0,0,SW,SH);
  var D=cx.getImageData(0,0,SW,SH).data;
  var dark=new Uint8Array(SW*SH);
  for(var p=0;p<SW*SH;p++){var i=p*4,r=D[i],g=D[i+1],b=D[i+2],l=(r*299+g*587+b*114)/1000;dark[p]=l<82?1:0}
  // 四邻域连通域标记（迭代式 flood fill，避免递归爆栈）
  var lab=new Int32Array(SW*SH).fill(-1),comps=[],q=new Int32Array(SW*SH);
  for(var s=0;s<SW*SH;s++){
   if(!dark[s]||lab[s]>=0)continue;
   var id=comps.length,head=0,tail=0,area=0,minx=SW,maxx=0,miny=SH,maxy=0,sx=0,sy=0;
   q[tail++]=s;lab[s]=id;
   while(head<tail){
    var cur=q[head++],cy=(cur/SW)|0,cxo=cur-cy*SW;
    area++;sx+=cxo;sy+=cy;if(cxo<minx)minx=cxo;if(cxo>maxx)maxx=cxo;if(cy<miny)miny=cy;if(cy>maxy)maxy=cy;
    var nb=[cur-1,cur+1,cur-SW,cur+SW];
    for(var k=0;k<4;k++){
     var n=nb[k];if(n<0||n>=SW*SH)continue;
     if(k===0&&cxo===0)continue;if(k===1&&cxo===SW-1)continue;
     if(dark[n]&&lab[n]<0){lab[n]=id;q[tail++]=n}
    }
   }
   comps.push({area:area,cx:sx/area,cy:sy/area,w:maxx-minx+1,h:maxy-miny+1});
  }
  // 黑块：面积适中(排除噪点和大片深色)、接近正方形、填充饱满
  var expArea=Math.max(10,Math.pow(4*SW/210,2)*0.65); // 4mm 方块在缩略图的面积(留拍照糊边余量)
  var cand=comps.filter(function(o){
   var asp=o.w/o.h;
   return o.area>=expArea*0.45&&o.area<=expArea*6&&asp>0.55&&asp<1.85&&o.w>=4&&o.h>=4;
  });
  if(cand.length<4)return null;
  // 四角象限：按中心位置归属，取每个象限里"最接近角落 + 面积饱满"的一个
  var midX=SW/2,midY=SH/2;
  function pickCorner(corner){
   var best=null,bs=-1;
   cand.forEach(function(o){
    var ok=(corner==='tl'&&o.cx<midX&&o.cy<midY)||(corner==='tr'&&o.cx>=midX&&o.cy<midY)
        ||(corner==='br'&&o.cx>=midX&&o.cy>=midY)||(corner==='bl'&&o.cx<midX&&o.cy>=midY);
    if(!ok)return;
    // 距该角越近越好（归一化），面积越大越好
    var tx=corner.indexOf('l')>=0?0:SW,ty=corner.indexOf('t')>=0?0:SH;
    var dist=Math.sqrt(Math.pow((o.cx-tx)/SW,2)+Math.pow((o.cy-ty)/SH,2));
    var sc=o.area/expArea/(1+dist*4);
    if(sc>bs){bs=sc;best=o}
   });
   return best;
  }
  var corners=['tl','tr','br','bl'].map(pickCorner);
  if(corners.some(function(o){return !o}))return null;
  // 几何一致性校验：四个定位标是同一张纸上对称的等大实心方块。
  // 旧纸没有黑块时，误检的往往是文字/深色元素，位置与面积都不对称——这里把它们挡回回退路径。
  var ar=corners.map(function(o){return o.area});
  var maxA=Math.max.apply(null,ar),minA=Math.min.apply(null,ar);
  if(maxA>Math.max(minA*2.6,minA+30))return null;             // 四块面积应接近
  var tolX=SW*0.06,tolY=SH*0.06;
  if(Math.abs(corners[0].cx-corners[3].cx)>tolX||Math.abs(corners[1].cx-corners[2].cx)>tolX)return null; // 左上~左下、右上~右下 x 应对齐
  if(Math.abs(corners[0].cy-corners[1].cy)>tolY||Math.abs(corners[3].cy-corners[2].cy)>tolY)return null; // 上边~下边 y 应对齐
  // 合理性：四点构成凸四边形、面积占画面>25%
  var pts=corners.map(function(o){return {x:o.cx*im.naturalWidth/SW,y:o.cy*im.naturalHeight/SH}});
  var area=Math.abs((pts[2].x-pts[0].x)*(pts[3].y-pts[1].y)-(pts[3].x-pts[1].x)*(pts[2].y-pts[0].y))/2;
  if(area<im.naturalWidth*im.naturalHeight*0.25)return null;
  return pts;
 }
 catch(e){return null}
}
function scanCheckSheet(){
 var d=viewDay();
 showSheet('<h2>拍照认勾</h2><div class="note" style="margin-bottom:10px">打印页把要打卡的方框<b>整个涂满</b>后拍张照片，App 会自动找到纸角、识别涂满的格子写回打卡。<b>只补勾，不取消</b> App 里已有的打卡。</div>'
  +'<div class="field"><label>写回哪一天</label><input id="sc-date" type="date" value="'+esc(d)+'"></div>'
  +'<div class="note" style="margin:8px 0 12px;background:var(--purplebg,#EEEdfa);color:var(--purple,#5A54A5)"><b>打卡标记：把方框整个涂满</b>（像涂答题卡，黑/蓝/红笔都行），不要打细勾——涂满拍照后最稳。<br>打印页<b>四角有黑色方块</b>（定位用，别涂掉），App 靠它精确对齐。打印用「实际大小 100%」、页边距选「无」，别用「适合页面」，四个黑块要完整打出来。</div>'
  +'<div class="small muted" style="margin:8px 0 12px">打印后别再改那天的任务或固定时段，不然对不上。</div>'
  +'<button class="btn primary wide" data-act="scan-pick">选一张照片</button><button class="btn wide" data-act="sheet-close" style="margin-top:8px">取消</button>');
}
function scanPick(){
 var dt=document.getElementById('sc-date'),d=dt&&dt.value?dt.value:viewDay();
 var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.style.display='none';document.body.appendChild(inp);
 inp.onchange=function(){
  var f=inp.files[0];if(!f)return;
  var r=new FileReader();r.onload=function(){
   var im=new Image();im.onload=function(){
    SCAN.d=d;SCAN.img=im;SCAN.boxes=[];SCAN.results=[];SCAN.warp=null;
    // v181：优先找四角黑块定位标（不受暖光/阴影影响）；找不到再回退白纸角，再不行手动点
    SCAN.fids=scanFindFiducials(im);
    SCAN.useFid=!!(SCAN.fids&&SCAN.fids.length===4);
    SCAN.pts=SCAN.useFid?SCAN.fids:(scanAutoCorners(im)||[]);
    SCAN.autoDetected=SCAN.pts.length===4;
    scanCornerSheet();
   };im.src=r.result;
  };r.readAsDataURL(f);setTimeout(function(){inp.remove()},0)
 };
 inp.click();
}
function scanCornerSheet(){
 var im=SCAN.img,w=Math.min(520,im.naturalWidth),h=Math.round(im.naturalHeight*w/im.naturalWidth);
 var auto=SCAN.autoDetected&&SCAN.pts.length===4;
 var fid=SCAN.useFid&&auto;
 var hint=fid?'已通过打印页四角的<b>黑色方块</b>精确对齐（比手动点角更准，不受灯光影响）。确认无误就直接识别。'
             :(auto?'已自动找到纸的四个角。<b>如果角没对准，点一下对应的角重新定位</b>；对准了就直接识别。'
             :'依次点：左上 → 右上 → 右下 → 左下。歪一点没关系，尽量对准纸角。');
 showSheet('<h2>'+(fid?'定位标已对齐':(auto?'确认纸的四个角':'点纸的四个角'))+'</h2><div class="note" style="margin-bottom:8px">'+hint+'</div>'
  +'<canvas id="sc-cv" style="width:'+w+'px;height:'+h+'px;max-width:100%;border-radius:10px;display:block"></canvas>'
  +'<div id="sc-tip" class="small muted" style="margin:8px 0">'+(auto?'四角已自动定位，可直接识别':'已点 0 / 4')+'</div>'
  +'<button class="btn primary wide" id="sc-go" data-act="scan-detect" '+(auto?'':'disabled')+'>识别勾选</button>'
  +'<button class="btn wide" data-act="scan-resetcorner" style="margin-top:8px">重新点四角</button>'
  +'<button class="btn wide" data-act="scan-check-sheet" style="margin-top:8px">重选照片</button>',true);
 var cv=document.getElementById('sc-cv');cv.width=w;cv.height=h;
 SCAN.cv=cv;SCAN.dispW=w;SCAN.dispH=h;
 SCAN.cornerClick=function(e){
  var rc=cv.getBoundingClientRect();
  var p={x:(e.clientX-rc.left)/rc.width*im.naturalWidth,y:(e.clientY-rc.top)/rc.height*im.naturalHeight};
  SCAN.useFid=false;  // v181：一旦手动改角，就不再用黑块标准坐标（改过的点不再是黑块中心），改回纸四角校正
  if(SCAN.pts.length<4)SCAN.pts.push(p);                 // 手动模式：依次补点
  else{                                                  // 自动模式：点最近的角重新定位
   var bi=0,bd=1e18;SCAN.pts.forEach(function(q,i){var dd=(q.x-p.x)*(q.x-p.x)+(q.y-p.y)*(q.y-p.y);if(dd<bd){bd=dd;bi=i}});
   SCAN.pts[bi]=p;
  }
  scanDrawCorners();
  var tip=document.getElementById('sc-tip'),go=document.getElementById('sc-go');
  if(SCAN.pts.length===4){if(tip)tip.textContent='四角已定，点「识别勾选」';if(go)go.disabled=false}
  else if(tip)tip.textContent='已点 '+SCAN.pts.length+' / 4';
 };
 cv.onclick=SCAN.cornerClick;
 scanDrawCorners();
}
function scanResetCorners(){SCAN.pts=[];SCAN.autoDetected=false;SCAN.useFid=false;scanCornerSheet()}
function scanDrawCorners(){
 var cv=SCAN.cv;if(!cv)return;
 var ctx=cv.getContext('2d');ctx.drawImage(SCAN.img,0,0,cv.width,cv.height);
 var fx=cv.width/SCAN.img.naturalWidth,fy=cv.height/SCAN.img.naturalHeight;
 SCAN.pts.forEach(function(p,i){
  var x=p.x*fx,y=p.y*fy;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fillStyle='#5A54A5';ctx.fill();
  ctx.fillStyle='#fff';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),x,y);
 });
 if(SCAN.pts.length===4){
  ctx.beginPath();SCAN.pts.forEach(function(p,i){var x=p.x*fx,y=p.y*fy;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});
  ctx.closePath();ctx.strokeStyle='rgba(90,84,165,.75)';ctx.lineWidth=2;ctx.stroke();
 }
}
function scanDetect(){
 if(SCAN.pts.length<4){toast('先把四个角点满');return}
 var go=document.getElementById('sc-go');if(go){go.disabled=true;go.textContent='正在识别…'}
 setTimeout(function(){
  scanMeasure(SCAN.d).then(function(tpl){
   // v181：黑块校正时，参照点标准坐标=四角黑块中心（距边 6mm = 4mm定位 + 半个方块2mm）
   var stdPts=null;
   if(SCAN.useFid&&SCAN.pts.length===4){
    var mm=tpl.w/210,d=6*mm;
    stdPts=[{x:d,y:d},{x:tpl.w-d,y:d},{x:tpl.w-d,y:tpl.h-d},{x:d,y:tpl.h-d}];
   }
   var cv=scanWarp(SCAN.img,SCAN.pts,tpl.w,tpl.h,stdPts);
   scanDetectBoxes(cv,tpl.boxes);
   SCAN.boxes=tpl.boxes;SCAN.warp=cv;
   SCAN.results=tpl.boxes.map(function(b,i){return {i:i,kind:b.kind,code:b.code,label:b.label,on:!!b.on,ratio:b.ratio}});
   scanResultSheet();
  }).catch(function(e){toast('识别失败：'+(e&&e.message||e));if(go){go.disabled=false;go.textContent='重新识别'}});
 },30);
}
function scanResultSheet(){
 if(!document.getElementById('sc-styles')){
  var st=document.createElement('style');st.id='sc-styles';
  /* v183：认勾结果里 A03/A04 这类长任务名原来一行省略号截断，改成整段换行显示 */
  st.textContent='.scan-rows{display:flex;flex-direction:column;gap:4px}.scan-row{display:flex;align-items:flex-start;gap:8px;width:100%;text-align:left;border:1px solid var(--line);background:#fff;border-radius:9px;padding:7px 9px;font-size:12px;color:var(--ink)}.scan-row.on{background:var(--tealbg);border-color:#BFDCCE}.scbox{width:16px;height:16px;margin-top:1px;border:1.5px solid #8E968D;border-radius:3px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}.scan-row.on .scbox{background:var(--teal);color:#fff;border-color:var(--teal)}.sccode{font-weight:700;color:var(--sub);flex:0 0 30px;padding-top:1px}.sclabel{flex:1;min-width:0;white-space:normal;overflow-wrap:anywhere;word-break:break-word;line-height:1.45}';
  document.head.appendChild(st);
 }
 var groups=[['A','学习任务'],['F','固定时段'],['L','任务清单'],['H','习惯打卡']],h='<h2>认勾结果</h2>'
  +'<div class="note" style="margin-bottom:8px">识别出的勾已标好，点条目可改。确认后只补勾，不取消 App 里已有的打卡。</div>';
 groups.forEach(function(g){
  var rs=SCAN.results.filter(function(r){return r.kind===g[0]});if(!rs.length)return;
  h+='<div class="small" style="margin:9px 0 4px;color:var(--sub);font-weight:700">'+g[1]+'</div><div class="scan-rows">';
  h+=rs.map(function(r){return '<button class="scan-row '+(r.on?'on':'')+'" data-act="scan-toggle" data-i="'+r.i+'"><span class="scbox">'+(r.on?'✓':'')+'</span><span class="sccode">'+esc(r.code)+'</span><span class="sclabel">'+esc(String(r.label||''))+'</span></button>'}).join('');
  h+='</div>';
 });
 h+='<button class="btn primary wide" data-act="scan-apply" style="margin-top:12px">写回 App</button><button class="btn wide" data-act="scan-check-sheet" style="margin-top:8px">重来</button>';
 showSheet(h,true);
}
function scanToggle(i){var r=SCAN.results[i];if(!r)return;r.on=!r.on;scanResultSheet()}
function scanApply(){
 var d=SCAN.d,res=SCAN.results||[],boxes=SCAN.boxes||[];
 var tasks=printTasksOf(d),fixed=printFixedOf(d).filter(function(f){return f.check}),list=printListOf(d),habits=printHabitsOf(d);
 var nA=0,nF=0,nL=0,nH=0,skip=0;
 res.forEach(function(r){
  if(!r.on)return;
  var b=boxes[r.i];if(!b)return;
  var idx=b.idx,tk,src;
  if(b.kind==='A'){
   tk=String((tasks[idx]&&tasks[idx].key)||'');
   if(tk&&!isDone(d,tk)){toggleDone(d,tk);nA++}else skip++;
  }else if(b.kind==='F'){
   var fd=fixed[idx];if(fd&&fd.id){var fm=fixedDoneMap(d);if(!fm[fd.id]){fm[fd.id]=true;nF++}else skip++}else skip++;
  }else if(b.kind==='L'){
   var lab=String((list[idx]&&list[idx].label)||'');
   src=(ST.tasks||[]).find(function(x){return String(x.text||'')===lab||printLabel({key:'t'+x.id})===lab});
   tk=src?'t'+src.id:'';
   if(tk&&!isDone(d,tk)){toggleDone(d,tk);nL++}else skip++;
  }else if(b.kind==='H'){
   var hb=habits[idx],hid=b.id||(hb&&hb.id)||'';
   if(hid){var arr=ST.focusHabitLog[d]=ST.focusHabitLog[d]||[];if(arr.indexOf(hid)<0){arr.push(hid);nH++}else skip++}else skip++;
  }
 });
 save();renderWork();
 showSheet('<h2>认勾完成</h2><div class="note">已写回 '+cnDate(d)+'：学习任务 '+nA+' 项、固定时段 '+nF+' 段、清单 '+nL+' 项、习惯 '+nH+' 个。'+(skip?'跳过 '+skip+' 项（App 里已打过卡或找不到对应项）。':'')+'</div><button class="btn primary wide" data-act="sheet-close">知道了</button>');
}

/* ============ 错题导出（Excel 分 Sheet + PDF 刷题/复盘版） ============ */
function loadVendor(file,globalCheck){
 if(globalCheck())return Promise.resolve();
 return new Promise(function(res,rej){var s=document.createElement('script');s.src='vendor/'+file;s.onload=function(){res()};s.onerror=function(){rej(new Error('加载 '+file+' 失败'))};document.head.appendChild(s)});
}
function exportMasters(){return ['全部','未复习','复习中','已掌握']}
function masteryOf(m){
 var s=m.srs||{},itv=num(s.interval)||0,reps=num(s.reps)||0;
 if(itv>=15||reps>=5)return '已掌握';
 if(itv>=2||reps>=2)return '复习中';
 return '未复习';
}
function shortCat(c){return String(c||'').replace(/^[一二三四五六七八九十]、/,'').replace(/（[^）]*）/g,'').trim()}
function exportTerms(m){
 var id=m&&m.id;if(!id)return [];
 return (ST.notes||[]).filter(function(n){return (n.links||[]).some(function(l){return l&&l.type==='mistake'&&l.id===id})}).map(function(n){return n.term||''}).filter(Boolean);
}
function defaultExportForm(){return{module:'全部',subModule:'全部',note:'全部',cat:'全部',mastery:'全部',source:'全部',from:'',to:'',limit:'',sort:'old'}}
function filteredExport(f){
 f=f||UI.exportForm||defaultExportForm();
 var list=(ST.mistakes||[]).filter(function(m){
  if(f.module&&f.module!=='全部'&&m.module!==f.module)return false;
  if(f.subModule&&f.subModule!=='全部'&&m.subModule!==f.subModule)return false;
  if(f.note&&f.note!=='全部'&&exportTerms(m).indexOf(f.note)<0)return false;
  if(f.cat&&f.cat!=='全部'){
   var rs=reasonsOf(m),hit=rs.some(function(r){return r.category===f.cat||r.reasonCode===f.cat});
   if(!hit&&(m.category||'')!==f.cat)return false;
  }
  if(f.mastery&&f.mastery!=='全部'&&masteryOf(m)!==f.mastery)return false;
  if(f.source&&f.source!=='全部'&&sourceOfMistake(m)!==f.source)return false;
  if(f.from&&cnTime(m.createdAt)<f.from+'T00:00:00')return false;
  if(f.to&&cnTime(m.createdAt)>f.to+'T23:59:59')return false;
  return true;
 });
 if(f.sort==='new')list.sort(function(a,b){return (b.createdAt||0)-(a.createdAt||0)});
 else if(f.sort==='module')list.sort(function(a,b){return String(a.module||'').localeCompare(String(b.module||''))||Number(a.qNo||0)-Number(b.qNo||0)});
 else if(f.sort==='qno')list.sort(function(a,b){return String(a.sourceName||'').localeCompare(String(b.sourceName||''))||Number(a.qNo||0)-Number(b.qNo||0)});
 else list.sort(function(a,b){return (a.createdAt||0)-(b.createdAt||0)});
 var lim=parseInt(f.limit,10);
 if(lim>0&&list.length>lim)list=list.slice(0,lim);
 return list;
}
function cnTime(ts){if(!ts)return '';var d=new Date(ts),p=function(n){return n<10?'0'+n:''+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds())}
function exportSheet(){
 if(!UI.exportForm)UI.exportForm=defaultExportForm();
 var f=UI.exportForm;
 var mods=XC.map(function(x){return x.name});
 (ST.mistakes||[]).forEach(function(m){if(m.module&&mods.indexOf(m.module)<0)mods.push(m.module)});
 var subs=[];(ST.mistakes||[]).forEach(function(m){if(m.subModule&&subs.indexOf(m.subModule)<0)subs.push(m.subModule)});
 var notes=[];(ST.notes||[]).forEach(function(n){if(n.term&&notes.indexOf(n.term)<0)notes.push(n.term)});notes.sort();
 var cats=[];(ST.mistakes||[]).forEach(function(m){reasonsOf(m).forEach(function(r){if(r.category&&cats.indexOf(r.category)<0)cats.push(r.category)})});
 if(!cats.length)cats=CATS.slice();
 var srcs=[];(ST.mistakes||[]).forEach(function(m){var s=sourceOfMistake(m);if(s&&srcs.indexOf(s)<0)srcs.push(s)});srcs.sort();
 var sel=function(id,label,opts,cur){
  return '<div class="field"><label>'+label+'</label><select id="'+id+'" onchange="refreshExportPreview()">'+opts.map(function(o){var val=typeof o==='string'?o:o[0],txt=typeof o==='string'?o:o[1];return '<option '+(val===cur?'selected':'')+' value="'+esc(val)+'">'+esc(txt)+'</option>'}).join('')+'</select></div>';
 };
 var h='<h2>导出错题</h2><div class="note blue" style="margin-bottom:10px">按条件筛选后导出。Excel 按模块拆成多个 Sheet；PDF 刷题版只留题干和答题区（打印做题），复盘版带答案、解析和错因。数据只在本机生成。</div>';
 h+='<div class="grid2">'+sel('ex-module','模块',['全部'].concat(mods),f.module)+sel('ex-sub','细分模块',['全部'].concat(subs),f.subModule)+'</div>';
 h+='<div class="grid2">'+sel('ex-note','知识点',['全部'].concat(notes),f.note)+sel('ex-cat','错因',['全部'].concat(cats),f.cat)+'</div>';
 h+='<div class="grid2">'+sel('ex-mastery','掌握状态',exportMasters(),f.mastery)+sel('ex-source','来源',['全部'].concat(srcs),f.source)+'</div>';
 h+='<div class="grid2"><div class="field"><label>起始日期</label><input id="ex-from" type="date" value="'+esc(f.from)+'" onchange="refreshExportPreview()"></div><div class="field"><label>结束日期</label><input id="ex-to" type="date" value="'+esc(f.to)+'" onchange="refreshExportPreview()"></div></div>';
 h+='<div class="grid2"><div class="field"><label>数量上限（留空=全部）</label><input id="ex-limit" type="number" min="1" placeholder="如 50" value="'+esc(f.limit)+'" onchange="refreshExportPreview()"></div>'+sel('ex-sort','排序',[['old','最早优先'],['new','最新优先'],['module','按模块'],['qno','按来源+题号']],f.sort)+'</div>';
 h+='<div id="ex-preview"></div>';
 h+='<div class="grid2" style="margin-top:10px"><button class="btn primary" data-act="export-excel">导出 Excel</button><button class="btn" data-act="export-pdf" data-v="practice">PDF 刷题版</button></div>';
 h+='<button class="btn wide" data-act="export-pdf" data-v="review" style="margin-top:8px">PDF 复盘版（带答案解析错因）</button>';
 h+='<button class="btn wide" data-act="sheet-close" style="margin-top:8px">关闭</button>';
 showSheet(h);refreshExportPreview();
}
function readExportForm(){
 var g=function(id){var e=document.getElementById(id);return e?e.value:''};
 UI.exportForm={module:g('ex-module'),subModule:g('ex-sub'),note:g('ex-note'),cat:g('ex-cat'),mastery:g('ex-mastery'),source:g('ex-source'),from:g('ex-from'),to:g('ex-to'),limit:g('ex-limit'),sort:g('ex-sort')};
 return UI.exportForm;
}
function refreshExportPreview(){
 var f=readExportForm(),list=filteredExport(f),box=document.getElementById('ex-preview');if(!box)return;
 var h='<div class="small" style="color:var(--teal);font-weight:600;margin:6px 0">命中 '+list.length+' 道错题'+(parseInt(f.limit,10)>0&&list.length>=parseInt(f.limit,10)?'（已按上限截取）':'')+'</div>';
 if(!list.length)h+='<div class="tiny muted">没有符合条件的错题，换个条件试试。</div>';
 else{
  h+='<div class="tiny muted" style="margin-bottom:4px">预览前 '+Math.min(5,list.length)+' 题：</div>';
  list.slice(0,5).forEach(function(m,i){
   var rs=reasonsOf(m),r0=rs[0]||{};
   h+='<div style="border-left:3px solid var(--teal);padding:4px 0 4px 8px;margin-bottom:5px;font-size:12px;line-height:1.5"><b>'+(i+1)+'. '+esc(m.module||'未分模块')+(m.subModule?' · '+esc(m.subModule):'')+(m.qNo?' 第'+esc(m.qNo)+'题':'')+'</b><div class="tiny muted">'+esc(sourceOfMistake(m))+(r0.reasonCode?' · '+esc(r0.reasonCode):'')+' · '+esc(masteryOf(m))+'</div><div class="tiny" style="color:var(--muted2)">'+esc(String(m.content||m.sourceDetail||'（图片题，见题目截图）').slice(0,44))+'</div></div>';
  });
 }
 box.innerHTML=h;
}
function saveBlob(blob,name){return deliverBlob(blob,name)}
function exportExcelCSV(){
 var f=readExportForm(),list=filteredExport(f);
 if(!list.length){toast('没有符合条件的错题');return}
 loadVendor('xlsx.full.min.js',function(){return !!(window.XLSX&&XLSX.utils)}).then(function(){
  var wb=XLSX.utils.book_new(),groups={};
  list.forEach(function(m){var k=(m.module||'未分模块').slice(0,28).replace(/[\\\/\?\*\[\]:]/g,'_');(groups[k]=groups[k]||[]).push(m)});
  var head=['题号','模块','细分模块','来源','来源位置','题目内容','答案解析','考频','难度','错因分类','错因代码','错因细分','改正方法','具体做法','知识点','掌握状态','复习次数','录入日期'];
  Object.keys(groups).forEach(function(k){
   var rows=[head];
   groups[k].forEach(function(m){
    var rs=reasonsOf(m),r0=rs[0]||{};
    rows.push([m.qNo||'',m.module||'',m.subModule||'',sourceOfMistake(m),m.sourceDetail||'',m.content||'',m.answer||'',m.freq||'',m.difficulty||'',shortCat(r0.category),r0.reasonCode||'',r0.reasonDetail||'',r0.fixMethod||'',r0.concrete||'',exportTerms(m).join('、'),masteryOf(m),num((m.srs||{}).reps)||0,cnTime(m.createdAt).slice(0,10)]);
   });
   var ws=XLSX.utils.aoa_to_sheet(rows);
   ws['!cols']=[{wch:7},{wch:12},{wch:11},{wch:22},{wch:12},{wch:40},{wch:40},{wch:7},{wch:7},{wch:20},{wch:9},{wch:28},{wch:34},{wch:24},{wch:22},{wch:10},{wch:9},{wch:12}];
   XLSX.utils.book_append_sheet(wb,ws,k);
  });
  XLSX.writeFile(wb,'错题导出-'+today()+'.xlsx');
  toast('已导出 '+list.length+' 道 / '+Object.keys(groups).length+' 个 Sheet');
 }).catch(function(e){toast('Excel 导出失败：'+e.message)});
}
function exportPDF(mode){
 var f=readExportForm(),list=filteredExport(f);
 if(!list.length){toast('没有符合条件的错题');return}
 pdfProgShow(6,'正在准备错题','共 '+list.length+' 道 · 加载 PDF 组件');
 loadVendor('jspdf.umd.min.js',function(){return !!(window.jspdf&&window.jspdf.jsPDF)}).then(function(){
  pdfProgShow(12,'正在读取图片','共 '+list.length+' 道 · 从本地相册取图');
  return Promise.all(list.map(function(m){
   return Promise.all([
    m.imgId?idbGet(m.imgId).catch(function(){return null}):Promise.resolve(null),
    (mode==='review'&&m.answerImgId)?idbGet(m.answerImgId).catch(function(){return null}):Promise.resolve(null)
   ]).then(function(r){return{q:r[0],a:r[1]}});
  })).then(function(imgs){pdfProgShow(20,'开始排版','共 '+list.length+' 道');return buildMistakePDF(list,imgs,mode)});
 }).catch(function(e){pdfProgHide();toast('PDF 导出失败：'+e.message)});
}
function loadImage(src){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=src})}
function buildMistakePDF(list,imgs,mode,pg){
 pg=pg||function(){};
 var jsPDF=window.jspdf.jsPDF;
 var doc=new jsPDF({unit:'mm',format:'a4',compress:true});
 var PW=210,PH=297,ML=22,MR=12,MT=14,MB=14,CW=PW-ML-MR,CH=PH-MT-MB;
 var PX=3.78; // px per mm ≈ 96dpi
 var cw=Math.round(CW*PX),pad=Math.round(5*PX);
 var title=mode==='practice'?'错题刷题版':'错题复盘版';
 function wrap(ctx,text,maxW){
  var out=[],para=String(text||'').replace(/\r/g,'').split('\n');
  para.forEach(function(p){
   var line='';
   for(var i=0;i<p.length;i++){
    var ch=p[i],test=line+ch;
    if(ctx.measureText(test).width>maxW&&line){out.push(line);line=ch}
    else line=test;
   }
   out.push(line);
  });
  return out;
 }
 function drawBlock(ctx,x,y,label,text,font,color,maxW,lh){
  ctx.font=font;ctx.fillStyle=color;
  if(label){ctx.fillText(label,x,y);y+=lh}
  var lines=wrap(ctx,text,maxW);
  lines.forEach(function(l){ctx.fillText(l,x,y);y+=lh});
  return y;
 }
 function pageHeader(ctx,idx){
  ctx.fillStyle='#0F6E56';ctx.font='bold '+Math.round(5*PX)+'px sans-serif';
  ctx.fillText(title+' · '+today(),pad,Math.round(9*PX));
  ctx.fillStyle='#888';ctx.font=Math.round(3.2*PX)+'px sans-serif';
  ctx.fillText('第 '+idx+' 页',cw-pad-Math.round(16*PX),Math.round(9*PX));
  ctx.strokeStyle='#DDE7E2';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad,Math.round(11*PX));ctx.lineTo(cw-pad,Math.round(11*PX));ctx.stroke();
 }
 var pageNo=1,cur=null,ctx=null,y=0;
 function newPage(){
  if(cur)flushPage(cur);
  cur=document.createElement('canvas');cur.width=cw;cur.height=Math.round(CH*PX);
  ctx=cur.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cur.width,cur.height);
  pageHeader(ctx,pageNo);y=Math.round(15*PX);
 }
 function flushPage(canvas){
  doc.addImage(canvas.toDataURL('image/jpeg',0.9),'JPEG',ML,MT,CW,CH);
 }
 newPage();
 function renderOne(m,i){
  var imgs2=imgs[i]||{};
  return Promise.all([imgs2.q?loadImage(imgs2.q):Promise.resolve(null),imgs2.a?loadImage(imgs2.a):Promise.resolve(null)]).then(function(r){drawOne(m,i,r)});
 }
 function drawOne(m,i,r){
  var est=Math.round(70*PX); // 每块预留
  if(y+est>cur.height-pad){pageNo++;newPage()}
  var startY=y;
  ctx.fillStyle='#0F6E56';ctx.font='bold '+Math.round(4*PX)+'px sans-serif';
  ctx.fillText((i+1)+'. '+(m.module||'未分模块')+(m.subModule?' · '+m.subModule:'')+(m.qNo?'　第'+m.qNo+'题':''),pad,y);y+=Math.round(7*PX);
  ctx.fillStyle='#888';ctx.font=Math.round(3*PX)+'px sans-serif';
  ctx.fillText(sourceOfMistake(m)+(m.sourceDetail?' · '+m.sourceDetail:''),pad,y);y+=Math.round(6*PX);
  if(r.q){
   var maxW=cw-2*pad,sc=Math.min(1,maxW/r.q.width),ih=r.q.height*sc;
   if(ih>Math.round(90*PX)){ih=Math.round(90*PX);sc=ih/r.q.height}
   if(y+ih>cur.height-pad){pageNo++;newPage();y=Math.round(15*PX)}
   ctx.drawImage(r.q,pad,y,r.q.width*sc,ih);y+=ih+Math.round(3*PX);
  }
  if(m.content){
   ctx.font=Math.round(3.5*PX)+'px sans-serif';
   var lines=wrap(ctx,m.content,cw-2*pad);
   var need=lines.length*Math.round(5.4*PX);
   if(y+need>cur.height-pad){pageNo++;newPage();y=Math.round(15*PX)}
   y=drawBlock(ctx,pad,y,'',m.content,Math.round(3.5*PX)+'px sans-serif','#222',cw-2*pad,Math.round(5.4*PX));
  }
  y+=Math.round(2*PX);
  if(mode==='practice'){
   ctx.strokeStyle='#C8D5CF';ctx.lineWidth=1;
   for(var g=0;g<4;g++){ctx.beginPath();ctx.moveTo(pad,y+g*Math.round(8*PX));ctx.lineTo(cw-pad,y+g*Math.round(8*PX));ctx.stroke()}
   y+=Math.round(34*PX);
  }else{
   var r0=reasonsOf(m)[0]||{};
   if(m.answer)y=drawBlock(ctx,pad,y,'答案：',m.answer,Math.round(3.4*PX)+'px sans-serif','#185FA5',cw-2*pad,Math.round(5.2*PX));
   if(r.a){
    var mw=cw-2*pad,sc2=Math.min(1,mw/r.a.width),ih2=r.a.height*sc2;
    if(ih2>Math.round(75*PX)){ih2=Math.round(75*PX);sc2=ih2/r.a.height}
    if(y+ih2>cur.height-pad){pageNo++;newPage();y=Math.round(15*PX)}
    ctx.drawImage(r.a,pad,y,r.a.width*sc2,ih2);y+=ih2+Math.round(2*PX);
   }
   if(r0.category||r0.reasonCode)y=drawBlock(ctx,pad,y,'错因：',shortCat(r0.category)+(r0.reasonCode?' · '+r0.reasonCode:'')+(r0.reasonDetail?' · '+r0.reasonDetail:''),Math.round(3.2*PX)+'px sans-serif','#B5451B',cw-2*pad,Math.round(5*PX));
   if(r0.fixMethod)y=drawBlock(ctx,pad,y,'改正：',r0.fixMethod,Math.round(3.2*PX)+'px sans-serif','#0F6E56',cw-2*pad,Math.round(5*PX));
   var terms=exportTerms(m);
   if(terms.length)y=drawBlock(ctx,pad,y,'知识点：',terms.join('、'),Math.round(3.1*PX)+'px sans-serif','#666',cw-2*pad,Math.round(4.8*PX));
  }
  ctx.strokeStyle='#EBF0ED';ctx.beginPath();ctx.moveTo(pad,y+Math.round(3*PX));ctx.lineTo(cw-pad,y+Math.round(3*PX));ctx.stroke();
  y+=Math.round(9*PX);
 }
 var chain=Promise.resolve();
 list.forEach(function(m,i){
  chain=chain.then(function(){return renderOne(m,i)}).then(function(){
   pg(20+70*(i+1)/list.length,'正在排版第 '+(i+1)+'/'+list.length+' 道','当前第 '+pageNo+' 页');
  });
 });
 return chain.then(function(){
  pg(92,'正在写入 PDF 文件','当前第 '+pageNo+' 页');
  flushPage(cur);
  var mblob=doc.output('blob'),mname=title+'-'+today()+'.pdf';
  return deliverBlob(mblob,mname);
 }).then(function(out){
  pdfProgShow(100,'导出完成','已导出 '+list.length+' 道 · '+pageNo+' 页');
  setTimeout(pdfProgHide,700);
  toast((out&&out.native?'已保存到 '+out.path+'：':'已导出 ')+list.length+' 道 · '+pageNo+' 页');
 });
}

function savePaper(){
 var name=document.getElementById('f-name').value.trim(),date=document.getElementById('f-date').value,score=num(document.getElementById('f-score').value);
 if(!name){toast('请填试卷名称');return}if(!date){toast('请选择日期');return}
 var isX=subjectMode(UI.paperType)==='mcq',old=UI.editPaper?getPaper(UI.editPaper):null,p=old||{id:uid(),createdAt:Date.now(),type:UI.paperType};
 p.name=name;p.date=date;p.score=score;p.source=document.getElementById('f-source').value;p.note=document.getElementById('f-note').value.trim();p.tier=String((document.querySelector('.seg button.on[data-act="pick-tier"]')||{}).getAttribute?document.querySelector('.seg button.on[data-act="pick-tier"]').getAttribute('data-v'):ST.tier);
 if(isX){p.modules=blankMods(UI.paperType);document.querySelectorAll('[data-m]').forEach(function(el){var mk=el.getAttribute('data-m'),k=el.getAttribute('data-k'),sk=el.getAttribute('data-s'),v=num(el.value);if(!p.modules[mk])return;if(sk){if(!p.modules[mk].subs[sk])p.modules[mk].subs[sk]={};p.modules[mk].subs[sk][k]=v}else if(k==='planRatePct')p.modules[mk].planRate=v==null?null:v/100;else p.modules[mk][k]=v})}
 else{p.shenlun={};document.querySelectorAll('[data-l]').forEach(function(el){var k=el.getAttribute('data-l'),f=el.getAttribute('data-k');if(!p.shenlun[k])p.shenlun[k]={};p.shenlun[k][f]=num(el.value)})}
 if(old&&old.draft){
  var filled=isX?subjectModules(UI.paperType).some(function(m){return p.modules[m.key]&&p.modules[m.key].correct!=null}):subjectModules(UI.paperType).some(function(s){return p.shenlun[s.key]&&p.shenlun[s.key].score!=null});
  if(!filled&&score==null){toast('补录时请至少填一个模块的正确数（或总分）');return}
 }
 delete p.draft;delete p.examTimes;
 if(!old)ST.papers.push(p);UI.editPaper=null;UI.subAdd={};UI.draftMods=null;save();toast(old?'已更新':'已保存');go('analysis');UI.anaPaper=p.id;renderAnalysis();
}
function moduleNames(isX){
 var a=(isX?XC:SL).map(function(x){return x.name});
 activeSubjects().forEach(function(s){if((s.mode==='mcq')!==!!isX)return;s.modules.forEach(function(m){if(a.indexOf(m.name)<0)a.push(m.name)})});
 return a;
}
function subNames(isX,mn){
 var a=isX?XC:[],m=a.filter(function(x){return x.name===mn})[0];
 if(!m){var all=[];activeSubjects().forEach(function(s){s.modules.forEach(function(x){all.push(x)})});m=all.filter(function(x){return x.name===mn})[0]}
 return m?(m.subs||[]).map(function(x){return x.name}):[];
}
function compressImage(file){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var max=1200,sc=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.onerror=rej;im.src=r.result};r.onerror=rej;r.readAsDataURL(file)})}
function inlineCrop(dataUrl,preview,cb){
 var img=new Image();
 img.onload=function(){
  var W=320,sc=Math.min(1,W/img.width),w=Math.round(img.width*sc),h=Math.round(img.height*sc);
  preview.innerHTML='<div class="tiny muted" style="margin-bottom:6px;">拖出要保留的区域</div><canvas id="crop-canvas" style="width:'+w+'px;height:'+h+'px;max-width:100%;touch-action:none;border-radius:10px;"></canvas><div class="grid2" style="margin-top:8px;"><button class="btn sm" data-act="crop-reset">重置</button><button class="btn sm primary" data-act="crop-apply">应用裁剪</button></div>';
  var cv=document.getElementById('crop-canvas');cv.width=w;cv.height=h;var ctx=cv.getContext('2d'),sel={x:0,y:0,w:w,h:h},drag=false,st=null;
  function draw(){ctx.clearRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,w,h);ctx.clearRect(sel.x,sel.y,sel.w,sel.h);ctx.drawImage(img,sel.x,sel.y,sel.w,sel.h,sel.x,sel.y,sel.w,sel.h);ctx.strokeStyle='#0F6E56';ctx.lineWidth=2;ctx.strokeRect(sel.x,sel.y,sel.w,sel.h)}
  function pt(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height}}
  cv.addEventListener('pointerdown',function(e){drag=true;st=pt(e);sel={x:st.x,y:st.y,w:1,h:1};draw();try{cv.setPointerCapture(e.pointerId)}catch(err){}});
  cv.addEventListener('pointermove',function(e){if(!drag)return;var p2=pt(e);sel={x:Math.min(st.x,p2.x),y:Math.min(st.y,p2.y),w:Math.abs(p2.x-st.x),h:Math.abs(p2.y-st.y)};draw()});
  cv.addEventListener('pointerup',function(){drag=false});
  preview._apply=function(){var k=1/sc,out=document.createElement('canvas');out.width=Math.max(1,Math.round(sel.w*k));out.height=Math.max(1,Math.round(sel.h*k));out.getContext('2d').drawImage(img,sel.x*k,sel.y*k,sel.w*k,sel.h*k,0,0,out.width,out.height);cb(out.toDataURL('image/jpeg',.82))};
  preview._reset=function(){sel={x:0,y:0,w:w,h:h};draw()};
  draw();
 };
 img.src=dataUrl;
}
function renderTableEditBar(){
 var bar=document.getElementById('m-tablebar'),ta=document.getElementById('m-answer');if(!bar||!ta)return;
 var ts=answerTableMarkers(ta);
 bar.innerHTML=ts.length?'<div class="tiny muted" style="margin:7px 0 4px;">解析里的表格（点「编辑表格」改格子，不用改管道符）：</div>'+ts.map(function(t,i){return '<button class="btn sm" type="button" data-edittable="'+i+'" style="margin:0 5px 4px 0">✎ 编辑表格 '+(i+1)+'</button>'}).join(''):'';
 Array.prototype.forEach.call(bar.querySelectorAll('[data-edittable]'),function(btn){btn.addEventListener('click',function(){openAnswerTableSheet(ta,parseInt(btn.getAttribute('data-edittable'),10))})});
}
function renderNoteLinks(){
 var box=document.getElementById('m-notelinks');if(!box)return;
 var ls=UI.editNoteLinks||[];
 if(!ls.length){box.innerHTML='<div class="tiny muted" style="padding:6px 0;">暂无，下面选一条</div>';return}
 box.innerHTML=ls.map(function(l,i){var n=ST.notes.find(function(x){return x.id===l.id});return '<div class="row" style="padding:6px 0;border-top:.5px solid #EFEFE9;"><span class="grow tiny">📚 '+esc(n?(n.term||''):'（已删除）')+(n&&n.module?' · '+esc(n.module):'')+'</span><button class="toggle" type="button" data-act="remove-mistake-note-link" data-i="'+i+'">移除</button></div>'}).join('');
}
function mistakeForm(m){
 var exam=m?(m.examType||'xingce'):'xingce',mods=moduleNames(exam==='xingce');
 var h='<h2>'+(m?'编辑错题':'记一道错题')+'</h2><div class="field"><label>考试类型</label><select id="m-exam"><option value="xingce" '+(exam==='xingce'?'selected':'')+'>行测</option><option value="shenlun" '+(exam==='shenlun'?'selected':'')+'>申论</option></select></div><div class="field"><label>来源类型</label><select id="m-type">'+allSourceTypes().map(function(s){return '<option '+(m&&m.sourceType===s?'selected':'')+'>'+esc(s)+'</option>'}).join('')+'</select><div class="tiny muted" style="margin-top:4px">含资料库（电脑端框选导回的书自动归这类）；四类固定来源可改名/增删，去错题本顶部「＋ 管理来源」。</div></div>';
 h+='<div class="grid2"><div class="field"><label>来源名称</label><input id="m-src" list="m-src-list" value="'+esc(m?m.sourceName:'')+'" placeholder="书名 / APP / 讲义"><datalist id="m-src-list">'+sourceNameCandidates().map(function(s){return '<option value="'+esc(s)+'">'}).join('')+'</datalist><div class="tiny muted" style="margin-top:3px">点框能选资料库里已有的书名，也可自己输。</div></div><div class="field"><label>位置</label><input id="m-pos" value="'+esc(m?m.sourceDetail:'')+'" placeholder="页码 / 题号 / 小节"></div></div>';
 h+='<div class="grid2"><div class="field"><label>模块</label><select id="m-module">'+mods.map(function(x){return '<option '+(m&&m.module===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div><div class="field"><label>子模块</label><select id="m-sub"><option value="">无</option>'+subNames(exam==='xingce',m?m.module:mods[0]).map(function(x){return '<option '+(m&&m.subModule===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div></div>';
 h+='<div class="grid2"><div class="field"><label>题号</label><input id="m-qno" value="'+esc(m?m.qNo:'')+'" placeholder="如 23"></div><div class="field"><label>录入日期</label><input type="date" id="m-date" value="'+(m?m.baseDate:today())+'"></div></div>';
 h+='<div class="grid2"><div class="field"><label>考频</label><select id="m-freq"><option value="">未标</option>'+['高','中','低'].map(function(x){return '<option '+(m&&m.freq===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div><div class="field"><label>难度</label><select id="m-difficulty"><option value="">未标</option>'+['易','中','难'].map(function(x){return '<option '+(m&&m.difficulty===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div></div>';
 h+='<div class="field"><label>题目内容 / 关键词（闪卡正面）</label><textarea id="m-content" style="min-height:50px">'+esc(m?m.content:'')+'</textarea></div>';
 h+='<div class="field"><label>答案 / 解析（所见即所得 · 闪卡背面默认折叠）</label><div class="ans-editor" id="m-answer-wysiwyg" contenteditable="true" data-ph="写这道题的正确思路或答案；表格、分数、图片直接显示为最终样子"></div><textarea id="m-answer" style="display:none">'+esc(m?(m.answer!=null?m.answer:m.reasonDetail||''):'')+'</textarea><input type="file" id="m-ans-file" accept="image/*" multiple style="display:none"><div class="ans-hint">上面就是保存后的样子：表格是真表格、分数是竖式、图片直接显示。<b>可以直接把截图粘贴进来，或拖图片到这里</b>，也可以点「🖼 插入图片」选文件；点表格/分数/图片可编辑或删除。</div>'+formulaBarHTML()+'<div id="m-tablebar"></div></div>';
 h+='<div class="field"><label>题目图片（可选 · 点图片看大图）</label><input type="file" id="m-img" accept="image/*"><div id="m-img-preview"></div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" type="button" data-act="img-crop" data-f="img">裁剪图片</button><button class="btn sm danger" type="button" data-act="img-remove" data-f="img">移除图片</button></div></div>';
 h+='<div class="field"><label>答案 / 解析图片（可选 · 点图片看大图）</label><input type="file" id="m-aimg" accept="image/*"><div id="m-aimg-preview"></div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" type="button" data-act="img-crop" data-f="aimg">裁剪解析图</button><button class="btn sm danger" type="button" data-act="img-remove" data-f="aimg">移除解析图</button></div></div>';
 h+='<div class="field"><label>共用题干图（资料分析 / 一拖五这类「一大题干带多小题」的题，题干图只传一次，多道小题共享）</label><input type="file" id="m-stem" accept="image/*"><div id="m-stem-preview"></div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm danger" type="button" data-act="img-remove" data-f="stem">移除题干图</button></div><div class="tiny muted" style="margin-top:4px">在这里换题干图，挂同一题干的其他小题也会一起更新。</div></div>';
 UI.editReasons=reasonsOf(m).map(function(r){return{category:r.category||'',reasonCode:r.reasonCode||'',reasonDetail:r.reasonDetail||'',fixMethod:r.fixMethod||'',concrete:r.concrete||''}});
 if(!UI.editReasons.length)UI.editReasons=[{category:CATS[0],reasonCode:defaultReasonFor(CATS[0]),reasonDetail:'',fixMethod:defaultFixFor(CATS[0]),concrete:''}];
 h+='<div class="field"><label>错因分析（可添加多个）</label><div id="m-reasons"></div><button class="btn sm" type="button" id="m-add-reason" style="margin-top:5px">＋增加错因</button></div>';
 /* 关联知识点：与知识点侧的「从错题关联」互为双向，点到知识点能反查这道错题 */
 UI.editNoteLinks=(m&&Array.isArray(m.noteLinks)?m.noteLinks:[]).map(function(l){return{type:'note',id:l.id}});
 h+='<div class="divider"></div><div class="small muted" style="margin-bottom:7px;">关联知识点（这道题考到的知识点，可多个；保存后知识点侧也能反查到这道题）</div>';
 h+='<div id="m-notelinks"></div>';
 h+='<div class="field" style="margin-top:8px;"><label>从知识库选一条</label><select id="m-note-pick"><option value="">不选</option>'+ST.notes.filter(function(n){return n.kind!=='word'&&n.kind!=='affair'}).map(function(n){return '<option value="'+n.id+'">'+esc(n.term||'')+' · '+esc(n.module||'')+'</option>'}).join('')+'</select></div><button class="btn wide" type="button" data-act="add-mistake-link-note">＋关联这条知识点</button>';
 h+='<button class="btn primary wide" data-act="save-mistake" data-id="'+(m?m.id:'')+'" style="margin-top:14px;">保存错题</button>';
 function renderReasonCards(){
  var box=document.getElementById('m-reasons');if(!box)return;
  box.innerHTML=UI.editReasons.map(function(r,ri){
   return '<div class="card tight" style="padding:9px 10px;margin-bottom:8px">'
    +'<div class="row" style="justify-content:space-between;margin-bottom:5px"><b class="small">错因 '+(ri+1)+'</b>'+(UI.editReasons.length>1?'<button class="btn sm danger" type="button" data-rm="'+ri+'">删除</button>':'')+'</div>'
    +'<div class="field"><label>一级错因</label><select data-ri="'+ri+'" data-rf="category">'+CATS.map(function(c,j){return '<option value="'+j+'" '+(c===r.category?'selected':'')+'>'+esc(c)+'</option>'}).join('')+'</select></div>'
    +'<div class="field"><label>细分原因</label><select data-ri="'+ri+'" data-rf="reasonCode">'+reasonOptsFor(r.category,r.reasonCode)+'</select></div>'
    +'<div class="field"><label>具体原因</label><textarea data-ri="'+ri+'" data-rf="reasonDetail" style="min-height:46px">'+esc(r.reasonDetail)+'</textarea></div>'
    +'<div class="field"><label>改正方法（自动带出，可改）</label><textarea data-ri="'+ri+'" data-rf="fixMethod" style="min-height:50px">'+esc(r.fixMethod)+'</textarea></div>'
    +'<div class="field"><label>具体实操</label><textarea data-ri="'+ri+'" data-rf="concrete" style="min-height:46px">'+esc(r.concrete)+'</textarea></div></div>';
  }).join('');
  Array.prototype.forEach.call(box.querySelectorAll('[data-rf]'),function(node){node.addEventListener('change',function(){
   var ri=parseInt(node.getAttribute('data-ri'),10),rf=node.getAttribute('data-rf'),r=UI.editReasons[ri];if(!r)return;
   if(rf==='category'){var c=CATS[parseInt(node.value,10)]||CATS[0];r.category=c;r.reasonCode=defaultReasonFor(c);r.fixMethod=defaultFixFor(c);renderReasonCards();return}
   if(rf==='reasonCode'){r.reasonCode=node.value;var d=DICT.find(function(x){return x[0]===node.value});if(d)r.fixMethod=d[2];renderReasonCards();return}
   r[rf]=node.value;
  })});
  Array.prototype.forEach.call(box.querySelectorAll('[data-rm]'),function(btn){btn.addEventListener('click',function(){UI.editReasons.splice(parseInt(btn.getAttribute('data-rm'),10),1);if(!UI.editReasons.length)UI.editReasons.push({category:CATS[0],reasonCode:defaultReasonFor(CATS[0]),reasonDetail:'',fixMethod:defaultFixFor(CATS[0]),concrete:''});renderReasonCards()})});
 }
 showSheet(h,true);loadThumbs();renderReasonCards();renderNoteLinks();renderTableEditBar();refreshAnswerWYSIWYG();
 var ansFile=document.getElementById('m-ans-file');
 if(ansFile)ansFile.addEventListener('change',function(e){ansInsertImages(e.target.files||[]);e.target.value=''});
 var wysi=document.getElementById('m-answer-wysiwyg');
 if(wysi)bindAnsImageDrop(wysi);
 if(wysi){
  wysi.addEventListener('input',function(){syncAnswerFromWYSIWYG();renderTableEditBar()});
  wysi.addEventListener('keyup',ansRememberCaret);wysi.addEventListener('mouseup',ansRememberCaret);
  /* 点分数 / 表格就地编辑（委托，节点重建后仍生效） */
  wysi.addEventListener('click',function(e){
   var fr=e.target.closest?e.target.closest('.ans-frac'):null;
   if(fr&&wysi.contains(fr)){openFractionSheet(document.getElementById('m-answer'),fr);return}
   var tbl=e.target.closest?e.target.closest('table'):null;
   if(tbl&&wysi.contains(tbl)){var ts=answerTableMarkers(document.getElementById('m-answer')),idx=[].indexOf.call(wysi.querySelectorAll('table'),tbl);if(ts[idx])openAnswerTableSheet(document.getElementById('m-answer'),idx)}
  });
 }
 bindFormulaInserts();
 document.getElementById('m-add-reason').addEventListener('click',function(){var used=UI.editReasons.map(function(r){return r.category}),c=CATS.find(function(x){return used.indexOf(x)<0})||CATS[0];UI.editReasons.push({category:c,reasonCode:defaultReasonFor(c),reasonDetail:'',fixMethod:defaultFixFor(c),concrete:''});renderReasonCards()});
 var typeSel=document.getElementById('m-type'),modSel=document.getElementById('m-module'),subSel=document.getElementById('m-sub');
 function refreshMods(){var names=moduleNames(document.getElementById('m-exam').value==='xingce');modSel.innerHTML=names.map(function(n){return '<option>'+n+'</option>'}).join('');refreshSubs()}
 function refreshSubs(){var isX=modSel.value==='政治理论'||modSel.value==='常识'||modSel.value==='言语理解'||modSel.value==='数量'||modSel.value==='判断推理'||modSel.value==='资料分析';var names=subNames(isX,modSel.value);subSel.innerHTML='<option value="">无</option>'+names.map(function(n){return '<option>'+n+'</option>'}).join('')}
 document.getElementById('m-exam').addEventListener('change',refreshMods);typeSel.addEventListener('change',refreshMods);modSel.addEventListener('change',refreshSubs);
 // 图片字段：题目图 / 解析图 / 共用题干图。选图即写入 UI 草稿（不必裁剪也能保存）；已有图可点开看大图。
 var IMGFLD={img:{data:'newImg',rm:'rmImg',old:(m&&m.imgId)||'',label:'题目图'},aimg:{data:'newAimg',rm:'rmAimg',old:(m&&m.answerImgId)||'',label:'解析图'},uimg:{data:'newUimg',rm:'rmUimg',old:(m&&m.understandImgId)||'',label:'理解图'},stem:{data:'newStem',rm:'rmStem',old:(m&&m.stemImgId)||'',label:'共用题干图'}};
 function paintImg(f){
  var box=document.getElementById('m-'+f+'-preview');if(!box)return;
  var cfg=IMGFLD[f],data=UI[cfg.data],removed=UI[cfg.rm],label=cfg.label;
  if(removed){box.innerHTML='<div class="tiny muted">已移除，保存后生效</div>';box._data='';return}
  if(data){box.innerHTML='<img class="zoomimg" src="'+data+'" style="width:100%;max-height:210px;object-fit:contain;border-radius:10px;background:#F1EFE8;cursor:zoom-in" alt="'+label+'（点开看大图）"><div class="tiny muted" style="margin-top:4px">新图已就位 · 可点开看大图或裁剪 · 直接保存即可替换</div>';box._data=data;return}
  if(cfg.old){box.innerHTML='<img class="zoomimg" data-img="'+cfg.old+'" style="width:100%;max-height:210px;object-fit:contain;border-radius:10px;background:#F1EFE8;cursor:zoom-in" alt="'+label+'（点开看大图）"><div class="tiny muted" style="margin-top:4px">点图片看大图 · 选新文件可替换 · 也可裁剪 / 移除</div>';box._data='';loadThumbs();return}
  box.innerHTML='<div class="tiny muted">还没有'+label+'，选一张图片上传</div>';box._data='';
 }
 function bindImgInput(f){
  var input=document.getElementById('m-'+f);if(!input)return;
  input.addEventListener('change',function(e){
   var file=e.target.files[0];if(!file)return;
   compressImage(file).then(function(d){
    UI[IMGFLD[f].data]=d;UI[IMGFLD[f].rm]=false;paintImg(f);
   }).catch(function(){toast('图片读取失败')});
  });
 }
 ['img','aimg','uimg','stem'].forEach(bindImgInput);
 Array.prototype.forEach.call(document.querySelectorAll('#sheet [data-act="img-crop"]'),function(btn){
  btn.addEventListener('click',function(){
   var f=btn.getAttribute('data-f'),box=document.getElementById('m-'+f+'-preview');
   if(!box||!box._data){toast('请先选一张新图片再裁剪');return}
   inlineCrop(box._data,box,function(d2){UI[IMGFLD[f].data]=d2;paintImg(f)});
  });
 });
 Array.prototype.forEach.call(document.querySelectorAll('#sheet [data-act="img-remove"]'),function(btn){
  btn.addEventListener('click',function(){
   var f=btn.getAttribute('data-f');UI[IMGFLD[f].data]='';UI[IMGFLD[f].rm]=true;paintImg(f);
  });
 });
 ['img','aimg','uimg','stem'].forEach(paintImg);
}
function saveMistake(id){
 if(typeof syncAnswerFromWYSIWYG==='function')syncAnswerFromWYSIWYG();
 var base=document.getElementById('m-date').value||today(),old=id?getMistake(id):null;
 var saveReasons=(UI.editReasons||[]).filter(function(r){return r.category||r.reasonCode||r.reasonDetail||r.fixMethod||r.concrete}).map(function(r){return{category:r.category||'',reasonCode:r.reasonCode||'',reasonDetail:r.reasonDetail||'',fixMethod:r.fixMethod||'',concrete:r.concrete||''}}),rp=saveReasons[0]||{};
 var noteLinks=(UI.editNoteLinks||[]).filter(function(l){return l&&l.id}).map(function(l){return{type:'note',id:l.id}});
 var m={id:id||uid(),examType:document.getElementById('m-exam').value,sourceType:document.getElementById('m-type').value,sourceName:document.getElementById('m-src').value.trim(),sourceDetail:document.getElementById('m-pos').value.trim(),module:document.getElementById('m-module').value,subModule:document.getElementById('m-sub').value,qNo:document.getElementById('m-qno').value.trim(),freq:document.getElementById('m-freq').value,difficulty:document.getElementById('m-difficulty').value,content:document.getElementById('m-content').value.trim(),answer:document.getElementById('m-answer').value.trim(),category:rp.category||'',reasonCode:rp.reasonCode||'',reasonDetail:rp.reasonDetail||'',fixMethod:rp.fixMethod||'',concrete:rp.concrete||'',reasons:saveReasons,noteLinks:noteLinks,baseDate:base,due:old&&old.baseDate===base?(old.srs&&old.srs.due||old.due||today()):today(),srs:old&&old.baseDate===base?old.srs:{due:today(),interval:0,reps:0,lapses:0},rounds:old&&old.baseDate===base?old.rounds:[],imgId:old?old.imgId:'',answerImgId:old?old.answerImgId:'',understandImgId:old?old.understandImgId:'',stemImgId:old?old.stemImgId:'',stemLabel:old?old.stemLabel:'',review5:old?old.review5:{},createdAt:old?old.createdAt:Date.now()};
 if(UI.newImg&&String(UI.newImg).indexOf('data:')===0){m.imgId='img-'+m.id;idbPut(m.imgId,UI.newImg).catch(function(){})}
 else if(UI.rmImg){m.imgId='';if(old&&old.imgId)idbDel(old.imgId).catch(function(){})}
 if(UI.newAimg&&String(UI.newAimg).indexOf('data:')===0){m.answerImgId='ans-'+m.id;idbPut(m.answerImgId,UI.newAimg).catch(function(){})}
 else if(UI.rmAimg){m.answerImgId='';if(old&&old.answerImgId)idbDel(old.answerImgId).catch(function(){})}
 if(UI.newUimg&&String(UI.newUimg).indexOf('data:')===0){m.understandImgId='und-'+m.id;idbPut(m.understandImgId,UI.newUimg).catch(function(){})}
 else if(UI.rmUimg){m.understandImgId='';if(old&&old.understandImgId)idbDel(old.understandImgId).catch(function(){})}
 /* v122：解析里新插入的图片（〔图:key〕）落库；已有标记保留，删掉的标记顺手清库 */
 (UI.ansPending||[]).forEach(function(x){idbPut(x.key,x.data).catch(function(){})});
 var imgKeys=[];m.answer.replace(/〔图:([^〕]+)〕/g,function(_,k){imgKeys.push(imKey(k));return ''});
 (old&&String(old.answer||'').match(/〔图:([^〕]+)〕/g)||[]).forEach(function(mark){var k=imKey(mark.replace(/^〔图:/,'').replace(/〕$/,''));
  if(imgKeys.indexOf(k)<0)idbDel(k).catch(function(){})});
 // 共用题干：沿用原 stemId 覆盖写入（同组小题一起更新）；原来没有就新建一个共享 id
 if(UI.newStem&&String(UI.newStem).indexOf('data:')===0){
  m.stemImgId=(old&&old.stemImgId)||('stem-'+uid());
  idbPut(m.stemImgId,UI.newStem).catch(function(){});
 }else if(UI.rmStem){m.stemImgId='';}
 /* 双向同步：旧关联里被去掉的，从知识点 links 删掉这道错题；新关联补上，避免重复 */
 var oldIds=(old&&Array.isArray(old.noteLinks)?old.noteLinks:[]).map(function(l){return l.id}),newIds=noteLinks.map(function(l){return l.id});
 oldIds.forEach(function(nid){if(newIds.indexOf(nid)>=0)return;var n=ST.notes.find(function(x){return x.id===nid});if(n)n.links=(n.links||[]).filter(function(l){return !(l.type==='mistake'&&l.id===m.id)})});
 newIds.forEach(function(nid){var n=ST.notes.find(function(x){return x.id===nid});if(n){n.links=n.links||[];if(!n.links.some(function(l){return l.type==='mistake'&&l.id===m.id}))n.links.push({type:'mistake',id:m.id})}});
 if(old){var i=ST.mistakes.findIndex(function(x){return x.id===id});ST.mistakes[i]=m}else ST.mistakes.push(m);
 UI.newImg='';UI.newAimg='';UI.newUimg='';UI.newStem='';UI.ansPending=[];UI.rmImg=false;UI.rmAimg=false;UI.rmUimg=false;UI.rmStem=false;UI.editNoteLinks=[];save();hideSheet();toast('已保存错题');if(UI.tab==='recite')renderRecite();else renderMistakes();
}
function mistakeDetail(id){
 var m=getMistake(id);if(!m)return;
 var d=DICT.find(function(x){return x[0]===m.reasonCode});
 function build(qsrc,asrc,usrc){
  var h='<h2>错题详情 <span class="tiny muted" style="font-weight:400">'+esc(m.module||'')+(m.subModule?' · '+esc(m.subModule):'')+(m.qNo?' · 第'+esc(m.qNo)+'题':'')+'</span></h2>';
  h+='<div class="tiny muted" style="margin-bottom:8px">'+esc(m.sourceType||'')+' · '+esc(m.sourceName||'')+(m.sourceDetail?' · '+esc(m.sourceDetail):'')+'</div>';
  h+=stemBlockHTML(m,'md-stem');
  h+='<div class="card tight"><h3 style="margin-bottom:7px;">题目</h3>';
  if(qsrc)h+='<img class="zoomimg" src="'+qsrc+'" style="width:100%;max-height:340px;object-fit:contain;border-radius:10px;background:#F1EFE8;cursor:zoom-in" alt="题目图片（点开看大图）">';
  else if(m.imgId)h+='<div class="note" style="margin-bottom:8px;">题目图片没能加载，可能没备份过来。</div>';
  if(m.content)h+='<div style="font-size:13px;line-height:1.65;margin-top:8px;">'+esc(m.content)+'</div>';
  if(!m.content&&!qsrc)h+='<div class="small muted">（这题没有题目图片，也没填文字）</div>';
  h+='</div>';
  h+='<div class="card tight"><h3 style="margin-bottom:7px;">答案 / 解析</h3>';
  if(m.answer)h+='<div style="font-size:13px;">'+ansHTML(m.answer)+'</div>';
  else h+='<div class="small muted">（没填文字答案）</div>';
  if(asrc)h+='<img class="zoomimg" src="'+asrc+'" style="width:100%;max-height:340px;object-fit:contain;border-radius:10px;background:#F1EFE8;margin-top:8px;cursor:zoom-in" alt="解析图（点开看大图）">';
  else if(m.answerImgId)h+='<div class="tiny muted" style="margin-top:7px;">解析图没能加载。</div>';
  h+='</div>';
  var mnl=(m.noteLinks||[]).map(function(l){return ST.notes.find(function(x){return x.id===l.id})}).filter(Boolean);
  if(mnl.length){
   h+='<div class="card tight"><h3 style="margin-bottom:7px;">关联知识点</h3><div class="row" style="gap:6px;flex-wrap:wrap">'+mnl.map(function(n){return '<button class="btn sm" data-act="open-mistake-note" data-id="'+m.id+'" data-nid="'+n.id+'">📚 '+esc(n.term||'')+'</button>'}).join('')+'</div></div>';
  }
  var mrs=reasonsOf(m);
  if(mrs.length){
   h+='<div class="card tight"><h3 style="margin-bottom:7px;">错因分析'+(mrs.length>1?'（'+mrs.length+' 项）':'')+'</h3>';
   mrs.forEach(function(r,k){
    var rd=DICT.find(function(x){return x[0]===r.reasonCode});
    if(mrs.length>1)h+='<div class="small" style="margin-top:8px;font-weight:600;color:var(--teal)">错因 '+(k+1)+'</div>';
    if(r.category)h+='<div class="small" style="margin-top:5px">一级错因：'+esc(r.category)+'</div>';
    if(r.reasonCode)h+='<div class="small" style="margin-top:4px">细分原因：'+esc(r.reasonCode)+(rd?' '+esc(rd[1]):'')+'</div>';
    if(r.reasonDetail)h+='<div class="small" style="margin-top:4px">具体原因：'+esc(r.reasonDetail)+'</div>';
    if(r.fixMethod)h+='<div class="note teal" style="margin-top:8px">改正方法：'+esc(r.fixMethod)+'</div>';
    if(r.concrete)h+='<div class="small" style="margin-top:6px">具体实操：'+esc(r.concrete)+'</div>';
   });
   h+='</div>';
  }
   h+='<div class="grid2" style="margin-top:10px;gap:8px"><button class="btn primary" data-act="open-flash" data-id="'+m.id+'">去复盘这道题</button><button class="btn" data-act="edit-mistake" data-id="'+m.id+'">编辑</button></div>';
   h+='<button class="btn wide" data-act="open-mind" data-id="'+m.id+'" style="margin-top:8px;">📈 复盘历史</button>';
   h+='<button class="btn wide" data-act="sheet-close" style="margin-top:8px;">关闭</button>';
  showSheet(h);loadStemImg(m,'md-stem');
 }
 var pq=m.imgId?idbGet(m.imgId).catch(function(){return null}):Promise.resolve(null);
 var pa=m.answerImgId?idbGet(m.answerImgId).catch(function(){return null}):Promise.resolve(null);
 Promise.all([pq,pa]).then(function(r){build(r[0],r[1],'')});
}
function flashSheet(id,keepReveal){
 var m=getMistake(id);if(!m)return;if(!keepReveal)UI.flashRevealed=false;
 if(!UI.flashKey||UI.flashKey!==m.id){UI.flashKey=m.id;UI.pendingSec=0;studyTimerCancel()}
 var q=UI.flashList||[],iv=(m.srs&&m.srs.interval)||0;
 function build(src){
  var h='<h2>今日复盘 <span class="tiny muted" style="font-weight:400;">'+(UI.flashIdx+1)+' / '+q.length+'</span></h2>';
  h+=stemBlockHTML(m,'fl-stem');
  h+='<div class="card tight"><div class="row" style="margin-bottom:8px;"><span class="pill blue">'+esc(m.module||'错题')+(m.subModule?' · '+esc(m.subModule):'')+'</span><span class="tiny muted">'+(m.qNo?'第'+esc(m.qNo)+'题':'')+'</span></div>';
  if(src)h+='<img class="zoomimg" src="'+src+'" style="width:100%;max-height:190px;object-fit:contain;border-radius:10px;background:#F1EFE8;cursor:zoom-in" alt="题目图片（点开看大图）">';
  else if(m.imgId)h+='<div class="note" style="margin-bottom:8px;">题目图片没能加载，可能没备份过来。</div><button class="btn wide" data-act="reupload-mistake-img" data-id="'+m.id+'">重新上传题目图片</button>';
  h+='<div style="font-size:13px;line-height:1.6;margin-top:8px;">'+esc(m.content||(src?'（看图片回忆）':'（这题没填文字内容，看图片回忆）'))+'</div><div class="tiny muted" style="margin-top:6px;">'+esc(m.sourceType||'')+' · '+esc(m.sourceName||'')+(m.sourceDetail?' · '+esc(m.sourceDetail):'')+'</div></div>';
  if(!UI.flashRevealed){
   h+='<div class="note" style="margin-bottom:10px;">先自己想一遍，再展开答案。</div>';
   if(!UI.studyTimer)h+=studyTimerBeginBtn('mistake',m.id);
   h+='<button class="btn primary wide" data-act="flash-reveal" data-id="'+m.id+'" style="margin-top:'+(UI.studyTimer?'10px':'8px')+'">显示答案'+(UI.studyTimer?'（停表）':'')+'</button>';
  }else{
   h+='<div class="card tight"><div class="row" style="margin-bottom:6px;"><h3>我的思路</h3><span class="toggle" data-act="flash-hide" data-id="'+m.id+'">收起</span></div><div style="font-size:13px;">'+ansHTML(m.answer||'（还没写自己的思路）')+'</div>'+(m.answerImgId?'<img id="flash-answer-img" class="zoomimg" style="width:100%;max-height:180px;object-fit:contain;border-radius:10px;background:#F1EFE8;margin-top:8px;cursor:zoom-in" alt="解析图（点开看大图）">':'')+(m.ocrAnswer?'<div class="note" style="margin-top:9px;white-space:pre-wrap;line-height:1.6;max-height:220px;overflow:auto"><b>解析原文（AI 识别）</b><br>'+esc(m.ocrAnswer)+'</div>':'')+(m.fixMethod?'<div class="note teal" style="margin-top:8px;">改正：'+esc(m.fixMethod)+'</div>':'')+'</div>';
   if((m.srs&&m.srs.lapses||0)>=2)h+='<button class="btn wide" data-act="review5-sheet" data-id="'+m.id+'" style="margin-bottom:10px;">这道题反复错，走五步复盘</button>';
  h+='<div style="font-size:13px;font-weight:600;margin:12px 0 8px;">你记得怎么样？<span class="tiny muted" style="font-weight:400;">上次间隔 '+iv+' 天</span></div>';
   var opts=[['again','不会做',1,'#FCEBEB','#A32D2D'],['hard','会但做错',nextInterval(m,'hard'),'#FAEEDA','#854F0B'],['good','会了',nextInterval(m,'good'),'#E1F5EE','#0F6E56']];
   h+='<div class="grid3" style="gap:8px">'+opts.map(function(o){return '<button class="btn" style="background:'+o[3]+';border-color:transparent;color:'+o[4]+';flex-direction:column;padding:10px 4px;" data-act="rate-flash" data-id="'+m.id+'" data-v="'+o[0]+'"><span style="font-weight:600;">'+o[1]+'</span><span class="tiny">约 +'+o[2]+' 天</span></button>'}).join('')+'</div>';
   h+='<div class="tiny muted" style="margin-top:6px;line-height:1.5">未过关：今天回炉 1 次 · 明天再推；半掌握：隔 1–2 天巩固；过关：按阶梯拉长。不会做会优先排到前面。</div>';
  }
  h+='<button class="btn wide" data-act="note-from-mistake" data-id="'+m.id+'" style="margin-top:10px;">把这道题的知识点记进知识库</button>';
  h+='<div class="grid2" style="margin-top:8px;"><button class="btn sm" data-act="flash-skip">跳过这道题</button><button class="btn sm" data-act="sheet-close">稍后再说</button></div>';
  showSheet(h);
  loadStemImg(m,'fl-stem');
  if(m.answerImgId)idbGet(m.answerImgId).then(function(v){var ai=document.getElementById('flash-answer-img');if(ai&&v)ai.src=v}).catch(function(){});
 }
 if(m.imgId)idbGet(m.imgId).then(build).catch(function(){build(null)});
 else build(null);
}
function linkLabel(l){
 if(l.type==='mistake'){var m=getMistake(l.id);return '错题 · '+(m?(m.module||'')+(m.qNo?' 第'+m.qNo+'题':''):'已删除')}
 if(l.type==='course'){var c=ST.courses.find(function(x){return x.id===l.id});return '网课 · '+(c?c.name:'已删除')+' 第'+(l.lesson||1)+'讲'+(l.position?' '+l.position:'')}
 return l.label||'来源';
}
/* ==== MarginNote 式知识点脑图：同一份数据的大纲 / 脑图 / 复习三视图 ==== */
function noteMastery(n){
 var it=(n.srs&&n.srs.interval)||0,lp=(n.srs&&n.srs.lapses)||0;
 return lp>=2?'red':(it>=7&&lp===0?'green':(it>0||lp?'amber':'gray'));
}
function noteBrief(n){
 if(n.kind==='affair')return String(n.summary||n.detail||n.meaning||'点击看详情').slice(0,72);
 if(n.kind==='word')return String(n.meaning||n.nuance||'').slice(0,72);
 var keys=['formula','method','rule','point','tips','pitfall','memory','meaning'];
 for(var i=0;i<keys.length;i++)if(n[keys[i]])return String(n[keys[i]]).slice(0,72);
 return '点开看详情';
}
function noteTree(list){
 var mods={};list.forEach(function(n){
  var mo=n.module||'未分类',sub=n.subModule||'未分细分';
  if(n.kind==='word'){mo='词卡';sub=n.group||(n.category||'词表')}
  else if(n.kind==='affair'){mo='时政';sub=n.category||n.week||'时政要点'}
  if(!mods[mo])mods[mo]={};if(!mods[mo][sub])mods[mo][sub]=[];mods[mo][sub].push(n);
 });
 return Object.keys(mods).map(function(mo){return{name:mo,subs:Object.keys(mods[mo]).map(function(sub){return{name:sub,notes:mods[mo][sub]}})}});
}
/* 自由画布脑图：一份数据，可拖拽平移 / 滚轮缩放 / 模块与细分折叠收纳。
   节点按「中心 → 模块 → 细分 → 知识点」四层横向排布，SVG 贝塞尔连线；全部节点都在 DOM 里，不再只显示一点点。 */
var MM={cx:24,modX:210,subX:390,noteX:560,modW:132,subW:120,noteW:214,noteH:46,gap:8,subGap:14,modGap:22};
function mmFoldKey(scope,name){return 'mm:'+scope+':'+name}
var MM_BIG=300; /* 超过这个数就默认收起细分，避免一次铺开上万节点卡顿；用户可随时「全部展开」 */
function mindViewHTML(list){
 if(!list.length)return '<div class="card"><div class="empty">还没有知识点。切回「列表」记一条，或换筛选条件。</div></div>';
 var tree=noteTree(list),total=list.length,mc=tree.length;
 var fold=UI.mindFold||{},nodes=[],edges=[],cursorY=20;
 /* 大图保护：知识点很多且本次是自动处理，默认把细分收起，只留模块 / 细分标题，渲染量骤降 */
 if(total>MM_BIG&&!UI.mindAutoFolded&&!UI.mindUserFold){
  UI.mindAutoFolded=true;fold=UI.mindFold=UI.mindFold||{};
  tree.forEach(function(mo){mo.subs.forEach(function(sb){fold[mmFoldKey('sub',mo.name+'/'+sb.name)]=true})});
 }
 nodes.push({kind:'root',id:'root',x:MM.cx,y:0,w:116,h:40,label:'我的知识点',sub:total+' 条'});
 tree.forEach(function(mo,mi){
  var mk=mmFoldKey('mod',mo.name),mFold=!!fold[mk];
  var modY=cursorY,modCount=mo.subs.reduce(function(a,s){return a+s.notes.length},0);
  var modNode={kind:'mod',id:mk,x:MM.modX,y:modY,w:MM.modW,h:36,label:mo.name,sub:modCount+' 条',fold:mFold,fkey:mk};
  nodes.push(modNode);edges.push(['root',mk]);cursorY+=42;
  var visSubs=mFold?[]:mo.subs;
  visSubs.forEach(function(sb){
   var sk=mmFoldKey('sub',mo.name+'/'+sb.name),sFold=!!fold[sk];
   var subY=cursorY;
   var subNode={kind:'sub',id:sk,x:MM.subX,y:subY,w:MM.subW,h:30,label:sb.name,sub:sb.notes.length+' 条',fold:sFold,fkey:sk};
   nodes.push(subNode);edges.push([mk,sk]);cursorY+=34;
   var visNotes=sFold?[]:sb.notes;
   visNotes.forEach(function(n){
    var g=noteMastery(n),nid='note:'+n.id;
    nodes.push({kind:'note',id:nid,x:MM.noteX,y:cursorY,w:MM.noteW,h:MM.noteH,label:n.term||n.title||'（未命名）',sub:noteBrief(n),dot:g,links:(n.links||[]).length,noteId:n.id});
    edges.push([sk,nid]);cursorY+=MM.noteH+MM.gap;
   });
   if(visNotes.length)cursorY-=MM.gap;
   cursorY+=MM.subGap;
  });
  if(visSubs.length)cursorY-=MM.subGap;
  cursorY+=MM.modGap;
 });
 var totalH=Math.max(400,cursorY+30),totalW=Math.max(860,MM.noteX+MM.noteW+80),rootNode=nodes[0];
 rootNode.y=Math.max(20,(totalH-40)/2-20);
 var pos={};nodes.forEach(function(n){pos[n.id]=n});
 var bigTip=(total>MM_BIG&&UI.mindAutoFolded&&!UI.mindUserFold)?'<span class="pill" style="background:var(--amberbg);color:var(--amber)">大图已收起细分 · 点 ▸ 展开 / 全部展开</span>':'';
 var h='<div class="card tight" style="margin-bottom:9px"><div class="row" style="gap:8px;flex-wrap:wrap"><span class="pill teal">'+total+' 条知识点</span><span class="pill gray">'+mc+' 个模块</span>'+bigTip+'<span class="grow"></span><button class="btn sm" data-act="mind-help">怎么用？</button></div><div class="tiny muted" style="margin-top:5px">拖动画布平移 · 滚轮 / 双指缩放 · 点模块或细分折叠收纳</div></div>';
 h+='<div class="mm-tools"><button class="btn sm" data-act="mm-fold-all">⊟ 全部收起</button><button class="btn sm" data-act="mm-expand-all">⊞ 全部展开</button><button class="btn sm" data-act="mm-zoom" data-v="out">－</button><span class="tiny muted" id="mm-zoom-label">'+Math.round((UI.mindZoom||1)*100)+'%</span><button class="btn sm" data-act="mm-zoom" data-v="in">＋</button><button class="btn sm" data-act="mm-reset">⤢ 回到中心</button><button class="btn sm" data-act="mm-full">⛶ '+(UI.mmFull?'退出全屏':'全屏查看')+'</button></div>';
 h+='<div class="mm-stage" id="mm-stage"><div class="mm-world" id="mm-world" style="width:'+totalW+'px;height:'+totalH+'px">';
 var paths=edges.map(function(e){
  var a=pos[e[0]],b=pos[e[1]];if(!a||!b)return '';
  var x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,mx=(x1+x2)/2;
  return '<path d="M'+x1+' '+y1+' C'+mx+' '+y1+' '+mx+' '+y2+' '+x2+' '+y2+'" fill="none" stroke="#CFD8D2" stroke-width="1.6"/>';
 }).join('');
 h+='<svg class="mm-svg" width="'+totalW+'" height="'+totalH+'">'+paths+'</svg>';
 nodes.forEach(function(n){
  var style='left:'+n.x+'px;top:'+n.y+'px;width:'+n.w+'px;'+(n.h?'height:'+n.h+'px;':'');
  if(n.kind==='root'){h+='<div class="mm-n mod" style="'+style+'background:var(--teal);color:#fff;border-color:var(--teal);justify-content:center">📚 '+esc(n.label)+' <span class="cnt">'+esc(n.sub)+'</span></div>';return}
  if(n.kind==='mod'||n.kind==='sub'){
   h+='<div class="mm-n '+n.kind+'" style="'+style+'"><button class="fold" data-act="mm-fold" data-k="'+esc(n.fkey)+'">'+(n.fold?'▸':'▾')+'</button><span class="grow" data-act="mm-node" data-id="'+esc(n.id)+'" style="cursor:pointer">'+esc(n.label)+'</span><span class="cnt">'+esc(n.sub)+'</span></div>';return;
  }
  h+='<div class="mm-n note" data-act="mind-node" data-id="'+n.noteId+'" style="'+style+'"><span class="t"><span class="mm-dot '+n.dot+'"></span>'+esc(n.label)+'</span><span class="d">'+esc(n.sub)+'</span>'+(n.links?'<span class="mm-lk">🔗 '+n.links+'</span>':'')+'</div>';
 });
 h+='</div></div>';
 return h;
}
/* 画布交互：拖拽平移 + 滚轮 / 双指缩放，绑定在渲染后的元素上 */
function bindMindCanvas(){
 var stage=document.getElementById('mm-stage'),world=document.getElementById('mm-world');if(!stage||!world)return;
 UI.mindPan=UI.mindPan||{x:12,y:14};UI.mindZoom=UI.mindZoom||1;
 function apply(){world.style.transform='translate('+UI.mindPan.x+'px,'+UI.mindPan.y+'px) scale('+UI.mindZoom+')';var l=document.getElementById('mm-zoom-label');if(l)l.textContent=Math.round(UI.mindZoom*100)+'%'}
 apply();
 var drag=null;
 stage.addEventListener('pointerdown',function(e){
  if(e.target.closest('.mm-n')||e.target.closest('button'))return;
  drag={sx:e.clientX,sy:e.clientY,px:UI.mindPan.x,py:UI.mindPan.y};stage.classList.add('drag');
  try{stage.setPointerCapture(e.pointerId)}catch(err){}
 });
 stage.addEventListener('pointermove',function(e){if(!drag)return;UI.mindPan.x=drag.px+(e.clientX-drag.sx);UI.mindPan.y=drag.py+(e.clientY-drag.sy);apply()});
 ['pointerup','pointercancel','pointerleave'].forEach(function(ev){stage.addEventListener(ev,function(){drag=null;stage.classList.remove('drag')})});
 stage.addEventListener('wheel',function(e){e.preventDefault();var z=UI.mindZoom*(e.deltaY>0?.9:1.1);UI.mindZoom=Math.max(.35,Math.min(2.2,z));apply()},{passive:false});
 var pinch=null;
 stage.addEventListener('touchstart',function(e){if(e.touches.length===2){var a=e.touches[0],b=e.touches[1];pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:UI.mindZoom}}},{passive:true});
 stage.addEventListener('touchmove',function(e){if(pinch&&e.touches.length===2){e.preventDefault();var a=e.touches[0],b=e.touches[1],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);UI.mindZoom=Math.max(.35,Math.min(2.2,pinch.z*d/pinch.d));apply()}},{passive:false});
 stage.addEventListener('touchend',function(){pinch=null},{passive:true});
}
/* 全屏查看：画布铺满视口，手机可横屏看全图；退出按钮 / 横屏提示独立于画布，重绘不受影响 */
function applyMindFull(){
 var on=!!UI.mmFull,stage=document.getElementById('mm-stage');
 document.body.classList.toggle('mm-full',on&&!!stage);
 var oldHint=document.getElementById('mm-full-hint'),oldExit=document.getElementById('mm-full-exit');
 if(oldHint)oldHint.remove();if(oldExit)oldExit.remove();
 if(!on||!stage)return;
 var hint=document.createElement('div');hint.className='mm-full-hint';hint.id='mm-full-hint';
 hint.textContent=(window.innerWidth<820&&window.innerHeight>window.innerWidth)?'↻ 把手机横过来，看得更全 · 空白处拖动平移':'空白处拖动平移 · 滚轮 / 双指缩放';
 document.body.appendChild(hint);
 var ex=document.createElement('button');ex.className='btn mm-full-exit';ex.id='mm-full-exit';ex.setAttribute('data-act','mm-full');ex.textContent='✕ 退出全屏';
 document.body.appendChild(ex);
}
function mindNodeSheet(id){
 var n=ST.notes.find(function(x){return x.id===id});if(!n)return;
 var g=noteMastery(n),gm={red:'易错 / 未过关',green:'已过关',amber:'巩固中',gray:'还没背'};
 var fields=['qtype','formula','method','tips','pitfall','condition','rule','point','memory','source','note'];
 var h='<h2>'+esc(n.term||'（未命名）')+'</h2><div class="row" style="gap:6px;margin:-6px 0 10px"><span class="pill '+(g==='green'?'teal':'gray')+'">'+gm[g]+'</span><span class="pill gray">'+esc(n.module||'')+(n.subModule?' · '+esc(n.subModule):'')+'</span>'+fdTags(n)+'</div>';
 h+='<div class="card tight"><div class="small" style="line-height:1.65">'+esc(n.meaning||'（没填释义）')+'</div>'+(n.example?'<div class="tiny muted" style="margin-top:6px">例：'+esc(n.example)+'</div>':'')+'</div>';
 h+='<div class="card tight" style="margin-top:8px">'+fields.filter(function(k){return n[k]}).map(function(k){var label={qtype:'题型 / 考点',formula:'核心公式',method:'思路 / 方法',tips:'技巧 / 速算',pitfall:'易错点',condition:'适用条件',rule:'判定规则',point:'考点内容',memory:'记忆要点',source:'出处 / 时间',note:'补充'}[k];return '<div style="margin-bottom:7px"><div class="tiny muted">'+label+'</div><div class="small" style="line-height:1.6">'+esc(n[k])+'</div></div>'}).join('')+'</div>';
 /* 上面是知识点，下面直接列关联错题：点卡片直达错题复盘 */
 var rel=ST.mistakes.filter(function(m){
  /* 错题侧存 noteLinks:{type:'note',id:知识点id}；知识点侧存 links:{type:'mistake',id:错题id}。两侧任一命中都算关联。 */
  return (m.noteLinks||[]).some(function(l){return l.type==='note'&&l.id===id})||(n.links||[]).some(function(l){return l.type==='mistake'&&l.id===m.id});
 });
 h+='<div class="divider"></div><div class="row" style="margin-bottom:7px"><b class="small">关联错题</b><span class="pill gray">'+rel.length+' 道</span></div>';
 if(!rel.length)h+='<div class="tiny muted" style="padding:6px 0">还没关联错题。点右上角「从错题关联」挑一道，或在错题编辑里关联这条知识点。</div>';
 rel.forEach(function(m){
  var mst=masteryOf(m),mg=mst==='已掌握'?'green':(mst==='复习中'?'amber':'gray'),face=String(m.content||m.stemText||'').replace(/\s+/g,' ').slice(0,54);
  h+='<button class="card tight" data-act="mind-open-mistake" data-id="'+m.id+'" style="display:block;width:100%;text-align:left;margin-bottom:7px;cursor:pointer">'
   +'<div class="row" style="gap:6px"><span class="mm-dot '+mg+'"></span><b class="small grow">'+esc(m.module||'错题')+(m.qNo?' · 第'+esc(m.qNo)+'题':'')+'</b><span class="tiny muted">'+esc(cnDate(m.srs&&m.srs.due||m.due))+'</span></div>'
   +'<div class="tiny" style="margin-top:5px;line-height:1.55;color:var(--muted2)">'+esc(face||'（没填题干）')+'</div>'
   +'<div class="tiny muted" style="margin-top:5px">点开看题干 / 解析 / 复盘历史 →</div></button>';
 });
 var other=(n.links||[]).filter(function(l){return l.type!=='mistake'});
 if(other.length)h+='<div class="card tight" style="margin-top:6px"><div class="tiny muted" style="margin-bottom:6px">其他来源（点回原文）</div>'+other.map(function(l,i){return '<button class="btn sm" data-act="open-link" data-id="'+n.id+'" data-i="'+n.links.indexOf(l)+'" style="margin:0 5px 5px 0">'+esc(linkLabel(l))+'</button>'}).join('')+'</div>';
 h+='<button class="btn primary wide" data-act="mind-review" data-id="'+id+'" style="margin-top:10px">▶ 遮挡回忆这一条</button><button class="btn wide" data-act="edit-note" data-id="'+id+'">✎ 编辑这条知识点</button><button class="btn wide" data-act="sheet-close">返回</button>';
 showSheet(h);
}
function renderNotes(){
 var mods=['全部','词卡','时政'].concat(XC.map(function(m){return m.name}),SL.map(function(s){return s.name}));
 var isWord=UI.noteFilter==='词卡',isAff=UI.noteFilter==='时政';
 var h='<div class="head"><h1>知识库</h1><div><button class="btn sm" data-act="batch-mode" data-scope="note">'+(UI.batchMode==='note'?'退出多选':'批量移动来源')+'</button> <button class="btn sm" data-act="word-import-sheet">词表</button> <button class="btn sm" data-act="affair-import-sheet">时政</button> <button class="btn sm" data-act="ms-new" data-type="note">里程碑</button> <button class="btn primary sm" data-act="new-note">+ 记一条</button></div></div>';
 h+='<div class="chips">'+mods.map(function(m){return '<button class="chip '+(UI.noteFilter===m?'on':'')+'" data-act="note-filter" data-v="'+m+'">'+m+'</button>'}).join('')+'</div>';
 h+='<div class="seg" style="margin-bottom:10px"><button class="'+(UI.noteView==='list'?'on':'')+'" data-act="note-view" data-v="list">列表</button><button class="'+(UI.noteView==='mind'?'on':'')+'" data-act="note-view" data-v="mind">脑图</button></div>';
 h+=searchBoxHTML('note',UI.searchNote,0);
 var list=ST.notes.filter(function(n){return UI.noteFilter==='全部'||(isWord&&n.kind==='word')||(isAff&&n.kind==='affair')||(!isWord&&!isAff&&n.kind!=='word'&&n.kind!=='affair'&&n.module===UI.noteFilter)});
 if(UI.searchNote){var nq=UI.searchNote;list=list.filter(function(n){return fuzzyHit([n.term,n.meaning,n.example,n.module,n.subModule,n.kind,n.group,n.category].join(' '),nq)||(n.links||[]).some(function(l){return fuzzyHit([linkLabel(l),l.name||''].join(' '),nq)})})}
 if(isWord){
  var groups=[];list.forEach(function(n){if(n.group&&groups.indexOf(n.group)<0)groups.push(n.group)});
  if(groups.length){
   h+='<div class="chips">'+['全部组'].concat(groups).map(function(g){return '<button class="chip '+((UI.wordGroup||'全部组')===g?'on':'')+'" data-act="word-group" data-v="'+esc(g)+'">'+esc(g)+'</button>'}).join('')+'</div>';
   if((UI.wordGroup||'全部组')!=='全部组')list=list.filter(function(n){return n.group===UI.wordGroup});
  }
 }
 if(isAff){
  var cats=[];list.forEach(function(n){if(n.category&&cats.indexOf(n.category)<0)cats.push(n.category)});
  var af=UI.affairCat||'全部',wk=UI.affairWeek||'全部';
  var weeks=[];list.forEach(function(n){if(n.week&&weeks.indexOf(n.week)<0)weeks.push(n.week)});weeks.sort().reverse();
  h+='<div class="chips">'+['全部'].concat(cats).map(function(c){return '<button class="chip '+(af===c?'on':'')+'" data-act="affair-cat" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join('')+'</div>';
  h+='<div class="chips">'+['全部周','本周','本月'].concat(weeks.slice(0,12)).map(function(w){return '<button class="chip '+(wk===w?'on':'')+'" data-act="affair-week" data-v="'+esc(w)+'">'+esc(w.replace('全部周','全部').replace('本周','本周').replace('本月','本月'))+'</button>'}).join('')+'</div>';
  if(af!=='全部')list=list.filter(function(n){return n.category===af});
  var t0=today(),ws=addDays(t0,-6),wm=t0.slice(0,7);
  if(wk==='本周')list=list.filter(function(n){return n.eventDate>=ws&&n.eventDate<=t0});
  else if(wk==='本月')list=list.filter(function(n){return (n.eventDate||'').slice(0,7)===wm});
  else if(wk!=='全部周')list=list.filter(function(n){return n.week===wk});
 }
 if(UI.noteView&&UI.noteView!=='list'){
  if(UI.noteView!=='mind')UI.noteView='mind';
  h+=mindViewHTML(list);
  document.getElementById('page-notes').innerHTML=h;bindMindCanvas();applyMindFull();return;
 }
 if(UI.batchMode==='note'){UI.batchVisible.note=list.map(function(x){return x.id});h+=batchBarHTML('note')}
 h+='<div class="chips" style="margin-top:-2px"><button class="chip '+(UI.groupNote?'on':'')+'" data-act="group-note">按来源·模块·细分分组 '+(UI.groupNote?'✓':'')+'</button>'+(UI.groupNote?'<button class="chip" data-act="fold-all-groups" data-scope="note">'+(Object.keys(UI.foldGroups).some(function(k){return (k.indexOf('n:')===0||k.indexOf('n2:')===0||k.indexOf('n3:')===0)&&UI.foldGroups[k]})?'全部展开':'全部折叠')+'</button>':'')+'</div>';
 if(!list.length){h+='<div class="card"><div class="empty">还没有知识点。做题或看网课时遇到成语、字词、公式，随手记一条；也可以从上面「词表 / 时政」导入内容。</div></div>'}
 var renderN=function(n){
  if(n.kind==='affair')return affairCardHTML(n);
  if(n.kind==='word')return wordCardHTML(n);
  var due=n.srs&&n.srs.due,late=due&&due<=today();
  return '<div class="mistake" style="border:.5px solid var(--line);border-radius:12px;background:#fff;padding:11px 12px;margin-bottom:8px;">'+(UI.batchMode==='note'?batchPickBox('note',n.id):'')+'<div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:14px;font-weight:600;">'+esc(n.term)+'</span><span class="pill '+(late?'teal':'gray')+'">'+(late?'今日到期':cnDate(due)+' 复习')+'</span></div><div style="font-size:12px;color:var(--muted2);margin-top:6px;line-height:1.55;">'+esc(n.meaning||'')+'</div>'+(n.example?'<div class="tiny muted" style="margin-top:5px;">例：'+esc(n.example)+'</div>':'')+'<div class="tiny muted" style="margin-top:7px;">'+esc(n.module||'')+(n.subModule?' · '+esc(n.subModule):'')+' · '+((n.links||[]).length)+' 个来源 '+fdTags(n)+'</div><div style="display:flex;gap:6px;margin-top:8px;">'+(n.links||[]).slice(0,3).map(function(l,i){return '<button class="btn sm" data-act="open-link" data-id="'+n.id+'" data-i="'+i+'">'+esc(linkLabel(l))+'</button>'}).join('')+'<button class="btn sm" data-act="edit-note" data-id="'+n.id+'">编辑</button><button class="btn sm danger" data-act="del-note" data-id="'+n.id+'">删</button></div></div>';
 };
 if(UI.groupNote){
  var withSrc=list.map(function(n){return Object.assign({},n,{__grp:sourceOfNote(n)})});
  h+='<div class="small muted" style="margin:2px 0 8px">按来源分成 '+groupBySource(withSrc).length+' 组（知识点来源取它关联的错题 / 网课）</div>';
  groupBySource(withSrc).forEach(function(g){
   var key='n:'+g.name,fold=!!UI.foldGroups[key];
   h+='<div class="grphead '+(fold?'fold':'')+'" data-act="fold-group" data-k="'+esc(key)+'"><span class="ga">▾</span><span class="gt">'+esc(g.name)+'</span><span class="gc">'+g.items.length+' 条</span></div>';
   if(fold)return;
   var mods=groupByModule(g.items);
   h+='<div class="grpbody">';
   mods.forEach(function(mo){
    var mk='n2:'+g.name+'|'+mo.name,multi=mods.length>1,mf=(multi&&!!UI.foldGroups[mk]); /* v256：同错题本，单模块强制展示 */
    if(multi)h+='<div class="subgrphead '+(mf?'fold':'')+'" data-act="fold-group" data-k="'+esc(mk)+'"><span class="ga">▾</span><span class="gt">'+esc(mo.name)+'</span><span class="gc">'+mo.items.length+' 条</span></div>';
    if(mf)return;
    var subs=groupBySubModule(mo.items);
    if(!subs){h+=mo.items.slice().reverse().map(renderN).join('');return}
    var subMulti=subs.some(function(s){return s.name!=='未分细分'});
     subs.forEach(function(sb){
      var sk='n3:'+g.name+'|'+mo.name+'|'+sb.name,sf=(subMulti&&!!UI.foldGroups[sk]); /* v256：同模块层 */
      if(subMulti)h+='<div class="subsubgrphead '+(sf?'fold':'')+'" data-act="fold-group" data-k="'+esc(sk)+'"><span class="ga">▾</span><span class="gt">'+esc(sb.name)+'</span><span class="gc">'+sb.items.length+' 条</span></div>';
      if(!sf)h+=sb.items.slice().reverse().map(renderN).join('');
     });
   });
   h+='</div>';
  });
 }else h+=list.slice().reverse().map(renderN).join('');
 document.getElementById('page-notes').innerHTML=h;
 if(UI.noteJump){
  var jump=UI.noteJump;UI.noteJump='';
  var el=document.querySelector('[data-jump-term="'+jump+'"]');
  if(el)setTimeout(function(){el.scrollIntoView({block:'center'})},30);
 }
}
function csvLine(s){
 var out=[],cur='',q=false;
 for(var i=0;i<s.length;i++){
  var c=s.charAt(i);
  if(c==='"'){if(q&&s.charAt(i+1)==='"'){cur+='"';i++}else q=!q}
  else if(c===','&&!q){out.push(cur);cur=''}
  else cur+=c;
 }
 out.push(cur);return out;
}
var WORD_TONES={褒义:1,贬义:1,中性:1};
function parseWordlist(text){
 var t=String(text||'').trim().replace(/^```(?:json|javascript)?\s*/i,'').replace(/\s*```$/,'').trim(),o=null;
 try{o=JSON.parse(t)}catch(e){
  var lines=t.split(/\r?\n/).filter(function(x){return x.trim()});
  if(lines.length<2)return {error:'格式不对：需要 kaogong-wordlist JSON 或带表头的 CSV'};
  var heads=csvLine(lines[0]).map(function(x){return x.trim()});
  if(heads.indexOf('term')<0||heads.indexOf('meaning')<0)return {error:'CSV 表头必须含 term,meaning'};
  o={type:'kaogong-wordlist',version:1,words:lines.slice(1).map(function(line){
   var cells=csvLine(line),w={};
   heads.forEach(function(h,i){w[h]=(cells[i]||'').trim()});
   ['collocations','confusables'].forEach(function(k){w[k]=w[k]?String(w[k]).split('|').filter(Boolean):[]});
   return w;
   })};
 }
 if(!o||o.type!=='kaogong-wordlist'||!Array.isArray(o.words))return {error:'不是 kaogong-wordlist 格式（type 或 words 不对）'};
 return {words:o.words.slice(0,500)};
}
function importWordlist(words,over){
 var t=today(),skip=[],added=0,exist={};
 ST.notes.forEach(function(n){if(n.kind==='word'&&n.term)exist[n.term]=n});
 function arr(v){return Array.isArray(v)?v.filter(Boolean).map(function(x){return String(x).trim()}):(v?String(v).split('|').filter(Boolean):[])}
 words.forEach(function(w,i){
  var term=String(w.term||'').trim(),meaning=String(w.meaning||'').trim();
  if(!term||!meaning){skip.push('第 '+(i+1)+' 条缺 term / meaning');return}
  if(exist[term]&&!over){skip.push('「'+term+'」已存在');return}
  var data={kind:'word',term:term,meaning:meaning,nuance:String(w.nuance||''),collocations:arr(w.collocations),tone:WORD_TONES[w.tone]?w.tone:'中性',context:String(w.context||''),example:String(w.example||''),confusables:arr(w.confusables),group:String(w.group||''),category:String(w.category||'成语辨析'),module:'言语理解',importedAt:t,wordSource:w._source||'导入'};
  var old=exist[term];
  if(old){Object.keys(data).forEach(function(k){old[k]=data[k]})}
  else{var note=Object.assign({id:uid(),links:[],srs:{due:t,interval:0,reps:0,lapses:0},rounds:[],createdAt:Date.now()},data);ST.notes.push(note);exist[term]=note}
  added++;
 });
 save();return {added:added,skip:skip};
}
function wordImportSheet(){
 var have=ST.notes.filter(function(n){return n.kind==='word'}).length;
 var h='<h2>导入词表</h2><div class="note blue" style="margin-bottom:10px;">按《导入格式规范》的 kaogong-wordlist JSON / CSV 导入；粘贴 AI 输出也可以。词卡进入背诵池，按 term 去重，数据只存本机。</div>';
 h+='<div class="field"><label>粘贴 JSON / CSV</label><textarea id="word-import-text" style="min-height:120px;font-size:12px" placeholder=\'{"type":"kaogong-wordlist","version":1,"words":[...]}\'></textarea></div>';
 h+='<label class="row tiny" style="gap:6px;margin-bottom:8px"><input type="checkbox" id="word-overwrite" style="width:auto"> 已存在的词覆盖更新（保留复习进度）</label>';
 h+='<button class="btn wide" data-act="word-import-paste">解析并导入</button>';
 h+='<label class="btn wide" style="margin-top:8px;cursor:pointer">选择 .json / .csv 文件<input type="file" id="word-import-file" accept=".json,.csv,application/json,text/csv" style="display:none"></label>';
 h+='<div class="tiny muted" style="margin-top:8px">当前词卡 '+have+' 条 · 单次最多 500 条</div>';
 showSheet(h);
 var f=document.getElementById('word-import-file');
 if(f)f.addEventListener('change',function(){
  var file=f.files[0];if(!file)return;var r=new FileReader();
  r.onload=function(){var ow=document.getElementById('word-overwrite');applyWordImport(r.result,!!(ow&&ow.checked))};
  r.readAsText(file);f.value='';
 });
}
function applyWordImport(text,over){
 var res=parseWordlist(text);
 if(res.error){toast(res.error);return}
 var out=importWordlist(res.words,{overwrite:over});
 hideSheet();go('notes');
 toast('导入 '+out.added+' 条'+(out.skip.length?'，跳过 '+out.skip.length+' 条':''));
 if(out.skip.length)showSheet('<h2>导入结果</h2><div class="note">新增 '+out.added+' 条，跳过 '+out.skip.length+' 条：<br>'+out.skip.slice(0,12).map(esc).join('<br>')+(out.skip.length>12?'<br>…':'')+'</div><button class="btn primary wide" data-act="go-notes">去知识库查看</button>');
}
function importBuiltinWords(){
 var b=window.KAOGONG_BUILTIN_WORDLIST;if(!b||!b.words){toast('内置词表未加载');return}
 var out=importWordlist(b.words.map(function(w){return Object.assign({},w,{_source:'内置成语'})}),false);
 hideSheet();go('notes');toast('导入 '+out.added+' 条'+(out.skip.length?'，跳过 '+out.skip.length+' 条重复':''));
}
var AFFAIR_CATS={国内时政:1,国际时政:1,重要会议:1,政策文件:1};
function affWeek(d){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return '';
 var dt=new Date(d+'T00:00:00'),t=new Date(dt.valueOf());
 t.setDate(t.getDate()+4-(t.getDay()||7));
 var y0=new Date(t.getFullYear(),0,1),w=Math.ceil((((t-y0)/86400000)+1)/7);
 return t.getFullYear()+'-W'+String(w).padStart(2,'0');
}
function parseAffairs(text){
 var t=String(text||'').trim().replace(/^```(?:json|javascript)?\s*/i,'').replace(/\s*```$/,'').trim(),o=null;
 try{o=JSON.parse(t)}catch(e){
  var lines=t.split(/\r?\n/).filter(function(x){return x.trim()});
  if(lines.length<2)return {error:'格式不对：需要 kaogong-current-affairs JSON 或带表头的 CSV'};
  var heads=csvLine(lines[0]).map(function(x){return x.trim()});
  if(heads.indexOf('title')<0||heads.indexOf('summary')<0)return {error:'CSV 表头必须含 title,summary'};
  o={type:'kaogong-current-affairs',version:1,points:lines.slice(1).map(function(line){
   var cells=csvLine(line),p={};
   heads.forEach(function(h,i){p[h]=(cells[i]||'').trim()});
   p.keywords=p.keywords?String(p.keywords).split('|').filter(Boolean):[];
   p.frequency=parseInt(p.frequency,10)||2;
   return p;
   })};
 }
 if(!o||o.type!=='kaogong-current-affairs'||!Array.isArray(o.points))return {error:'不是 kaogong-current-affairs 格式（type 或 points 不对）'};
 return {points:o.points.slice(0,500)};
}
function importAffairs(points,over){
 var t=today(),skip=[],added=0,exist={};
 ST.notes.forEach(function(n){if(n.kind==='affair')exist[(n.title||'')+'|'+(n.eventDate||'')]=n});
 function arr(v){return Array.isArray(v)?v.filter(Boolean).map(function(x){return String(x).trim()}):(v?String(v).split('|').filter(Boolean):[])}
 points.forEach(function(p,i){
  var title=String(p.title||'').trim(),summary=String(p.summary||'').trim();
  if(!title||!summary){skip.push('第 '+(i+1)+' 条缺 title / summary');return}
  var date=/^\d{4}-\d{2}-\d{2}$/.test(p.date||'')?p.date:t;
  var key=title+'|'+date;
  if(exist[key]&&!over){skip.push('「'+title+'」已存在');return}
  var f=parseInt(p.frequency,10);f=(f>=1&&f<=3)?f:2;
  var data={kind:'affair',title:title,summary:summary,eventDate:date,week:/^\d{4}-W\d{2}$/.test(p.week||'')?p.week:affWeek(date),category:AFFAIR_CATS[p.category]?p.category:'其他',keywords:arr(p.keywords),detail:String(p.detail||''),frequency:f,module:'常识时政',term:title,meaning:summary,importedAt:t,affairSource:p._source||'导入'};
  var old=exist[key];
  if(old){Object.keys(data).forEach(function(k){old[k]=data[k]})}
  else{var note=Object.assign({id:uid(),links:[],srs:{due:t,interval:0,reps:0,lapses:0},rounds:[],createdAt:Date.now()},data);ST.notes.push(note);exist[key]=note}
  added++;
 });
 save();return {added:added,skip:skip};
}
function affairImportSheet(){
 var b=window.KAOGONG_BUILTIN_AFFAIRS,have=ST.notes.filter(function(n){return n.kind==='affair'}).length;
 var h='<h2>导入时政考点</h2><div class="note blue" style="margin-bottom:10px;">按《导入格式规范》的 kaogong-current-affairs JSON / CSV 导入；粘贴 AI 输出也可以。考点进入背诵池按关键词挖空自测，按「标题 + 日期」去重，数据只存本机。</div>';
 if(b&&b.points&&b.points.length){
  var cats=[];b.points.forEach(function(p){if(cats.indexOf(p.category)<0)cats.push(p.category)});
  h+='<div class="card tight" style="margin-bottom:10px"><div class="row"><b>内置时政考点</b><span class="pill teal">'+b.points.length+' 条</span></div><div class="tiny muted" style="margin:5px 0;line-height:1.55">'+esc(cats.join(' / '))+'</div><button class="btn primary wide" data-act="affair-import-builtin" style="margin-top:6px">一键导入这批时政考点</button></div>';
 }
 h+='<div class="field"><label>粘贴 JSON / CSV</label><textarea id="affair-import-text" style="min-height:120px;font-size:12px" placeholder=\'{"type":"kaogong-current-affairs","version":1,"points":[...]}\'></textarea></div>';
 h+='<label class="row tiny" style="gap:6px;margin-bottom:8px"><input type="checkbox" id="affair-overwrite" style="width:auto"> 已存在的考点覆盖更新（保留复习进度）</label>';
 h+='<button class="btn wide" data-act="affair-import-paste">解析并导入</button>';
 h+='<label class="btn wide" style="margin-top:8px;cursor:pointer">选择 .json / .csv 文件<input type="file" id="affair-import-file" accept=".json,.csv,application/json,text/csv" style="display:none"></label>';
 h+='<div class="tiny muted" style="margin-top:8px">当前时政考点 '+have+' 条 · 单次最多 500 条</div>';
 showSheet(h);
 var f=document.getElementById('affair-import-file');
 if(f)f.addEventListener('change',function(){
  var file=f.files[0];if(!file)return;var r=new FileReader();
  r.onload=function(){var ow=document.getElementById('affair-overwrite');applyAffairImport(r.result,!!(ow&&ow.checked))};
  r.readAsText(file);f.value='';
 });
}
function applyAffairImport(text,over){
 var res=parseAffairs(text);
 if(res.error){toast(res.error);return}
 var out=importAffairs(res.points,{overwrite:over});
 hideSheet();go('notes');
 toast('导入 '+out.added+' 条'+(out.skip.length?'，跳过 '+out.skip.length+' 条':''));
 if(out.skip.length)showSheet('<h2>导入结果</h2><div class="note">新增 '+out.added+' 条，跳过 '+out.skip.length+' 条：<br>'+out.skip.slice(0,12).map(esc).join('<br>')+(out.skip.length>12?'<br>…':'')+'</div><button class="btn primary wide" data-act="go-notes">去知识库查看</button>');
}
function importBuiltinAffairs(){
 var b=window.KAOGONG_BUILTIN_AFFAIRS;if(!b||!b.points){toast('内置时政未加载');return}
 var out=importAffairs(b.points.map(function(p){return Object.assign({},p,{_source:'内置时政'})}),false);
 hideSheet();go('notes');toast('导入 '+out.added+' 条'+(out.skip.length?'，跳过 '+out.skip.length+' 条重复':''));
}
function affairCardHTML(n){
 var due=n.srs&&n.srs.due,late=due&&due<=today(),f=n.frequency||2;
 var h='<div class="mistake" style="border:.5px solid var(--line);border-radius:12px;background:#fff;padding:11px 12px;margin-bottom:8px;">'+(UI.batchMode==='note'?batchPickBox('note',n.id):'');
 h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-size:14px;font-weight:600">'+esc(n.title)+'</span><span class="pill '+(f>=3?'red':f===2?'amber':'gray')+'">考频 '+'★'.repeat(f)+'</span></div>';
 h+='<div class="tiny muted" style="margin-top:5px">'+esc(n.eventDate||'')+(n.week?' · '+esc(n.week):'')+' · '+esc(n.category||'其他')+'</div>';
 h+='<div style="font-size:12px;color:var(--muted2);margin-top:6px;line-height:1.55">'+esc(n.summary||'')+'</div>';
 if(n.keywords&&n.keywords.length)h+='<div class="tiny muted" style="margin-top:5px">关键词：'+esc(n.keywords.join('、'))+'</div>';
 if(n.detail)h+='<div class="tiny" style="margin-top:6px;line-height:1.55;color:var(--muted2)">'+esc(n.detail.length>110?n.detail.slice(0,110)+'…':n.detail)+'</div>';
 h+='<div class="tiny muted" style="margin-top:7px">'+(late?'今日到期':cnDate(due)+' 复习')+' · '+((n.links||[]).length)+' 个来源</div>';
 h+='<div style="display:flex;gap:6px;margin-top:8px"><button class="btn sm" data-act="open-note-flash" data-id="'+n.id+'">背诵</button><button class="btn sm" data-act="edit-note" data-id="'+n.id+'">编辑</button><button class="btn sm danger" data-act="del-note" data-id="'+n.id+'">删</button></div></div>';
 return h;
}
function wordCardHTML(n){
 var tone=n.tone||'',due=n.srs&&n.srs.due,late=due&&due<=today();
 var h='<div class="mistake" data-jump-term="'+esc(n.term)+'" style="border:.5px solid var(--line);border-radius:12px;background:#fff;padding:11px 12px;margin-bottom:8px;">'+(UI.batchMode==='note'?batchPickBox('note',n.id):'');
 h+='<div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-size:14px;font-weight:600">'+esc(n.term)+'</span><span class="pill '+(tone==='褒义'?'teal':'gray')+'">'+esc((tone?tone+' · ':'')+(n.category||'成语辨析'))+'</span></div>';
 if(n.nuance)h+='<div class="tiny" style="margin-top:6px;line-height:1.55"><b>侧重</b>：'+esc(n.nuance)+'</div>';
 h+='<div style="font-size:12px;color:var(--muted2);margin-top:5px;line-height:1.55">'+esc(n.meaning||'')+'</div>';
 if(n.collocations&&n.collocations.length)h+='<div class="tiny muted" style="margin-top:5px">搭配：'+esc(n.collocations.join('、'))+'</div>';
 if(n.context)h+='<div class="tiny muted" style="margin-top:4px">语境：'+esc(n.context)+'</div>';
 if(n.example)h+='<div class="tiny muted" style="margin-top:5px">例：'+esc(n.example)+'</div>';
 if(n.confusables&&n.confusables.length)h+='<div class="tiny muted" style="margin-top:5px">易混：'+n.confusables.map(function(x){return '<button class="toggle" data-act="word-jump" data-v="'+esc(x)+'">'+esc(x)+'</button>'}).join(' ')+'</div>';
 if(n.group)h+='<div class="tiny muted" style="margin-top:4px">组：'+esc(n.group)+'</div>';
 h+='<div class="tiny muted" style="margin-top:7px">'+(late?'今日到期':cnDate(due)+' 复习')+' · '+((n.links||[]).length)+' 个来源</div>';
 h+='<div style="display:flex;gap:6px;margin-top:8px"><button class="btn sm" data-act="edit-note" data-id="'+n.id+'">编辑</button><button class="btn sm danger" data-act="del-note" data-id="'+n.id+'">删</button></div></div>';
 return h;
}
/* 按模块字段的通用渲染：数量/资料/判断/常识/政治知识点在手机上也能看到公式、方法等 */
var NOTE_FIELD_LABELS={qtype:'题型/考点',formula:'核心公式',method:'解题思路',tips:'技巧/速算',pitfall:'易错点',condition:'适用条件',rule:'判定规则',point:'考点内容',memory:'记忆要点',source:'出处/时间',note:'自由补充',summary:'摘要',nuance:'侧重辨析',collocations:'常见搭配',context:'适用语境',confusables:'易混点',tone:'感情色彩',group:'分组',category:'分类'};
var NOTE_EXTRA_KEYS=['qtype','formula','method','tips','pitfall','condition','rule','point','memory','source','note','nuance','context','tone','group','category'];
function noteExtraFieldsHTML(n,skipWord){
 var h='';
 if(n.kind!=='word'||!skipWord){
  NOTE_EXTRA_KEYS.forEach(function(k){var v=n[k];if(v)h+='<div class="tiny" style="margin-top:7px;line-height:1.6"><b>'+esc(NOTE_FIELD_LABELS[k]||k)+'</b>：'+esc(Array.isArray(v)?v.join('、'):v)+'</div>'});
 }
 ['collocations','confusables'].forEach(function(k){if(n[k]&&n[k].length&&(n.kind!=='word'||!skipWord))h+='<div class="tiny muted" style="margin-top:6px">'+esc(NOTE_FIELD_LABELS[k]||k)+'：'+esc(n[k].join('、'))+'</div>'});
 if(n.images)h+='<div style="margin-top:8px"><div class="tiny muted" style="margin-bottom:4px">图片 / 图解</div>'+ansHTML(n.images)+'</div>';
 return h;
}
function wordFlashDetail(n){
 if(n.kind!=='word')return '';
 var h='';
 if(n.tone||n.category)h+='<div class="tiny muted" style="margin-top:8px">色彩：'+esc(n.tone||'—')+' · '+esc(n.category||'成语辨析')+'</div>';
 if(n.nuance)h+='<div class="tiny" style="margin-top:6px;line-height:1.6"><b>侧重</b>：'+esc(n.nuance)+'</div>';
 if(n.collocations&&n.collocations.length)h+='<div class="tiny muted" style="margin-top:6px">搭配：'+esc(n.collocations.join('、'))+'</div>';
 if(n.context)h+='<div class="tiny muted" style="margin-top:6px">语境：'+esc(n.context)+'</div>';
 if(n.confusables&&n.confusables.length)h+='<div class="tiny muted" style="margin-top:6px">易混：'+esc(n.confusables.join('、'))+'</div>';
 if(n.group)h+='<div class="tiny muted" style="margin-top:6px">组：'+esc(n.group)+'</div>';
 return h;
}
function syncNoteDraft(){
 if(!UI.noteDraft)return;
 UI.noteDraft.term=document.getElementById('nt-term').value.trim();
 UI.noteDraft.meaning=document.getElementById('nt-meaning').value.trim();
 UI.noteDraft.example=document.getElementById('nt-example').value.trim();
 UI.noteDraft.module=document.getElementById('nt-module').value;
 var subEl=document.getElementById('nt-sub');UI.noteDraft.subModule=subEl?subEl.value:'';
 var fEl=document.getElementById('nt-freq'),dEl=document.getElementById('nt-difficulty');UI.noteDraft.freq=fEl?fEl.value:'';UI.noteDraft.difficulty=dEl?dEl.value:'';
 var imgEl=document.getElementById('nt-images');if(imgEl)UI.noteDraft.images=String(imgEl.value||'').trim();
 var extra=['qtype','formula','method','tips','pitfall','condition','rule','point','memory','source','note'];
 extra.forEach(function(k){var el=document.getElementById('nt-'+k);if(!el)return;var v=String(el.value||'').trim();if(v)UI.noteDraft[k]=v;else delete UI.noteDraft[k]});
}
function renderNoteSheet(){
 var d=UI.noteDraft,mods=XC.map(function(m){return m.name}).concat(SL.map(function(s){return s.name}));
 var h='<h2>'+(d.id?'编辑知识点':'记一条知识点')+'</h2>';
 h+='<div class="field"><label>词条</label><input id="nt-term" value="'+esc(d.term)+'" placeholder="如：南辕北辙"></div>';
 h+='<div class="field"><label>释义</label><textarea id="nt-meaning" style="min-height:54px" placeholder="含义、感情色彩、适用对象">'+esc(d.meaning)+'</textarea></div>';
 h+='<div class="field"><label>例句（保留题目语境最好）</label><textarea id="nt-example" style="min-height:54px">'+esc(d.example)+'</textarea></div>';
 h+='<div class="field"><label>所属模块</label><select id="nt-module">'+mods.map(function(x){return '<option '+(d.module===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div>';
 var noteSubs=subNames(XC.map(function(x){return x.name}).indexOf(d.module)>=0,d.module);
 h+='<div class="field"><label>细分模块（言语/判断可细分，如逻辑填空、图形推理）</label><select id="nt-sub"><option value="">无</option>'+noteSubs.map(function(x){return '<option '+(d.subModule===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div>';
 h+='<div class="grid2"><div class="field"><label>考频</label><select id="nt-freq"><option value="">未标</option>'+['高','中','低'].map(function(x){return '<option '+(d.freq===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div><div class="field"><label>难度</label><select id="nt-difficulty"><option value="">未标</option>'+['易','中','难'].map(function(x){return '<option '+(d.difficulty===x?'selected':'')+'>'+x+'</option>'}).join('')+'</select></div></div>';
 h+='<div class="divider"></div><div class="small muted" style="margin-bottom:7px;">按模块补充（数量填公式/方法，资料填公式/速算，判断填考点/规则，常识与政治填考点/记忆要点；没有就留空）</div>';
 [['qtype','题型 / 考点'],['formula','核心公式'],['method','解题思路 / 方法'],['tips','技巧 / 速算'],['pitfall','易错点'],['condition','适用条件'],['rule','判定规则'],['point','考点内容'],['memory','记忆要点'],['source','出处 / 时间'],['note','自由补充']].forEach(function(p){
  h+='<div class="field"><label>'+p[1]+'</label><textarea id="nt-'+p[0]+'" style="min-height:46px" placeholder="可留空">'+esc(d[p[0]]||'')+'</textarea></div>';
 });
 h+='<div class="field"><label>图片 / 图解（可直接 Ctrl+V 粘贴、拖入图片，或点下面按钮选图）</label><div class="ans-editor tpl-editor tpl-text" id="nt-images" contenteditable="true" data-markup="'+esc(d.images||'')+'" data-ph="把考点图、公式图贴到这里；点图片可改大小"></div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-act="note-img-pick">🖼 插入图片</button><span class="tiny muted">图片跟随知识点保存，复制粘贴即可</span></div></div>';
 h+='<div class="divider"></div><div class="small muted" style="margin-bottom:7px;">关联来源（可多个）</div>';
 if(!d.links.length)h+='<div class="tiny muted" style="padding:6px 0;">暂无，下面添加</div>';
 d.links.forEach(function(l,i){h+='<div class="row" style="padding:6px 0;border-top:.5px solid #EFEFE9;"><span class="grow tiny">'+esc(linkLabel(l))+'</span><button class="toggle" data-act="remove-note-link" data-i="'+i+'">移除</button></div>'});
 /* 从错题关联：默认收起，点「关联错题」才展开最近错题；避免错题多时把编辑页拉得过长 */
 var ms=(ST.mistakes||[]).slice().sort(function(a,b){return (num(b.createdAt)||0)-(num(a.createdAt)||0)});
 var mOpen=!!UI.noteMistakeOpen,showAll=!!UI.noteMistakeAll,shown=showAll?ms:ms.slice(0,20),pick=UI.noteMistakePick||{};
 var pn=Object.keys(pick).filter(function(k){return pick[k]}).length;
 h+='<div class="divider"></div><button class="btn wide" data-act="nt-mistake-toggle">'+(mOpen?'▴ 收起关联错题':'关联错题 · 从最近错题挑'+(ms.length?'（'+ms.length+' 道）':'')+(pn?' · 已选 '+pn+' 道':''))+'</button>';
 if(!ms.length)h+='<div class="tiny muted" style="padding:6px 0;">还没有错题，先去错题本记一道。</div>';
 else if(mOpen){
  h+='<div class="tiny muted" style="margin:6px 0;">最近 '+shown.length+' / '+ms.length+' 道 · 已选 '+pn+' 道（最近录的排前面，可多选一次关联）</div>';
  shown.forEach(function(m){
   var on=!!pick[m.id],linked=(d.links||[]).some(function(l){return l.type==='mistake'&&l.id===m.id});
   h+='<div class="row" style="padding:6px 0;border-top:.5px solid #EFEFE9;align-items:flex-start;gap:6px;">'
    +'<span class="check '+(on?'on':'')+'" data-act="nt-mistake-pick" data-id="'+esc(m.id)+'">'+(on?'✓':'')+'</span>'
    +'<span class="grow tiny" style="line-height:1.5">'+esc((m.module||'')+(m.qNo?' 第'+m.qNo+'题':''))+' · '+esc(m.sourceName||'')+(linked?' <b style="color:var(--teal)">已关联</b>':'')+'<br>'+esc(String(m.content||m.answer||'（无文字）').slice(0,40))+'</span>'
    +'<button class="toggle" data-act="nt-mistake-preview" data-id="'+esc(m.id)+'">看</button></div>';
  });
  if(ms.length>20)h+='<button class="toggle" data-act="nt-mistake-all" style="margin-top:6px">'+(showAll?'只看最近 20 道':'显示全部 '+ms.length+' 道')+'</button>';
  h+='<div class="grid2" style="gap:6px;margin-top:8px"><button class="btn" data-act="preview-note-link">看题干解析</button><button class="btn primary" data-act="add-note-link-mistake">关联选中'+(pn?' '+pn+' 道':'的错题')+'</button></div>';
 }
 h+='<select id="nt-mistake" style="display:none"><option value="">不选</option>'+ms.map(function(m){return '<option value="'+esc(m.id)+'">'+esc((m.module||'')+' · '+(m.sourceName||'')).slice(0,40)+'</option>'}).join('')+'</select>';
 h+='<div class="field" style="margin-top:10px;"><label>从网课关联</label><select id="nt-course"><option value="">不选</option>'+ST.courses.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>'}).join('')+'</select></div><div class="grid2"><input id="nt-lesson" type="number" placeholder="第几讲"><input id="nt-position" placeholder="时间点，如 12:30"></div><button class="btn wide" data-act="add-note-link-course">关联网课节点</button>';
 h+='<button class="btn primary wide" data-act="save-note" data-id="'+(d.id||'')+'" style="margin-top:14px;">保存知识点</button>';
 showSheet(h);
 var ni=document.getElementById('nt-images');if(ni)mMakeTplEditor(ni,ni.getAttribute('data-markup')||'');
 var np=document.querySelector('#sheet [data-act="note-img-pick"]');if(np)np.onclick=function(){mPickImage(document.getElementById('nt-images'))};
 var nm=document.getElementById('nt-module'),ns=document.getElementById('nt-sub');
 if(nm&&ns)nm.addEventListener('change',function(){
  var isX=XC.map(function(x){return x.name}).indexOf(nm.value)>=0;
  var names=subNames(isX,nm.value);
  ns.innerHTML='<option value="">无</option>'+names.map(function(x){return '<option>'+x+'</option>'}).join('');
 });
}
function previewNoteLink(){
 if(!UI.noteDraft)return;
 var pmid=UI.noteMistakePreview||(document.getElementById('nt-mistake')||{}).value;
 if(!pmid){toast('请先勾选一道错题');return}
 var pm=getMistake(pmid);if(!pm)return;
 showSheet('<h2>错题题干与解析</h2><div class="tiny muted" style="margin-bottom:8px">'+esc((pm.sourceType||'')+' · '+(pm.module||'')+(pm.qNo?' · 第'+esc(pm.qNo)+'题':'')+' · '+(pm.sourceName||''))+'</div>'+stemBlockHTML(pm,'pv-stem')+'<div class="card tight"><div class="tiny muted" style="margin-bottom:5px">题目</div>'+(pm.imgId?'<img id="pv-img" class="zoomimg" style="width:100%;max-height:300px;object-fit:contain;border-radius:10px;background:#F1EFE8;cursor:zoom-in" alt="题目图片（点开看大图）">':'')+'<div style="font-size:13px;line-height:1.6">'+esc(pm.content||(pm.imgId?'（题干是图片，看上图）':'（没填文字题干）'))+'</div></div><div class="card tight" style="margin-top:8px"><div class="tiny muted" style="margin-bottom:5px">答案 / 解析</div><div style="font-size:13px;line-height:1.6">'+ansHTML(pm.answer||pm.reasonDetail||'（没填解析）')+'</div>'+(pm.answerImgId?'<img id="pv-ansimg" class="zoomimg" style="width:100%;max-height:300px;object-fit:contain;border-radius:10px;background:#F1EFE8;margin-top:8px;cursor:zoom-in" alt="解析图（点开看大图）">':'')+'</div><button class="btn primary wide" data-act="back-note-sheet" style="margin-top:12px">返回关联</button>');
 loadStemImg(pm,'pv-stem');
 if(pm.imgId)idbGet(pm.imgId).then(function(v){var el=document.getElementById('pv-img');if(el&&v)el.src=v}).catch(function(){});
 if(pm.answerImgId)idbGet(pm.answerImgId).then(function(v){var el=document.getElementById('pv-ansimg');if(el&&v)el.src=v}).catch(function(){});
}
function noteForm(note,preset){
 UI.noteDraft=note?JSON.parse(JSON.stringify(note)):{id:'',term:'',meaning:'',example:'',module:'言语理解',subModule:'',freq:'',difficulty:'',links:[],srs:{due:today(),interval:0,reps:0,lapses:0},rounds:[]};
 if(preset&&!UI.noteDraft.links.some(function(l){return l.type===preset.type&&l.id===preset.id&&l.lesson===preset.lesson}))UI.noteDraft.links.push(preset);
 UI.noteMistakePick={};UI.noteMistakeAll=false;UI.noteMistakePreview='';UI.noteMistakeOpen=false;
 renderNoteSheet();
}
function maskedSummary(n,all){
 var s=String(n.summary||''),kws=(n.keywords||[]).slice().filter(Boolean).sort(function(a,b){return b.length-a.length});
 var shown=UI.affairShown||{};
 kws.forEach(function(k,i){
  var re=new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g');
  s=s.replace(re,function(m){return (all||shown[i])?m:'______'});
 });
 return s;
}
function noteFlash(id,keepReveal){
 var n=ST.notes.find(function(x){return x.id===id});if(!n)return;if(!keepReveal)UI.noteRevealed=false;
 if(!UI.noteKey||UI.noteKey!==n.id){UI.noteKey=n.id;UI.pendingSec=0;studyTimerCancel()}
 var q=UI.noteList||[],iv=(n.srs&&n.srs.interval)||0,isAff=n.kind==='affair';
 var cnt=q.length?((UI.noteIdx+1)+' / '+q.length):'卡片详情';
 var h='<h2>'+(isAff?'时政考点闪卡':'知识点闪卡')+' <span class="tiny muted" style="font-weight:400;">'+cnt+'</span></h2>';
 if(isAff){
  h+='<div class="card tight"><div class="tiny muted">'+esc(n.eventDate||'')+(n.week?' · '+esc(n.week):'')+' · '+esc(n.category||'其他')+' · 考频 '+'★'.repeat(n.frequency||2)+'</div><div style="font-size:16px;font-weight:600;margin:8px 0;line-height:1.45">'+esc(n.title)+'</div><div id="affairMask" style="font-size:13px;line-height:1.75;background:var(--tealbg);border-radius:8px;padding:10px 11px;margin-top:6px;">'+esc(maskedSummary(n,!!UI.affairAllShown))+'</div></div>';
  if((n.keywords||[]).length){
   h+='<div class="row" style="gap:6px;flex-wrap:wrap;margin:10px 0"><button class="btn sm" data-act="affair-show-all" data-id="'+id+'">'+(UI.affairAllShown?'已全部显示':'全部显示')+'</button><span class="tiny muted">点下方空格逐个揭开</span></div>';
   h+='<div class="row" style="gap:6px;flex-wrap:wrap">'+n.keywords.map(function(k,i){return '<button class="btn sm" data-act="affair-show-one" data-id="'+id+'" data-i="'+i+'">'+(UI.affairAllShown||(UI.affairShown||{})[i]?esc(k):'______ '+(i+1))+'</button>'}).join('')+'</div>';
  }
  if(!UI.noteRevealed){h+='<div class="note" style="margin:10px 0;">先根据标题回想考点，点空格对答案，再展开详情自评。</div>';if(!UI.studyTimer)h+=studyTimerBeginBtn('note',n.id);h+='<button class="btn primary wide" data-act="note-reveal" data-id="'+id+'" style="margin-top:8px">展开详细内容'+(UI.studyTimer?'（停表）':'')+'</button>'}
  else{
   h+='<div class="card tight" style="margin-top:10px"><div class="row" style="margin-bottom:6px;"><h3>详细内容</h3><span class="toggle" data-act="note-hide" data-id="'+id+'">收起</span></div><div style="font-size:13px;line-height:1.6;">'+esc(n.detail||'（没填详细内容）')+'</div></div>';
  }
 }else{
  h+='<div class="card tight" style="text-align:center;"><div class="tiny muted">'+esc(n.module||'')+'</div><div style="font-size:22px;font-weight:600;margin:10px 0;">'+esc(n.term)+'</div><div class="tiny muted">先想含义和用法，再展开</div></div>';
  if(!UI.noteRevealed){h+='<div class="note" style="margin-bottom:10px;">回想释义和例句，再对照答案。</div>';if(!UI.studyTimer)h+=studyTimerBeginBtn('note',n.id);h+='<button class="btn primary wide" data-act="note-reveal" data-id="'+id+'" style="margin-top:8px">显示释义'+(UI.studyTimer?'（停表）':'')+'</button>'}
  else{
  h+='<div class="card tight"><div class="row" style="margin-bottom:6px;"><h3>释义 / 例句</h3><span class="toggle" data-act="note-hide" data-id="'+id+'">收起</span></div><div style="font-size:13px;line-height:1.6;">'+esc(n.meaning||'（没填释义）')+'</div>'+(n.example?'<div style="font-size:12px;line-height:1.6;margin-top:9px;color:var(--muted2)">例：'+esc(n.example)+'</div>':'')+noteExtraFieldsHTML(n,true)+wordFlashDetail(n)+'</div>';
  }
 }
 if(UI.noteRevealed){
  if((n.links||[]).length)h+='<div class="note blue" style="margin:9px 0;">来源：'+(n.links||[]).map(function(l,i){return '<button class="toggle" data-act="open-link" data-id="'+id+'" data-i="'+i+'">'+esc(linkLabel(l))+'</button>'}).join(' · ')+'</div>';
  h+='<div style="font-size:13px;font-weight:600;margin:12px 0 8px;">你记得怎么样？<span class="tiny muted" style="font-weight:400;">上次间隔 '+iv+' 天</span></div>';
  var opts=[['again','不会',1,'#FCEBEB','#A32D2D'],['hard','模糊',nextInterval(n,'hard'),'#FAEEDA','#854F0B'],['good','会了',nextInterval(n,'good'),'#E1F5EE','#0F6E56']];
  h+='<div class="grid3" style="gap:8px">'+opts.map(function(o){return '<button class="btn" style="background:'+o[3]+';border-color:transparent;color:'+o[4]+';flex-direction:column;padding:10px 4px;" data-act="rate-note" data-id="'+id+'" data-v="'+o[0]+'"><span style="font-weight:600;">'+o[1]+'</span><span class="tiny">约 +'+o[2]+' 天</span></button>'}).join('')+'</div>';
  h+='<div class="tiny muted" style="margin-top:6px;line-height:1.5">不会：今天回炉 1 次 · 明天再推；模糊：隔 1–2 天巩固；会了：按阶梯拉长。不会的会优先排到前面。</div>';
 }
 h+='<div class="grid2" style="margin-top:10px;"><button class="btn sm" data-act="note-skip">跳过</button><button class="btn sm" data-act="sheet-close">稍后再说</button></div>';
 showSheet(h);
}
function reuploadMistakeImg(id){
 var m=getMistake(id);if(!m)return;
 showSheet('<h2>重新上传题目图片</h2><div class="field"><label>选一张题目图片</label><input type="file" id="ru-img" accept="image/*"></div><div id="ru-preview"></div><button class="btn primary wide" data-act="save-reupload" data-id="'+id+'" style="margin-top:10px;">保存图片</button>');
 document.getElementById('ru-img').addEventListener('change',function(e){
  var f=e.target.files[0],box=document.getElementById('ru-preview');if(!f)return;
  compressImage(f).then(function(d){function show(){box.innerHTML='<img class="thumb" src="'+d+'" alt="题目"><button class="toggle" data-act="crop-image">裁剪图片</button>';box._data=d;box.querySelector('[data-act="crop-image"]').addEventListener('click',function(){inlineCrop(box._data,box,function(d2){d=d2;show()})})}show()});
 });
}
function mindSheet(id){
 var m=getMistake(id);if(!m)return;UI.mindId=id;
 showSheet('<h2>复盘历史</h2><div class="small muted" style="margin-bottom:6px">'+esc(m.module||'')+(m.qNo?' · 第'+esc(m.qNo)+'题':'')+' · '+esc(m.sourceName||'')+'</div>'+mindSVG(m)+'<div class="note teal" style="margin-bottom:10px">下次到期：'+cnDate(m.srs&&m.srs.due||m.due||m.baseDate)+' · 当前间隔 '+((m.srs&&m.srs.interval)||0)+' 天 · 累计 '+((m.srs&&m.srs.reps)||0)+' 次</div><div class="tiny muted" style="text-align:center;margin-bottom:10px;">历史不可手动改，评分通过闪卡推进</div><button class="btn primary wide" data-act="open-flash" data-id="'+m.id+'">现在复盘这道题</button><button class="btn wide" data-act="note-from-mistake" data-id="'+m.id+'">记这道题的知识点</button><button class="btn wide" data-act="edit-mistake" data-id="'+m.id+'">编辑这道错题</button>');
}

function countdownSheet(){
 var ed=UI.editCountdown?ST.countdowns.find(function(x){return x.id===UI.editCountdown}):null;
 showSheet('<h2>'+(ed?'编辑倒计时':'添加倒计时')+'</h2><div class="field"><label>名称</label><input id="cd-name" value="'+esc(ed?ed.name:'')+'" placeholder="如：国考笔试 / 模考"></div><div class="field"><label>日期</label><input type="date" id="cd-date" value="'+esc(ed?ed.date:today())+'"></div><div class="field"><label>备注</label><input id="cd-note" value="'+esc(ed?ed.note:'')+'"></div><button class="btn primary wide" data-act="save-countdown">'+(ed?'保存修改':'添加')+'</button>'+(ed?'<button class="btn danger wide" data-act="del-countdown" data-id="'+ed.id+'" style="margin-top:6px">删除这个倒计时</button>':''));
}
function stripFence(t){return String(t||'').trim().replace(/^```(?:json|javascript)?\s*/i,'').replace(/\s*```$/,'').trim()}
function parseMaterials(text){
 var t=stripFence(text),o=null;
 try{o=JSON.parse(t)}catch(e){return {error:'JSON 解析失败，请确认 AI 输出的是完整 JSON'}}
 if(!o||o.type!=='kaogong-materials'||!Array.isArray(o.materials))return {error:'不是 kaogong-materials 格式（type 或 materials 不对）'};
 return {materials:o.materials.slice(0,15)};
}
/* v223：AI 导入的 prep 字段 → prepText。支持字符串原文，或 {materials:[],prints:[],note:''} 对象 */
function prepFieldToText(p){
 if(p==null)return '';
 if(typeof p==='string')return String(p).trim();
 if(typeof p==='object'){
  var lines=[],ms=p.materials||p.mats||[],ps=p.prints||[],note=p.note||p.attention||'';
  if(ms.length){lines.push('【配套资料】');ms.forEach(function(x){lines.push(/^\[?资?\d/.test(String(x))?String(x):'[资] '+String(x))})}
  if(ps.length){lines.push('【要打印】');ps.forEach(function(x){lines.push(/^\[?印?\d/.test(String(x))?String(x):'[印] '+String(x))})}
  if(note){lines.push('【注意】');lines.push(String(note))}
  return lines.join('\n');
 }
 return '';
}
function parseCourses(text){
 var t=stripFence(text),o=null;
 try{o=JSON.parse(t)}catch(e){return {error:'JSON 解析失败，请确认 AI 输出的是完整 JSON'}}
 if(!o||o.type!=='kaogong-courses'||!Array.isArray(o.courses))return {error:'不是 kaogong-courses 格式（type 或 courses 不对）'};
 return {courses:o.courses.slice(0,20)};
}
function importMaterials(list,over){
 var skip=[],added=0,exist={};
 ST.materials.forEach(function(m){exist[String(m.name||'').trim()]=m});
 list.forEach(function(m,i){
  var name=String(m.name||'').trim();
  if(!name){skip.push('第 '+(i+1)+' 条缺 name');return}
  var topics=Array.isArray(m.topics)?m.topics.map(function(x){return String(x).trim()}).filter(Boolean):[];
  if(!topics.length){skip.push('「'+name+'」没有专题');return}
  /* covered：已学过/写过的专题，按名称或序号对应 topics，导入即标为已搞定，未学的在前 */
  var covSrc=Array.isArray(m.covered)?m.covered:[];
  var covNames={};covSrc.forEach(function(x){
   var s=String(x).trim();if(!s)return;
   if(/^\d+$/.test(s)){var ix=parseInt(s,10)-1;if(ix>=0&&ix<topics.length)covNames[topics[ix]]=1}
   else covNames[s]=1;
  });
  function mkTopics(){return topics.map(function(x){return {id:uid(),name:x,status:covNames[x]?'已搞定':'未开始'}})}
  var mod=String(m.module||'').trim()||guessModule(name),tags=parseTags(m.tags!=null?m.tags:m.tag);
  if(MODULES.indexOf(mod)<0)mod='其他';
  if(exist[name]){
   if(over){var old=exist[name];old.topics=mkTopics();if(m.lastNote)old.lastNote=String(m.lastNote);old.module=mod;old.tags=tags;setAutoMaterialNote(old)}
   else skip.push('「'+name+'」已存在');
   added++;return;
  }
  var nm={id:uid(),name:name,topics:mkTopics(),lastNote:String(m.lastNote||''),module:mod,tags:tags,createdAt:Date.now()};setAutoMaterialNote(nm);
  ST.materials.push(nm);exist[name]=nm;added++;
 });
 save();return {added:added,skip:skip};
}
/* 讲次清单：有 lessons 用 lessons，否则按总讲数生成占位行，保证逐讲竖排可打卡 */
function lessonList(c){
 var arr=Array.isArray(c.lessons)?c.lessons.slice():[];
 if(arr.length)return arr.sort(function(a,b){return num(a.no)-num(b.no)});
 var tot=Math.min(num(c.totalLessons)||0,80);
 return Array.from({length:tot},function(_,i){return {no:i+1,date:'',name:''}});
}
function ensureLessons(c){if(!Array.isArray(c.lessons)||!c.lessons.length)c.lessons=lessonList(c);return c.lessons}
/* 课表目录：每行如「5月11日 资料速算技巧加减乘」或「第2讲 5月12日 判断推理」 */
function parseLessonLines(txt){
 var out=[],seen={};
 String(txt||'').split(/[\n\r]+/).forEach(function(line,idx){
  var s=String(line||'').trim().replace(/^\s*[-•*)·]+/,'');if(!s)return;
  var no=0,m;
  m=s.match(/第\s*(\d{1,3})\s*讲/);
  if(m){no=parseInt(m[1],10);s=s.replace(m[0],' ')}
  else{m=s.match(/^(\d{1,3})\s*(?:[.．、)）：:]\s*|\s+)/);if(m){no=parseInt(m[1],10);s=s.replace(m[0],' ')}}
  if(!no)no=idx+1;
  var date='';
  m=s.match(/20\d{2}\s*[-/.年]\s*\d{1,2}\s*[-/.月]\s*\d{1,2}\s*日?/)||s.match(/\d{1,2}\s*月\s*\d{1,2}\s*日?/)||s.match(/\d{1,2}\s*[/.]\s*\d{1,2}(?!\d)/);
  if(m){date=m[0].trim();s=s.replace(m[0],' ')}
  var name=s.replace(/^\s*[-—:：.．、)）\s]+/,'').trim();
  if(seen[no])return;seen[no]=1;
  out.push({no:no,date:date,name:name||('第'+no+'讲')});
 });
 return out.sort(function(a,b){return a.no-b.no});
}
function parseCourseLessons(arr){
 if(!Array.isArray(arr))return[];
 var out=[],seen={};
 arr.forEach(function(l){
  var no=num(l&&l.no);if(!no||seen[no])return;seen[no]=1;
  out.push({no:no,date:String((l&&l.date)||''),name:String((l&&l.name)||'')});
 });
 return out.sort(function(a,b){return a.no-b.no});
}
function importCourses(list,over){
 var skip=[],added=0,exist={};
 ST.courses.forEach(function(c){exist[String(c.name||'').trim()]=c});
 list.forEach(function(c,i){
  var name=String(c.name||'').trim();
  if(!name){skip.push('第 '+(i+1)+' 条缺 name');return}
  var lessons=parseCourseLessons(c.lessons);
  var maxNo=lessons.length?lessons[lessons.length-1].no:0;
  var total=Math.max(1,num(c.totalLessons)||1,maxNo);
  var covered=(Array.isArray(c.covered)?c.covered:[]).map(function(x){return num(x)}).filter(function(n){return n>0&&n<=total});
  var next=num(c.mainNext)||Math.min(total,(covered.length?Math.max.apply(null,covered):0)+1);
  var mod=String(c.module||'').trim()||guessModule(name),tags=parseTags(c.tags!=null?c.tags:c.tag);
  if(MODULES.indexOf(mod)<0)mod='其他';
  var prepTxt=prepFieldToText(c.prep); /* v223：AI 导入的「开课前准备」 */
  if(exist[name]){
   if(over){var old=exist[name];old.totalLessons=total;old.covered=covered.slice();old.mainNext=Math.min(total,next);old.startLesson=Math.min(total,next);old.teacher=String(c.teacher||'');old.minPerLesson=num(c.minPerLesson)||45;if(lessons.length)old.lessons=lessons;old.module=mod;old.tags=tags;if(prepTxt)old.prepText=prepTxt}
   else skip.push('「'+name+'」已存在');
   added++;return;
  }
  ST.courses.push({id:uid(),name:name,teacher:String(c.teacher||''),minPerLesson:num(c.minPerLesson)||45,totalLessons:total,mainNext:Math.min(total,next),startLesson:Math.min(total,next),covered:covered.slice(),lessons:lessons,module:mod,tags:tags,reviews:[],createdAt:Date.now(),prepText:prepTxt});
  exist[name]=1;added++;
 });
 save();return {added:added,skip:skip};
}
function aiImportKindSheet(kind){
 var isMat=kind==='materials',prompt=isMat?PROMPT_MATERIALS:PROMPT_COURSES;
 var h='<h2>AI 导入'+(isMat?'资料库':'网课进度')+'</h2><div class="note blue" style="margin-bottom:10px;">①点下面按钮复制提示词，发给任意 AI，把你的'+(isMat?'资料清单':'网课进度')+'粘在末尾；②把 AI 输出的 JSON 粘回下面导入。导入后照常打卡、跳着学，数据只存本机。</div>';
 h+='<button class="btn wide" data-act="copy-prompt" data-v="'+(isMat?'materials':'courses')+'" style="margin-bottom:10px">复制提示词</button>';
 h+='<div class="field"><label>粘贴 AI 输出的 JSON</label><textarea id="ai-'+kind+'-text" style="min-height:130px;font-size:12px" placeholder=\'{"type":"kaogong-'+(isMat?'materials':'courses')+'","version":1,...}\'></textarea></div>';
 h+='<label class="row tiny" style="gap:6px;margin-bottom:8px"><input type="checkbox" id="ai-'+kind+'-over" style="width:auto"> 同名的'+(isMat?'资料':'课程')+'覆盖更新</label>';
 h+='<button class="btn primary wide" data-act="ai-'+kind+'-apply">解析并导入</button>';
 h+='<details style="margin-top:10px"><summary class="tiny muted">查看提示词全文</summary><textarea readonly style="min-height:180px;font-size:11px;width:100%;margin-top:6px">'+esc(appendNeeds(prompt))+'</textarea></details>';
 showSheet(h);
}
function aiImportKindApply(kind){
 var txt=document.getElementById('ai-'+kind+'-text').value;
 var ow=document.getElementById('ai-'+kind+'-over');
 var res=kind==='materials'?parseMaterials(txt):parseCourses(txt);
 if(res.error){toast(res.error);return}
 var out=kind==='materials'?importMaterials(res.materials,!!(ow&&ow.checked)):importCourses(res.courses,!!(ow&&ow.checked));
 hideSheet();go('work');
 toast('导入 '+out.added+' '+(kind==='materials'?'份资料':'门课程')+(out.skip.length?'，跳过 '+out.skip.length+' 条':''));
 if(out.skip.length)showSheet('<h2>导入结果</h2><div class="note">新增 '+out.added+' 条，跳过 '+out.skip.length+' 条：<br>'+out.skip.slice(0,12).map(esc).join('<br>')+(out.skip.length>12?'<br>…':'')+'</div><button class="btn primary wide" data-act="sheet-close">知道了</button>');
}
function moduleOptions(cur){return MODULES.map(function(m){return '<option value="'+m+'" '+(m===(cur||'其他')?'selected':'')+'>'+m+'</option>'}).join('')}
/* ===== v122 练习册正确率：资料库专题 × 70/75/80 分档 ===== */
/* 资料库模块名 → 行测模块 key（用于按资料模块联动带出分档计划） */
var MAT_MOD_MAP={'资料分析':'data','数量关系':'math','判断推理':'judge','言语理解':'verbal','政治理论':'politics','常识判断':'common'};
function matModKey(name){var s=String(name||'');if(MAT_MOD_MAP[s])return MAT_MOD_MAP[s];var k=null;XC.forEach(function(m){if(!k&&(s.indexOf(m.name.slice(0,2))>=0||m.name.indexOf(s)>=0))k=m.key});return k||''}
/* 分档里某模块/细分的计划正确率：细分优先（c/细分题数），否则用模块（c/模块题数）；c 为空返回 null */
function tierPlanRate(tier,mk,sk){var t=kindTierGet(tier)||{},md=t[mk];var allM=[];activeSubjects().forEach(function(s){(s.modules||[]).forEach(function(x){allM.push(x)})});var m=allM.filter(function(x){return x.key===mk})[0]||XC.find(function(x){return x.key===mk});if(!md)return null;var sub=sk&&md.subs&&md.subs[sk],sdef=m&&m.subs&&m.subs.find(function(x){return x.key===sk});
 if(sub&&sub.c!=null&&sub.c!==''){var tot=sdef?num(sdef.total):0;var pr=(sub.rate!=null&&sub.rate!=='')?num(sub.rate)/100:pct(num(sub.c),tot);if(pr!=null)return pr}
 if(md.c!=null&&md.c!==''){var r=(md.rate!=null&&md.rate!=='')?num(md.rate)/100:pct(num(md.c),m?num(m.total):0);if(r!=null)return r}
 return null}
/* 练习册记录：取某专题全部历史，按日期正序；默认展示最新一次 */
function practiceLogsOf(mid,tid){return (ST.practiceLogs||[]).filter(function(x){return x.materialId===mid&&(!tid||x.topicId===tid)}).sort(function(a,b){return (a.date||'')<(b.date||'')?-1:1})}
/* 模块下拉选完即刻保存（资料/网课），不必再点「保存分类」，避免"选了没反应" */
function quickModule(kind,id,val){
 var obj=(kind==='material'?ST.materials:ST.courses).find(function(x){return x.id===id});if(!obj)return;
 obj.module=val;save();renderWork();toast('模块已改为「'+val+'」');
}
/* 标签多选器：点彩色 chip 切换选中；选中态存在 UI.tagPick[scope] */
function tagPickerHTML(scope,selectedIds){
 UI.tagPick=UI.tagPick||{};if(!UI.tagPick[scope])UI.tagPick[scope]=(selectedIds||[]).slice();
 var sel=UI.tagPick[scope],lib=tagLib();
 var h='<div class="field"><label>标签（可多选，点一下贴上 / 再点取下）</label><div id="tagpick-'+scope+'" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">';
 if(!lib.length)h+='<span class="tiny muted">还没有标签，点右边「新建标签」加一个</span>';
 lib.forEach(function(t){
  var on=sel.indexOf(t.id)>=0;
  h+='<button class="tagchip'+(on?' on':'')+'" data-act="tag-pick" data-scope="'+scope+'" data-id="'+t.id+'" style="--tc:'+t.color+'">'+esc(t.name)+(on?' ✓':'')+'</button>';
 });
 h+='</div><button class="toggle" data-act="tag-new" data-scope="'+scope+'" style="margin-top:6px;">+ 新建标签</button></div>';
 return h;
}
function tagLibSheet(){
 var lib=tagLib(),h='<h2>标签管理</h2><div class="note">标签是你自己建的另一种分类，和模块并列。一份资料或网课可以贴多个标签，点标签就能筛出所有贴了它的内容。名称、颜色都能改。</div>';
 if(!lib.length)h+='<div class="empty" style="padding:14px">还没有标签，点下面新建一个，比如「真题速刷」「2027冲刺」</div>';
 lib.forEach(function(t){
  var used=ST.materials.filter(function(x){return itemTags(x).indexOf(t.id)>=0}).length+ST.courses.filter(function(x){return itemTags(x).indexOf(t.id)>=0}).length;
  h+='<div style="padding:9px 0;border-top:.5px solid #EFEFE9;"><div class="row" style="gap:8px;"><span style="width:12px;height:12px;border-radius:50%;background:'+t.color+';flex:none;"></span><span class="grow" style="font-size:13px;font-weight:600;">'+esc(t.name)+'</span><span class="tiny muted">'+used+' 项</span><button class="toggle" data-act="tag-rename" data-id="'+t.id+'">编辑</button></div>'+
   '<div class="row" style="gap:6px;margin-top:6px;">'+TAG_COLORS.map(function(c){return '<button data-act="tag-color" data-id="'+t.id+'" data-c="'+c+'" title="改颜色" style="width:18px;height:18px;padding:0;border-radius:50%;background:'+c+';border:2px solid '+(t.color===c?'var(--text)':'transparent')+';cursor:pointer;"></button>'}).join('')+'<button class="toggle" data-act="tag-del" data-id="'+t.id+'" style="margin-left:auto;color:#A32D2D;">删除</button></div></div>';
 });
 h+='<div class="field" style="margin-top:12px"><label>新建标签</label><input id="tag-new-name" placeholder="如：真题速刷"></div><button class="btn primary wide" data-act="tag-create">新建标签</button>';
 showSheet(h);
}
/* 标签编辑：名字和颜色集中在一个面板里改，改完所有贴了它的内容一起变 */
function tagEditSheet(id){
 var t=tagById(id);if(!t)return;
 UI.tagEditColor=t.color;
 var used=ST.materials.filter(function(x){return itemTags(x).indexOf(id)>=0}).length+ST.courses.filter(function(x){return itemTags(x).indexOf(id)>=0}).length;
 var h='<h2>编辑标签</h2><div class="note">名字和颜色会同步到所有贴了它的资料、网课。改完立刻生效。</div>';
 h+='<div class="field" style="margin-top:10px;"><label>标签名</label><input id="tag-edit-name" value="'+esc(t.name)+'" placeholder="如：真题速刷"></div>';
 h+='<div class="field"><label>颜色</label><div id="tag-edit-colors" style="display:flex;flex-wrap:wrap;gap:9px;margin-top:5px;">'+TAG_COLORS.map(function(c){return '<button data-act="tag-edit-color" data-id="'+id+'" data-c="'+c+'" title="选这个颜色" style="width:27px;height:27px;padding:0;border-radius:50%;background:'+c+';border:2px solid '+(t.color===c?'var(--text)':'transparent')+';cursor:pointer;"></button>'}).join('')+'</div></div>';
 h+='<div class="tiny muted">已贴在 '+used+' 条内容上</div>';
 h+='<button class="btn primary wide" data-act="tag-edit-save" data-id="'+id+'" style="margin-top:12px;">保存标签</button><button class="btn danger wide" data-act="tag-del" data-id="'+id+'" style="margin-top:8px;">删除标签</button>';
 showSheet(h);
}
/* 批量打标签：勾选多条资料/网课，一次贴上或取下多个标签 */
function batchTagSheet(kind,ids){
 kind=(kind==='courses')?'courses':'materials';UI.batchKind=kind;
 UI.batchPick=UI.batchPick||{};UI.batchPick[kind]=UI.batchPick[kind]||{};
 if(ids)ids.forEach(function(x){UI.batchPick[kind][x]=true});
 UI.batchMode=UI.batchMode||'add';
 UI.tagPick=UI.tagPick||{};UI.tagPick.batchTag=UI.tagPick.batchTag||[];
 var list=kind==='courses'?ST.courses:ST.materials,label=kind==='courses'?'网课':'资料';
 var picked=list.filter(function(x){return !!UI.batchPick[kind][x.id]}).length,allOn=list.length>0&&picked===list.length;
 var h='<h2>批量打标签 · '+label+'</h2><div class="note">勾选要处理的内容，选好标签再点应用。「贴上」追加标签，「取下」只从这些内容上拿掉标签，不会删标签本身。</div>';
 h+='<div class="row" style="gap:6px;margin:8px 0;"><button class="btn sm '+(UI.batchMode==='add'?'primary':'')+'" data-act="tag-mode" data-v="add">批量贴上</button><button class="btn sm '+(UI.batchMode==='remove'?'primary':'')+'" data-act="tag-mode" data-v="remove">批量取下</button></div>';
 if(list.length)h+='<button class="toggle" data-act="btag-all">'+'☑ '+(allOn?'全不选':'全选全部 '+list.length+' 条')+'</button>';
 if(!list.length)h+='<div class="empty" style="padding:12px">还没有'+label+'</div>';
 list.forEach(function(x){
  var on=!!UI.batchPick[kind][x.id];
  var tnames=itemTags(x).map(function(tid){var t=tagById(tid);return t?t.name:''}).filter(function(n){return !!n});
  h+='<div class="row" style="padding:7px 0;border-top:.5px solid #EFEFE9;align-items:flex-start;"><span class="check '+(on?'on':'')+'" data-act="btag-pick" data-id="'+x.id+'">'+(on?'✓':'')+'</span><div class="grow"><div style="font-size:12px;font-weight:600;">'+esc(x.name)+'</div><div class="tiny muted">'+(x.module||guessModule(x.name))+(tnames.length?' · '+esc(tnames.join('、')):' · 未打标签')+'</div></div></div>';
 });
 h+='<div class="divider"></div>'+tagPickerHTML('batchTag',[]);
 h+='<button class="btn primary wide" data-act="batch-apply" style="margin-top:10px;">应用到所选（'+picked+' 条 · '+UI.tagPick.batchTag.length+' 个标签）</button>';
 showSheet(h);
}
function tagChipsHTML(scope){
 UI.tagPick=UI.tagPick||{};var sel=UI.tagPick[scope]||[],lib=tagLib(),h='';
 if(!lib.length)return '<span class="tiny muted">还没有标签，点右边「新建标签」加一个</span>';
 lib.forEach(function(t){var on=sel.indexOf(t.id)>=0;h+='<button class="tagchip'+(on?' on':'')+'" data-act="tag-pick" data-scope="'+scope+'" data-id="'+t.id+'" style="--tc:'+t.color+'">'+esc(t.name)+(on?' ✓':'')+'</button>'});
 return h;
}
function syncBatchApplyLabel(){
 var b=document.querySelector('#sheet [data-act="batch-apply"]');if(!b)return;
 var picks=UI.batchPick&&UI.batchPick[UI.batchKind]||{};
 var n=Object.keys(picks).filter(function(k){return !!picks[k]}).length;
 b.textContent='应用到所选（'+n+' 条 · '+(UI.tagPick.batchTag||[]).length+' 个标签）';
}
function refreshTagPick(scope){var box=document.getElementById('tagpick-'+scope);if(box)box.innerHTML=tagChipsHTML(scope);if(scope==='batchTag')syncBatchApplyLabel();return !!box}
function materialSheet(){
 UI.tagPick=UI.tagPick||{};UI.tagPick.newMat=[];
 showSheet('<h2>添加资料</h2><div class="note">按专题记，不必从头到尾顺着学。模块是大类，标签是你自己建的另一种分类。</div><div class="field" style="margin-top:12px"><label>资料名称</label><input id="ma-name" placeholder="如：判断推理专项 3000 题"></div><div class="field"><label>模块</label><select id="ma-module">'+moduleOptions('其他')+'</select></div>'+tagPickerHTML('newMat',[])+'<div class="field"><label>专题清单（每行一个，可留空以后加）</label><textarea id="ma-topics" placeholder="图形推理&#10;定义判断&#10;类比推理"></textarea></div><button class="btn primary wide" data-act="save-material">添加资料</button>');
}
function reviewFromTopic(mid,idx){
 var m=(ST.materials||[]).find(function(x){return x.id===mid});if(!m)return;
 var tp=m.topics[idx];if(!tp)return;
 UI.reviewReasonPick=[];
 var h='<h2>'+esc(tp.name)+' · 加到回看</h2>';
 h+='<div class="note" style="margin-bottom:10px;">'+esc(m.name)+' / '+esc(tp.name)+'<br>会放进「今日任务 → 回看」，不排时间，完成后自动消失。</div>';
 h+='<div class="field"><label>页码 / 位置（选填）</label><input id="rvt-pos" placeholder="如 P42 第 3 小节"></div>';
 h+='<div class="field"><label>为什么回看（可多选）</label><div class="row" style="flex-wrap:wrap;gap:5px;">'+REVIEW_REASONS.map(function(x){return '<button class="toggle" data-act="rvw-reason-pick" data-v="'+x+'">'+x+'</button>'}).join('')+'</div></div>';
 h+='<div class="field"><input id="rvt-reason" placeholder="补充说明（选填）"></div>';
 h+='<button class="btn primary wide" data-act="rvt-save" data-id="'+esc(mid)+'" data-v="'+idx+'">加入回看 · 同步今日任务</button>';
 showSheet(h);
}
function manageMaterial(id){
 var r=ST.materials.find(function(x){return x.id===id});if(!r)return;
 var tp=r.topics||[],done=tp.filter(function(x){return x.status==='已搞定'}).length;
 var pr=Math.round(tp.length?done/tp.length*100:0);
 var h='<h2>'+esc(r.name)+'</h2><div class="field"><label>资料名称</label><input id="ma-name-edit" value="'+esc(r.name)+'" placeholder="改名字后点保存"></div><button class="btn sm wide" data-act="save-material-name" data-id="'+id+'">保存名称</button><div class="note teal" style="margin:10px 0;">打卡进度 '+done+' / '+tp.length+' · '+pr+'%</div><div class="bar" style="margin-bottom:12px;"><i style="width:'+pr+'%;background:#1D9E75;"></i></div>';
 /* 没打卡的在前、已搞定的排后面，各自按原顺序，方便一次看完待学专题 */
 var tpl=tp.map(function(x,i){return {x:x,i:i}}).sort(function(a,b){
  var ao=(a.x.status==='已搞定')?1:0,bo=(b.x.status==='已搞定')?1:0;
  return ao-bo||a.i-b.i;
 });
 h+='<div class="small muted" style="margin:2px 0 4px;">专题清单 · 没打卡的在前（点左边方框打卡，打勾后自动排到后面）</div>';
 if(!tp.length)h+='<div class="empty" style="padding:10px">还没加专题，拍目录或粘贴文字批量生成</div>';
 tpl.forEach(function(o){var x=o.x,i2=o.i;h+='<div class="row" style="padding:7px 0;border-top:.5px solid #EFEFE9;"><span class="check '+(x.status==='已搞定'?'on':'')+'" data-act="toggle-topic-done" data-id="'+id+'" data-i="'+i2+'">'+(x.status==='已搞定'?'✓':'')+'</span><span class="grow'+(x.status==='已搞定'?' done':'')+'">'+esc(x.name)+'</span><button class="toggle" data-act="review-from-topic" data-id="'+id+'" data-v="'+i2+'">回看</button><button class="toggle" data-act="mark-topic-doing" data-id="'+id+'" data-i="'+i2+'">'+(x.status==='在看'?'在看':'标在看')+'</button><button class="toggle" data-act="edit-topic" data-id="'+id+'" data-i="'+i2+'">改</button><button class="toggle" data-act="del-topic" data-id="'+id+'" data-i="'+i2+'" style="color:var(--red)">删</button></div>'});
 var allTr=[];
 tp.forEach(function(t){(t.reviews||[]).forEach(function(r){allTr.push({t:t,r:r})})});
 if(allTr.length){
  h+='<div class="divider"></div><div class="head" style="margin-bottom:8px;"><h3>回看记录</h3><span class="tiny muted">'+allTr.filter(function(o){return !o.r.done}).length+' 条待回看</span></div>';
  allTr.forEach(function(o){var ti=tp.indexOf(o.t);h+='<div class="row" style="padding:6px 0;border-top:.5px solid #EFEFE9;"><span class="check '+(o.r.done?'on':'')+'" data-act="toggle-topic-review" data-id="'+id+'" data-v="'+ti+'" data-rid="'+esc(o.r.id)+'">'+(o.r.done?'✓':'')+'</span><div class="grow"><div class="'+(o.r.done?'done':'')+'" style="font-size:12px;">'+esc(o.t.name)+(o.r.position?' · '+esc(o.r.position):'')+'</div>'+(o.r.reason?'<div class="tiny" style="color:var(--teal);margin-top:2px;">原因：'+esc(o.r.reason)+'</div>':'')+'</div><button class="toggle" data-act="del-topic-review" data-id="'+id+'" data-v="'+ti+'" data-rid="'+esc(o.r.id)+'">删</button></div>'});
 }
 h+='<div class="divider"></div><div class="field"><label>从目录批量生成专题</label><textarea id="tp-batch" style="min-height:70px" placeholder="每行一个，或粘贴拍照识别出来的目录"></textarea></div><button class="btn wide" data-act="import-topics" data-id="'+id+'">批量生成专题</button>';
 h+='<div class="field" style="margin-top:12px"><label>新增单个专题</label><input id="tp-name" placeholder="如：逻辑判断"></div><button class="btn wide" data-act="add-topic" data-id="'+id+'">添加专题</button>';
 UI.tagPick=UI.tagPick||{};UI.tagPick['editMat_'+id]=itemTags(r);
 h+='<div class="divider"></div><div class="field"><label>模块（选完即刻生效）</label><select id="ma-module-edit" onchange="quickModule(\'material\',\''+id+'\',this.value)">'+moduleOptions(r.module||guessModule(r.name))+'</select></div>'+tagPickerHTML('editMat_'+id,itemTags(r))+'<button class="btn wide" data-act="save-material-meta" data-id="'+id+'">保存标签</button>';
 h+='<div class="field" style="margin-top:12px"><label>最近做到哪</label><input id="ma-note" value="'+esc(r.lastNote||'')+'" placeholder="如：P42 第 3 小节"></div><button class="btn wide" data-act="save-material-note" data-id="'+id+'">保存位置</button>';
 h+='<button class="btn danger wide" data-act="del-material" data-id="'+id+'">删除这份资料</button>';
 showSheet(h);
}
function courseSheet(){
 UI.tagPick=UI.tagPick||{};UI.tagPick.newCourse=[];
 showSheet('<h2>添加网课</h2><div class="note">主线按顺序记，回头补的课单独记在「回看」里。填了老师和单讲时长，计划里会显示「超格-老于 · 第1讲 · 3小时」，一讲太长会自动拆到几天。模块是大类，标签是你自己建的另一种分类。</div><div class="field" style="margin-top:12px"><label>课程名称</label><input id="co-name" placeholder="如：超格判断推理系统课"></div><div class="field"><label>模块</label><select id="co-module">'+moduleOptions('其他')+'</select></div>'+tagPickerHTML('newCourse',[])+'<div class="grid2"><div class="field"><label>老师（可选）</label><input id="co-teacher" placeholder="如：超格-老于"></div><div class="field"><label>单讲时长（分钟）</label><input id="co-min" type="number" value="45"></div></div><div class="grid2"><div class="field"><label>总讲数</label><input id="co-total" type="number" value="30"></div><div class="field"><label>下次从第几讲</label><input id="co-next" type="number" value="1"></div></div><button class="btn primary wide" data-act="save-course">添加课程</button>');
}
/* 通用批量删除面板：kind='materials'|'courses'；preset 为分组「批量」预选的 id 列表 */
function batchDelSheet(kind,preset){
 var isC=kind==='courses',arr=isC?ST.courses:ST.materials;
 UI.batchDelKind=kind;UI.batchDelPick=UI.batchDelPick||{};
 (preset||[]).forEach(function(id){UI.batchDelPick[id]=true});
 var picked=arr.filter(function(c){return UI.batchDelPick[c.id]}).length,allOn=arr.length>0&&picked===arr.length;
 var h='<h2>批量删除'+(isC?'网课':'资料')+'</h2><div class="note">勾选要删的'+(isC?'课程':'资料')+'，一次删掉；没勾选的不动。删除会影响排程与关联记录，不可撤销。</div>';
 if(arr.length)h+='<button class="btn wide" data-act="batch-del-all">☑ '+(allOn?'全不选':'全选全部 '+arr.length+' '+(isC?'门':'份'))+'</button>';
 if(!arr.length)h+='<div class="empty" style="padding:12px">还没有'+(isC?'网课':'资料')+'</div>';
 arr.forEach(function(c){
  var on=!!UI.batchDelPick[c.id];
  h+='<div class="row" style="padding:8px 0;border-top:.5px solid #EFEFE9;"><span class="check '+(on?'on':'')+'" data-act="batch-del-pick" data-id="'+c.id+'">'+(on?'✓':'')+'</span><span class="grow">'+esc(c.name)+'</span><span class="tiny muted">'+(isC?'已覆盖 '+((c.covered||[]).length)+' 讲':((c.topics||[]).length)+' 个专题')+'</span></div>';
 });
 var n=Object.keys(UI.batchDelPick).filter(function(k){return UI.batchDelPick[k]}).length;
 h+='<button class="btn danger wide" data-act="batch-del-apply" style="margin-top:12px;">删除所选（'+n+'）</button>';
 showSheet(h);
}
function courseBatchSheet(){UI.batchDelPick={};batchDelSheet('courses',[])}
function lessonEditSheet(cid,no){
 var c=ST.courses.find(function(x){return x.id===cid});if(!c)return;
 var arr=ensureLessons(c),l=arr.find(function(x){return num(x.no)===no})||{no:no,date:'',name:''};
 showSheet('<h2>第 '+no+' 讲</h2><div class="field"><label>课程时间（如：5月11日）</label><input id="ls-date" value="'+esc(l.date||'')+'" placeholder="5月11日"></div><div class="field"><label>讲次名称</label><input id="ls-name" value="'+esc(l.name||'')+'" placeholder="资料速算技巧加减乘"></div><button class="btn primary wide" data-act="save-lesson" data-id="'+cid+'" data-v="'+no+'">保存讲次</button>');
}
/* 从讲次清单直接加回看：讲次名、课表日期自动带过来，只需选原因 */
var REVIEW_REASONS=['没听懂','记不住','做错了','想再练','讲太快','其他'];
function reviewFromLesson(cid,no){
 var c=(ST.courses||[]).find(function(x){return x.id===cid});if(!c)return;
 var n=num(no),ls=(c.lessons||[]).find(function(y){return num(y.no)===n});
 UI.reviewReasonPick=[];
 var h='<h2>第 '+n+' 讲 · 加到回看</h2>';
 h+='<div class="note" style="margin-bottom:10px;">'+(ls&&ls.name?esc(ls.name)+'<br>':'')+'课表日期：'+esc(rvDateText(ls&&ls.date))+'<br>会放进「今日任务 → 网课回看」，不排时间，完成后自动消失。</div>';
 h+='<div class="field"><label>时间点（选填，从头看就留空）</label><input id="rvw-pos" placeholder="如 12:30"></div>';
 h+='<div class="field"><label>为什么回看（可多选）</label><div class="row" style="flex-wrap:wrap;gap:5px;">'+REVIEW_REASONS.map(function(x){return '<button class="toggle" data-act="rvw-reason-pick" data-v="'+x+'">'+x+'</button>'}).join('')+'</div></div>';
 h+='<div class="field"><input id="rvw-reason" placeholder="补充说明（选填）"></div>';
 h+='<button class="btn primary wide" data-act="rvw-save" data-id="'+esc(cid)+'" data-v="'+n+'">加入回看 · 同步今日任务</button>';
 showSheet(h);
}
/* ============ v223：课程「开课前准备」——配套资料 / 要打印 / 注意事项 ============
   prepText 用【小节】分行，行内 [资NN] / [印NN] 渲染成可点击按钮，跳资料详情 / 看打印项。 */
function coursePrepSeed(){return {"mxepzhdhqot9m": "【配套资料】\n[资01] 资料分析·理论实战3+2学习法\n[资02] 数量关系拿分稳稳班·理论实战3+2学习法\n[资03] 言语理解与表达·理论实战讲义\n[资04] 判断推理·理论实战讲义（上）\n[资05] 判断推理·理论实战讲义（下）图推命题思维\n[资06] 申论基础讲义\n[资07] 常识判断·理论精讲\n[资08] 政治理论·理论精讲\n【注意】\n主线基础课。每讲按「资料预习→听课→复盘」走：讲义先把例题盖住自己做，再听老师讲，听完当天把错题录进错题本。","mxepzhdhv31xs": "【配套资料】\n[资09] 资料分析·夸夸刷\n[资10] 数量关系·夸夸刷\n[资11] 言语理解与表达·专项提升夸夸刷\n[资12] 判断推理·专项提升夸夸刷\n[资13] 申论·专项提升夸夸刷\n【注意】\n五科专项拔高，配合理论讲义一起用。只做薄弱科的题，做完当天归类错因，别整册从头刷。","mxepzhdhzdaoq": "【配套资料】\n[资19] 资料分析题库（超大杯）· 上（第1–35篇）\n[资20] 资料分析题库（超大杯）· 下（第36–100篇）\n[资21] 数量关系题库（超大杯）\n[资22] 言语理解与表达题库（超大杯）\n[资23] 判断推理题库（超大杯）\n[资24] 申论题库（超大杯）\n【注意】\n题库按篇限时做，做完立刻对答案。资料分析每天固定篇数保持手感，错题当天录。","mxepzhdhtq1nz": "【配套资料】\n[资25] 行测套卷专题\n[资26] 申论套卷专题\n【要打印】\n[印15] 陕西B/C卷\n[印16] 联考申论A/C卷\n[印17] 行测真题卷\n【注意】\n冲刺期整套限时练，严格按考试时间涂卡。行测真题卷本地清单缺，周日模考前务必先另找3套近5年陕西省考行测真题。","mxepzhdhh48u0": "【注意】\n这门是事业编A类，省考用不上，可忽略。别在它上面花时间。","mxepzhdhabgkx": "【配套资料】\n[资08] 政治理论·理论精讲\n[资33] 2027年政治理论背诵手册\n[资34] 2027年政治理论排坑速练手册\n【要打印】\n[印01] 四海政治背诵清单\n[印14] 超哥政治200题\n【注意】\n每天早上磨耳朵。背诵手册+排坑速练打勾推进，考前200题临考前刷。碎片时间反复过，不用整块时间。","mxepzhdhziwrt": "【配套资料】\n[资35] 图形推理700题讲义\n【注意】\n图形推理专项，每天固定一组。做完总结图形规律写进知识点，别只刷不总结。","mxepzhdhvnw78": "【配套资料】\n[资36] 超格老于言语·进阶易错600题\n[资42] 花生十三·高频成语实词1000词（空白版）\n【要打印】\n[印03] 花生成语1000词\n【注意】\n言语进阶+高频成语。成语上册先打印每天积累，片段题做完把错因分类。","mxepzhdhyp5rq": "【配套资料】\n[资37] 逻辑填空400词\n【注意】\n录播课当词表背，配合成语1000词一起记。每天固定背一组，回填到背诵页。","mxepzhdi7gt6p": "【配套资料】\n[资38] 速算大练兵电子讲义（老谋深算2.0）\n【注意】\n速算专项，电子讲义打印或平板看。每讲跟着算，练的是手速和准确率，天天练。","mxvkkwwx83u59": "【配套资料】\n[资44] 薛睿·逻辑判断系统课讲义\n【注意】\n逻辑系统课，讲义配套。听完把论证/翻译规则整理成知识点，用一拖五题练手。","mxvkkwwyzedsa": "【配套资料】\n[资43] 薛睿·国考一拖五讲义（合并版）\n【要打印】\n[印10] 薛睿一拖五讲义\n【注意】\n一拖五专项，讲义先打印。练的是耐心和排除法，限时做整组。","mxvkkwwyc51gv": "【配套资料】\n[资39] 花生十三·逻辑判断600题（题本）\n【要打印】\n[印07] 花生逻辑600题本\n【注意】\n题本按讲次撕，先做再听。逻辑错题归类错因，反复错的进反复清单。","mxvkkwwzge1qw": "【配套资料】\n[资40] 花生十三·资料分析600题（题本）\n【要打印】\n[印04] 高照资料默写表\n[印06] 花生资料600题本\n【注意】\n题本按讲次撕，配合默写表背公式。资料分析限时练速算，每天保持篇数。","mxvkkwwz82l9h": "【配套资料】\n[资41] 花生十三·片段阅读600题（题本）\n【要打印】\n[印03] 花生成语1000词\n[印08] 花生片段600题本\n【注意】\n题本+成语上册配合。片段题先限时做，正确率低的题型回看对应讲。","mxvkkwwzrce46": "【配套资料】\n[资30] 疯狂刷2500题·数量关系450题\n【要打印】\n[印05] 高照数量公式表\n[印09] 花生数量600题本\n【注意】\n数量题本先打印，公式默写表背熟。难题标记，二刷只做错题和标记题。","mxvkkwwzzdxo2": "【配套资料】\n[资45] 齐麟·判断推理刷题组（2023-2027）\n【要打印】\n[印12] 齐麟判断套题\n【注意】\n判断整套限时训练。做完统计六模块正确率，找薄弱回看对应讲。","mxvkkwwz23b4c": "【配套资料】\n[资46] 欣说言语·刷题集（上/下）\n【要打印】\n[印13] 欣说言语刷题集\n【注意】\n言语整套限时。片段/逻辑/成语分开统计错因，错的当天录。","mxvkkwx1mzklh": "【配套资料】\n[资52] 袁东·2027大作文专项班讲义\n[资53] 陕西/联考申论真题（2023-2025）\n【要打印】\n[印02] 忠政申论规范词\n[印11] 袁东大作文讲义\n[印15] 陕西B/C卷\n[印16] 联考申论A/C卷\n【注意】\n大作文框架先读讲义，规范词每天攒。申论真题严格180分钟手写，写完对照真题规范词改。","mxvkkwx1y3xg6": "【配套资料】\n[资07] 常识判断·理论精讲\n[资49] 四海·政治理论马原背诵清单\n【要打印】\n[印14] 超哥政治200题\n【注意】\n法律部分+常识。政治200题打印后碎片刷，常识判断讲义补基础。","mxvkkwx17fyhp": "【配套资料】\n[资47] 高照·资料分析默写表（空白）\n【要打印】\n[印04] 高照资料默写表\n【注意】\n资料分析系统梳理，默写表打印。公式默写过关再听课，听完做600题巩固。","mxvkkwx1ul44g": "【配套资料】\n[资48] 高照·数量关系公式默写表\n【要打印】\n[印05] 高照数量公式表\n【注意】\n数量基础，公式默写表打印。基础公式背熟再进阶，别一上来啃难题。","mxvkkwx1rgwtw": "【配套资料】\n[资33] 2027年政治理论背诵手册\n[资34] 2027年政治理论排坑速练手册\n【要打印】\n[印01] 四海政治背诵清单\n【注意】\n磨耳朵用，不占大块时间。通勤/饭后听，背诵手册跟着过一遍即可。"};}
function prepNum(n){return pad(num(n)||1).slice(-2)}
function prepTextHTML(txt,cid){
 var lines=String(txt||'').split(/\r?\n/),h='',sec=0;
 var COLORS=['teal','blue','amber','purple','rose','teal'];
 lines.forEach(function(ln){
  var s=String(ln).trim();if(!s)return;
  var m=s.match(/^【(.+)】$/);
  if(m){h+='<div class="tiny" style="font-weight:600;color:var('+(COLORS[sec%COLORS.length])+');margin:'+(sec?'10':'2')+'px 0 3px">'+esc(m[1])+'</div>';sec++;return}
  /* 行内 [资NN] / [印NN] 转按钮 */
  var out='',re=/\[(资|印)(\d{1,2})\]/g,last=0,mm;
  while((mm=re.exec(s))!==null){
   out+=esc(s.slice(last,mm.index));
   var kind=mm[1],n=num(mm[2]);
   out+='<button class="toggle" style="padding:1px 5px;margin:0 1px" data-act="prep-jump" data-kind="'+kind+'" data-n="'+n+'" data-cid="'+esc(cid)+'">['+kind+prepNum(n)+']</button>';
   last=mm.index+mm[0].length;
  }
  out+=esc(s.slice(last));
  h+='<div class="tiny muted" style="line-height:1.7">'+out+'</div>';
 });
 return h||'<div class="tiny muted">（还没填准备内容，点「✎ 编辑」自己写）</div>';
}
function coursePrepHTML(c){
 var seedTxt=coursePrepSeed()[c.id]||'';
 var txt=(c.prepText!=null&&String(c.prepText).trim())?c.prepText:seedTxt;
 var customized=String(c.prepText||'').trim()!=='';
 var h='<div class="card" style="margin:10px 0;padding:12px;background:var(--tealbg,rgba(29,158,117,.06))"><div class="head" style="margin-bottom:6px"><h2 style="font-size:14px;color:var(--teal)">📦 开课前准备</h2><button class="btn sm" data-act="prep-edit" data-id="'+esc(c.id)+'">✎ 编辑</button></div>';
 h+=prepTextHTML(txt,c.id);
 if(!txt)h+='<div class="tiny muted" style="margin-top:6px">点「✎ 编辑」写：这门课要准备哪些资料、要打印什么、注意什么。</div>';
 h+='</div>';
 return h;
}
function prepEditSheet(cid){
 var c=ST.courses.find(function(x){return x.id===cid});if(!c)return;
 var seedTxt=coursePrepSeed()[cid]||'';
 var cur=(c.prepText!=null&&String(c.prepText).trim())?c.prepText:seedTxt;
 showSheet('<h2>📦 开课前准备 · '+esc(c.name)+'</h2><div class="note blue" style="margin:8px 0">写这门课开始前要准备的东西。【小节】单独成行；资料写成 [资01]，打印写成 [印01]，保存后会变成可点击按钮（点资料跳详情、点打印看文件名和网盘位置）。</div><textarea id="prep-text" rows="16" style="width:100%;box-sizing:border-box;line-height:1.7;resize:vertical" placeholder="【配套资料】\n[资01] 资料分析理论讲义\n【要打印】\n[印04] 默写表 10份\n【注意】\n先做例题再听课">'+esc(cur)+'</textarea><div class="row" style="margin-top:8px"><button class="btn primary grow" data-act="prep-save" data-id="'+esc(cid)+'">保存</button><button class="btn" data-act="prep-reset" data-id="'+esc(cid)+'">恢复模板</button></div>');
}
function prepJumpSheet(kind,n,cid){
 var c=ST.courses.find(function(x){return x.id===cid});
 if(kind==='资'){
  var m=(ST.materials||[])[num(n)-1];
  if(m){manageMaterial(m.id);return}
  toast('资料库里没有第 '+prepNum(n)+' 份');return;
 }
 var p=PRINT_ITEMS[num(n)-1];
 if(!p){toast('打印清单里没有第 '+prepNum(n)+' 项');return}
 showSheet('<h2>🖨 打印 · '+prepNum(n)+' '+esc(p.code)+'</h2><div class="note" style="margin:10px 0"><b>文件：</b>'+esc(p.file)+'<br><b>网盘位置：</b>'+esc(p.dir)+'<br><b>份数：</b>'+esc(p.copies)+' · <b>优先级：</b>'+esc(p.pri)+'</div><div class="tiny muted" style="line-height:1.7">'+esc(p.why)+'</div>'+(c?'<button class="btn wide" data-act="prep-back" data-id="'+esc(cid)+'" style="margin-top:12px">← 返回课程详情</button>':''));
}
/* v224：从「今日安排 / 今日计划」点任务进去看这条要带什么资料、打印什么。
   优先取任务关联课程的 prepText（v223 已为 23 门课填好），没有课程则直接解析任务文本里的 [资NN]/[印NN]。 */
function taskCourseOf(key,text){
 var x=taskByKey(key);
 if(x&&x.ref&&x.ref.type==='course'){
  var c=(ST.courses||[]).find(function(y){return y.id===x.ref.id});
  if(c)return c;
 }
 return null;
}
function taskPrepSheet(key,text){
 var x=taskByKey(key),c=taskCourseOf(key,text),h='<h2>📋 这条要准备什么</h2>';
 var label=String(text||(x&&x.text)||'');
 if(c){
  var lesson=(x&&x.ref&&x.ref.lesson)?num(x.ref.lesson):0;
  h+='<div class="note blue" style="margin:8px 0"><b>'+esc(c.name)+'</b>'+(lesson?' · 第 '+lesson+' 讲':'')+'</div>';
  var seedTxt=coursePrepSeed()[c.id]||'';
  var txt=(c.prepText!=null&&String(c.prepText).trim())?c.prepText:seedTxt;
  h+='<div class="card" style="padding:10px;margin:8px 0;background:var(--tealbg,rgba(29,158,117,.06))">'+prepTextHTML(txt,c.id)+'</div>';
  h+='<div class="tiny muted" style="margin:6px 0 10px">编号可点：资料跳详情、打印看文件名和网盘位置。内容不对可到「网课进度 → 课程详情」里改。</div>';
 }else{
  var pt=prepTextHTML(label,'');
  if(pt.indexOf('还没填准备内容')<0)h+='<div class="card" style="padding:10px;margin:8px 0">'+pt+'</div>';
  h+='<div class="note" style="margin:10px 0">这条任务没有关联课程资料。要加准备内容，可到「网课进度」里给对应课程编辑，或在计划文本里写 [资01]/[印01]。</div>';
 }
 if(label)h+='<div class="tiny muted" style="margin:4px 0 10px">任务：'+esc(label)+'</div>';
 h+='<button class="btn primary wide" data-act="sheet-close">知道了，去做</button>';
 showSheet(h);
}
function manageCourse(id){
 var c=ST.courses.find(function(x){return x.id===id});if(!c)return;
 var tot=Math.min(c.totalLessons||0,80);
 /* v216：课程详情也能一键开网课——按课程名反查 course-links 的编号，讲次清单/回看记录都带直达 */
 var LK=window.KG_COURSE_LINKS, cPick=LK?LK.pick('',c.name):null, cCode=cPick?cPick.code:'';
 UI.tagPick=UI.tagPick||{};UI.tagPick['editCourse_'+id]=itemTags(c);
 var h='<h2>'+esc(c.name)+'</h2><div class="field"><label>课程名称</label><input id="co-name-edit" value="'+esc(c.name)+'" placeholder="改名字后点保存"></div><button class="btn sm wide" data-act="save-course-name" data-id="'+id+'">保存名称</button><div class="field"><label>模块（选完即刻生效）</label><select id="co-module-edit" onchange="quickModule(\'course\',\''+id+'\',this.value)">'+moduleOptions(c.module||guessModule(c.name))+'</select></div>'+tagPickerHTML('editCourse_'+id,itemTags(c))+'<div class="grid2"><div class="field"><label>总讲数</label><input id="co-total-edit" type="number" value="'+(c.totalLessons||0)+'"></div><div class="field"><label>主线下次从第几讲</label><input id="co-next-edit" type="number" value="'+(c.mainNext||1)+'"></div></div><div class="grid2"><div class="field"><label>老师</label><input id="co-teacher-edit" value="'+esc(c.teacher||'')+'" placeholder="如：超格-老于"></div><div class="field"><label>单讲时长（分钟）</label><input id="co-min-edit" type="number" value="'+(c.minPerLesson||45)+'"></div></div><button class="btn wide" data-act="save-course-main" data-id="'+id+'">保存课程信息</button>';
 h+=coursePrepHTML(c); /* v223：开课前准备——配套资料/要打印/注意 */
 var cp=tot?Math.round((c.covered||[]).length/tot*100):0;
 /* 未打卡的排前面、已打卡的排后面，各自按讲次号升序，方便一次看完待学讲次 */
 var ls=lessonList(c).slice().sort(function(a,b){
  var ao=(c.covered||[]).indexOf(num(a.no))>=0?1:0,bo=(c.covered||[]).indexOf(num(b.no))>=0?1:0;
  return ao-bo||num(a.no)-num(b.no);
 });
 h+='<div class="divider"></div><div class="small muted" style="margin-bottom:7px;">打卡进度 '+((c.covered||[]).length)+' / '+tot+' · '+cp+'%</div><div class="bar" style="margin-bottom:8px;"><i style="width:'+cp+'%;background:#1D9E75;"></i></div><div class="small muted" style="margin:10px 0 4px;">讲次清单 · 没打卡的在前（点左边方框打卡，打勾后自动排到后面）</div>';
 if(!ls.length)h+='<div class="empty" style="padding:10px">先填总讲数，或在下面粘贴课表批量生成讲次</div>';
 ls.forEach(function(l){
  var lno=num(l.no),on=(c.covered||[]).indexOf(lno)>=0;
  h+='<div class="row" style="padding:8px 0;border-top:.5px solid #EFEFE9;align-items:flex-start;">'+
   '<span class="check '+(on?'on':'')+'" data-act="toggle-cover" data-id="'+id+'" data-v="'+lno+'">'+(on?'✓':'')+'</span>'+
   '<div class="grow"><div style="font-size:12px;font-weight:600;">第 '+lno+' 讲'+(l.name?' · '+esc(l.name):'')+'</div><div class="tiny muted">'+(l.date?esc(l.date):'未填日期')+'</div></div>'+
   (cCode?'<button class="btn sm" data-act="open-course" data-code="'+cCode+'" data-lesson="'+lno+'" title="打开第'+lno+'讲网课">▶ 网课</button>':'')+
   '<button class="btn sm" data-act="review-from-lesson" data-id="'+id+'" data-v="'+lno+'">回看</button><button class="btn sm" data-act="edit-lesson" data-id="'+id+'" data-v="'+lno+'">改</button><button class="btn sm danger" data-act="del-lesson" data-id="'+id+'" data-v="'+lno+'">删</button></div>';
 });
 h+='<div class="field" style="margin-top:12px;"><label>从课表批量生成讲次</label><textarea id="co-batch" style="min-height:80px" placeholder="每行一讲，如：&#10;5月11日 资料速算技巧加减乘&#10;第2讲 5月12日 判断推理入门"></textarea></div><button class="btn wide" data-act="import-course-lessons" data-id="'+id+'">批量生成讲次</button>';
 h+='<div class="divider"></div><div class="head" style="margin-bottom:8px;"><h3>回看记录</h3><span class="tiny muted">'+(c.reviews||[]).filter(function(x){return !x.done}).length+' 条待回看</span></div>';
 h+='<div class="tiny muted" style="margin:-4px 0 8px;">点讲次后面的「回看」最省事，讲次名和课表日期会自动带过来。回看会放进「今日任务 → 网课回看」，<b>不排时间、不进今日安排</b>；课表日期只作定位标注，过了那天也还在，直到你完成它。</div>';
 (c.reviews||[]).slice().reverse().forEach(function(r){h+='<div class="row" style="padding:6px 0;border-top:.5px solid #EFEFE9;"><span class="check '+(r.done?'on':'')+'" data-act="toggle-rewatch" data-id="'+id+'" data-rid="'+r.id+'">'+(r.done?'✓':'')+'</span><div class="grow"><div class="'+(r.done?'done':'')+'" style="font-size:12px;">'+esc(reviewLabel(c,r).replace(/^回看 · /,''))+'</div><div class="tiny muted">课表日期 '+esc(rvDateText(r.date))+' · '+(r.done?'已完成':'待回看')+'</div>'+(r.reason?'<div class="tiny" style="color:var(--teal);margin-top:2px;">原因：'+esc(r.reason)+'</div>':'')+'</div>'+(cCode?'<button class="toggle" data-act="open-course" data-code="'+cCode+'" data-lesson="'+num(r.lesson)+'" title="打开第'+num(r.lesson)+'讲网课">▶ 网课</button>':'')+'<button class="toggle" data-act="note-from-rewatch" data-id="'+id+'" data-rid="'+r.id+'">记知识点</button><button class="toggle" data-act="del-rewatch" data-id="'+id+'" data-rid="'+r.id+'">删</button></div>'});
 h+='<div class="field" style="margin-top:10px;"><label>手动新增回看（讲次清单里没有这一讲时用）</label><div class="grid3"><input id="rw-lesson" type="number" placeholder="第几讲"><input id="rw-pos" placeholder="时间点，如 12:30"><input id="rw-date" placeholder="课表日期，如 10月8日"></div></div><div class="field"><input id="rw-reason" placeholder="为什么回头看，如：图推交叉关系没懂"></div><button class="btn wide" data-act="add-rewatch" data-id="'+id+'">加一条回看 · 放进今日任务</button>';
 h+='<button class="btn danger wide" data-act="del-course" data-id="'+id+'">删除课程</button>';
 showSheet(h);
}

/* ===== 今日安排 · 限时训练：设题量，逐题计时，超时题一键进错题本 ===== */
function fmtSecClock(s){s=Math.max(0,Math.floor(num(s)||0));return pad(Math.floor(s/60))+':'+pad(s%60)}
/* ===== 专注板块：正/倒计时 + 关联任务 + 结束先问完成 + 日/周统计 + 周习惯打卡 ===== */
var FOCUS_COLORS=['#E7C9B8','#C9DCCF','#CAD8E8','#E5D4E8','#F0E0BE','#D9D3EA','#C7E3E0','#EBD3D3'];
/* 习惯管理：改名 / 删除（删习惯会同时清掉所有日期的打卡记录，避免留孤儿数据） */
function focusHabitManageSheet(){
 if(UI.tab==='work')renderWork(); /* 改名/删除/新增后同步刷新底层专注卡片 */
 var hs=ST.focusHabits||[],h='<h2>管理习惯</h2><div class="tiny muted" style="margin:-6px 0 10px;">可改名、删除；改名后历史打卡照常保留，删除会一并清掉这个习惯的所有打卡记录。</div>';
 if(!hs.length)h+='<div class="empty" style="padding:12px">还没有习惯，先加一个。</div>';
 hs.forEach(function(hb){
  h+='<div class="row" style="padding:7px 0;border-top:.5px solid var(--line)"><span class="grow tiny">'+esc(hb.name)+'</span><button class="btn sm" data-act="focus-habit-edit" data-id="'+esc(hb.id)+'">改名</button><button class="btn sm danger" data-act="focus-habit-del" data-id="'+esc(hb.id)+'">删除</button></div>';
 });
 h+='<div class="grid2" style="gap:8px;margin-top:12px"><button class="btn" data-act="focus-habit-add">+ 加习惯</button><button class="btn primary" data-act="sheet-close">完成</button></div>';
 showSheet(h);
}
/* 今日习惯一排打卡圆点：放在专注板块里，点一下直接打卡，不用进统计弹层 */
function focusHabitRowHTML(d,compact){
 var hs=ST.focusHabits||[],on=ST.focusHabitLog[d]||[];
 if(!hs.length)return '<div class="tiny muted">还没有习惯，点「+ 加习惯」建一个。</div>';
 if(compact)return '<div style="display:flex;flex-wrap:wrap;gap:4px 12px;">'+hs.map(function(hb){
  var yes=on.indexOf(hb.id)>=0;
  return '<button class="focus-hb" data-act="focus-habit" data-id="'+esc(hb.id)+'" data-d="'+d+'" title="点一下打卡 / 取消"><span class="check '+(yes?'on':'')+'">'+(yes?'✓':'')+'</span><span class="tiny '+(yes?'':'muted')+'" style="white-space:nowrap">'+esc(hb.name)+'</span></button>';
 }).join('')+'</div>';
 return '<div style="display:flex;flex-wrap:wrap;gap:8px;">'+hs.map(function(hb){
  var yes=on.indexOf(hb.id)>=0;
  return '<button class="focus-hb tall" data-act="focus-habit" data-id="'+esc(hb.id)+'" data-d="'+d+'" title="点一下打卡 / 取消"><span class="check '+(yes?'on':'')+'">'+(yes?'✓':'')+'</span><span class="tiny '+(yes?'':'muted')+'">'+esc(hb.name)+'</span></button>';
 }).join('')+'</div>';
}
function focusCardHTML(){
 var d=today(),logs=(ST.focusLog||[]).filter(function(x){return x.date===d});
 var sec=logs.reduce(function(a,x){return a+(num(x.sec)||0)},0);
 var hs=ST.focusHabits||[],on=ST.focusHabitLog[d]||[],hd=hs.filter(function(hb){return on.indexOf(hb.id)>=0}).length;
 var h='<div class="card"><div class="head" style="margin-bottom:8px"><h2>专注</h2><div><button class="toggle" data-act="focus-stats">日 · 周 · 月统计</button> · <button class="btn sm primary" data-act="focus-sheet">开始专注</button></div></div>';
 h+='<div class="tiny muted" style="margin-bottom:8px;">今日专注 <b style="color:var(--teal)">'+fmtSecClock(sec)+'</b> · '+logs.length+' 段。今日安排是计划，这里是实际执行与复盘。</div>';
 var lapLogs=(ST.focusLog||[]).filter(function(x){return x.laps&&x.laps.length});
 if(lapLogs.length)h+='<div class="row" style="margin:-2px 0 8px"><span class="tiny muted grow">已记录分段专注 '+lapLogs.length+' 次</span><button class="toggle" data-act="focus-lap-review">分段复盘</button></div>';
 h+='<div class="focus-habit-box"><div class="row" style="margin-bottom:5px;"><span class="tiny" style="font-weight:600;">今日习惯 · 点圆点打卡（'+hd+'/'+hs.length+'）</span><span><button class="toggle" data-act="focus-habit-add">+ 加习惯</button> · <button class="toggle" data-act="focus-habit-manage">管理</button></span></div>'+focusHabitRowHTML(d,true)+'<div class="tiny muted" style="margin-top:5px;">点圆点打卡或取消；「管理」里可改名、删除习惯。</div></div>';
 if(logs.length){
  h+='<div class="tiny muted" style="margin:9px 0 2px;">最近专注</div>';
  logs.slice(-3).reverse().forEach(function(x){
   h+='<div class="row" style="padding:5px 0;border-top:.5px solid #EFEFE9"><span class="grow tiny">'+esc(x.label||'自由专注')+(x.mode==='down'?' <span class="pill blue">倒计时</span>':'')+'</span><span class="tiny muted">'+fmtSecClock(x.sec)+'</span><span class="pill '+(x.done?'teal':'gray')+'">'+(x.done?'已完成':'只记时')+'</span></div>';
  });
 }
 return h+'</div>';
}
/* v141 从「今日安排 / 今日任务」直接开始专注：先确认这段时间的任务名和时长，可调，确认后自动关联该任务 */
function taskFocusSheet(key,est,label){
 var pool=collectTasks(viewDay()),hit=pool.find(function(x){return x.key===key});
 var x=taskByKey(key);
 label=label||(hit&&hit.label)||(x?taskText(x):'')||'这条任务';
 label=String(label).replace(/\s+\d+\s*分(钟)?\s*$/,'');  /* 确认面板标题别把「60 分」再念一遍 */
 /* 预填时长口径：按钮传来的「这段时间规定的分钟数」优先（背诵时段 est=0 但 dispEst=时段长），
    其次这条任务的显示时长/预估；都不存在才用 25。背诵 15 分钟不能再回退成 25。 */
 var mn=num(est)||num(hit&&hit.dispEst)||num(hit&&hit.est)||num(x&&x.dispEst)||num(x&&x.est)||25;
 UI.focusDraft={mode:'down',min:mn,taskKey:key,taskLabel:label,customMin:'',projectKind:drDrillKind(label)};
 var h='<h2>开始专注</h2>';
 h+='<div class="note blue" style="margin-bottom:10px;">即将专注：<b>'+esc(label)+'</b><br>这段时间计划 <b>'+mn+' 分钟</b>。确认后自动关联这条任务并开始倒计时，到点响铃；结束时问你有没有做完，选完成才给任务打勾。</div>';
 h+='<div class="field"><label>专注时长（分钟）</label><div class="chips">'+[15,25,45,60,90].map(function(n){return '<button class="chip'+(!UI.focusDraft.customMin&&n===mn?' on':'')+'" data-act="focus-min" data-v="'+n+'">'+n+'</button>'}).join('')+'</div>'
  +'<div class="row" style="margin-top:8px;align-items:center;gap:8px;"><span class="tiny muted" style="white-space:nowrap;">自定义</span><input id="f-custom-min" type="number" min="1" max="600" inputmode="numeric" placeholder="输入分钟数" value="'+mn+'" style="flex:1;"><span class="tiny muted">1–600 分钟</span></div>'
  +'<div class="tiny muted" style="margin-top:4px;">上面预填的就是这条安排的计划时长，改了按你改的来。</div></div>';
 h+='<button class="btn primary wide" data-act="focus-go">确认并开始 '+mn+' 分钟倒计时</button><button class="btn wide" data-act="sheet-close" style="margin-top:8px">取消</button>';
 showSheet(h);
 var ci=document.getElementById('f-custom-min');
 if(ci)ci.oninput=function(){
  UI.focusDraft.customMin=ci.value;
  Array.prototype.forEach.call(document.querySelectorAll('#sheet [data-act="focus-min"]'),function(b){b.classList.remove('on')});
  var gb=document.querySelector('#sheet [data-act="focus-go"]');if(gb)gb.textContent='确认并开始 '+(num(ci.value)||mn)+' 分钟倒计时';
 };
}
function focusSheet(){
 UI.focusDraft=UI.focusDraft||{mode:'up',min:25};
 var d=UI.focusDraft,opts=collectTasks(today()).filter(function(x){return /^[tcm]/.test(x.key)});
 var h='<h2>开始专注</h2>';
 h+='<div class="field"><label>计时方式</label><div class="grid2">'
  +'<button class="focus-mode '+(d.mode==='up'?'on':'')+'" data-act="focus-mode" data-v="up"><b>⏱ 正计时</b><span class="tiny muted">从 0 一直数，做完自己停；不限时长</span></button>'
  +'<button class="focus-mode '+(d.mode==='down'?'on':'')+'" data-act="focus-mode" data-v="down"><b>⏳ 倒计时</b><span class="tiny muted">设一个时长，到点响铃提醒你</span></button></div>'
  +'<div class="tiny muted" style="margin-top:5px;">'+(d.mode==='up'?'正计时：只管专注，做完点「结束」，真实用时自动入账。':'倒计时：到点会响铃 + 弹「时间到」，但仍由你决定要不要结束。')+'</div></div>';
 if(d.mode==='down'){
  var custom=d.customMin!=null&&String(d.customMin).trim()!=='';
  var preset=!custom&&[15,25,45,60,90].indexOf(num(d.min))>=0;
  h+='<div class="field"><label>专注时长（分钟）</label><div class="chips">'+[15,25,45,60,90].map(function(n){return '<button class="chip'+(preset&&n===num(d.min)?' on':'')+'" data-act="focus-min" data-v="'+n+'">'+n+'</button>'}).join('')+'</div>'
   +'<div class="row" style="margin-top:8px;align-items:center;gap:8px;"><span class="tiny muted" style="white-space:nowrap;">自定义</span><input id="f-custom-min" type="number" min="1" max="600" inputmode="numeric" placeholder="输入分钟数" value="'+(custom?esc(String(d.customMin)):'')+'" style="flex:1;"><span class="tiny muted">1–600 分钟</span></div>'
   +'<div class="tiny muted" style="margin-top:4px;">选上面的快捷时长，或直接填自定义分钟；自定义优先。</div></div>';
 }
 h+='<div class="field"><label>关联到（可选）</label><select id="f-task"><option value="">不关联，只记专注</option>'+opts.map(function(x){return '<option value="'+esc(x.key)+'">'+esc(x.label)+'</option>'}).join('')+'</select></div>';
 h+='<div class="note blue" style="margin-bottom:10px;">走神可暂停（暂停的时间不计入）；结束时先问你有没有做完，再决定打不打勾。日 / 周 / 月统计只看真实专注时长。</div>';
 h+='<button class="btn primary wide" data-act="focus-go">'+(d.mode==='down'?'开始倒计时':'开始正计时')+'</button>';
 showSheet(h);
 var ci=document.getElementById('f-custom-min');
 if(ci)ci.oninput=function(){
  UI.focusDraft.customMin=ci.value;
  Array.prototype.forEach.call(document.querySelectorAll('#sheet [data-act="focus-min"]'),function(b){b.classList.remove('on')});
 };
}
/* v162-14：分段计时——点一次小旗记一段（纯序号，不打字）。
   单次 = 当前专注时长 - 上一段累计（focusSec 已排除休息），累计 = 当前专注时长。
   正计时 / 倒计时都支持，记录的是「这一段用了多久」。 */
function focusLap(){
 var f=UI.focus;if(!f)return;
 f.laps=f.laps||[];
 var cum=focusSec(),prev=f.laps.length?f.laps[f.laps.length-1].cum:0;
 var seg=Math.max(0,cum-prev);
 f.laps.push({no:f.laps.length+1,cum:cum,sec:seg});
 toast('已记第 '+f.laps.length+' 段 · '+fmtSecClock(seg));
 if(document.getElementById('focushud')){var badge=document.getElementById('fh-laps');if(badge)badge.textContent='已记 '+f.laps.length+' 段'}
 if(document.getElementById('fd-laps'))focusDetailRenderLaps();
}
/* 删某一段后重排序号、重算累计（单次 sec 不变），保证累计链连续 */
function focusLapDel(no){
 var f=UI.focus;if(!f||!f.laps)return;
 var n=num(no);f.laps=f.laps.filter(function(l){return l.no!==n});
 var cum=0;f.laps.forEach(function(l,i){l.no=i+1;cum+=l.sec;l.cum=cum});
 toast('已删第 '+n+' 段');
 var badge=document.getElementById('fh-laps');if(badge)badge.textContent=f.laps.length?('已记 '+f.laps.length+' 段'):'';
 focusDetailRenderLaps();
}
/* 详情面板分段列表：显示序号 / 单次 / 累计，可删最后一段 */
function focusLapsHTML(laps,allowDel){
 laps=laps||[];if(!laps.length)return '<div class="tiny muted">还没记段。做题时点「记一次」或浮窗的「记次」，每完成一篇/一个模块点一下，自动记这一段用时。</div>';
 var h='<div class="tiny muted" style="margin-bottom:4px">段号 · 单次 / 累计（休息不计入）</div>';
 laps.forEach(function(l){
  h+='<div class="row" style="padding:4px 0;border-top:.5px solid var(--line)"><span class="pill blue" style="margin:0 8px 0 0;">'+l.no+'</span><span class="grow tiny">第 '+l.no+' 段</span><span class="tiny">'+fmtSecClock(l.sec)+' / '+fmtSecClock(l.cum)+'</span>'+(allowDel?'<button class="toggle" data-act="focus-lap-del" data-no="'+l.no+'" style="margin-left:6px;font-size:11px;">删</button>':'')+'</div>';
 });
 return h;
}
function focusDetailRenderLaps(){
 var box=document.getElementById('fd-laps');if(!box||!UI.focus)return;
 box.innerHTML=focusLapsHTML(UI.focus.laps,true);
}
function focusGo(){
 var d=UI.focusDraft||{mode:'up',min:25};
 var sel=document.getElementById('f-task');
 /* v141 从任务「开始专注」进来：面板没有下拉框，用 draft 里预置的 key/label；其余情况照旧读下拉 */
 var key=(d.taskKey!=null&&d.taskKey!=='')?d.taskKey:(sel?sel.value:'');
 var t=key?collectTasks(today()).find(function(x){return x.key===key}):null;
 var label=d.taskLabel||(t?t.label:'');
 var module=t?(t.source||typeName(t.type)):(label?'任务':'自由专注');
 if(d.mode==='down'){
  var ci=document.getElementById('f-custom-min');
  /* 直接读输入框当前值：真实输入 / 切模式重绘（已从 draft 恢复）两条路都覆盖 */
  var raw=String(ci?ci.value:(d.customMin!=null?d.customMin:''));
  if(raw.trim()!==''){
   var cv=Math.floor(num(raw));
   if(!(cv>=1&&cv<=600)){toast('时长请填 1–600 分钟');if(ci)ci.focus();return}
   d.min=cv;
  }
  if(!(num(d.min)>=1&&num(d.min)<=600))d.min=25; // 兜底：预设被清空且没填自定义时用 25
 }
 UI.focus={mode:d.mode,target:d.mode==='down'?d.min*60:0,minutes:d.min,key:key,label:label||'自由专注',module:module,projectKind:d.projectKind||drDrillKind(label),drillId:d.drillId||'',drillDate:d.drillDate||'',acc:0,pausedAt:Date.now(),paused:false,tick:null,warned:false,restStart:0,restSec:0,laps:[],drill:d.drill||null};
 UI.focusDraft=null;   /* 下一次从专注板块进来不继承这条任务的预置 */
 hideSheet();
 focusHUDCreate();
 UI.focus.tick=setInterval(focusTick,250);focusTick();
 /* v224：不再自动开摄像头——电脑在手机没在时无需两边同时开。改为 HUD 上「📷 监督」按钮由用户自己选。 */
}
/* v142 悬浮窗：默认停在右侧，拖动改位置（存 UI.fhPos），点时间开详情，暂停=休息正计时 */
function focusHUDCreate(){
 var old=document.getElementById('focushud');if(old)old.remove();
 var hud=document.createElement('div');hud.id='focushud';
 if(UI.fhMini)hud.classList.add('mini');
 hud.innerHTML='<div class="fh-grip"></div><button class="fh-fold" data-act="fh-fold" title="缩小/展开">'+(UI.fhMini?'▢':'—')+'</button>'
  +'<div class="fh-name">'+esc(UI.focus.label)+'</div>'
  +'<div id="fh-clock" data-act="focus-detail" title="点开详情">'+(UI.focus.mode==='down'?fmtSecClock(UI.focus.target):'00:00')+'</div>'
  +'<div class="fh-mode" id="fh-mode"></div>'
  +'<div class="tiny muted" id="fh-laps" style="margin-top:3px;min-height:12px;font-size:10px;">'+(UI.focus.laps&&UI.focus.laps.length?'已记 '+UI.focus.laps.length+' 段':'')+'</div>'
  +'<div class="fh-acts"><button data-act="focus-lap" title="记一段（点一下小旗）">⚑ 记次</button><button data-act="focus-pause" id="fh-pause">暂停</button><button data-act="focus-detail">详情</button>'
  +((window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard)?'<button data-act="fh-cam" id="fh-cam" title="可选：开摄像头监督，不强制">📷 监督</button>':'')+'</div>';
 document.body.appendChild(hud);
 if(UI.fhPos){hud.style.left=UI.fhPos.x+'px';hud.style.top=UI.fhPos.y+'px';hud.style.right='auto'}
 focusHUDPaint();focusHUDDrag();
}
function focusHUDPaint(){
 var hud=document.getElementById('focushud');if(!hud||!UI.focus)return;
 var f=UI.focus,clock=hud.querySelector('#fh-clock'),mode=hud.querySelector('#fh-mode'),pause=hud.querySelector('#fh-pause');
 if(!f.paused){
  hud.classList.remove('rest');
  var s=focusSec();
  if(clock)clock.textContent=f.mode==='down'?fmtSecClock(Math.max(0,f.target-s)):fmtSecClock(s);
  if(mode)mode.textContent=f.mode==='down'?'⏳ 倒计时 · '+f.minutes+' 分钟':'⏱ 正计时';
  if(pause){pause.textContent='暂停';pause.classList.remove('fh-play')}
 }else{
  hud.classList.add('rest');
  var rest=f.restSec+Math.floor((Date.now()-f.restStart)/1000);
  if(clock)clock.textContent=fmtSecClock(rest);
  if(mode)mode.textContent='☕ 休息中 · 正计时';
  if(pause){pause.textContent='继续';pause.classList.add('fh-play')}
 }
 if(f.warned&&f.mode==='down'&&!f.paused)hud.classList.add('timeup');else hud.classList.remove('timeup');
}
function focusHUDDrag(){
 var hud=document.getElementById('focushud');if(!hud)return;
 var dragging=false,moved=false,x0=0,y0=0,lx=0,ly=0;
 function start(e){if(e.target.closest('button'))return;dragging=true;moved=false;x0=e.clientX;y0=e.clientY;
  var r=hud.getBoundingClientRect();lx=r.left;ly=r.top;hud.setPointerCapture&&hud.setPointerCapture(e.pointerId)}
 function move(e){if(!dragging)return;var dx=e.clientX-x0,dy=e.clientY-y0;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
  if(!moved)return;var r=hud.getBoundingClientRect();
  var nx=Math.max(2,Math.min(window.innerWidth-r.width-2,lx+dx)),ny=Math.max(2,Math.min(window.innerHeight-r.height-2,ly+dy));
  hud.style.left=nx+'px';hud.style.top=ny+'px';hud.style.right='auto';UI.fhPos={x:nx,y:ny}}
 function end(e){if(!dragging)return;dragging=false;if(moved){UI.fhSuppressClick=true;setTimeout(function(){UI.fhSuppressClick=false},80)}}
 hud.addEventListener('pointerdown',start);hud.addEventListener('pointermove',move);hud.addEventListener('pointerup',end);hud.addEventListener('pointercancel',function(){dragging=false});
}
function focusDetailSheet(){
 if(!UI.focus)return;
 var f=UI.focus,down=f.mode==='down',rest=f.restSec+(f.paused?Math.floor((Date.now()-f.restStart)/1000):0);
 var s=focusSec(),left=down?Math.max(0,f.target-s):s;
 var h='<h2 id="fd-title">'+(f.paused?'休息中':'专注中')+'</h2>';
 h+='<div class="note blue" style="margin-bottom:10px;">'+esc(f.label)+(f.key?'':' · 自由专注')+'<br><span class="tiny">'+(down?'⏳ 倒计时 '+f.minutes+' 分钟':'⏱ 正计时')+' · 目标 '+(down?fmtSecClock(f.target):'不限')+'</span></div>';
 h+='<div class="fh-detail-clock'+(f.paused?' rest':'')+'" id="fd-clock">'+fmtSecClock(f.paused?rest:left)+'</div>';
 h+='<div class="fh-detail-sub" id="fd-sub">'+(f.paused?'☕ 休息中 · 已休息 '+fmtSecClock(rest)+' · 暂停时间不计入专注':(down?'距离结束 · 到点会响铃提醒':'已用时长 · 做完点结束'))+'</div>';
 h+='<div class="grid2" style="margin-bottom:8px"><button class="btn" data-act="focus-pause" id="fd-pause">'+(f.paused?'继续专注':'暂停休息')+'</button><button class="btn primary" data-act="focus-finish">结束并记录</button></div>';
 h+='<div style="border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:8px 0;"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:4px;"><span class="tiny" style="font-weight:600;">分段计时</span><button class="btn sm" data-act="focus-lap">⚑ 记一次</button></div><div id="fd-laps">'+focusLapsHTML(f.laps,true)+'</div></div>';
 h+='<div class="tiny muted" style="text-align:center;margin:8px 0 10px;">已专注 '+fmtSecClock(s)+' · 已休息 '+fmtSecClock(rest)+' · 悬浮窗可拖动、可缩小，点时间回到这里。</div>';
 h+='<button class="btn wide" data-act="sheet-close">返回</button>';
 showSheet(h);
 UI.fdTick=setInterval(focusDetailTick,250);
}
function focusDetailTick(){
 var el=document.getElementById('fd-clock');if(!el||!UI.focus){if(UI.fdTick)clearInterval(UI.fdTick);UI.fdTick=null;return}
 focusHUDPaint();
 var f=UI.focus,s=focusSec(),rest=f.restSec+(f.paused?Math.floor((Date.now()-f.restStart)/1000):0);
 el.textContent=fmtSecClock(f.paused?rest:(f.mode==='down'?Math.max(0,f.target-s):s));
 el.className='fh-detail-clock'+(f.paused?' rest':'');
 var sub=document.getElementById('fd-sub');if(sub)sub.textContent=f.paused?('☕ 休息中 · 已休息 '+fmtSecClock(rest)+' · 暂停时间不计入专注'):(f.mode==='down'?'距离结束 · 到点会响铃提醒':'已用时长 · 做完点结束');
 var pb=document.getElementById('fd-pause');if(pb)pb.textContent=f.paused?'继续专注':'暂停休息';
 var ti=document.getElementById('fd-title');if(ti)ti.textContent=f.paused?'休息中':'专注中';
}
function focusSec(){var f=UI.focus;if(!f)return 0;return f.acc+(f.paused?0:Math.floor((Date.now()-f.pausedAt)/1000))}
function focusRing(){
 try{
  var C=window.AudioContext||window.webkitAudioContext;if(C){var c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.25,c.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.6);o.start();o.stop(c.currentTime+.65);setTimeout(function(){c.close()},900)}
 }catch(e){}
 if(navigator.vibrate)try{navigator.vibrate([200,120,200])}catch(e){}
}
function focusTick(){
 var f=UI.focus;if(!f)return;
 focusHUDPaint();
 var s=focusSec();
 if(f.mode==='down'&&s>=f.target&&!f.warned){
  f.warned=true;focusRing();toast('⏰ 时间到！可以结束了');
 }
}
function focusPause(){
 var f=UI.focus;if(!f)return;
 if(f.paused){
  /* 结束休息 → 继续专注：休息时长入账，重新起专注表 */
  f.restSec+=Math.floor((Date.now()-f.restStart)/1000);f.restStart=0;
  f.paused=false;f.pausedAt=Date.now();toast('继续专注');
 }else{
  /* 暂停 = 休息：专注表结算，另起一段正计时休息，休息不计入专注 */
  f.acc+=Math.floor((Date.now()-f.pausedAt)/1000);
  f.paused=true;f.restStart=Date.now();toast('☕ 休息中 · 这段不计入专注');
 }
 focusHUDPaint();
 if(document.getElementById('fd-clock'))focusDetailTick();
}
function focusFinish(){
 var f=UI.focus;if(!f)return;
 /* v201：专注结束自动关摄像头值守界面 */
 try{if(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard&&window.Capacitor.Plugins.WatchGuard.closeCameraWatch){window.Capacitor.Plugins.WatchGuard.closeCameraWatch().catch(function(){})}}catch(e){}
 if(!f.paused)f.acc+=Math.floor((Date.now()-f.pausedAt)/1000);
 var s=Math.max(60,f.acc);if(f.tick)clearInterval(f.tick);
 if(UI.fdTick){clearInterval(UI.fdTick);UI.fdTick=null}
 var over=f.mode==='down'&&s>=f.target,hit=f.mode==='down'&&!over;
 /* 结束时若当前还有一段没记（距上次记点有实质时长），自动补记最后一段，避免漏掉最后一篇 */
 var autoLap=false;
 if(f.laps&&f.laps.length){
  var lastCum=f.laps[f.laps.length-1].cum;
  if(s-lastCum>=60){f.laps.push({no:f.laps.length+1,cum:s,sec:s-lastCum});autoLap=true}
 }
 UI.focusPending={sec:s,key:f.key,label:f.label,module:f.module,projectKind:f.projectKind||drDrillKind(f.label),drillId:f.drillId||'',drillDate:f.drillDate||'',mode:f.mode,minutes:f.minutes,target:f.target,over:over,restSec:f.restSec+(f.paused?Math.floor((Date.now()-f.restStart)/1000):0),laps:(f.laps||[]).slice(),autoLap:autoLap,drill:f.drill||null};
 var hud=document.getElementById('focushud');if(hud)hud.remove();UI.focus=null;
 var fb=over?'<div class="note" style="background:var(--amberbg);color:var(--amber);margin-bottom:10px;">⏰ 目标 '+fmtSecClock(f.target)+' 已到，实际专注 '+fmtSecClock(s)+'（超出 '+(f.warned?'已响铃提醒':'')+'）。</div>'
  :(hit?'<div class="note teal" style="margin-bottom:10px;">提前完成目标 '+fmtSecClock(f.target)+'，实际专注 '+fmtSecClock(s)+'。</div>':'');
 var lapNote=(UI.focusPending.laps&&UI.focusPending.laps.length)?'<div class="note blue" style="margin-bottom:10px">已记 <b>'+UI.focusPending.laps.length+'</b> 段：'+UI.focusPending.laps.map(function(l){return l.no+'.'+fmtSecClock(l.sec)}).join('　')+(autoLap?'（末段自动补记）':'')+'</div>':'';
 showSheet('<h2>专注结束</h2>'+fb+'<div class="note" style="margin-bottom:12px;">本次专注 <b>'+fmtSecClock(s)+'</b>'+(f.mode==='down'?' · ⏳ 倒计时 '+f.minutes+' 分钟':' · ⏱ 正计时')+(f.key?' · '+esc(f.label):'')+'。'+((UI.focusPending.restSec||0)>0?'其中休息 '+fmtSecClock(UI.focusPending.restSec)+'（不计入）。':'')+'这件事做完了吗？'+(f.drill?'选完直接进入题单交卷记分；':'只有选「完成了」才会给关联任务打勾。')+'</div>'+lapNote+'<button class="btn primary wide" data-act="focus-commit" data-v="1" style="margin-bottom:8px">完成了，记耗时'+(f.drill?'并交卷记分':'并打勾')+'</button><button class="btn wide" data-act="focus-commit" data-v="0">'+(f.drill?'没完成，进入交卷记分':'没完成，只记耗时')+'</button><button class="btn wide" data-act="sheet-close" style="margin-top:8px">先不记</button>');
}
function focusCommit(v){
 var p=UI.focusPending;if(!p)return;
 var done=v==='1',d=today(),dp=ST.dayPlan[d]=ST.dayPlan[d]||{},actual=dp.actual=dp.actual||{};
 var k=p.key||('focus-'+uid());
 actual[k]=(num(actual[k])||0)+Math.round(p.sec/60);
 ST.focusLog.push({id:uid(),date:d,sec:p.sec,key:p.key,label:p.label,module:p.module,projectKind:p.projectKind||drDrillKind(p.label),drillId:p.drillId||'',drillDate:p.drillDate||'',mode:p.mode,minutes:p.minutes,target:p.target,over:!!p.over,restSec:p.restSec||0,laps:(p.laps||[]).slice(),done:done,createdAt:Date.now()});
 if(done&&p.key&&/^t/.test(p.key))toggleDone(d,p.key);
 UI.focusPending=null;hideSheet();renderWork();toast('已记 '+fmtSecClock(p.sec)+(done&&p.key&&/^t/.test(p.key)?'，任务已打勾':''));
 if(p.drill)classDrillSheet(p.drill.d,p.drill.id);
}
/* v162-14 分段复盘：列出所有带分段的专注，每次各段用时 + 按任务汇总平均 */
function focusLapReviewSheet(){
 var logs=(ST.focusLog||[]).filter(function(x){return x.laps&&x.laps.length}).sort(function(a,b){return (b.createdAt||0)-(a.createdAt)});
 var h='<h2>分段复盘</h2><div class="note blue" style="margin-bottom:10px;">每次做题点「记次」记下的分段：段号是做题顺序（你可对着试卷标第几篇/哪个模块），显示每段用时和累计。休息不计入。</div>';
 if(!logs.length){h+='<div class="empty" style="padding:16px">还没有分段记录。开始专注后点浮窗的「⚑ 记次」，做完一段记一下。</div>';showSheet(h);return}
 /* 按任务/模块汇总：同一件事的历次分段，看平均每段多久 */
 var agg={};
 logs.forEach(function(x){var k=x.label||x.module||'自由专注';if(!agg[k])agg[k]={n:0,sec:0,times:0};agg[k].times++;x.laps.forEach(function(l){agg[k].n++;agg[k].sec+=l.sec||0})});
 h+='<div class="small" style="font-weight:600;margin:4px 0 6px;">按任务汇总（平均每段）</div>';
 Object.keys(agg).sort(function(a,b){return agg[b].sec-agg[a].sec}).forEach(function(k){
  var a=agg[k],avg=a.n?Math.round(a.sec/a.n):0;
  h+='<div class="row" style="padding:5px 0;border-top:.5px solid var(--line)"><span class="grow tiny">'+esc(k)+'</span><span class="tiny muted">'+a.n+' 段 · 平均 '+fmtSecClock(avg)+'</span></div>';
 });
 h+='<div class="small" style="font-weight:600;margin:12px 0 6px;">历次记录</div>';
 logs.slice(0,40).forEach(function(x){
  h+='<div style="border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:8px;"><div class="row" style="justify-content:space-between"><b class="tiny">'+esc(x.label||x.module||'自由专注')+'</b><span class="tiny muted">'+cnDate(x.date)+' · 共 '+fmtSecClock(x.sec)+'</span></div><div class="row" style="flex-wrap:wrap;gap:5px;margin-top:5px;">'+x.laps.map(function(l){return '<span class="pill blue" style="margin:0">'+l.no+' · '+fmtSecClock(l.sec)+'</span>'}).join('')+'</div></div>';
 });
 showSheet(h);
}
function focusWeekStart(date){var w=new Date(date+'T00:00:00').getDay();return addDays(date,-((w+6)%7))}
function focusStatsSheet(){
 UI.focusStatTab=UI.focusStatTab||'day';UI.focusStatDate=UI.focusStatDate||today();UI.focusWeekOff=UI.focusWeekOff||0;UI.focusMonthOff=UI.focusMonthOff||0;
 var h='<h2>专注统计</h2><div class="grid3" style="margin-bottom:10px;gap:6px"><button class="btn sm '+(UI.focusStatTab==='day'?'primary':'')+'" data-act="focus-tab" data-v="day">日</button><button class="btn sm '+(UI.focusStatTab==='week'?'primary':'')+'" data-act="focus-tab" data-v="week">周</button><button class="btn sm '+(UI.focusStatTab==='month'?'primary':'')+'" data-act="focus-tab" data-v="month">月</button></div>';
 if(UI.focusStatTab==='day')h+='<div class="field"><label>看哪一天</label><input type="date" id="f-date" value="'+esc(UI.focusStatDate)+'"></div>';
 h+='<div id="focusstat"></div>';showSheet(h,true);
 var fd=document.getElementById('f-date');if(fd)fd.onchange=function(){UI.focusStatDate=fd.value||today();focusStatsRender()};
 focusStatsRender();
}
/* 圆环分布：截图那种「一圈色块 + 中间总时长」的低饱和饼图 */
function focusDonutHTML(by,total,centerLabel){
 var keys=Object.keys(by).filter(function(k){return by[k]>0}).sort(function(a,b){return by[b]-by[a]});
 if(!total||!keys.length)return '<div class="empty" style="padding:14px">这段时间还没有专注记录</div>';
 var acc=0,stops=keys.map(function(k,i){var pct=by[k]/total*100,s=acc+'% '+(acc+pct)+'%';acc+=pct;return FOCUS_COLORS[i%FOCUS_COLORS.length]+' '+s}).join(',');
 var h='<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">';
 h+='<div class="focus-donut" style="background:conic-gradient('+stops+')"><div class="inner"><b>'+fmtSecClock(total)+'</b><span class="tiny muted">'+esc(centerLabel||'总专注')+'</span></div></div>';
 h+='<div style="flex:1;min-width:110px;">'+keys.map(function(k,i){return '<div class="row" style="padding:3px 0"><span class="dot" style="background:'+FOCUS_COLORS[i%FOCUS_COLORS.length]+'"></span><span class="grow tiny">'+esc(k)+'</span><span class="tiny muted">'+Math.round(by[k]/total*100)+'% · '+fmtSecClock(by[k])+'</span></div>'}).join('')+'</div></div>';
 return h+'</div>';
}
function focusStatsRender(){
 var box=document.getElementById('focusstat');if(!box)return;
 var tab=UI.focusStatTab||'day',from,to,title;
 if(tab==='day'){from=to=UI.focusStatDate||today();title=cnDate(from)+' · 日专注'}
 else if(tab==='week'){
  var ws=addDays(focusWeekStart(today()),UI.focusWeekOff*7);from=ws;to=addDays(ws,6);
  title=cnDate(from)+' – '+cnDate(to)+' · 周专注';
 }else{
  var dd=new Date(today()+'T00:00:00');dd.setDate(1);dd.setMonth(dd.getMonth()+UI.focusMonthOff);
  from=fmt(dd);var dd2=new Date(dd);dd2.setMonth(dd2.getMonth()+1);dd2.setDate(0);to=fmt(dd2);
  title=dd.getFullYear()+' 年 '+(dd.getMonth()+1)+' 月 · 月专注';
 }
 var logs=(ST.focusLog||[]).filter(function(x){return x.date>=from&&x.date<=to});
 var total=logs.reduce(function(a,x){return a+num(x.sec)},0);
 var by={};logs.forEach(function(x){var m=x.module||'其它';by[m]=(by[m]||0)+num(x.sec)});
 var hd=logs.filter(function(x){return x.done}).length,up=logs.filter(function(x){return x.mode==='up'}).length,dn=logs.length-up;
 var h='<div class="card tight" style="margin-bottom:10px"><div class="row"><span class="tiny muted">'+esc(title)+'</span><span>';
 if(tab!=='day')h+='<button class="btn sm" data-act="focus-range" data-v="-1" style="padding:3px 9px">‹</button> <button class="btn sm" data-act="focus-range" data-v="1" style="padding:3px 9px">›</button>';
 h+='</span></div><div style="font-size:24px;font-weight:600;margin:2px 0;color:var(--teal)">'+fmtSecClock(total)+'</div><div class="tiny muted">'+logs.length+' 段 · 完成 '+hd+' 段 · ⏱正计时 '+up+' / ⏳倒计时 '+dn+'</div></div>';
 h+='<div class="card tight" style="margin-bottom:10px"><div class="tiny muted" style="margin-bottom:8px">专注模块分布</div>'+focusDonutHTML(by,total,'总专注')+'</div>';
 if(tab==='day'){
  var days=[],max=1;
  for(var i=6;i>=0;i--){var d2=addDays(from,-i),s=(ST.focusLog||[]).filter(function(x){return x.date===d2}).reduce(function(a,x){return a+num(x.sec)},0);days.push({d:d2,s:s});max=Math.max(max,s)}
  h+='<div class="card tight" style="margin-bottom:10px"><div class="tiny muted" style="margin-bottom:6px">近 7 天趋势</div><div style="display:flex;align-items:flex-end;gap:4px;height:76px">'+days.map(function(x){return '<div style="flex:1;text-align:center"><div style="height:'+Math.max(3,Math.round(x.s/max*54))+'px;background:'+(x.d===from?'var(--teal)':'#B9E4D3')+';border-radius:4px 4px 0 0;margin:0 auto;max-width:26px"></div><div class="tiny muted" style="font-size:9px">'+x.d.slice(5)+'</div></div>'}).join('')+'</div></div>';
 }
 if(tab==='week'){
  var days2=[],max2=1;
  for(var j=0;j<7;j++){var d3=addDays(from,j),s2=(ST.focusLog||[]).filter(function(x){return x.date===d3}).reduce(function(a,x){return a+num(x.sec)},0);days2.push({d:d3,s:s2});max2=Math.max(max2,s2)}
  h+='<div class="card tight" style="margin-bottom:10px"><div class="tiny muted" style="margin-bottom:6px">每日专注</div><div style="display:flex;align-items:flex-end;gap:4px;height:76px">'+days2.map(function(x){return '<div style="flex:1;text-align:center"><div style="height:'+Math.max(3,Math.round(x.s/max2*54))+'px;background:'+(x.d===today()?'var(--teal)':'#B9E4D3')+';border-radius:4px 4px 0 0;margin:0 auto;max-width:26px"></div><div class="tiny muted" style="font-size:9px">'+['日','一','二','三','四','五','六'][new Date(x.d+'T00:00:00').getDay()]+'</div></div>'}).join('')+'</div></div>';
 }
 /* 习惯打卡表：日=当天一排；周=7 列网格带周完成率；月=按周汇总 */
 var hs=ST.focusHabits||[];
 h+='<div class="card tight"><div class="row" style="margin-bottom:6px"><span class="tiny" style="font-weight:600;">'+(tab==='day'?'日习惯打卡':tab==='week'?'周习惯打卡统计':'月习惯打卡统计')+'</span><span><button class="toggle" data-act="focus-habit-add">+ 加习惯</button> · <button class="toggle" data-act="focus-habit-manage">管理</button></span></div>';
 if(tab==='day'){
  h+=focusHabitRowHTML(from,false);
  var dn=hs.filter(function(hb){return ((ST.focusHabitLog[from]||[]).indexOf(hb.id)>=0)}).length;
  h+='<div class="tiny muted" style="margin-top:8px;">今日已打卡 '+dn+' / '+hs.length+'</div>';
 }else{
  var cols=tab==='week'?7:Math.max(1,dayDiff(from,to)+1),cells=[],maxCells=0,hitCells=0;
  h+='<div style="overflow-x:auto"><div style="display:grid;grid-template-columns:66px repeat('+cols+',minmax(20px,1fr)) 42px;gap:2px;font-size:9px;text-align:center;align-items:center;min-width:'+(66+cols*24+42)+'px">';
  h+='<span></span>'+function(){var a='';for(var i=0;i<cols;i++){var d4=addDays(from,i);a+='<span class="tiny muted">'+(tab==='week'?['日','一','二','三','四','五','六'][new Date(d4+'T00:00:00').getDay()]:d4.slice(8))+'</span>'}return a}()+'<span class="tiny muted" style="color:var(--amber)">完成率</span>';
  hs.forEach(function(hb){
   h+='<span class="tiny" style="text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(hb.name)+'</span>';
   var hit=0;
   for(var i=0;i<cols;i++){var d5=addDays(from,i),on2=((ST.focusHabitLog[d5]||[]).indexOf(hb.id)>=0);if(on2)hit++;h+='<button class="check '+(on2?'on':'')+'" data-act="focus-habit" data-id="'+esc(hb.id)+'" data-d="'+d5+'" style="margin:auto;width:18px;height:18px">'+(on2?'✓':'')+'</button>'}
   maxCells+=cols;hitCells+=hit;h+='<span class="tiny" style="color:var(--amber)">'+(cols?Math.round(hit/cols*100):0)+'%</span>';
  });
  h+='</div></div><div class="grid2" style="gap:8px;margin-top:10px"><div class="metric"><div class="l">'+(tab==='week'?'周打卡':'月打卡')+'</div><div class="v">'+hitCells+' 次</div></div><div class="metric"><div class="l">'+(tab==='week'?'周完成率':'月完成率')+'</div><div class="v" style="color:var(--amber)">'+(maxCells?Math.round(hitCells/maxCells*100):0)+'%</div></div></div>';
 }
 h+='<div class="tiny muted" style="margin-top:7px;">点圆点打卡或取消；「管理」里可改名、删除习惯。</div></div>';
 box.innerHTML=h;
}
function timerSheet(){
 var h='<h2>限时训练</h2><div class="note" style="margin-bottom:10px;">设题量和目标时长，点「开始」后逐题计时；每题点「下一题」记下用时，超过平均用时的题会标成超时，结束可一键记进错题本。</div>';
 h+='<div class="field"><label>模块</label><select id="tm-mod">'+moduleOptions('')+'</select></div>';
 h+='<div class="grid2"><div class="field"><label>题量</label><input id="tm-count" type="number" value="20" min="1"></div><div class="field"><label>目标时长（分钟）</label><input id="tm-min" type="number" value="30" min="1"></div></div>';
 h+='<button class="btn primary wide" data-act="timer-start">开始计时</button>';
 showSheet(h);
}
function timerRender(){
 var tm=UI.timer;if(!tm)return;
 var avg=tm.limit/Math.max(1,tm.count);
 var h='<h2>限时训练 · '+esc(tm.mod)+'</h2>';
 h+='<div class="card tight"><div class="row"><span class="pill teal">第 '+(tm.idx+1)+' / '+tm.count+' 题</span><span class="small muted">总用时 <b id="tm-clock">'+fmtSecClock(tm.sec)+'</b> / '+fmtSecClock(tm.limit)+'</span></div>';
 h+='<div class="tiny muted" style="margin-top:6px;">本题 <b id="tm-cur">0:00</b> · 平均 '+fmtSecClock(Math.round(avg))+' · 超时 '+tm.records.filter(function(x){return x.over}).length+' 道</div>';
 h+='<div class="tiny muted" id="tm-warn" style="display:none;color:var(--red);margin-top:6px;">已超过目标总时长</div></div>';
 h+='<div class="grid2" style="margin-top:10px;"><button class="btn primary" data-act="timer-next">下一题（记用时）</button><button class="btn" data-act="timer-done">结束</button></div>';
 h+='<div class="tiny muted" style="margin-top:8px;">关掉弹层会停止计时；没点「下一题」的最后一题，结束时按 0 秒补记，不会算超时。</div>';
 showSheet(h);
 tm.qStart=Date.now();
 if(tm.interval)clearInterval(tm.interval);
 tm.interval=setInterval(function(){
  if(!UI.timer||UI.timer!==tm){clearInterval(tm.interval);return}
  tm.sec=Math.floor((Date.now()-tm.startedAt)/1000);
  var e=document.getElementById('tm-clock');if(e)e.textContent=fmtSecClock(tm.sec);
  var c=document.getElementById('tm-cur');if(c)c.textContent=fmtSecClock(Math.floor((Date.now()-tm.qStart)/1000));
  var w=document.getElementById('tm-warn');if(w)w.style.display=tm.sec>tm.limit?'block':'none';
 },250);
}
function timerNext(){
 var tm=UI.timer;if(!tm)return;
 var sec=Math.floor((Date.now()-tm.qStart)/1000),avg=tm.limit/Math.max(1,tm.count);
 tm.records.push({no:tm.idx+1,sec:sec,over:sec>avg});
 tm.idx++;
 if(tm.idx>=tm.count){timerFinish();return}
 timerRender();
}
function timerFinish(){
 var tm=UI.timer;if(!tm)return;
 if(tm.interval){clearInterval(tm.interval);tm.interval=null}
 while(tm.records.length<tm.count)tm.records.push({no:tm.records.length+1,sec:0,over:false});
 var over=tm.records.filter(function(x){return x.over}),h='<h2>限时训练完成</h2>';
 h+='<div class="note" style="margin-bottom:10px;">'+esc(tm.mod)+' · '+tm.records.length+' 题 · 总用时 '+fmtSecClock(tm.sec)+' · <b>'+over.length+'</b> 道超时题</div>';
 h+='<div class="row" style="flex-wrap:wrap;gap:4px;margin-bottom:10px;">'+tm.records.map(function(r){return '<span class="pill '+(r.over?'amber':'teal')+'">'+r.no+' · '+fmtSecClock(r.sec)+'</span>'}).join('')+'</div>';
 h+='<button class="btn wide" data-act="timer-to-mistake">把 '+over.length+' 道超时题记进错题本</button>';
 h+='<button class="btn wide" data-act="timer-to-note" style="margin-top:8px;">把这次训练记成知识点</button>';
 h+='<button class="btn wide" data-act="timer-close" style="margin-top:8px;">关闭</button>';
 showSheet(h);
}
document.addEventListener('click',function(e){
 var nav=e.target.closest('#nav button');if(nav){go(nav.getAttribute('data-tab'));return}
 if(e.target.id==='sb-mask'){toggleSidebar(false);return}
 var zim=e.target.closest('img.zoomimg');if(zim&&zim.src){openImgViewer(zim.src);return}
 var el=e.target.closest('[data-act]');if(!el)return;
 var a=el.getAttribute('data-act'),id=el.getAttribute('data-id'),v=el.getAttribute('data-v');
 /* v299 操作指引与说明书 */
 if(a==='guide-toggle'){
  var gg=guideState(),was=guideCollapsed();
  if(was){gg.collapsed=false;gg.firstSeen=today();toast('已展开「今天怎么走」· 3 天后自动收成一行')}
  else{gg.collapsed=true;toast('已收起，点「展开指引」可再开')}
  save();renderWork();return;
 }
 if(a==='guide-manual'){guideManualSheet();return}
 if(a==='guide-jump'){
  var gk=el.getAttribute('data-k'),gbox=document.getElementById(gk==='drill'?'gd-drill':'gd-arrange');
  if(gbox){gbox.scrollIntoView({behavior:'smooth',block:'start'});gbox.classList.add('gd-flash');setTimeout(function(){gbox.classList.remove('gd-flash')},1300)}
  return;
 }
 if(a==='guide-go'){go(el.getAttribute('data-tab')||'add');return}
 if(a==='guide-daily'){hideSheet();UI.addMode='daily';UI.drDraft=null;go('add');return}
 if(a==='guide-early-capture'){
  try{
   var WG0=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard;
   if(WG0&&WG0.openEarlyCapture){
    WG0.openEarlyCapture().then(function(){setTimeout(refreshWakeStatus,1500)}).catch(function(){toast('打开销卯拍照失败，请从通知栏进入')});
    return;
   }
  }catch(e){}
  toast('请在安卓 App 通知栏点开销卯通知拍照');return;
 }
 /* v285 阶段制刷题班 · 今日题单 */
 if(a==='class-drill-start'){classDrillFocusSheet(el.getAttribute('data-d')||today(),el.getAttribute('data-id'));return}
 if(a==='class-drill-edit'){classDrillSheet(el.getAttribute('data-d')||today(),el.getAttribute('data-id'));return}
 if(a==='class-drill-fill-recite'){var se0=document.getElementById('cd-score');if(se0)se0.value=el.getAttribute('data-v')||'';toast('已填入本段实测数量');return}
 if(a==='class-drill-submit'){classDrillSubmit(el.getAttribute('data-d')||today(),el.getAttribute('data-id'));return}
 if(a==='class-settle'){classSettleDay(el.getAttribute('data-d')||today(),true);render();return}
 if(a==='class-phase-sheet'){classPhaseSheet();return}
 /* v315：题单时段提醒 */
 if(a==='drill-alert-sheet'){drillAlertSheet();return}
 if(a==='drill-import-sheet'){drillImportSheet();return}
 if(a==='drill-import-parse'){drillImportParse();return}
 if(a==='drill-import-mode'){var md=el.getAttribute('data-date'),mv=el.getAttribute('data-mode');if(UI.drImport&&UI.drImport.modes){UI.drImport.modes[md]=mv;drillImportRender()}return}
 if(a==='drill-import-confirm'){drillImportConfirm();return}
 if(a==='drill-alert-toggle'){
  var cA=classState();cA.alertOn=!(cA.alertOn!==false);save();drillAlertsSync();drillAlertSheet();render();
  toast(cA.alertOn?'题单开始/结束提醒已开启':'题单时段提醒已关闭');return;
 }
 if(a==='drill-alert-test'){
  var wgT=drillAlertWg();
  if(wgT&&wgT.testDrillAlert){Promise.resolve(wgT.testDrillAlert()).then(function(r){toast(r&&r.notifEnabled===false?'通知权限未开，请点「通知权限设置」':'测试通知已发出，看通知栏')}).catch(function(e){toast('测试失败：'+(e&&e.message||e))})}
  else if('Notification' in window&&Notification.permission==='granted'){new Notification('⏱ 题单时段提醒 · 测试',{body:'看到这条说明网页通知是通的'});toast('测试通知已发出')}
  else{toast('⏱ 题单开始 · 测试提醒');drillAlertBeep()}
  return;
 }
 if(a==='drill-alert-webperm'){
  if(!('Notification' in window)){toast('当前浏览器不支持网页通知');return}
  Notification.requestPermission().then(function(p){toast(p==='granted'?'网页通知已开启':'没拿到网页通知权限')});return;
 }
 if(a==='drill-alert-notif'||a==='drill-alert-alarm'){
  var wgP=drillAlertWg(),fnP=a==='drill-alert-notif'?'openNotifSettings':'openAlarmSettings';
  if(wgP&&wgP[fnP]){Promise.resolve(wgP[fnP]()).catch(function(e){toast('打不开设置：'+(e&&e.message||e))})}
  else toast('仅 APK 支持');return;
 }
 if(a==='silver-ledger'){silverLedgerSheet();return}
 if(a==='energy-sheet'){energySheet();return}
 /* v260 使用时长与隐私 */
 if(a==='usage-sheet'){usageOpenSheet();return}
 if(a==='usage-toggle'){ST.usage.enabled=!ST.usage.enabled;ST.usage.overrides=ST.usage.overrides||{};ST.usage.dayOverride=ST.usage.dayOverride||{};save();usagePushPcConfig();if(ST.usage.enabled)setTimeout(collectDeviceUsage,300);usageOpenSheet();toast(ST.usage.enabled?'已开启本机时长采集（默认不进云）':'已关闭时长采集');return}
 if(a==='usage-sync-toggle'){ST.usage.syncSummary=!ST.usage.syncSummary;save();usageOpenSheet();toast(ST.usage.syncSummary?'已允许勾选设备上传分类分钟数（不含包名）':'已关闭分类汇总同步');return}
 if(a==='usage-upload-dev'){var ud=el.getAttribute('data-v');ST.usage.uploadDevices=Array.isArray(ST.usage.uploadDevices)?ST.usage.uploadDevices:['apk:tablet'];var ui2=ST.usage.uploadDevices.indexOf(ud);if(ui2>=0)ST.usage.uploadDevices.splice(ui2,1);else ST.usage.uploadDevices.push(ud);save();usageOpenSheet();toast(ST.usage.uploadDevices.length?'已更新上传设备（只传分类分钟数）':'已设为任何设备都不上传');return}
 if(a==='usage-open-settings'){var uw=usageWg();if(uw&&uw.openUsageSettings)uw.openUsageSettings().then(function(){}).catch(function(e){toast('打不开设置：'+(e&&e.message||e))});else toast('仅 APK 支持');return}
 if(a==='usage-check-perm'){usageOpenSheet();return}
 if(a==='usage-pick-sheet'||a==='usage-pick-refresh'){UI.usagePickFilter='all';UI.usagePickOpen={};UI.usagePickQ='';usageOpenPickSheet();return}
 if(a==='usage-pick-back'){usageOpenSheet();return}
 if(a==='usage-pick-sys'){UI.usagePickSys=!UI.usagePickSys;el.textContent=UI.usagePickSys?'隐藏系统应用':'显示系统应用';var ul2=document.getElementById('usage-pick-list');if(ul2)ul2.innerHTML=usagePickGroupsHTML();return}
 if(a==='usage-pick-pkg'){UI.usagePickPkg=!UI.usagePickPkg;el.textContent=UI.usagePickPkg?'隐藏包名':'显示包名';var ul3=document.getElementById('usage-pick-list');if(ul3)ul3.innerHTML=usagePickGroupsHTML();return}
 if(a==='usage-pick-filter'){UI.usagePickFilter=v;showSheet(usagePickHTML(),true);return}
 if(a==='usage-pick-fold'){UI.usagePickOpen=UI.usagePickOpen||{};UI.usagePickOpen[v]=!UI.usagePickOpen[v];var ul4=document.getElementById('usage-pick-list');if(ul4)ul4.innerHTML=usagePickGroupsHTML();return}
 if(a==='usage-allow-save'){var uta=document.getElementById('usage-allow-text');if(!uta)return;var uarr=uta.value.split(/[\n,，;；\s]+/).map(function(x){return x.trim().toLowerCase()}).filter(Boolean).filter(function(x){return !USAGE_BLOCKED.test(x)});if(usageWg())ST.usage.allow=uarr;else ST.usage.pcAllow=uarr;save();usagePushPcConfig();usageOpenSheet();toast('白名单已保存（'+uarr.length+' 项）');return}
 if(a==='usage-allow-reset'){if(usageWg())ST.usage.allow=USAGE_DEFAULT_ALLOW.slice();else ST.usage.pcAllow=USAGE_PC_DEFAULT_ALLOW.slice();save();usagePushPcConfig();usageOpenSheet();toast('已恢复默认白名单');return}
 if(a==='usage-clear'){confirmBox('清空本机所有使用时长记录？不会影响云同步数据。',function(){usageLocalSave({});ST.usageStats={};save();usageOpenSheet();toast('已清空本机时长记录')});return}
 /* v259 每日复盘 · AI 交接；v313 换 AI 接手向导 */
 if(a==='aiw-open'){if(UI.addMode==='daily'&&UI.drDraft){drSnapshot();drDraftSave(UI.drDate,UI.drDraft)}UI.addMode='aiw';UI.drDraft=null;renderAdd();return}
 if(a==='aiw-copy'){var ak=el.getAttribute('data-k');drCopy(aiwText(ak),'已复制'+(ak==='pack'?'交接包':(ak==='skill'?'skill 全文':'话术'))+'，贴给 AI');return}
 if(a==='daily-open'){if(UI.addMode==='daily'&&UI.drDraft){drSnapshot();drDraftSave(UI.drDate,UI.drDraft)}UI.addMode='daily';UI.drDraft=null;renderAdd();return}
 if(a==='daily-back'){if(UI.addMode==='daily'&&UI.drDraft){drSnapshot();drDraftSave(UI.drDate,UI.drDraft)}UI.addMode='paper';UI.drDraft=null;renderAdd();return}
 if(a==='daily-xc-add'){drSnapshot();UI.drDraft.xingce.push({module:'',total:null,correct:null,minutes:null,overtime:null});drDraftSave(UI.drDate,UI.drDraft);renderAdd();return}
 if(a==='daily-xc-del'){drSnapshot();var xi=parseInt(el.getAttribute('data-i'),10);UI.drDraft.xingce.splice(xi,1);if(!UI.drDraft.xingce.length)UI.drDraft.xingce.push({module:'',total:null,correct:null,minutes:null,overtime:null});drDraftSave(UI.drDate,UI.drDraft);renderAdd();return}
 if(a==='daily-save'){var o=drCollectForm(),at2=drTaskStats(UI.drDate);o.doneAuto=(o.done===at2.done&&o.total===at2.total);if(drSave(UI.drDate,o)){UI.drDraft=null;drDraftClear(UI.drDate);renderAdd();toast('已保存复盘 · 自动云同步')}return}
 if(a==='daily-done-refresh'||a==='daily-done-auto'){var at3=drTaskStats(UI.drDate);drSnapshot();UI.drDraft.done=at3.done;UI.drDraft.total=at3.total;UI.drDraft.doneAuto=true;drDraftSave(UI.drDate,UI.drDraft);renderAdd();toast('已按今日安排打勾读取：'+at3.done+' / '+at3.total+' 条');return}
 /* v316：按当天「开始专注」真实时长刷新并预填各项目用时 */
 if(a==='daily-focus-refresh'){drSnapshot();var fr=drFocusPrefill(UI.drDate,UI.drDraft,true);drDraftSave(UI.drDate,UI.drDraft);renderAdd();toast(fr.count?('已读取 '+fr.count+' 次专注 · 共 '+fr.total+' 分，预填 '+fr.touched+' 项用时（手改值保留）'):'这天还没有「开始专注」记录');return}
 if(a==='daily-pick'){if(UI.drDraft){drSnapshot();drDraftSave(UI.drDate,UI.drDraft)}UI.drDate=el.getAttribute('data-v');UI.drDraft=null;renderAdd();return}
 if(a==='daily-copy-pack'){drCopy(drHandoffPack(),'已复制话术+近7天复盘+导入错题/知识点，贴给任意 AI');return}
 if(a==='daily-skill-sheet'){showSheet('<h2>考公诊断与重排 · AI 话术</h2><div class="note blue" style="margin-bottom:10px">任何 AI 读了这段，都会按同一口径接手诊断与重排；配合「复制给 AI」的复盘数据一起贴过去即可。</div><div style="max-height:50vh;overflow:auto;white-space:pre-wrap;font-size:12px;line-height:1.7;border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--bg)">'+esc(AI_HANDOFF_SKILL)+'</div><div class="grid2" style="margin-top:10px"><button class="btn primary" data-act="daily-skill-copy">复制话术</button><button class="btn" data-act="daily-skill-dl">下载 .md</button></div><button class="btn wide" data-act="sheet-close" style="margin-top:8px">关闭</button>',true);return}
 if(a==='daily-skill-copy'){drCopy(AI_HANDOFF_SKILL,'话术已复制');return}
 if(a==='daily-skill-dl'){deliverBlob(new Blob([AI_HANDOFF_SKILL],{type:'text/markdown;charset=utf-8'}),'考公诊断与重排-AI话术.md').then(function(){toast('已导出话术 .md')}).catch(function(e){toast('导出失败：'+(e&&e.message||e))});return}
 if(a==='daily-import-sheet'){showSheet('<h2>粘贴 AI 录入复盘</h2><div class="note blue" style="margin-bottom:10px">把任意 AI 输出的 <b>json 代码块</b>（或整段交接包）贴进来，自动识别日期写入并云同步。支持一次录入多天。</div><textarea id="dr-import-text" style="min-height:190px" placeholder=\'{"schema":"kaogong-daily-review/v1","reviews":[{"date":"2026-12-25","wake":"11:45","done":1,"total":6,"note":"..."}]}\'></textarea><button class="btn primary wide" data-act="daily-import-apply" style="margin-top:10px">解析并入库</button><button class="btn wide" data-act="sheet-close" style="margin-top:6px">取消</button>',true);return}
 if(a==='daily-import-apply'){var res=drParseImport((document.getElementById('dr-import-text')||{}).value);if(!res.ok){toast(res.err);return}res.items.forEach(function(it){drSave(it.date,it)});hideSheet();UI.drDraft=null;renderAdd();toast('已录入 '+res.items.length+' 天复盘'+(res.bad?'（跳过 '+res.bad+' 条非法日期）':''));return}
 /* v295：题单预填 + 申论批改文本粘贴解析 */
 if(a==='daily-prefill-drills'){
  var pf=drPrefillFromDrills(UI.drDate);drSnapshot();var d=UI.drDraft;
  pf.xingce.forEach(function(nx){
   var row=null;for(var xi=0;xi<d.xingce.length;xi++)if(d.xingce[xi].module===nx.module){row=d.xingce[xi];break}
   if(!row){row={module:nx.module,total:null,correct:null,minutes:null,overtime:null};d.xingce.push(row)}
   ['total','correct','minutes','overtime'].forEach(function(k){if(row[k]==null&&nx[k]!=null)row[k]=nx[k]});
  });
  d.xingce=d.xingce.filter(function(y){return y.module||y.total!=null||y.correct!=null});
  if(pf.politics)['total','correct','minutes','pitfalls'].forEach(function(k){if((d.politics[k]==null||d.politics[k]==='')&&pf.politics[k]!=null&&pf.politics[k]!=='')d.politics[k]=pf.politics[k]});
  if(pf.shenlun){
   if(pf.shenlun.type&&!d.shenlun.type)d.shenlun.type=pf.shenlun.type;
   if(pf.shenlun.correct!=null&&d.shenlun.score==null)d.shenlun.score=pf.shenlun.correct;
   if(pf.shenlun.total!=null&&d.shenlun.full==null)d.shenlun.full=pf.shenlun.total;
   if(pf.shenlun.minutes!=null&&d.shenlun.minutes==null)d.shenlun.minutes=pf.shenlun.minutes;
  }
  var fm=drFocusPrefill(UI.drDate,d);
  drDraftSave(UI.drDate,d);renderAdd();
  toast((pf.count?('已按今日题单预填 '+pf.count+' 条交卷'+(pf.note?'：'+pf.note:'')):'这天还没有已交的题单')+(fm.count?'；已按 '+fm.count+' 次专注带入真实时长 '+fm.total+' 分':'（用时按题单限时）')+'，手填值保留');
  return;
 }
 if(a==='daily-sl-paste'){
  showSheet('<h2>📋 粘贴申论批改评分</h2><div class="note blue" style="margin-bottom:10px">把小程序的批改结果整段复制进来，自动拆出<b>预计得分/满分 + 题型 + 遗漏要点</b>填入表单；六项评分已取消，不再填。</div><textarea id="dr-sl-paste-text" style="min-height:170px" placeholder="例：预计得分 12/20（归纳概括）\n问题与改进建议：漏设立社区基金、红色力量…"></textarea><div class="row" style="gap:6px;margin-top:8px"><button class="btn sm grow" data-act="daily-sl-paste-demo">填入示例试试</button><button class="btn sm" data-act="sheet-close">取消</button></div><button class="btn primary wide" data-act="daily-sl-parse" style="margin-top:8px">解析并填入复盘</button>',true);return;
 }
 if(a==='daily-sl-paste-demo'){
  var demo='综尚所申批改 12/20（归纳概括）\n问题与改进建议：遗漏核心做法：设立社区基金、吸纳红色力量、搭建需求资源对接平台；结构问题：管理/主体/效益/项目交叉重复；语言问题：错别字「社巴」。';
  var pta=document.getElementById('dr-sl-paste-text');if(pta)pta.value=demo;toast('已填入示例，点「解析并填入复盘」试试');return;
 }
 if(a==='daily-sl-parse'){
  var pr=drParseShenlunScore((document.getElementById('dr-sl-paste-text')||{}).value);
  if(!pr.ok){toast(pr.err||'没认出得分/满分或题型，请检查文本');return}
  var sd=pr.data;drSnapshot();var dst=UI.drDraft.shenlun;
  if(sd.score!=null)dst.score=sd.score;
  if(sd.full!=null)dst.full=sd.full;
  if(sd.type)dst.type=sd.type;
  if(sd.misses)dst.misses=(dst.misses?dst.misses+'\n':'')+sd.misses;
  drDraftSave(UI.drDate,UI.drDraft);hideSheet();renderAdd();
  toast('已填入'+(sd.score!=null?' 得分 '+sd.score+(sd.full!=null?'/'+sd.full:''):'')+(sd.type?' · '+sd.type:'')+(sd.misses?'＋遗漏要点':'')+(sd.score==null&&!sd.type&&!sd.misses?'：没识别到内容，可手填':''));
  return;
 }

 if(!guardViewEdit(a))return;
 if(a==='go-game'){go('game');return}
 if(a==='me-settings-toggle'){UI.meSettingsOpen=!UI.meSettingsOpen;renderMe();return}
 if(a==='me-guide-toggle'){UI.meGuideOpen=!UI.meGuideOpen;renderMe();return}
 if(a==='me-guide-edit'){UI.meGuideEdit=!UI.meGuideEdit;UI.meGuideOpen=true;renderMe();return}
 if(a==='me-guide-save'){var ta=document.getElementById('guide-custom');ST.guideText=ta?ta.value:'';save();UI.meGuideEdit=false;UI.meGuideOpen=true;renderMe();toast('清单已保存，会随备份同步');return}
 if(a==='me-guide-reset'){confirmBox('恢复成默认清单？你编辑的版本会被覆盖。',function(){ST.guideText='';save();UI.meGuideEdit=false;UI.meGuideOpen=true;renderMe();toast('已恢复默认清单')});return}
 if(a==='sync-toggle'){if(!window.SYNC||!SYNC.available)return toast('当前环境未配置云同步');if(SYNC.enabled){SYNC.autoOff();toast('已关闭自动同步')}else{SYNC.autoOn();toast('已开启自动同步');SYNC.pull(false).catch(function(){})}renderMe();return}
 if(a==='sync-push'){if(!window.SYNC||!SYNC.available)return toast('当前环境未配置云同步');toast('正在上传…');SYNC.push('手动').then(function(){toast('已上传到云端');renderMe()}).catch(function(e){toast('上传失败：'+(e.message||e))});return}
 if(a==='sync-pull'){if(!window.SYNC||!SYNC.available)return toast('当前环境未配置云同步');toast('正在拉取…');SYNC.pull(true).then(function(r){toast(r&&r.changed?'已拉取最新数据':'云端没有更新');renderMe()}).catch(function(e){toast('拉取失败：'+(e.message||e))});return}
 if(a==='kindle-sync-now'){
  if(!window.KINDLE_DISPLAY||typeof KINDLE_DISPLAY.push!=='function')return toast('今日安排同步模块未加载，请稍后重试');
  toast('正在同步至 Kindle…');
  KINDLE_DISPLAY.push(true).then(function(ok){
   toast(ok?'已同步至 Kindle，Kindle 点「同步工作台」即可看到':('Kindle 同步未成功：'+(KINDLE_DISPLAY.lastError||'请稍后重试')+'（如提示无云同步配置，请打开手机原生 App）'));
   renderMe();
  }).catch(function(e){toast('同步失败：'+(e.message||e))});
  return;
 }
 if(a==='gm-road-toggle'){UI.gmRoadOpen=!UI.gmRoadOpen;if(UI.tab==='me')renderMe();else renderGame();return}
 if(a==='undo-restore'){undoRestore(id);return}
 if(a==='undo-clear'){confirmBox('清空所有撤销记录？已删的项目不会再留在记录里。',function(){undoClear()});return}
 if(a==='gm-exchange'){gmExchange(el.getAttribute('data-id'));return}
 if(a==='gm-led-share'){try{window.Capacitor.Plugins.WatchGuard.shareFineCard().then(function(){toast('已调起罚单卡片')}).catch(function(e){toast('失败：'+(e&&e.message||e))})}catch(e){toast('需 APK 环境')};return}
 if(a==='gm-led-reset'){
  if(!confirm('恢复干净账本？银两重置为 1000，清空所有罚单流水、值守记录、停售状态和免罚券。此操作不可撤销，会自动云同步到另一台设备。'))return;
  /* v218：两端通用——银两真源 ST.game.silver 直接重置，罚单/事件/券全清，save() 触发云同步 */
  function cleanLedger(){
   var g=ST.game||{};
   g.silver=1000;g.ledgerDeduct=0;g.totalFine=0;
   g.guardFines=[];g.guardEvents=[];g.guardBannedDate='';
   g.props={fine:0,time:0};
   save();
  }
  /* APK 端先清 Java 账本（否则 totalDeduct 会把银两重新扣回去），网页/电脑端直接清 ST */
  var WG=(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WatchGuard)||null;
  if(WG&&WG.resetLedger){
   try{WG.resetLedger().then(function(){cleanLedger();refreshGameLedger();renderMe();toast('账本已恢复干净（已云同步）')}).catch(function(e){toast('失败：'+(e&&e.message||e))})}
   catch(e){cleanLedger();refreshGameLedger();renderMe();toast('账本已恢复干净（已云同步）')}
  }else{
   cleanLedger();renderPcGuardLedger();if(typeof renderMe==='function')renderMe();toast('账本已恢复干净（已云同步）');
  }
  return}
 if(a==='ent-toggle'){var e=entState();e.enabled=!e.enabled;save();renderGame();toast(e.enabled?'已开启娱乐券按时长自动扣':'已关闭自动扣（旧版赎票仍可用）');return}
 if(a==='ent-buy'){entBuy(el.getAttribute('data-id'));return}
 if(a==='ent-refund'){entRefund(el.getAttribute('data-id'));return}
 if(a==='ent-range'){var e=entState();e.debtRange=el.getAttribute('data-id');save();renderGame();return}
 if(a==='ent-reconcile'){entReconcile(entState().debtRange||'all');return}
 if(a==='ent-reconcile-one'){entReconcile(entState().debtRange||'all',el.getAttribute('data-id'));return}
 if(a==='gm-buy'){try{window.Capacitor.Plugins.WatchGuard.buyTicket({type:el.getAttribute('data-id')}).then(function(r){toast(r&&r.ok?'赎票成功，开始计时':((r&&r.msg)||'赎票失败'));refreshGameLedger()}).catch(function(e){toast('失败：'+(e&&e.message||e))})}catch(e){toast('需 APK 环境')};return}
 if(a==='gm-ticket-return'){try{window.Capacitor.Plugins.WatchGuard.openSpotCapture({slot:'ticket'}).then(function(){toast('已打开归位打卡')}).catch(function(e){toast('失败：'+(e&&e.message||e))})}catch(e){toast('需 APK 环境')};return}
 if(a==='go-guard'){
  /* 合成版：APK 里跳到同目录的 guard.html，记下来源页签供返回；网页版提示去装 APK */
  if(window.Capacitor&&window.Capacitor.Plugins){try{localStorage.setItem('kg_guard_from',UI.tab||'me')}catch(e){};location.href='guard.html'}
  else{showSheet('<h2>强制值守在 APP 里</h2><div class="note" style="line-height:1.8">强制值守（到点自启、摄像头识别、到位打卡、罚单）需要安卓 APP 的系统权限，网页版用不了。请装「考公值守」APP，在「备考成长 → 强制值守」里打开。</div><button class="btn wide" data-act="sheet-close">知道了</button>')}
  return;
 }
 if(a==='game-help'){showSheet('<h2>备考成长 · 规则</h2><div class="note" style="margin-bottom:10px;line-height:1.9">'
  +'<b>赚经验/银两：</b>工作台任务打卡即可，按每条任务的预计分钟（est）自动算，不用手填。基础每1分钟=1XP+0.6两；申论×1.5、数量×1.3、资料/判断×1.2、言语×1.0、常识×0.9；网课×0.9、背诵×0.8。<br>'
  +'<b>等级加成：</b>经验攒够升级，等级越高任务银两收益越高（Lv.3 ×1.1 起，最高 ×2.6）——升级换的不只是称号，是真金白银。<br>'
  +'<b>等级与称号：</b>等级从 Lv.1 一级一级升到 Lv.21，每级都要升、不跳级；称号只有 6 个，在 Lv.1/3/6/10/15/21 才换：备考新人→勤学书生→刷题能手→笔试达人→面试准将→上岸状元。所以「距下一称号还差 N 级」说的是换称号，不是跳级。每升一级所需经验：Lv1→2 要 100，之后每级 ×1.25 取整，满级累计约 34224 XP。<br>'
  +'<b>每日打卡：</b>当天首次打卡+10XP+5两；全部任务打完+30XP+20两；连签3/7/14/21天各有额外奖励（漏一天次日补上不断链）。<br>'
  +'<b>经验兑换：</b>经验能换「免罚券」（120XP，抵 APK 下一次罚单）和「加时券」（80XP，放风票+10分钟）。券和备考账本、值守罚单是同一份，不用手动传。<br>'
  +'<b>娱乐券按时长自动扣：</b>先用银两买券（刷手机 30分/20两、看剧 45分/35两、打游戏 30分/25两），开启本机时长采集后按分类分钟自动扣：短剧/社区/聊天→刷手机，视频→看剧，游戏→打游戏；学习/音乐/阅读不扣。提前收工按剩余 '+Math.round((Number(entState().refundRate)||ENT_REFUND_RATE)*100)+'% 退银两；没买券只记账不扣钱；余额用完宽限 3 分，之后每超 5 分扣 10 两，当日累计超 15 分只停售该类券。旧账差值默认次日生效，可单类平账，不必一次扣空账房。包名和窗口标题永远不进云。<br>'
  +'<b>诚实边界：</b>这些数字都存在你手机本地，能手动改；约束力来自"看得见的成长"+监督人看凭据，不靠数字本身。</div><button class="btn wide" data-act="sheet-close">知道了</button>');return}
 if(a==='stage-mod-toggle'){UI.stageModOpen=!UI.stageModOpen;renderWork();return}
 if(a==='goal-toggle'){UI.goalOpen=!UI.goalOpen;renderWork();return}
 if(a==='print-toggle-open'){UI.printOpen=!UI.printOpen;renderWork();return}
 if(a==='print-toggle'){ST.printDone=ST.printDone||{};var pid=el.getAttribute('data-id');if(ST.printDone[pid])delete ST.printDone[pid];else ST.printDone[pid]=true;save();renderWork();return}
 if(a==='print-dir'){showSheet('<h2>打印文件在哪找</h2><div class="note blue" style="margin-bottom:10px;">打印是在电脑上做，APP 负责提醒。文件已下载到电脑这个目录：</div><div class="field"><label>本地目录（复制去资源管理器）</label><textarea id="pd-path" readonly rows="3" style="font-size:11px">'+esc(PRINT_DIR)+'</textarea></div><button class="btn wide" data-act="print-copy">复制路径</button><div class="tiny muted" style="margin-top:10px">网盘原件：夸克网盘 › 我的网盘 › 2027陕西省考-一键下载（42 PDF）；完整路径见电脑 <code>网盘下载清单.txt</code>。</div><button class="btn wide" data-act="sheet-close" style="margin-top:8px">关闭</button>');return}
 if(a==='print-copy'){var ta=document.getElementById('pd-path');if(ta){ta.select();try{document.execCommand('copy');toast('路径已复制')}catch(e){toast('请长按选择复制')}}return}
 if(a==='overflow-toggle'){UI.overflowOpen=!UI.overflowOpen;renderWork();return}
 if(a==='overdue-sheet'){overdueSheet();return}
 if(a==='rolled-sheet'){rolledSheet();return}
 else if(a==='rolled-restore'){
  if(restoreRolled(el.getAttribute('data-id'))){hideSheet();rolledSheet()}
  return;
 }
 else if(a==='rolled-restore-all'){
  confirmBox('把列出的任务全部还原到原定日期？已打卡的不受影响。',function(){restoreRolled(null,true);hideSheet()});
  return;
 }
 else if(a==='overdue-viewday'){viewSet(v);hideSheet();renderWork();return}
 else if(a==='overdue-goday'){
  if(moveOverdueTo(el.getAttribute('data-id'),today())){save();overdueSheet();renderWork();toast('已改到今天')}
  return;
 }
else if(a==='overdue-all'){
 var t=today(),n=0;overdueTasks().forEach(function(x){if(moveOverdueTo(x.id,t))n++});
 save();hideSheet();renderWork();toast('已把 '+n+' 项改到今天');return;
}
else if(a==='overdue-unarchive'){
 ST.overdueArchived=null;save();hideSheet();renderWork();toast('已恢复逾期提醒');return;
}
 if(a==='view-shift'){viewShift(parseInt(v,10)||0);renderWork();return}
 else if(a==='view-today'){viewSet(today());hideSheet();renderWork();return}
 else if(a==='view-cal'){viewCalSheet();return}
 else if(a==='view-quick'){viewSet(addDays(viewDay(),parseInt(v,10)||0));renderWork();return}
 else if(a==='view-date-apply'){
  var dv=document.getElementById('vd-date')?document.getElementById('vd-date').value:'';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(dv)){toast('请先选一个日期');return}
  viewSet(dv);hideSheet();renderWork();toast('正在查看 '+cnDate(viewDay()));return
 }
 if(a==='search-clear'){var sc=el.getAttribute('data-scope');if(sc==='mistake')UI.searchMistake='';else UI.searchNote='';render();return}
 if(a==='sb-toggle'){toggleSidebar();return}
 else if(a==='sb-tab'){go(el.getAttribute('data-tab'));return}
 else if(a==='sb-jump'){
  var sm=el.getAttribute('data-m');
  if(UI.tab!=='work'){go('work')}
  var sjm=document.getElementById('wmod-'+sm);if(sjm)setTimeout(function(){sjm.scrollIntoView({behavior:'smooth',block:'start'})},30);
  UI.sbCur=sm;sbPushRecent('mod',sm);renderSidebar();
  document.querySelectorAll('#sidebar .sb-item[data-m]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-m')===sm)});
  if(window.innerWidth<=820)toggleSidebar(false);
  return;
 }
 else if(a==='sb-new'){sbNewSheet();return}
 else if(a==='sb-quick'){
  if(v==='paper'){hideSheet();go('add')}
  else if(v==='mistake'){hideSheet();go('mistakes');mistakeForm(null)}
  else if(v==='note'){hideSheet();go('notes');noteForm(null,null)}
  else if(v==='countdown'){hideSheet();go('work');UI.editCountdown=null;countdownSheet()}
  else if(v==='plan'){hideSheet();go('work');planSheet()}
  else if(v==='fixed'){hideSheet();go('work');scheduleSheet()}
  return;
 }
 else if(a==='work-jump'){
  var jm=document.getElementById('wmod-'+el.getAttribute('data-m'));if(jm)jm.scrollIntoView({behavior:'smooth',block:'start'});
  document.querySelectorAll('#worknav .wnchip[data-m]').forEach(function(b){b.classList.toggle('on',b===el)});
  return;
 }
 else if(a==='work-order-sheet'){workOrderSheet();return}
 else if(a==='work-order-move'){
  var ord=workOrder(),mid=el.getAttribute('data-m'),ix=ord.indexOf(mid),dir=parseInt(v,10),j=ix+dir;
  if(ix<0||j<0||j>=ord.length)return;
  ord.splice(j,0,ord.splice(ix,1)[0]);ST.workOrder=ord;save();renderWork();renderSidebar();workOrderSheet();toast('顺序已保存');return;
 }
 else if(a==='work-order-reset'){
  ST.workOrder=WORK_MODS.map(function(m){return m.id});save();renderWork();renderSidebar();workOrderSheet();toast('已恢复默认顺序');return;
 }
 else if(a==='iv-close'){closeImgViewer();return}
 else if(a==='iv-mode'){ivSetMode(v);return}
 else if(a==='iv-zoom'){ivSetZoom(IV.z*(v==='in'?1.3:1/1.3));return}
 else if(a==='iv-rotate'){ivLandscape();return}
 else if(a==='toggle-task'){toggleDone(today(),el.getAttribute('data-k'));renderWork()}
 else if(a==='part-sheet'){
  var pk=el.getAttribute('data-k'),plabel=el.getAttribute('data-label')||'这项任务',pp=partOf(today(),pk);
  showSheet('<h2>部分完成</h2><div class="note" style="margin-bottom:10px">'+esc(plabel)+'<br>当前 '+(pp||0)+'%。填完成比例后按折算计入今日完成率。</div><div class="days">'+[25,50,75,100].map(function(x){return '<button class="daychip '+(pp===x?'on':'')+'" data-act="part-set" data-k="'+esc(pk)+'" data-v="'+x+'">'+x+'%</button>'}).join('')+'</div><div class="field" style="margin-top:10px"><label>自定义比例（0–100）</label><input id="part-val" type="number" min="0" max="100" value="'+(pp||0)+'"></div><button class="btn primary wide" data-act="part-custom" data-k="'+esc(pk)+'">保存比例</button><button class="btn wide" data-act="part-clear" data-k="'+esc(pk)+'">清空完成状态</button>');
 }
 else if(a==='part-set'){setPart(today(),el.getAttribute('data-k'),parseInt(v,10));hideSheet();renderWork();toast('已记录 '+v+'% 完成')}
 else if(a==='part-custom'){var pv=parseInt(document.getElementById('part-val').value,10);if(isNaN(pv)||pv<0||pv>100){toast('填 0–100 的数字');return}setPart(today(),el.getAttribute('data-k'),pv);hideSheet();renderWork();toast('已记录 '+pv+'% 完成')}
 else if(a==='part-clear'){setPart(today(),el.getAttribute('data-k'),0);hideSheet();renderWork();toast('已清空')}
 else if(a==='week-roll'){confirmBox('把本周所有未完成的清单/计划任务顺延到今天？已完成的不动。',function(){var t=today(),ws=addDays(t,-((weekday(t)+6)%7)),n=0;ST.tasks.forEach(function(x){if(x.date>=ws&&x.date<=t&&!isDone(x.date,'t'+x.id)){x.rollFrom=x.rollFrom||x.date;x.rolled=(x.rolled||0)+1;x.date=t;n++}});save();renderWork();toast('已顺延 '+n+' 项')})}
 else if(a==='plan-sheet'){planSheet()}
 else if(a==='plan-focus'){
  UI.planFocus=UI.planFocus||[];var ix=UI.planFocus.indexOf(v);if(ix>=0)UI.planFocus.splice(ix,1);else UI.planFocus.push(v);
  document.querySelectorAll('[data-act="plan-focus"]').forEach(function(bt){
   var k=bt.getAttribute('data-v'),oi=UI.planFocus.indexOf(k),nm=bt.getAttribute('data-name')||bt.textContent.replace(/^\d+\s*/,'').trim();
   bt.setAttribute('data-name',nm);bt.classList.toggle('on',oi>=0);bt.innerHTML=(oi>=0?'<b>'+(oi+1)+'</b> ':'')+esc(nm);
  });
  var tip=document.getElementById('plan-focus-tip');if(tip)tip.textContent=UI.planFocus.length?'当前顺序：'+UI.planFocus.map(function(k){return (XC.find(function(m){return m.key===k})||{}).name||k}).join(' → '):'按点选先后决定优先级，排课时重点模块出现更频繁';
 }
 else if(a==='plan-reviewday'){UI.planReviewWd=parseInt(v,10);document.querySelectorAll('[data-act="plan-reviewday"]').forEach(function(b){b.classList.toggle('on',(parseInt(b.getAttribute('data-v'),10))===UI.planReviewWd)})}
 else if(a==='weekly-focus-sheet'){weeklyFocusSheet()}
 else if(a==='wf-week-change'){if(window._wfRender)window._wfRender()}
 else if(a==='wf-toggle'){wfToggle(v)}
 else if(a==='wf-save'){wfSave()}
 else if(a==='wf-clear'){var wk=document.getElementById('wf-week');if(wk&&ST.weekFocus)delete ST.weekFocus[wk.value];save();weeklyFocusSheet();toast('已清除，改回全局重点')}
 else if(a==='weekly-review'){weeklyReviewSheet()}
 else if(a==='wr-toggle'){wrToggle(v)}
 else if(a==='wr-save'){wrSave()}
 else if(a==='plan-band'){UI.planBand=v;document.querySelectorAll('[data-act="plan-band"]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-v')===v)})}
 else if(a==='plan-replace'){UI.planReplace=(v==='1');document.querySelectorAll('[data-act="plan-replace"]').forEach(function(b){b.classList.toggle('on',(b.getAttribute('data-v')==='1')===UI.planReplace)})}
 else if(a==='batch-clean-sheet'){batchCleanSheet()}
 else if(a==='clean-pick'){UI.cleanSel=UI.cleanSel||{};UI.cleanSel[id]=!UI.cleanSel[id];batchCleanSheet()}
 else if(a==='clean-sel-all'){UI.cleanSel={};ST.tasks.forEach(function(x){UI.cleanSel[x.id]=true});batchCleanSheet()}
 else if(a==='clean-sel-none'){UI.cleanSel={};batchCleanSheet()}
 else if(a==='clean-invert'){UI.cleanSel=UI.cleanSel||{};ST.tasks.forEach(function(x){UI.cleanSel[x.id]=!UI.cleanSel[x.id]});batchCleanSheet()}
 else if(a==='clean-group-del'){var gk=el.getAttribute('data-g'),grp=taskGroupedBySource().find(function(g){return g.key===gk});confirmBox('删除「'+(gk||'该组')+'」整组 '+((grp&&grp.list.length)||0)+' 项任务？打卡记录一起移除，不可恢复。',function(){var delG=ST.tasks.filter(function(x){return taskSourceKey(x)!==gk?false:true});if(delG.length)undoPush('删整组任务（'+delG.length+'项）','task',delG);ST.tasks=ST.tasks.filter(function(x){return taskSourceKey(x)!==gk});UI.cleanSel={};save();batchCleanSheet();toast('已删除 '+((grp&&grp.list.length)||0)+' 项')})}
 else if(a==='clean-apply'){var ids=Object.keys(UI.cleanSel||{}).filter(function(k){return UI.cleanSel[k]});if(!ids.length){toast('还没勾选任务');return}confirmBox('删除选中的 '+ids.length+' 项任务？打卡记录一起移除，不可恢复。',function(){ST.tasks=ST.tasks.filter(function(x){return ids.indexOf(x.id)<0});UI.cleanSel={};save();hideSheet();renderWork();toast('已删除 '+ids.length+' 项')})}
 else if(a==='plan-generate'){
  var target=document.getElementById('pl-target').value;
  if(!target||target<=today()){toast('目标日期要晚于今天');return}
  var bd=UI.planBand||'standard',exam=document.getElementById('pl-exam').value,w=wholeExam(exam);
  var rvSel=document.querySelector('[data-act="plan-reviewday"].on'),reviewWd=UI.planReviewWd!=null?UI.planReviewWd:parseInt(rvSel&&rvSel.getAttribute('data-v'),10)||0;
  ST.settings=ST.settings||{};ST.settings.reviewWeekday=reviewWd;
  var slEl=document.getElementById('pl-shenlun');
  var cfg={exam:exam,target:target,base:document.getElementById('pl-base').value,dailyBand:bd,dailyMin:planBand(bd).mid,shenlun:slEl?slEl.checked:false,focus:(UI.planFocus||[]).slice(),reviewWeekday:reviewWd,replaceOld:UI.planReplace!==false};
  if(kindHasTables()){var ms=activeSubjects().filter(function(s){return s.name===exam})[0];cfg.subjectKey=ms?ms.key:exam}
  if(w){
   function pv(id){var el=document.getElementById(id);return el?num(el.value):0}
   var sm={xingce:pv('pl-xingce'),common:pv('pl-common'),shenlun:pv('pl-shenlun')};
   if(sm.xingce+sm.common+sm.shenlun<=0){toast('至少给一科填大于 0 的分钟数');return}
   cfg.subMinutes=sm;cfg.dailyBand=null;cfg.dailyMin=sm.xingce+sm.common+sm.shenlun;
  }
  var pl=planBuild(cfg);hideSheet();UI.planFocus=[];UI.planReviewWd=null;renderWork();toast('已生成 '+ST.tasks.filter(function(x){return x.planId===pl.id}).length+' 项计划任务 · '+pl.milestones.length+' 个里程碑'+(cfg.replaceOld===false?'（旧任务已保留）':''));
 }
 else if(a==='plan-method-reset'){
  var mp={'pl-xingce':180,'pl-common':60,'pl-shenlun':90};
  Object.keys(mp).forEach(function(id){var el=document.getElementById(id);if(el)el.value=mp[id]});
  var tp=document.getElementById('pl-total-tip');if(tp)tp.textContent='合计 330 分钟 / 天（约 5.5 小时）· 目标总量 行测 450h + 常识时政 200h + 申论 250h';
  toast('已恢复方法论配比 180 / 60 / 90');
 }
 else if(a==='plan-methods'){UI.methods=!UI.methods;renderWork()}
 else if(a==='method-edit'){var edk=el.getAttribute('data-k');showSheet('<h2>编辑 · '+esc(methodName(edk))+'</h2><div class="note" style="margin-bottom:10px;">改完只影响你自己，别的模块不变。</div><div class="field"><label>方法内容</label><textarea id="me-text" style="min-height:150px">'+esc(methodText(edk))+'</textarea></div><button class="btn primary wide" data-act="method-save" data-k="'+esc(edk)+'">保存</button><button class="btn wide" data-act="sheet-close">取消</button>')}
 else if(a==='method-save'){var mk=el.getAttribute('data-k'),mt=document.getElementById('me-text').value.trim();ST.methods=ST.methods||{};if(mt)ST.methods[mk]=mt;else delete ST.methods[mk];save();hideSheet();renderWork();toast('方法已更新')}
 else if(a==='method-reset'){confirmBox('把 6 条方法都恢复成默认内容？你的修改会丢失',function(){ST.methods={};save();renderWork();toast('已恢复默认')})}
 else if(a==='plan-day-fold'){UI.planDay=UI.planDay||{};UI.planDay[v]=!UI.planDay[v];renderWork()}
 else if(a==='plan-ms-sheet'){planMilestoneSheet()}
 else if(a==='plan-save-goal'){planSaveGoal(parseInt(el.getAttribute('data-i'),10)||0)}
 else if(a==='plan-resync'){planResync()}
 else if(a==='plan-del'){confirmBox('删除整套备考计划？已生成的任务会一起移除，手动任务和打卡记录不受影响。',function(){var pid=ST.studyPlan&&ST.studyPlan.id;var delTasks=ST.tasks.filter(function(x){return x.planId!==pid});if(delTasks.length)undoPush('删整套计划（'+delTasks.length+'任务）','task',delTasks);ST.tasks=ST.tasks.filter(function(x){return x.planId!==pid});ST.studyPlan=null;save();renderWork();toast('计划已删除')})}
 else if(a==='del-task'){var d=ST.tasks.find(function(x){return x.id===id});if(d)undoPush('删任务「'+String(d.text||'').slice(0,12)+'」','task',[d]);ST.tasks=ST.tasks.filter(function(x){return x.id!==id});save();renderWork()}
 else if(a==='import-sheet'){importSheet()}
 else if(a==='save-import-tasks'){var it=collectList();if(!it.length){toast('没有任务');return}addTasks(it)}
 else if(a==='manual-task-sheet'){showSheet('<h2>添加今日任务</h2><div class="field"><label>任务内容</label><input id="mt-text" placeholder="如：整理资料分析公式"></div><button class="btn primary wide" data-act="save-manual-task">添加</button>')}
 else if(a==='save-manual-task'){var tx=document.getElementById('mt-text').value.trim();if(!tx){toast('请填内容');return}ST.tasks.push({id:uid(),text:tx,date:today(),done:false,noSchedule:true,createdAt:Date.now()});save();hideSheet();renderWork();toast('已添加（随手记，不占时间轴）')}
 else if(a==='task-schedule'){var ts=ST.tasks.find(function(x){return x.id===id});if(ts){ts.noSchedule=!ts.noSchedule;save();renderWork();toast(ts.noSchedule?'已移出时间轴，只在今日任务显示':'已排进今日安排时间轴')}}
 else if(a==='task-focus'){taskFocusSheet(el.getAttribute('data-key'),el.getAttribute('data-est'),el.getAttribute('data-label')||'');return}
 else if(a==='task-prep'){taskPrepSheet(el.getAttribute('data-k'),el.getAttribute('data-label')||'');return}
 else if(a==='open-course'){
  var L=window.KG_COURSE_LINKS,code=el.getAttribute('data-code'),c=L&&L.all[code],lno=el.getAttribute('data-lesson');
  if(!c)return toast('没找到这门课的开课链接');
  var ru=(L&&L.roomUrl&&lno)?L.roomUrl(code,lno):null, url=ru||c.url;
  try{window.open(url,'_blank','noopener,noreferrer')}catch(e){location.href=url}
  toast(ru?('已打开第'+lno+'讲：'+c.name):('已打开课程：'+c.name+(c.note?'（'+c.note+'）':'')));
  return;
 }
 else if(a==='focus-sheet'){focusSheet();return}
 else if(a==='focus-sheet'){focusSheet();return}
 else if(a==='focus-mode'){
  UI.focusDraft=UI.focusDraft||{mode:'up',min:25};UI.focusDraft.mode=v;focusSheet();return;
 }
 else if(a==='focus-min'){
  UI.focusDraft=UI.focusDraft||{mode:'up',min:25};UI.focusDraft.min=num(v)||25;
  var ci=document.getElementById('f-custom-min');if(ci)ci.value='';   // 选了预设就清掉自定义输入
  UI.focusDraft.customMin='';                                         // 同步清 draft，重绘不会复活自定义值
  Array.prototype.forEach.call(document.querySelectorAll('#sheet [data-act="focus-min"]'),function(b){b.classList.toggle('on',b.getAttribute('data-v')===v)});return;
 }
 else if(a==='focus-go'){focusGo();return}
 else if(a==='focus-pause'){focusPause();return}
 else if(a==='focus-lap'){focusLap();return}
 else if(a==='focus-lap-del'){focusLapDel(el.getAttribute('data-no'));return}
 else if(a==='focus-lap-review'){focusLapReviewSheet();return}
 else if(a==='focus-detail'){if(UI.fhSuppressClick)return;focusDetailSheet();return}
 else if(a==='fh-fold'){
  UI.fhMini=!UI.fhMini;var hud=document.getElementById('focushud');
  if(hud){hud.classList.toggle('mini',!!UI.fhMini);var fb=hud.querySelector('.fh-fold');if(fb)fb.textContent=UI.fhMini?'▢':'—'}
  return;
 }
 /* v224：HUD 上可选开启摄像头监督（不再随开始计时自动开） */
 else if(a==='fh-cam'){
  showSheet('<h2>📷 摄像头监督</h2><div class="note" style="margin:10px 0">这是<b>可选</b>的：电脑端已经在盯着时，手机可以不开。开启后画面只在本地分析、不上传不存储；可以添加「临时离席」、缩小成小窗，闭一下眼/侧身拿书都不会再乱判。</div><div class="note blue" style="margin-bottom:10px;">判定已放宽：瞌睡需连续闭眼约 5 秒、离席需连续丢失约 5 秒才记，翻书拿东西不算。</div><button class="btn primary wide" data-act="fh-cam-go" style="margin-bottom:8px">开启摄像头监督</button><button class="btn wide" data-act="sheet-close">先不开</button>');
  return;
 }
 else if(a==='fh-cam-go'){
  try{
   window.Capacitor.Plugins.WatchGuard.openCameraWatch().then(function(){hideSheet();toast('摄像头监督已开启，可缩小成小窗')}).catch(function(e){toast('开启失败：'+((e&&e.message)||'请检查相机权限'))});
  }catch(e){toast('需 APK 环境')}
  return;
 }
 else if(a==='focus-finish'){focusFinish();return}
 else if(a==='focus-commit'){focusCommit(v);return}
 else if(a==='focus-stats'){focusStatsSheet();return}
 else if(a==='focus-tab'){UI.focusStatTab=v;focusStatsSheet();return}
 else if(a==='focus-range'){
  var step=parseInt(v,10)||1;
  if(UI.focusStatTab==='week')UI.focusWeekOff=(UI.focusWeekOff||0)+step;
  else if(UI.focusStatTab==='month')UI.focusMonthOff=(UI.focusMonthOff||0)+step;
  focusStatsRender();return;
 }
 else if(a==='focus-habit'){
  var hd=el.getAttribute('data-d'),arr=ST.focusHabitLog[hd]=ST.focusHabitLog[hd]||[],ix=arr.indexOf(id);
  if(ix>=0)arr.splice(ix,1);else arr.push(id);save();
  if(document.getElementById('focusstat'))focusStatsRender();else renderWork();return;
 }
 else if(a==='focus-habit-manage'){focusHabitManageSheet();return}
 else if(a==='focus-habit-add'){
  showSheet('<h2>加一个习惯</h2><div class="field"><label>习惯名称</label><input id="fh-name" placeholder="如：复盘一道错题"></div><button class="btn primary wide" data-act="focus-habit-save">添加</button><button class="btn wide" data-act="focus-habit-back" style="margin-top:6px">返回</button>');return;
 }
 else if(a==='focus-habit-back'){focusHabitManageSheet();return}
 else if(a==='focus-habit-edit'){
  var eh=(ST.focusHabits||[]).find(function(x){return x.id===id});if(!eh)return;
  showSheet('<h2>改习惯名称</h2><div class="field"><label>习惯名称</label><input id="fh-name" value="'+esc(eh.name)+'"></div><button class="btn primary wide" data-act="focus-habit-rename" data-id="'+esc(id)+'">保存修改</button><button class="btn wide" data-act="focus-habit-back" style="margin-top:6px">返回</button>');return;
 }
 else if(a==='focus-habit-rename'){
  var rnm=String((document.getElementById('fh-name')||{}).value||'').trim();
  if(!rnm){toast('请填习惯名称');return}
  var rh=(ST.focusHabits||[]).find(function(x){return x.id===id});if(!rh)return;
  rh.name=rnm;save();toast('已改名');focusHabitManageSheet();return;
 }
 else if(a==='focus-habit-del'){
  var dh=(ST.focusHabits||[]).find(function(x){return x.id===id});if(!dh)return;
  showSheet('<h2>删除习惯</h2><div class="note" style="margin-bottom:12px;">确定删除「'+esc(dh.name)+'」吗？这个习惯所有日期的打卡记录也会一起清掉，无法恢复。</div><button class="btn danger wide" data-act="focus-habit-del-yes" data-id="'+esc(id)+'" style="margin-bottom:8px">确定删除</button><button class="btn wide" data-act="focus-habit-back">取消</button>');return;
 }
 else if(a==='focus-habit-del-yes'){
  ST.focusHabits=(ST.focusHabits||[]).filter(function(x){return x.id!==id});
  Object.keys(ST.focusHabitLog).forEach(function(dt){ST.focusHabitLog[dt]=(ST.focusHabitLog[dt]||[]).filter(function(x){return x!==id})});
  save();toast('习惯已删除');focusHabitManageSheet();return;
 }
 else if(a==='focus-habit-save'){
  var nm=String((document.getElementById('fh-name')||{}).value||'').trim();
  if(!nm){toast('请填习惯名称');return}
  ST.focusHabits.push({id:uid(),name:nm});save();toast('习惯已添加');
  focusHabitManageSheet();return;
 }
  else if(a==='timer-sheet'){timerSheet()}
 else if(a==='timer-start'){
  var tc=Math.max(1,num(document.getElementById('tm-count').value)||20),tmin=Math.max(1,num(document.getElementById('tm-min').value)||30);
  UI.timer={mod:document.getElementById('tm-mod').value,count:tc,limit:tmin*60,sec:0,idx:0,records:[],startedAt:Date.now(),qStart:Date.now(),interval:null};
  timerRender();return;
 }
 else if(a==='timer-next'){timerNext();return}
 else if(a==='timer-done'){timerFinish();return}
 else if(a==='timer-start'){startTimer()}
 else if(a==='timer-next'){timerNext()}
 else if(a==='timer-finish'){finishTimer()}
 else if(a==='timer-close'){if(UI.timer&&UI.timer.interval)clearInterval(UI.timer.interval);UI.timer=null;hideSheet()}
 else if(a==='timer-to-mistake'){var tm2=UI.timer;if(!tm2)return;tm2.records.filter(function(x){return x.over}).forEach(function(r){ST.mistakes.push({id:uid(),examType:'xingce',sourceType:'自由来源',sourceName:'限时训练',sourceDetail:'第'+r.no+'题',module:tm2.mod,subModule:'',qNo:String(r.no),content:'限时训练超时题',answer:'',category:'',reasonCode:'',reasonDetail:'',fixMethod:'',concrete:'',baseDate:today(),due:today(),srs:{due:today(),interval:0,reps:0,lapses:0},rounds:[],imgId:'',createdAt:Date.now()})});save();toast('超时题已记入错题本');hideSheet();go('mistakes')}
 else if(a==='timer-to-note'){var tm3=UI.timer;if(!tm3)return;noteForm(null,{type:'timer',id:'timer',label:tm3.mod+' 限时训练'})}
else if(a==='schemes-sheet'){schemesSheet()}
 else if(a==='add-scheme'){var ns={id:uid(),name:'新方案',days:[],enabled:false,fixed:[]};ST.scheduleSchemes.push(ns);UI.fixedScheme=ns.id;save();schemeEditSheet(ns.id)}
 else if(a==='edit-scheme'){schemeEditSheet(id)}
 else if(a==='scheme-enable'){
  var se=ST.scheduleSchemes.find(function(x){return x.id===id});if(!se)return;
  se.enabled=se.enabled===false;save();
  if(document.getElementById('sc-name'))schemeEditSheet(id);else schemesSheet();
  renderWork();toast(se.enabled?'方案已启用':'已停用，仅保存不使用');return;
 }
 else if(a==='scheme-move'){
  var ord=ST.scheduleSchemes,mi=ord.findIndex(function(x){return x.id===id}),mj=mi+parseInt(v,10);
  if(mi<0||mj<0||mj>=ord.length)return;
  ord.splice(mj,0,ord.splice(mi,1)[0]);save();schemesSheet();renderWork();toast('优先级已调整');return;
 }
 else if(a==='fixed-edit-scheme'){saveScheduleInputs();UI.fixedScheme=id;save();scheduleSheet();return}
 else if(a==='scheme-edit-fixed'){flushSchemeName(id);UI.fixedScheme=id;save();scheduleSheet();return}
 else if(a==='scheme-back'){saveScheduleInputs();var bid=el.getAttribute('data-id')||UI.fixedScheme;save();if(bid)schemeEditSheet(bid);else schemesSheet();return}
 else if(a==='scheme-day'){var sd=ST.scheduleSchemes.find(function(x){return x.id===id}),dv=parseInt(v,10),ix=(sd.days||[]).indexOf(dv);sd.days=sd.days||[];if(ix>=0)sd.days.splice(ix,1);else sd.days.push(dv);save();schemeEditSheet(id)}
 else if(a==='scheme-copy'){var scp=ST.scheduleSchemes.find(function(x){return x.id===id});scp.fixed=reIdFixed(currentFixed());save();toast('已复制当前生效的固定时间');schemeEditSheet(id)}
 else if(a==='scheme-save'){var scv=ST.scheduleSchemes.find(function(x){return x.id===id});scv.name=document.getElementById('sc-name').value.trim()||'方案';save();hideSheet();schemesSheet()}
 else if(a==='del-scheme'){
  if(ST.scheduleSchemes.length<=1){toast('至少保留一套方案');return}
  var willDel=ST.scheduleSchemes.find(function(x){return x.id===id});
  if(willDel)undoPush('删方案「'+String(willDel.name||'').slice(0,12)+'」','scheme',[willDel]);
  ST.scheduleSchemes=ST.scheduleSchemes.filter(function(x){return x.id!==id});
  if(UI.fixedScheme===id)UI.fixedScheme=ST.scheduleSchemes[0].id;
  save();hideSheet();schemesSheet();toast('已删除「'+(willDel?willDel.name:'方案')+'」');return;
 }
 else if(a==='schedule-sheet'){scheduleSheet()}
 else if(a==='restore-plan-items'){var pd9=planData();pd9.removed={};save();toast('已恢复');renderWork()}
 else if(a==='auto-clear-sheet'){autoClearSheet()}
 else if(a==='auto-clear-pick'){var ack=el.getAttribute('data-key');UI.autoClearSel=UI.autoClearSel||{};UI.autoClearSel[ack]=!UI.autoClearSel[ack];autoClearSheet()}
 else if(a==='auto-clear-all'){autoClearList().forEach(function(x){UI.autoClearSel[x.key]=true});autoClearSheet()}
 else if(a==='auto-clear-none'){var acn=UI.autoClearSel||{};Object.keys(acn).forEach(function(k){acn[k]=false});autoClearSheet()}
 else if(a==='auto-clear-close'){UI.autoClearSel=null;hideSheet()}
 else if(a==='auto-clear-apply'){autoClearApply()}
 else if(a==='save-schedule'){saveSchedule()}
 else if(a==='add-fixed'){addFixed()}
 else if(a==='del-fixed'){delFixed(el.getAttribute('data-i'))}
 else if(a==='toggle-fixed-study'){
  saveScheduleInputs();var f=editFixed(),fx=f[parseInt(el.getAttribute('data-i'),10)];
  if(fx){fx.study=!fx.study;setEditFixed(f);save();scheduleSheet()}
 }
 else if(a==='fixed-done'){toggleFixedDone(id)}
 else if(a==='prefs-sheet'){prefsSheet()}
 else if(a==='toggle-pref'){togglePref(el.getAttribute('data-slot'),v)}
 else if(a==='set-type-color'){ST.typeColors=ST.typeColors||defaultTypeColors();ST.typeColors[el.getAttribute('data-v')]=el.getAttribute('data-c');save();prefsSheet();renderWork();toast('竖线颜色已更新')}
 else if(a==='save-prefs'){ST.prefs=ST.prefs||defaultPrefs();save();hideSheet();toast('偏好已保存');renderWork()}
 else if(a==='fixed-ai-sheet'){aiNeedsSheet('fixed')}
 else if(a==='fixed-ai-copy-prompt'){
  var fp=appendNeeds(FIXED_AI_PROMPT),ta=document.createElement('textarea');ta.value=fp;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();
  try{document.execCommand('copy');toast('提示词已复制')}catch(e){showSheet('<h2>给 AI 的提示词</h2><div class="note" style="white-space:pre-wrap">'+esc(fp)+'</div><button class="btn wide" data-act="sheet-close">关闭</button>')}
  document.body.removeChild(ta);
 }
 else if(a==='ai-needs-go'){saveAiNeeds();goAfterNeeds(el.getAttribute('data-v'))}
 else if(a==='ai-needs-skip'){goAfterNeeds(el.getAttribute('data-v'))}
 else if(a==='edit-ai-needs'){aiNeedsSheet(el.getAttribute('data-v')||'prompts')}
 else if(a==='fixed-ai-apply'){fixedAiApply()}
 else if(a==='ai-import-sheet'){aiNeedsSheet('tasks')}
 else if(a==='ai-import-apply'){aiImportApply()}
 else if(a==='reroll-plan'){toast('已按偏好重排');renderWork()}
 else if(a==='plan-edit'){planEdit(el.getAttribute('data-key'))}
 else if(a==='plan-save'){var pk=el.getAttribute('data-key'),pd1=planData(),ev=num(document.getElementById('pe-est').value);if(ev&&ev>0)pd1.est[pk]=Math.round(ev);save();hideSheet();renderWork();toast('已保存')}
 else if(a==='plan-move'){var pk2=el.getAttribute('data-key'),pd2=planData(),pb=buildPlan().free.length,old=pd2.assign[pk2];pd2.assign[pk2]=((old==null?-1:old)+1)%Math.max(1,pb);save();hideSheet();renderWork();toast('已换时段')}
 else if(a==='plan-remove'){var pk3=el.getAttribute('data-key'),pd3=planData(),ci=(pd3.custom||[]).findIndex(function(c){return c.key===pk3});if(ci>=0){pd3.custom.splice(ci,1);delete pd3.est[pk3];delete pd3.assign[pk3];delete pd3.removed[pk3];delete pd3.actual[pk3];toast('已删除这项')}else{pd3.removed[pk3]=true;toast('今天不安排这项')}save();hideSheet();renderWork()}
 else if(a==='preview-topics'){previewTopicsSheet(el.getAttribute('data-key'))}
 else if(a==='preview-topic-done'){togglePreviewTopic(el.getAttribute('data-key'),el.getAttribute('data-mid'),el.getAttribute('data-tid'))}
 else if(a==='plan-done'){
  var pk=el.getAttribute('data-key');toggleDone(viewDay(),pk);save();renderWork();
  try{
   var lk=classDrillLinks(viewDay()),ds0=classDrillsOf(viewDay()),lg0=classLogOf(viewDay()),hit=null;
   ds0.forEach(function(x){if(lk[x.id]===pk&&!lg0[x.id])hit=x});
   if(hit&&isDone(viewDay(),pk))toast('已打勾 · 题单「'+hit.title+'」还待开考记分');
  }catch(e){}
 }
 else if(a==='log-time'){confirmActual(el.getAttribute('data-key'))}
 else if(a==='confirm-actual'){var ak=UI.pendingKey,av=num(document.getElementById('pa-act').value),pd4=planData();if(ak){pd4.actual=pd4.actual||{};pd4.actual[ak]=av&&av>0?Math.round(av):0;save()}UI.pendingKey=null;hideSheet();renderWork();toast('耗时已记入真实投入')}
 else if(a==='log-time-clear'){var ck=UI.pendingKey,cpd=planData();if(ck&&cpd.actual)delete cpd.actual[ck];save();UI.pendingKey=null;hideSheet();renderWork();toast('已清除耗时')}
 else if(a==='toggle-task'){toggleDone(viewDay(),v);renderWork()}
 /* v223：课程开课前准备 */
 else if(a==='prep-edit'){prepEditSheet(id)}
 else if(a==='prep-save'){var pc=ST.courses.find(function(x){return x.id===id});if(pc){var ta=document.getElementById('prep-text');pc.prepText=ta?ta.value:'';save();manageCourse(id);toast('开课前准备已保存')}}
 else if(a==='prep-reset'){confirmBox('恢复成系统模板？你自己写的内容会被覆盖',function(){var pc=ST.courses.find(function(x){return x.id===id});if(pc){pc.prepText=coursePrepSeed()[id]||'';save();manageCourse(id);toast('已恢复模板')}})}
 else if(a==='prep-jump'){prepJumpSheet(el.getAttribute('data-kind'),el.getAttribute('data-n'),el.getAttribute('data-cid'))}
 else if(a==='prep-back'){manageCourse(id)}
 else if(a==='habit-sheet'){UI.habitDraft=null;habitSheet()}
 else if(a==='habit-type'){UI.habitDraft=UI.habitDraft||{name:'',type:'daily',values:[]};UI.habitDraft.name=document.getElementById('h-name').value;UI.habitDraft.type=v;habitSheet()}
 else if(a==='habit-val'){UI.habitDraft=UI.habitDraft||{name:'',type:'weekly',values:[]};UI.habitDraft.name=document.getElementById('h-name').value;var n=parseInt(v,10),ix=UI.habitDraft.values.indexOf(n);if(ix>=0)UI.habitDraft.values.splice(ix,1);else UI.habitDraft.values.push(n);habitSheet()}
 else if(a==='save-habit'){var d=UI.habitDraft||{name:'',type:'daily',values:[]};d.name=document.getElementById('h-name').value.trim();if(!d.name){toast('请填任务名称');return}if(d.type!=='daily'&&!d.values.length){toast('请至少选一个时间点');return}if(d.id){var hi=ST.habits.findIndex(function(x){return x.id===d.id});ST.habits[hi]=d}else{d.id=uid();ST.habits.push(d)}UI.habitDraft=null;save();hideSheet();renderWork();toast('已保存')}
 else if(a==='del-habit'){confirmBox('删除这个周期任务？',function(){var d=ST.habits.find(function(x){return x.id===id});if(d)undoPush('删周期任务「'+String(d.name||'').slice(0,12)+'」','habit',[d]);ST.habits=ST.habits.filter(function(x){return x.id!==id});save();hideSheet();renderWork()})}
 else if(a==='countdown-sheet'){UI.editCountdown=null;countdownSheet()}
 else if(a==='countdown-edit'){UI.editCountdown=id;countdownSheet()}
 else if(a==='save-countdown'){
  var cn=document.getElementById('cd-name').value.trim(),cd=document.getElementById('cd-date').value,nt=document.getElementById('cd-note').value.trim();
  if(!cn||!cd){toast('名称和日期都要填');return}
  if(UI.editCountdown){var cde=ST.countdowns.find(function(x){return x.id===UI.editCountdown});if(cde){cde.name=cn;cde.date=cd;cde.note=nt}toast('已修改倒计时')}
  else{ST.countdowns.push({id:uid(),name:cn,date:cd,note:nt});toast('已添加倒计时')}
  UI.editCountdown=null;save();hideSheet();renderWork();
 }
 else if(a==='del-countdown'){ST.countdowns=ST.countdowns.filter(function(x){return x.id!==id});save();renderWork()}
 else if(a==='ai-plan-sheet'){aiNeedsSheet('plan')}
 else if(a==='ai-plan-apply'){aiPlanApply()}
 else if(a==='ai-import-kind'){aiNeedsSheet(v==='materials'||v==='courses'?v:'materials')}
 else if(a==='ai-materials-apply'){aiImportKindApply('materials')}
 else if(a==='ai-courses-apply'){aiImportKindApply('courses')}
 else if(a==='material-sheet'){materialSheet()}
 else if(a==='save-material'){var mn=document.getElementById('ma-name').value.trim();if(!mn){toast('请填资料名称');return}var names=generateList(document.getElementById('ma-topics').value),mo=document.getElementById('ma-module').value||guessModule(mn),mtags=(UI.tagPick&&UI.tagPick.newMat)||[];ST.materials.push({id:uid(),name:mn,topics:names.map(function(x){return {id:uid(),name:x,status:'未开始'}}),lastNote:'',module:mo,tags:mtags.slice(),createdAt:Date.now()});save();hideSheet();renderWork();toast('已添加')}
 else if(a==='manage-material'){manageMaterial(id)}
 else if(a==='cycle-topic'){var mr=ST.materials.find(function(x){return x.id===id}),tp=mr.topics[parseInt(el.getAttribute('data-i'),10)];tp.status=tp.status==='未开始'?'在看':tp.status==='在看'?'已搞定':'未开始';save();manageMaterial(id);renderWork()}
 else if(a==='toggle-topic-done'){var mt=ST.materials.find(function(x){return x.id===id}),ti=mt.topics[parseInt(el.getAttribute('data-i'),10)];ti.status=ti.status==='已搞定'?'未开始':'已搞定';save();manageMaterial(id);renderWork()}
 else if(a==='mark-topic-doing'){var md=ST.materials.find(function(x){return x.id===id}),td=md.topics[parseInt(el.getAttribute('data-i'),10)];td.status=td.status==='在看'?'未开始':'在看';save();manageMaterial(id);renderWork()}
 else if(a==='import-topics'){var mi=ST.materials.find(function(x){return x.id===id}),lines=generateList(document.getElementById('tp-batch').value);if(!lines.length){toast('没识别到条目');return}lines.forEach(function(x){mi.topics.push({id:uid(),name:x,status:'未开始'})});save();manageMaterial(id);renderWork();toast('生成 '+lines.length+' 个专题')}
 else if(a==='add-topic'){var mr2=ST.materials.find(function(x){return x.id===id}),tn=document.getElementById('tp-name').value.trim();if(!tn){toast('请填专题名');return}mr2.topics.push({id:uid(),name:tn,status:'未开始'});save();manageMaterial(id);renderWork()}
 else if(a==='save-material-name'){var mnm=ST.materials.find(function(x){return x.id===id}),mni=document.getElementById('ma-name-edit'),nmv=mni&&mni.value.trim();if(!mnm||!nmv){toast('请填资料名称');return}mnm.name=nmv;save();manageMaterial(id);renderWork();toast('名称已保存')}
 else if(a==='edit-topic'){
  var etm=ST.materials.find(function(x){return x.id===id}),eti=parseInt(el.getAttribute('data-i'),10),etx=etm&&etm.topics[eti];if(!etx)return;
  showSheet('<h2>改专题名</h2><div class="field"><label>专题名称</label><input id="tp-edit-name" value="'+esc(etx.name)+'"></div><button class="btn primary wide" data-act="save-topic-name" data-id="'+id+'" data-i="'+eti+'">保存</button><button class="btn wide" data-act="topic-edit-cancel" data-id="'+id+'">取消</button>');
 }
 else if(a==='topic-edit-cancel'){manageMaterial(id)}
 else if(a==='save-topic-name'){
  var stm=ST.materials.find(function(x){return x.id===id}),sti=parseInt(el.getAttribute('data-i'),10),stx=stm&&stm.topics[sti],snv=document.getElementById('tp-edit-name').value.trim();
  if(!stx||!snv){toast('请填专题名');return}stx.name=snv;save();manageMaterial(id);renderWork();toast('专题已改名');
 }
 else if(a==='del-topic'){
  var dtm=ST.materials.find(function(x){return x.id===id}),dti=parseInt(el.getAttribute('data-i'),10),dtx=dtm&&dtm.topics[dti];if(!dtx)return;
  confirmBox('删除专题「'+dtx.name+'」？打卡进度也会一起移除。',function(){var d=ST.materials.find(function(x){return x.id===id});if(d&&d.topics[dti])d.topics.splice(dti,1);save();manageMaterial(id);renderWork();toast('专题已删除')});
 }
 else if(a==='save-material-meta'){var mr2=ST.materials.find(function(x){return x.id===id});var me2=document.getElementById('ma-module-edit');if(me2)mr2.module=me2.value;mr2.tags=((UI.tagPick&&UI.tagPick['editMat_'+id])||[]).slice();save();manageMaterial(id);renderWork();toast('分类已保存')}
 else if(a==='save-material-note'){var mr3=ST.materials.find(function(x){return x.id===id});mr3.lastNote=document.getElementById('ma-note').value.trim();mr3.autoNote='';save();hideSheet();renderWork();toast('位置已保存')}
 else if(a==='del-material'){confirmBox('删除这份资料？',function(){ST.materials=ST.materials.filter(function(x){return x.id!==id});save();hideSheet();renderWork()})}
 else if(a==='course-sheet'){courseSheet()}
 else if(a==='save-course'){var cn2=document.getElementById('co-name').value.trim();if(!cn2){toast('请填课程名称');return}var cmo=document.getElementById('co-module').value||guessModule(cn2),ctags=(UI.tagPick&&UI.tagPick.newCourse)||[];ST.courses.push({id:uid(),name:cn2,teacher:document.getElementById('co-teacher').value.trim(),minPerLesson:num(document.getElementById('co-min').value)||45,totalLessons:num(document.getElementById('co-total').value)||1,mainNext:num(document.getElementById('co-next').value)||1,covered:[],lessons:[],module:cmo,tags:ctags.slice(),reviews:[],createdAt:Date.now()});save();hideSheet();renderWork();toast('已添加')}
 else if(a==='manage-course'){manageCourse(id)}
 else if(a==='save-course-name'){var cnm=ST.courses.find(function(x){return x.id===id}),cni=document.getElementById('co-name-edit'),cnv=cni&&cni.value.trim();if(!cnm||!cnv){toast('请填课程名称');return}cnm.name=cnv;save();manageCourse(id);renderWork();toast('名称已保存')}
 else if(a==='save-course-main'){var c1=ST.courses.find(function(x){return x.id===id});c1.totalLessons=num(document.getElementById('co-total-edit').value)||1;c1.mainNext=num(document.getElementById('co-next-edit').value)||1;c1.startLesson=c1.mainNext;c1.teacher=document.getElementById('co-teacher-edit').value.trim();c1.minPerLesson=num(document.getElementById('co-min-edit').value)||45;var me=document.getElementById('co-module-edit');if(me)c1.module=me.value;c1.tags=((UI.tagPick&&UI.tagPick['editCourse_'+id])||[]).slice();save();manageCourse(id);renderWork();toast('课程信息已保存')}
 else if(a==='toggle-cover'){var c2=ST.courses.find(function(x){return x.id===id}),n2=parseInt(v,10),ix2=c2.covered.indexOf(n2);if(ix2>=0)c2.covered.splice(ix2,1);else c2.covered.push(n2);c2.covered.sort(function(a,b){return a-b});recalcMainNext(c2);save();manageCourse(id);renderWork()}
 else if(a==='import-course-lessons'){
  var ci=ST.courses.find(function(x){return x.id===id}),lessons=parseLessonLines(document.getElementById('co-batch').value);
  if(!lessons.length){toast('没识别到讲次');return}
  var nums=lessons.map(function(x){return x.no}),mx=Math.max.apply(null,nums);
  ci.lessons=lessons;ci.totalLessons=Math.max(num(ci.totalLessons)||0,lessons.length,mx);
  ci.covered=nums.slice();ci.mainNext=Math.min(ci.totalLessons,mx+1);
  save();manageCourse(id);renderWork();toast('生成 '+ci.totalLessons+' 讲，已打卡 '+nums.length+' 讲');return;
 }
 else if(a==='edit-lesson'){lessonEditSheet(id,parseInt(v,10))}
 else if(a==='del-lesson'){
  var dlc=ST.courses.find(function(x){return x.id===id}),dno=parseInt(v,10);if(!dlc)return;
  confirmBox('删除第 '+dno+' 讲？这讲的打卡和回看记录也会一起移除。',function(){
   var c=ST.courses.find(function(x){return x.id===id});if(!c)return;
   c.lessons=(c.lessons||[]).filter(function(x){return num(x.no)!==dno});
   c.covered=(c.covered||[]).filter(function(x){return num(x)!==dno});
   c.reviews=(c.reviews||[]).filter(function(x){return num(x.lesson)!==dno});
   if(num(c.mainNext)>dno)c.mainNext=dno;
   save();manageCourse(id);renderWork();toast('第 '+dno+' 讲已删除');
  });
 }
 else if(a==='save-lesson'){
  var c7=ST.courses.find(function(x){return x.id===id}),no7=parseInt(v,10),arr7=ensureLessons(c7),l7=arr7.find(function(x){return num(x.no)===no7});
  if(!l7){l7={no:no7,date:'',name:''};arr7.push(l7);arr7.sort(function(a,b){return num(a.no)-num(b.no)})}
  l7.date=document.getElementById('ls-date').value.trim();l7.name=document.getElementById('ls-name').value.trim();
  save();manageCourse(id);renderWork();toast('讲次已保存');return;
 }
 else if(a==='course-batch-sheet'){UI.coursePick={};courseBatchSheet()}
 else if(a==='course-batch-all'){
  var allOn=ST.courses.length>0&&ST.courses.every(function(c){return UI.coursePick[c.id]});
  UI.coursePick={};if(!allOn)ST.courses.forEach(function(c){UI.coursePick[c.id]=true});courseBatchSheet();return;
 }
 else if(a==='course-pick'){UI.coursePick=UI.coursePick||{};UI.coursePick[id]=!UI.coursePick[id];courseBatchSheet();return}
 else if(a==='course-batch-del'){
  var delIds=Object.keys(UI.coursePick||{}).filter(function(k){return UI.coursePick[k]});
  if(!delIds.length){toast('还没勾选课程');return}
  confirmBox('删除选中的 '+delIds.length+' 门网课？',function(){ST.courses=ST.courses.filter(function(x){return delIds.indexOf(x.id)<0});save();hideSheet();renderWork();toast('已删除 '+delIds.length+' 门')});return;
 }
 else if(a==='review-from-lesson'){reviewFromLesson(id,num(v));return}
 else if(a==='rvw-reason-pick'){
  UI.reviewReasonPick=UI.reviewReasonPick||[];
  var ix=UI.reviewReasonPick.indexOf(v);if(ix>=0)UI.reviewReasonPick.splice(ix,1);else UI.reviewReasonPick.push(v);
  el.classList.toggle('primary',ix<0);return;
 }
 else if(a==='rvw-save'){
  var c7=ST.courses.find(function(x){return x.id===id});if(!c7)return;
  var n7=num(v),ls7=(c7.lessons||[]).find(function(y){return num(y.no)===n7});
  var extra=document.getElementById('rvw-reason').value.trim(),reasons=(UI.reviewReasonPick||[]).slice();
  if(extra&&reasons.indexOf(extra)<0)reasons.push(extra);
  var rv7={id:uid(),lesson:n7,position:document.getElementById('rvw-pos').value.trim(),reason:reasons.join('、'),date:(ls7&&ls7.date)||'',done:false};
  c7.reviews=c7.reviews||[];c7.reviews.push(rv7);UI.reviewReasonPick=[];
  save();hideSheet();renderWork();toast('已加入回看 · 今日任务里可见');return;
 }
 else if(a==='review-from-topic'){reviewFromTopic(id,num(v));return}
 else if(a==='rvt-save'){
  var mr7=ST.materials.find(function(x){return x.id===id}),ti7=num(v),tp7=mr7&&mr7.topics[ti7];if(!tp7)return;
  var ex7=document.getElementById('rvt-reason').value.trim(),rs7=(UI.reviewReasonPick||[]).slice();
  if(ex7&&rs7.indexOf(ex7)<0)rs7.push(ex7);
  tp7.reviews=tp7.reviews||[];tp7.reviews.push({id:uid(),position:document.getElementById('rvt-pos').value.trim(),reason:rs7.join('、'),done:false});
  UI.reviewReasonPick=[];save();hideSheet();renderWork();toast('已加入回看 · 今日任务里可见');return;
 }
 else if(a==='toggle-topic-review'||a==='del-topic-review'){
  var mr8=ST.materials.find(function(x){return x.id===id}),tp8=mr8&&mr8.topics[num(v)],rid8=el.getAttribute('data-rid');if(!tp8||!tp8.reviews)return;
  if(a==='del-topic-review')tp8.reviews=tp8.reviews.filter(function(x){return x.id!==rid8});
  else{var tr8=tp8.reviews.find(function(x){return x.id===rid8});if(tr8)tr8.done=!tr8.done}
  save();manageMaterial(id);renderWork();return;
 }
 else if(a==='add-rewatch'){
  var c3=ST.courses.find(function(x){return x.id===id}),ls=num(document.getElementById('rw-lesson').value);if(!ls){toast('请填第几讲');return}
  var rv={id:uid(),lesson:ls,position:document.getElementById('rw-pos').value.trim(),reason:document.getElementById('rw-reason').value.trim(),date:document.getElementById('rw-date').value||today(),done:false};
  c3.reviews=c3.reviews||[];c3.reviews.push(rv);
  save();manageCourse(id);renderWork();toast('回看已记录 · 已放进今日任务，完成即消失');return;
 }
 else if(a==='toggle-rewatch'){var c4=ST.courses.find(function(x){return x.id===id}),rv=c4.reviews.find(function(x){return x.id===el.getAttribute('data-rid')});rv.done=!rv.done;save();manageCourse(id);renderWork();toast(rv.done?'回看完成 · 今日任务里已移除':'回看已恢复 · 今日任务里继续显示');return}
 else if(a==='del-rewatch'){var c5=ST.courses.find(function(x){return x.id===id}),rid5=el.getAttribute('data-rid');c5.reviews=c5.reviews.filter(function(x){return x.id!==rid5});save();manageCourse(id);renderWork();toast('回看已删除');return}
 else if(a==='del-course'){confirmBox('删除这门课程？回看记录也一起移除。',function(){ST.courses=ST.courses.filter(function(x){return x.id!==id});save();hideSheet();renderWork()})}
 else if(a==='add-mode'){UI.addMode=v;UI.editPaper=null;UI.pracCorrect='';UI.pracTotal='';go('add')}
 else if(a==='mdcard-open'){if(window.MDCARD)MDCARD.open(ST,save,toast,go,today());else toast('答题卡模块未加载')}
 else if(a==='prac-tier'){UI.pracTier=v;renderPracticeAdd()}
 else if(a==='save-practice'){savePractice(id,v)}
 else if(a==='new-paper'){UI.editPaper=null;UI.subAdd={};UI.draftMods=null;UI.paperType=UI.anaType;UI.addMode='paper';go('add')}
 else if(a==='edit-paper'){UI.editPaper=id;UI.paperType=getPaper(id).type;go('add')}
 else if(a==='cancel-edit'){UI.editPaper=null;go('work')}
 else if(a==='add-type'){UI.paperType=v;renderAdd()}
 /* 考场计时器 */
 else if(a==='exam-open'){UI.exam=null;UI.examType=UI.paperType||'xingce';go('exam')}
 else if(a==='exam-back'){if(UI.exam&&UI.exam.started&&!UI.exam.endAt){confirmBox('计时还在进行，确定离开吗？离开后本次计时不保存。',function(){examAbort()})}else examAbort()}
 else if(a==='exam-type'){UI.examType=v;renderExam()}
 else if(a==='exam-variant'){ST.examCfg=ST.examCfg||{};if(UI.examType==='xingce'){ST.examCfg.xingceVariant=v;applyVariantTotals()}else ST.examCfg.shenlunVariant=v;delete ST.examCfg[UI.examType];ST.examCfg.activeTrack=v;save();renderExam();toast('已切换考试版本，题量/时长/录音已更新')}
 else if(a==='exam-save-mins'){var em=num(document.getElementById('ex-mins').value);if(em&&em>0){ST.examCfg=ST.examCfg||{};ST.examCfg[UI.examType]=em;save();toast('时长已保存');renderExam()}}
 else if(a==='exam-go'){examStart(UI.examType||'xingce')}
 else if(a==='exam-begin'){examBegin()}
 else if(a==='exam-lead-cal'){var cur=examLeadSec();showSheet('<h2>播报等待</h2><div class="note" style="margin-bottom:10px;">点「开考」后录音<b>直接跳到「考生开始答题」</b>，前面约 '+examVoiceWait()+' 秒空白已经截掉。<b>默认 0 秒 = 播报一响就起表</b>；想等这句说完再开始计时，就在这里设等待秒数（0–90 秒）。</div><div class="field"><label>等待秒数（听到播报 → 起表）</label><input id="lead-sec" type="number" min="0" max="90" value="'+cur+'"></div><button class="btn primary wide" data-act="exam-lead-save">保存</button><button class="btn wide" data-act="sheet-close">取消</button>')}
 else if(a==='exam-lead-save'){var lv=num(document.getElementById('lead-sec').value);ST.examCfg=ST.examCfg||{};ST.examCfg.leadSec=(lv==null?0:Math.max(0,Math.min(90,lv)));save();hideSheet();renderExam();toast('播报等待已设为 '+examLeadSec()+' 秒')}
 else if(a==='exam-mod'){examStartMod(el.getAttribute('data-k'))}
 else if(a==='exam-pause-mod'){examPauseMod()}
 else if(a==='exam-finish'){confirmBox('交卷并生成记卷草稿？各模块用时会自动填好。',function(){examFinish(false)})}
 else if(a==='exam-audio-del'){examDelAudio(UI.examType||'xingce')}
 else if(a==='exam-audio-toggle'){var ex=UI.exam;if(!ex)return;if(ex.audio&&!ex.playing){try{ex.audio.play();ex.playing=true;renderExam()}catch(e){}}else if(ex.audio){ex.audio.pause();ex.playing=false;renderExam()}else{playExamAudio(true)}}
 else if(a==='exam-fill'){var fid=UI.examDone||UI.editPaper;hideSheet();UI.exam=null;UI.editPaper=fid;UI.paperType=getPaper(fid)?getPaper(fid).type:'xingce';go('add')}
 else if(a==='exam-done'){hideSheet();UI.exam=null;go('add')}
 else if(a==='fill-draft'){UI.editPaper=id;var dp=getPaper(id);UI.paperType=dp?dp.type:'xingce';go('add')}
 else if(a==='exam-node-sheet'){examNodeSheet()}
 else if(a==='exam-node-add'){examNodeAdd()}
 else if(a==='exam-node-del'){var nid=id,tp=UI.examType||'xingce';ST.examCfg=ST.examCfg||{};ST.examCfg.nodes=ST.examCfg.nodes||{};ST.examCfg.nodes[tp]=(ST.examCfg.nodes[tp]||[]).filter(function(n){return n.id!==nid});save();hideSheet();renderExam()}
 else if(a==='exam-node-tone'){UI.nodeTone=v;examNodeSheet()}
 else if(a==='pick-tier'){ST.tier=v;var ep=UI.editPaper?getPaper(UI.editPaper):null;if(ep)applyTier(ep.modules,v);else UI.draftMods=applyTier(blankMods(),v);save();renderAdd()}
 else if(a==='toggle-sub-add'){UI.subAdd[v]=!UI.subAdd[v];renderAdd()}
 else if(a==='save-paper'){savePaper()}
 else if(a==='ana-mode'){UI.anaMode=v;renderAnalysis()}
 else if(a==='prac-fold'){UI.pracFold=UI.pracFold||{};UI.pracFold[v]=!UI.pracFold[v];renderPracticeAnalysis()}
 else if(a==='ana-type'){UI.anaType=v;UI.anaPaper='';renderAnalysis()}
 else if(a==='matrix-cell'){matrixCellSheet(el.getAttribute('data-s'),el.getAttribute('data-r'))}
 else if(a==='weak-src'){UI.weakSrc=v;renderAnalysis()}
 else if(a==='weak-tab'){UI.weakTab=v;renderAnalysis()}
 else if(a==='weak-group'){weakGroupSheet(el.getAttribute('data-code'),null)}
 else if(a==='weak-cell'){weakGroupSheet(el.getAttribute('data-c'),el.getAttribute('data-s'))}
 else if(a==='weak-code-info'){weakCodeInfoSheet(el.getAttribute('data-c'))}
 else if(a==='weak-mod-info'){weakModInfoSheet(el.getAttribute('data-s'))}
 else if(a==='weak-recite'){weakRecite(el.getAttribute('data-code'))}
 else if(a==='weak-task-add'){addTasks(['补强 · '+(el.getAttribute('data-code')||v)+'：专项 30 题 + 错题归因'])}
 else if(a==='ana-src'){UI.source=v;UI.anaPaper='';renderAnalysis()}
 else if(a==='toggle-sub-ana'){UI.subAna[v]=!UI.subAna[v];renderAnalysis()}
 else if(a==='review-fold'){UI.reviewFold=!UI.reviewFold;renderAnalysis()}
 else if(a==='review-add'){var ra=(UI.reviewActions||[])[+el.getAttribute('data-i')];if(ra)addTasks([ra.text])}
 else if(a==='review-note-save'){var rp=getPaper(UI.anaPaper);if(!rp){toast('先选一套卷');return}var rta=document.getElementById('review-note-text');rp.review={text:(rta?rta.value:'').trim(),at:today()};save();toast('复盘已存到这套卷');renderAnalysis()}
 else if(a==='weak-add'){addTasks(['补强 · '+v+'：专项 30 题 + 错题归因'])}
 else if(a==='ana-compare-sheet'){compareSheet()}
 else if(a==='cmp-run'){compareRun()}
 else if(a==='mistake-filter'){UI.mistakeFilter=v;renderMistakes()}
 else if(a==='src-types-sheet'){srcTypesSheet()}
 else if(a==='src-add'){var ni=document.getElementById('src-new'),nn=ni&&ni.value.trim();if(!nn){toast('请填来源名');return}if(srcTypes().indexOf(nn)>=0){toast('这个来源已经有了');return}ST.srcTypes=srcTypes().concat([nn]);save();srcTypesSheet();renderMistakes();toast('来源已添加');return}
 else if(a==='src-del'){var di=num(v),oldName=srcTypes()[di];confirmBox('删除来源「'+oldName+'」？标了这个来源的错题会改到「自由来」，不会删错题。',function(){ST.srcTypes=srcTypes().filter(function(_,i){return i!==di});ST.mistakes.forEach(function(m){if(m.sourceType===oldName)m.sourceType='自由来'});if(UI.mistakeFilter===oldName)UI.mistakeFilter='全部';save();srcTypesSheet();renderMistakes();toast('来源已删除')});return}
 else if(a==='src-save'){
  var oldList=srcTypes(),newList=[],dup={},bad=false,oldFilter=UI.mistakeFilter;
  Array.prototype.forEach.call(document.querySelectorAll('[data-src-edit]'),function(inp){var s=inp.value.trim();if(!s||dup[s])bad=true;if(!dup[s]){dup[s]=1;newList.push(s)}});
  if(bad||!newList.length){toast('来源名不能为空/重复');return}
  ST.srcTypes=newList;ST.mistakes.forEach(function(m){var ix=oldList.indexOf(m.sourceType);if(ix>=0&&newList[ix])m.sourceType=newList[ix]});
  var fi=oldList.indexOf(oldFilter);if(fi>=0&&newList[fi])UI.mistakeFilter=newList[fi];
  save();hideSheet();renderMistakes();toast('来源已更新');return
 }
 else if(a==='group-mistake'){UI.groupMistake=!UI.groupMistake;renderMistakes()}
 else if(a==='group-note'){UI.groupNote=!UI.groupNote;renderNotes()}
 else if(a==='fold-group'){var gk=el.getAttribute('data-k');UI.foldGroups[gk]=!UI.foldGroups[gk];(gk.indexOf('m:')===0||gk.indexOf('m2:')===0||gk.indexOf('m3:')===0?renderMistakes:renderNotes)()}
 else if(a==='task-group-fold'){var tg=el.getAttribute('data-g'),sy=window.scrollY,grp=el.parentNode;UI.taskFold[tg]=!grp.classList.contains('fold');renderWork();window.scrollTo(0,sy)}
 else if(a==='fold-card'){var fk=el.getAttribute('data-v'),sy2=window.scrollY;ST.cardFold[fk]=(ST.cardFold[fk]===false);save();renderWork();window.scrollTo(0,sy2)}
 else if(a==='fold-grp'){var gk=el.getAttribute('data-k'),sy3=window.scrollY;ST.cardFold[gk]=(ST.cardFold[gk]!==true);save();renderWork();window.scrollTo(0,sy3)}
 else if(a==='card-view'){ST.cardView=ST.cardView||{};var cvk=el.getAttribute('data-k'),cvv=el.getAttribute('data-v');ST.cardView[cvk]=cvv==='tag'?'tag':'module';save();var sy4=window.scrollY;renderWork();window.scrollTo(0,sy4);toast(cvv==='tag'?'已按自定义标签分组':'已按模块分组')}
 else if(a==='tag-lib-sheet'){tagLibSheet()}
 else if(a==='tag-pick'){var ps=el.getAttribute('data-scope'),pid=el.getAttribute('data-id');UI.tagPick=UI.tagPick||{};UI.tagPick[ps]=UI.tagPick[ps]||[];var ix=UI.tagPick[ps].indexOf(pid);if(ix>=0)UI.tagPick[ps].splice(ix,1);else UI.tagPick[ps].push(pid);refreshTagPick(ps)}
 else if(a==='tag-new'){var ns=el.getAttribute('data-scope'),nn2=prompt('新标签名（建好后会自动贴上）');if(nn2==null)return;nn2=String(nn2).trim();if(!nn2){toast('名字不能为空');return}var nt2=ensureTag(nn2);save();UI.tagPick=UI.tagPick||{};UI.tagPick[ns]=UI.tagPick[ns]||[];if(UI.tagPick[ns].indexOf(nt2.id)<0)UI.tagPick[ns].push(nt2.id);refreshTagPick(ns);toast('标签已建并贴上')} 
 else if(a==='tag-create'){var tn=document.getElementById('tag-new-name').value.trim();if(!tn){toast('请填标签名');return}ensureTag(tn);save();tagLibSheet();toast('标签已建')}
 else if(a==='tag-rename'){tagEditSheet(id)}
 else if(a==='tag-edit-color'){UI.tagEditColor=el.getAttribute('data-c');var cbox=document.getElementById('tag-edit-colors');if(cbox)Array.prototype.forEach.call(cbox.children,function(b){b.style.border=b.getAttribute('data-c')===UI.tagEditColor?'2px solid var(--text)':'2px solid transparent'});return}
 else if(a==='tag-edit-save'){
  var et=tagById(id);if(!et)return;
  var en=document.getElementById('tag-edit-name').value.trim();
  if(!en){toast('名字不能为空');return}
  var dup=tagByName(en);if(dup&&dup.id!==id){toast('已经有同名标签了');return}
  et.name=en;if(UI.tagEditColor)et.color=UI.tagEditColor;
  save();hideSheet();renderWork();tagLibSheet();toast('标签已保存');return;
 }
 else if(a==='tag-color'){var ct=tagById(id);if(!ct)return;ct.color=el.getAttribute('data-c');save();tagLibSheet();renderWork();toast('颜色已更新')}
 else if(a==='tag-del'){confirmBox('删除这个标签？已贴上的资料不会删，只是去掉这个标签',function(){ST.tagLib=tagLib().filter(function(t){return t.id!==id});ST.materials.forEach(function(m){m.tags=(m.tags||[]).filter(function(x){return x!==id})});ST.courses.forEach(function(c){c.tags=(c.tags||[]).filter(function(x){return x!==id})});save();tagLibSheet();renderWork();toast('标签已删')})}
 else if(a==='batch-tag-sheet'){
  UI.batchPick=UI.batchPick||{};UI.tagPick=UI.tagPick||{};
  UI.batchKind=v==='courses'?'courses':'materials';
  UI.batchPick[UI.batchKind]={};UI.tagPick.batchTag=[];UI.batchMode='add';
  batchTagSheet(UI.batchKind,[]);return;
 }
 else if(a==='batch-del-group'){
  var bgk=el.getAttribute('data-k'),presetIds=UI.groupItems[el.getAttribute('data-g')]||[];
  batchDelSheet(bgk==='courses'?'courses':'materials',presetIds);return;
 }
 else if(a==='material-batch-sheet'){UI.batchDelPick={};batchDelSheet('materials',[]);return}
 else if(a==='batch-del-all'){
  var bdk=UI.batchDelKind,darr=bdk==='courses'?ST.courses:ST.materials;
  var dAllOn=darr.length>0&&darr.every(function(x){return !!UI.batchDelPick[x.id]});
  UI.batchDelPick={};if(!dAllOn)darr.forEach(function(x){UI.batchDelPick[x.id]=true});batchDelSheet(bdk,[]);return;
 }
 else if(a==='batch-del-pick'){UI.batchDelPick=UI.batchDelPick||{};UI.batchDelPick[id]=!UI.batchDelPick[id];batchDelSheet(UI.batchDelKind,[]);return}
 else if(a==='batch-del-apply'){
  var dk=UI.batchDelKind,dids=Object.keys(UI.batchDelPick||{}).filter(function(k){return UI.batchDelPick[k]});
  if(!dids.length){toast('还没勾选');return}
  confirmBox('删除选中的 '+dids.length+(dk==='courses'?' 门网课？':' 份资料？'),function(){
   if(dk==='courses'){var dB=ST.courses.filter(function(x){return dids.indexOf(x.id)>=0});if(dB.length)undoPush('批量删网课（'+dB.length+'门）','course',dB);ST.courses=ST.courses.filter(function(x){return dids.indexOf(x.id)<0});}
   else{var dM=ST.materials.filter(function(x){return dids.indexOf(x.id)>=0});if(dM.length)undoPush('批量删资料（'+dM.length+'份）','material',dM);ST.materials=ST.materials.filter(function(x){return dids.indexOf(x.id)<0});}
   save();hideSheet();renderWork();toast('已删除 '+dids.length+' 项');
  });return;
 }
 else if(a==='btag-pick'){UI.batchPick[UI.batchKind]=UI.batchPick[UI.batchKind]||{};UI.batchPick[UI.batchKind][id]=!UI.batchPick[UI.batchKind][id];batchTagSheet(UI.batchKind);return}
 else if(a==='btag-all'){
  var bl=UI.batchKind==='courses'?ST.courses:ST.materials,bAll=bl.length>0&&bl.every(function(x){return !!UI.batchPick[UI.batchKind][x.id]});
  UI.batchPick[UI.batchKind]={};if(!bAll)bl.forEach(function(x){UI.batchPick[UI.batchKind][x.id]=true});
  batchTagSheet(UI.batchKind);return;
 }
 else if(a==='tag-mode'){UI.batchMode=v==='remove'?'remove':'add';batchTagSheet(UI.batchKind);return}
 else if(a==='batch-apply'){
  var bids=Object.keys(UI.batchPick[UI.batchKind]||{}).filter(function(k){return !!UI.batchPick[UI.batchKind][k]});
  var btids=(UI.tagPick.batchTag||[]).filter(function(x){return !!tagById(x)});
  if(!bids.length){toast('还没勾选内容');return}
  if(!btids.length){toast('还没选标签');return}
  var barr=UI.batchKind==='courses'?ST.courses:ST.materials,bn=0;
  barr.forEach(function(x){
   if(bids.indexOf(x.id)<0)return;
   var old=itemTags(x),next=UI.batchMode==='remove'?old.filter(function(t){return btids.indexOf(t)<0}):old.concat(btids.filter(function(t){return old.indexOf(t)<0}));
   var changed=next.length!==old.length||next.some(function(t,i){return t!==old[i]});
   x.tags=next;if(changed)bn++;
  });
  save();hideSheet();renderWork();toast((UI.batchMode==='remove'?'已取下 ':'已贴上 ')+btids.length+' 个标签 · '+bn+' 条更新');return;
 }
 else if(a==='fold-all-groups'){
  var sc=el.getAttribute('data-scope'),pre=sc==='mistake'?'m:':'n:';
  var keys=Object.keys(UI.foldGroups).filter(function(k){return k.indexOf(pre)===0||(sc==='mistake'&&(k.indexOf('m2:')===0||k.indexOf('m3:')===0))||(sc==='note'&&(k.indexOf('n2:')===0||k.indexOf('n3:')===0))});
  var folded=keys.length>0&&keys.every(function(k){return UI.foldGroups[k]});
  var listAll=sc==='mistake'?ST.mistakes.filter(function(x){return UI.mistakeFilter==='全部'||x.sourceType===UI.mistakeFilter}):ST.notes;
  if(folded)keys.forEach(function(k){delete UI.foldGroups[k]});
  else{
   groupBySource(listAll.map(function(x){return Object.assign({},x,{__grp:sc==='mistake'?sourceOfMistake(x):sourceOfNote(x)})})).forEach(function(g){
    UI.foldGroups[pre+g.name]=true;
    if(sc==='mistake'){
     groupByModule(g.items).forEach(function(mo){
      UI.foldGroups['m2:'+g.name+'|'+mo.name]=true;
      var subs=groupBySubModule(mo.items);if(subs&&subs.some(function(s){return s.name!=='未分细分'}))subs.forEach(function(sb){UI.foldGroups['m3:'+g.name+'|'+mo.name+'|'+sb.name]=true});
     });
    }else{
     groupByModule(g.items).forEach(function(mo){
      UI.foldGroups['n2:'+g.name+'|'+mo.name]=true;
      var subs=groupBySubModule(mo.items);if(subs&&subs.some(function(s){return s.name!=='未分细分'}))subs.forEach(function(sb){UI.foldGroups['n3:'+g.name+'|'+mo.name+'|'+sb.name]=true});
     });
    }
   });
  }
  (sc==='mistake'?renderMistakes:renderNotes)();
 }
 else if(a==='batch-mode'){batchToggleMode(el.getAttribute('data-scope'))}
 else if(a==='batch-pick'){batchPick(el.getAttribute('data-scope'),id)}
 else if(a==='batch-all'){batchSelectAll(el.getAttribute('data-scope'))}
 else if(a==='batch-book'){batchBookSheet(el.getAttribute('data-scope'))}
 else if(a==='batch-select-book'){batchSelectBook(el.getAttribute('data-name'))}
 else if(a==='batch-module'){batchModuleSheet()}
 else if(a==='batch-select-module'){batchSelectModule(el.getAttribute('data-name'))}
 else if(a==='batch-clear'){batchClearSel(el.getAttribute('data-scope'))}
 else if(a==='batch-move'){batchMoveSheet(el.getAttribute('data-scope'))}
 else if(a==='batch-recite'){batchRecite(el.getAttribute('data-scope')||'mistake')}
 else if(a==='batch-focus-exit'){ST.batchFocus=null;UI.reciteIdx=0;UI.reciteShow=false;save();renderRecite();toast('已退出本次复盘，回到常规队列')}
 else if(a==='batch-source-save'){batchSourceSave()}
 else if(a==='pack-import'){packImportSheet()}
 else if(a==='pdf-import-sheet'){pdfImportSheet()}
 else if(a==='pdf-page'){var w2=el.getAttribute('data-which');renderPdfSide(w2,UI.pdfImp[w2+'Page']+parseInt(el.getAttribute('data-d'),10))}
 else if(a==='pdf-generate'){pdfGenerate()}
  else if(a==='go-recite'){var rmid=id||(el.getAttribute('data-key')||'').replace(/^b/,'');if(rmid)UI.reciteMs=rmid;UI.reciteIdx=0;UI.reciteShow=false;go('recite')}
 else if(a==='ramp-toggle'){ST.rampMode=!ST.rampMode;save();renderWork();toast(ST.rampMode?'已回到恢复期精简视图':'已显示全部任务（再点可切回恢复期）')}
 else if(a==='wake-toggle'){ST.wakeRamp=ST.wakeRamp===false;save();syncWakeRampEarly();renderWork();toast(ST.wakeRamp?'已启用作息渐进（每天小幅提前+宽限）':'已改回原作息 06:30 起 / 06:40 销卯')}
 else if(a==='wake-hold'){wakeHoldSheet()}
 else if(a==='wake-hold-save'){var hw=(document.getElementById('wh-wake')||{}).value,hf=(document.getElementById('wh-from')||{}).value;if(!/^\d{1,2}:\d{2}$/.test(hw||'')){toast('请选择起床时间');return}ST.wakeHold={from:hf||today(),wake:hw};save();hideSheet();syncWakeRampEarly();renderWork();toast('已固定 '+hw+' 起，自 '+(hf||today())+' 起生效')}
 else if(a==='wake-hold-clear'){ST.wakeHold=null;save();hideSheet();syncWakeRampEarly();renderWork();toast('已取消固定起床，恢复渐进作息')}
 /* 从今日安排「背诵 · 错题/知识点 N 项」按类型直达背诵板块对应里程碑 */
 else if(a==='go-recite-kind'){
  ST.batchFocus=null;
  var rk=el.getAttribute('data-kind')||'mistake';
  var km=ST.milestones.find(function(x){return msKind(x)===rk})||ST.milestones.find(function(x){return msKind(x)==='mixed'})||ST.milestones[0];
  if(km)UI.reciteMs=km.id;
  UI.reciteIdx=0;UI.reciteShow=false;UI.reciteBack=false;go('recite');
 }
 else if(a==='recite-ms'){ST.batchFocus=null;UI.reciteMs=id;UI.reciteIdx=0;UI.reciteShow=false;save();renderRecite()}
 else if(a==='fc-only-toggle'){ST.flashcardOnly=ST.flashcardOnly===false;UI.reciteIdx=0;UI.reciteShow=false;save();renderRecite();toast(ST.flashcardOnly!==false?'已切到政治闪卡专注，连续背不插其他模块':'已切回全部混背')}
 else if(a==='recite-scope-sheet'){reciteScopeSheet()}
 else if(a==='recite-scope-set'){var sk=el.getAttribute('data-k'),sv=el.getAttribute('data-v');ST.reciteFilter=ST.reciteFilter||{};ST.reciteFilter[sk]=ST.reciteFilter[sk]===sv?'':sv;UI.reciteIdx=0;UI.reciteShow=false;UI.reciteKey='';save();hideSheet();renderRecite();toast(ST.reciteFilter[sk]?'只背：'+sv:'已清空该筛选')}
 else if(a==='recite-scope-clear'){ST.reciteFilter={};UI.reciteIdx=0;UI.reciteShow=false;UI.reciteKey='';save();hideSheet();renderRecite();toast('已清空筛选，背全部')}
 else if(a==='recite-show'){if(UI.studyTimer)studyTimerCapture();UI.reciteShow=true;renderRecite()}
 else if(a==='recite-hide'){UI.reciteShow=false;renderRecite()}
 else if(a==='recite-rate'){reciteRateCurrent(v)}
 else if(a==='recite-view'){UI.reciteView=v;UI.reciteIdx=0;UI.reciteShow=false;if(UI.tab==='recite')renderRecite();else renderWork()}
 else if(a==='recite-skip'){reciteSkipCurrent()}
 else if(a==='recite-restore'){reciteRestoreToday()}
 else if(a==='recite-prev'){recitePrev()}
 else if(a==='recite-back-done'){reciteBackDone()}
 else if(a==='recite-flip'){UI.reciteFlip=v;renderRecite()}
 else if(a==='recite-flip-lm'){var fi=parseInt(el.getAttribute('data-i'),10),fms=ST.milestones.find(function(x){return x.id===UI.reciteMs}),fc=fms&&reciteQueue(fms).list[UI.reciteIdx],fn=fc&&fc.type==='note'?ST.notes.find(function(x){return x.id===fc.id}):null,fl=fn?linkedMistakesOf(fn):[];if(fl[fi]){UI.flipLm={id:fn.id,lmId:fl[fi].id};renderRecite()}}
 else if(a==='recite-edit'){if(el.getAttribute('data-k')==='mistake'){UI.newImg='';UI.newAimg='';UI.newStem='';UI.rmImg=false;UI.rmAimg=false;UI.rmStem=false;mistakeForm(getMistake(id))}else{var en=ST.notes.find(function(x){return x.id===id});if(en)noteForm(en)}}
 else if(a==='rp-sheet'){recitePlanSheet()}
 else if(a==='rate-rule-sheet'){rateRuleSheet()}
 else if(a==='weak-list-sheet'){weakListSheet()}
 else if(a==='weak-open'){var wt=el.getAttribute('data-t');hideSheet();if(wt==='mistake')mistakeDetail(id);else mindNodeSheet(id)}
 else if(a==='rp-save'){recitePlanSave();resyncRecitePlans(true);if(UI.tab==='work')renderWork()}
 else if(a==='rp-cancel'){UI.recitePlanEdit=null;recitePlanSheet()}
 else if(a==='rp-day'){var rpd=UI.recitePlanEdit||{},dv2=parseInt(v,10),rpi=(rpd.days||[]).indexOf(dv2);rpd.days=rpd.days||[];if(rpi>=0)rpd.days.splice(rpi,1);else rpd.days.push(dv2);UI.recitePlanEdit=rpd;recitePlanSheet()}
 else if(a==='rp-toggle'){var rpt=ST.recitePlans[parseInt(el.getAttribute('data-i'),10)];if(rpt){rpt.enabled=rpt.enabled===false;save();resyncRecitePlans(true);recitePlanSheet();if(UI.tab==='work')renderWork()}}
 else if(a==='rp-del'){var rpx=parseInt(el.getAttribute('data-i'),10);confirmBox('删除这条背诵时段规划？',function(){ST.recitePlans.splice(rpx,1);save();resyncRecitePlans(true);recitePlanSheet();if(UI.tab==='work')renderWork()})}
 else if(a==='rp-edit'){var rpe=ST.recitePlans[parseInt(el.getAttribute('data-i'),10)];if(rpe){UI.recitePlanEdit=JSON.parse(JSON.stringify(rpe));recitePlanSheet()}}
 else if(a==='go-work'){go('work')}
 else if(a==='ms-new'){var mtype=el.getAttribute('data-type'),mlist=mtype==='note'?ST.notes.filter(function(n){return UI.noteFilter==='全部'||n.module===UI.noteFilter}):ST.mistakes.filter(function(x){return UI.mistakeFilter==='全部'||x.sourceType===UI.mistakeFilter});milestoneSheet(mtype,(mtype==='note'?'全部 · 知识点':'全部 · 错题'),mlist.length)}
 else if(a==='ms-save'){msSave(el.getAttribute('data-scope'))}
 else if(a==='ms-bump'){var mb=ST.milestones.find(function(x){return x.id===id});mb.done=(mb.done||0)+1;mb.dailyLog=mb.dailyLog||{};mb.dailyLog[today()]=(mb.dailyLog[today()]||0)+1;save();renderWork();toast('已完成 +1')}
 else if(a==='ms-edit'){msEditSheet(id)}
 else if(a==='ms-save-edit'){var me=ST.milestones.find(function(x){return x.id===id}),en=((document.getElementById('me-name')||{}).value||'').trim(),et=num(document.getElementById('me-total').value),ed=document.getElementById('me-deadline').value,ev=num(document.getElementById('me-daily').value)||0;if(en)me.name=en;if(et)me.total=et;if(ed)me.deadline=ed;var el2=Math.max(1,dayDiff(today(),me.deadline));me.dailySet=ev;me.daily=ev||Math.max(1,Math.ceil(Math.max(0,me.total-me.done)/el2));save();hideSheet();toast('已保存 · 每天 '+me.daily+' 项');renderWork();if(UI.tab==='recite')renderRecite()}
 else if(a==='ms-del'){ST.milestones=ST.milestones.filter(function(x){return x.id!==id});if(UI.reciteMs===id){UI.reciteMs=null;UI.reciteIdx=0;UI.reciteShow=false}save();hideSheet();toast('已删除');renderWork();if(UI.tab==='recite')renderRecite()}
else if(a==='new-mistake'){UI.newImg='';UI.newAimg='';UI.newStem='';UI.rmImg=false;UI.rmAimg=false;UI.rmStem=false;mistakeForm(null)}
 else if(a==='view-mistake'){mistakeDetail(id)}
 else if(a==='edit-mistake'){UI.newImg='';UI.newAimg='';UI.newUimg='';UI.newStem='';UI.ansPending=[];UI.rmImg=false;UI.rmAimg=false;UI.rmUimg=false;UI.rmStem=false;mistakeForm(getMistake(id))}
 else if(a==='save-mistake'){saveMistake(id)}
 else if(a==='add-mistake-link-note'){var np=document.getElementById('m-note-pick');var nid=np&&np.value;if(!nid){toast('请先选一条知识点');return}UI.editNoteLinks=UI.editNoteLinks||[];if(!UI.editNoteLinks.some(function(l){return l.id===nid}))UI.editNoteLinks.push({type:'note',id:nid});if(typeof renderNoteLinks==='function')renderNoteLinks();toast('已加入，点「保存错题」生效')}
 else if(a==='remove-mistake-note-link'){UI.editNoteLinks.splice(parseInt(el.getAttribute('data-i'),10),1);if(typeof renderNoteLinks==='function')renderNoteLinks()}
 else if(a==='crop-apply'){var cvx=document.getElementById('crop-canvas'),cbx=cvx&&cvx.parentElement;if(cbx&&cbx._apply)cbx._apply()}
 else if(a==='crop-reset'){var cvr=document.getElementById('crop-canvas'),crx=cvr&&cvr.parentElement;if(crx&&crx._reset)crx._reset()}
 else if(a==='del-mistake'){confirmBox('删除这道错题？',function(){var m=getMistake(id);if(m&&m.imgId)idbDel(m.imgId).catch(function(){});if(m&&m.answerImgId)idbDel(m.answerImgId).catch(function(){});if(m)String(m.answer||'').replace(/〔图:([^〕]+)〕/g,function(_,k){idbDel(imKey(k)).catch(function(){});return ''});if(m&&m.understandImgId)idbDel(m.understandImgId).catch(function(){});if(m&&m.stemImgId&&!ST.mistakes.some(function(x){return x.id!==id&&x.stemImgId===m.stemImgId}))idbDel(m.stemImgId).catch(function(){});if(m)undoPush('删错题（图片不保留）','mistake',[m]);ST.mistakes=ST.mistakes.filter(function(x){return x.id!==id});save();renderMistakes()})}
 else if(a==='review5-sheet'){review5Sheet(id)}
 else if(a==='review5-save'){review5Save(id)}
 else if(a==='open-mind'){mindSheet(id)}
 else if(a==='open-flash'){var qf=flashQueue().list;UI.flashList=qf;UI.flashIdx=Math.max(0,qf.findIndex(function(x){return x.m.id===id}));UI.flashRevealed=false;flashSheet(id)}
 else if(a==='flash-reveal'){if(UI.studyTimer)studyTimerCapture();UI.flashRevealed=true;flashSheet(id,true)}
 else if(a==='flash-hide'){UI.flashRevealed=false;flashSheet(id)}
 else if(a==='study-pause'){studyTimerToggle()}
 else if(a==='study-begin'){
  UI.pendingSec=0;studyTimerStart(el.getAttribute('data-kind'),el.getAttribute('data-id'));
  /* 背诵页：重渲染让底部操作栏显示秒表与暂停按钮；其它页（闪卡/知识点sheet）就地更新避免打断图片 */
  if(UI.tab==='recite'&&el.closest('#page-recite')){renderRecite();toast('开始计时，想好后点显示答案');return}
  el.textContent='⏱ 计时中 · 想好再点显示答案';el.setAttribute('data-act','study-running');el.disabled=true;
  var scope=el.closest('#page-recite')?document.getElementById('page-recite'):document.getElementById('sheet');
  if(scope)[].slice.call(scope.querySelectorAll('[data-act="recite-show"],[data-act="flash-reveal"],[data-act="note-reveal"]')).forEach(function(btn){if(btn.textContent.indexOf('停表')<0)btn.textContent=btn.textContent.replace('显示答案','显示答案（停表）').replace('展开详细内容','展开详细内容（停表）').replace('显示释义','显示释义（停表）')});
  toast('开始计时，想好后点显示答案');
 }
 else if(a==='timing-sheet'){timingSheet()}
 else if(a==='rate-flash'){rateFlash(id,v)}
 else if(a==='reupload-mistake-img'){reuploadMistakeImg(id)}
 else if(a==='save-reupload'){var rx=document.getElementById('ru-preview'),mm=getMistake(id);if(!rx||!rx._data){toast('请先选图片');return}mm.imgId='img-'+mm.id;idbPut(mm.imgId,rx._data).then(function(){save();hideSheet();toast('图片已保存');flashSheet(id,true)}).catch(function(){toast('图片保存失败')})}
 else if(a==='flash-skip'){UI.flashIdx++;var qq=UI.flashList||[];if(UI.flashIdx>=qq.length){hideSheet();toast('已跳过，明天再见');go('work')}else flashSheet(qq[UI.flashIdx].m.id)}
 else if(a==='note-filter'){UI.noteFilter=v;UI.wordGroup='全部组';UI.affairCat='全部';UI.affairWeek='全部周';renderNotes()}
 else if(a==='note-view'){UI.noteView=v;if(v==='mind'){UI.mindAutoFolded=false;UI.mindUserFold=false}renderNotes()}
 else if(a==='mind-node'){mindNodeSheet(id)}
 else if(a==='mind-open-mistake'){mistakeDetail(id)}
 else if(a==='mm-fold'){var fk=el.getAttribute('data-k');UI.mindFold=UI.mindFold||{};UI.mindFold[fk]=!UI.mindFold[fk];UI.mindUserFold=true;renderNotes()}
 else if(a==='mm-fold-all'){UI.mindFold=UI.mindFold||{};noteTree(ST.notes).forEach(function(mo){UI.mindFold[mmFoldKey('mod',mo.name)]=true;mo.subs.forEach(function(sb){UI.mindFold[mmFoldKey('sub',mo.name+'/'+sb.name)]=true})});UI.mindUserFold=true;renderNotes()}
 else if(a==='mm-expand-all'){UI.mindFold={};UI.mindUserFold=true;renderNotes()}
 else if(a==='mm-zoom'){UI.mindZoom=Math.max(.35,Math.min(2.2,(UI.mindZoom||1)*(v==='in'?1.2:1/1.2)));var wz=document.getElementById('mm-world');if(wz)wz.style.transform='translate('+((UI.mindPan||{}).x||12)+'px,'+((UI.mindPan||{}).y||14)+'px) scale('+UI.mindZoom+')';var zl=document.getElementById('mm-zoom-label');if(zl)zl.textContent=Math.round(UI.mindZoom*100)+'%'}
 else if(a==='mm-reset'){UI.mindPan={x:12,y:14};UI.mindZoom=1;var wz2=document.getElementById('mm-world');if(wz2)wz2.style.transform='translate(12px,14px) scale(1)';var zl2=document.getElementById('mm-zoom-label');if(zl2)zl2.textContent='100%'}
 else if(a==='mm-full'){
  UI.mmFull=!UI.mmFull;applyMindFull();
  if(UI.tab==='notes'&&UI.noteView==='mind'){
   var ft=document.querySelector('#page-notes .mm-tools [data-act="mm-full"]');
   if(ft)ft.textContent=UI.mmFull?'⛶ 退出全屏':'⛶ 全屏查看';
  }
 }
 else if(a==='mind-help'){showSheet('<h2>脑图怎么用</h2><div class="note teal" style="margin-bottom:10px;">脑图和「列表」是同一批知识点，不重复录入；所有知识点（含词卡、时政）都在里面，不是只显示一部分。</div><div class="small" style="line-height:1.8">① <b>平移</b>：在空白处按住拖动；<b>缩放</b>：滚轮或双指捏合，也可用 ＋ / － 按钮。<br>② <b>收纳</b>：点模块或细分名左边的 ▾ / ▸ 折叠那一支；「全部收起 / 全部展开」一键切换。<br>③ <b>看节点</b>：点知识点卡片打开详情，上面是知识点，下面直接列关联错题，点错题卡直达复盘。<br>④ <b>口决</b>：圆点=掌握度（灰未背 / 红易错 / 黄巩固 / 绿过关），🔗=关联来源数。复习 / 遮挡背诵统一在「背诵」板块做。</div><button class="btn primary wide" data-act="sheet-close" style="margin-top:12px">知道了</button>')}
 else if(a==='mind-review'){var rn=ST.notes.find(function(x){return x.id===id});if(!rn)return;var rl=ST.notes.filter(function(x){return x.kind!=='word'&&x.kind!=='affair'&&x.srs&&x.srs.due&&x.srs.due<=today()});if(!rl.some(function(x){return x.id===id}))rl.unshift(rn);UI.noteList=rl;UI.noteIdx=Math.max(0,rl.findIndex(function(x){return x.id===id}));UI.noteRevealed=false;UI.noteKey=null;noteFlash(id)}
 else if(a==='word-group'){UI.wordGroup=v;renderNotes()}
 else if(a==='affair-cat'){UI.affairCat=v;renderNotes()}
 else if(a==='affair-week'){UI.affairWeek=v;renderNotes()}
 else if(a==='affair-show-one'){UI.affairShown=UI.affairShown||{};UI.affairShown[parseInt(el.getAttribute('data-i'),10)]=true;noteFlash(id,true)}
 else if(a==='affair-show-all'){UI.affairAllShown=!UI.affairAllShown;noteFlash(id,true)}
 else if(a==='word-jump'){
  var wn=ST.notes.find(function(x){return x.kind==='word'&&x.term===v});
  if(wn){UI.noteFilter='词卡';UI.wordGroup='全部组';UI.noteJump=v;renderNotes()}
  else toast('词库里还没有「'+v+'」');
 }
 else if(a==='export-sheet'){exportSheet()}
 else if(a==='export-excel'){exportExcelCSV()}
 else if(a==='export-pdf'){exportPDF(v)}
 else if(a==='print-plan-sheet'){printPlanSheet()}
 else if(a==='print-mode'){readPrintForm();UI.printForm.mode=parseInt(v,10)||0;if(UI.printForm.mode===2)UI.printForm.to=addDays(UI.printForm.from,1);else if(UI.printForm.mode===4)UI.printForm.to=addDays(UI.printForm.from,3);printPlanSheet()}
 else if(a==='print-preview'){readPrintForm();openPrintDoc(false)}
 else if(a==='print-go'){readPrintForm();openPrintDoc(true)}
 else if(a==='print-export-pdf'){exportPrintPDF()}
 else if(a==='scan-check-sheet'){scanCheckSheet()}
 else if(a==='scan-pick'){scanPick()}
 else if(a==='scan-detect'){scanDetect()}
 else if(a==='scan-resetcorner'){scanResetCorners()}
 else if(a==='scan-toggle'){scanToggle(parseInt(el.getAttribute('data-i'),10)||0)}
 else if(a==='scan-apply'){scanApply()}
 else if(a==='word-import-sheet'){aiNeedsSheet('words')}
 else if(a==='word-import-builtin'){importBuiltinWords()}
 else if(a==='word-import-paste'){var wt=document.getElementById('word-import-text'),wo=document.getElementById('word-overwrite');applyWordImport(wt?wt.value:'',!!(wo&&wo.checked))}
 else if(a==='affair-import-sheet'){aiNeedsSheet('affairs')}
 else if(a==='affair-import-builtin'){importBuiltinAffairs()}
 else if(a==='affair-import-paste'){var at=document.getElementById('affair-import-text'),ao=document.getElementById('affair-overwrite');applyAffairImport(at?at.value:'',!!(ao&&ao.checked))}
 else if(a==='go-notes'){hideSheet();go('notes')}
 else if(a==='open-mistake-note'){var onid=el.getAttribute('data-nid');if(onid){hideSheet();UI.noteList=[{n:ST.notes.find(function(x){return x.id===onid})}].filter(function(x){return x.n});UI.noteIdx=0;noteFlash(onid)}}
 else if(a==='new-note'){noteForm(null,null)}
 else if(a==='edit-note'){noteForm(ST.notes.find(function(x){return x.id===id}),null)}
 else if(a==='del-note'){confirmBox('删除这条知识点？',function(){var d=ST.notes.find(function(x){return x.id===id});if(d)undoPush('删知识点「'+String(d.term||'').slice(0,12)+'」','note',[d]);ST.notes=ST.notes.filter(function(x){return x.id!==id});save();renderNotes()})}
 else if(a==='note-from-mistake'){var nm=getMistake(id);noteForm(null,{type:'mistake',id:id,label:linkLabel({type:'mistake',id:id})})}
 else if(a==='note-from-rewatch'){var nc=ST.courses.find(function(x){return x.id===id}),nr=nc.reviews.find(function(x){return x.id===el.getAttribute('data-rid')});noteForm(null,{type:'course',id:id,lesson:nr.lesson,position:nr.position,label:linkLabel({type:'course',id:id,lesson:nr.lesson,position:nr.position})})}
 else if(a==='remove-note-link'){syncNoteDraft();UI.noteDraft.links.splice(parseInt(el.getAttribute('data-i'),10),1);renderNoteSheet()}
 else if(a==='nt-mistake-toggle'){syncNoteDraft();UI.noteMistakeOpen=!UI.noteMistakeOpen;renderNoteSheet();return}
 else if(a==='nt-mistake-pick'){syncNoteDraft();UI.noteMistakePick=UI.noteMistakePick||{};if(UI.noteMistakePick[id])delete UI.noteMistakePick[id];else UI.noteMistakePick[id]=true;renderNoteSheet();return}
 else if(a==='nt-mistake-preview'){syncNoteDraft();UI.noteMistakePreview=id;var sel=document.getElementById('nt-mistake');if(sel)sel.value=id;previewNoteLink();return}
 else if(a==='nt-mistake-all'){syncNoteDraft();UI.noteMistakeAll=!UI.noteMistakeAll;renderNoteSheet();return}
 else if(a==='preview-note-link'){syncNoteDraft();previewNoteLink();return}
 else if(a==='back-note-sheet'){renderNoteSheet()}
 else if(a==='add-note-link-mistake'){
  syncNoteDraft();
  var picked=Object.keys(UI.noteMistakePick||{}).filter(function(k){return UI.noteMistakePick[k]});
  if(!picked.length){var sel2=document.getElementById('nt-mistake');if(sel2&&sel2.value)picked=[sel2.value]}
  if(!picked.length){toast('请先勾选要关联的错题');return}
  var addedN=0;
  picked.forEach(function(mid){
   if(UI.noteDraft.links.some(function(l){return l.type==='mistake'&&l.id===mid}))return;
   UI.noteDraft.links.push({type:'mistake',id:mid});addedN++;
  });
  UI.noteMistakePick={};renderNoteSheet();
  toast(addedN?('已关联 '+addedN+' 道错题，点「保存知识点」生效'):'这些错题已经关联过了');
 }
 else if(a==='add-note-link-course'){syncNoteDraft();var cid=document.getElementById('nt-course').value;if(!cid){toast('请先选一门课');return}UI.noteDraft.links.push({type:'course',id:cid,lesson:num(document.getElementById('nt-lesson').value)||1,position:document.getElementById('nt-position').value.trim()});renderNoteSheet()}
 else if(a==='save-note'){
  syncNoteDraft();var nd=UI.noteDraft;if(!nd.term){toast('请填词条');return}
  var oldNote=id?ST.notes.find(function(x){return x.id===id}):null;
  var oldLinks=oldNote?(oldNote.links||[]):[];
  if(id){var ni=ST.notes.findIndex(function(x){return x.id===id});nd.id=id;nd.createdAt=ST.notes[ni].createdAt;nd.srs=ST.notes[ni].srs;nd.rounds=ST.notes[ni].rounds;ST.notes[ni]=nd}else{nd.id=uid();nd.createdAt=Date.now();nd.srs={due:today(),interval:0,reps:0,lapses:0};nd.rounds=[];ST.notes.push(nd)}
  /* 双向同步：知识点 links 里的错题，写回对应错题 noteLinks；被移除的从错题侧删掉 */
  var oldMids=oldLinks.filter(function(l){return l.type==='mistake'}).map(function(l){return l.id});
  var newMids=(nd.links||[]).filter(function(l){return l.type==='mistake'}).map(function(l){return l.id});
  oldMids.forEach(function(mid){if(newMids.indexOf(mid)>=0)return;var mm=getMistake(mid);if(mm)mm.noteLinks=(mm.noteLinks||[]).filter(function(l){return !(l.type==='note'&&l.id===nd.id)})});
  newMids.forEach(function(mid){var mm=getMistake(mid);if(mm){mm.noteLinks=mm.noteLinks||[];if(!mm.noteLinks.some(function(l){return l.type==='note'&&l.id===nd.id}))mm.noteLinks.push({type:'note',id:nd.id})}});
  UI.noteDraft=null;save();hideSheet();toast('知识点已保存 · 关联已双向同步');if(UI.tab==='recite')renderRecite();else renderNotes()
 }
 else if(a==='open-note-flash'){var nq0=noteQueue().list;UI.noteList=nq0;UI.noteIdx=Math.max(0,nq0.findIndex(function(x){return x.n.id===id}));UI.noteRevealed=false;UI.affairShown={};UI.affairAllShown=false;noteFlash(id)}
 else if(a==='note-reveal'){if(UI.studyTimer)studyTimerCapture();UI.noteRevealed=true;noteFlash(id,true)}
 else if(a==='note-hide'){UI.noteRevealed=false;noteFlash(id)}
 else if(a==='rate-note'){rateNote(id,v)}
 else if(a==='note-skip'){UI.noteIdx++;var nqq=UI.noteList||[];if(UI.noteIdx>=nqq.length){hideSheet();toast('已跳过');go('work')}else noteFlash(nqq[UI.noteIdx].n.id)}
 else if(a==='open-link'){var ln=ST.notes.find(function(x){return x.id===id}).links[parseInt(el.getAttribute('data-i'),10)];if(ln.type==='mistake'){mistakeDetail(ln.id)}else{hideSheet();go('work');setTimeout(function(){manageCourse(ln.id)},50)}}
 else if(a==='save-targets'){['guokao','shaanxi'].forEach(function(tk){['xingce','shenlun'].forEach(function(tp){var inp=document.getElementById('set-target-'+tk+'-'+tp);if(inp){var nv=num(inp.value);if(nv!=null)setTargetOfType(tp,tk,nv)}})});save();toast('两套目标分已保存');renderMe()}
 else if(a==='track-switch'){switchTrack(v);save();applyVariantTotals();render();toast('已切到'+trackName(v)+'：题量/时长/目标线已更新，资料全部保留')}
 else if(a==='sl-paper'){switchShenlunPaper(v);save();render();toast('申论切到'+slPaperCfg().en+'·'+slPaperCfg().name+'：练习池/方法已更新，资料全部保留')}
 else if(a==='copy-tool-url'){var ti=document.getElementById('tool-url');if(ti){try{ti.select();document.execCommand('copy');toast('地址已复制')}catch(e){toast('请长按地址手动复制')}}}
 else if(a==='export-library'){exportLibrary()}
 else if(a==='prompt-sheet'){aiNeedsSheet('prompts')}
 else if(a==='copy-prompt'){var pv=el.getAttribute('data-v'),ta=document.getElementById(pv==='affairs'?'pt-affairs':'pt-words');copyPrompt(pv,ta?ta.value:promptText(pv))}
 else if(a==='save-limit'){var lm=num(document.getElementById('set-limit').value);if(lm&&lm>0){ST.settings.dailyLimit=Math.round(lm);save();toast('上限已保存');renderMe()}}
 else if(a==='save-note-limit'){var nl=num(document.getElementById('set-note-limit').value);if(nl&&nl>0){ST.settings.noteLimit=Math.round(nl);save();toast('知识点上限已保存');renderMe()}}
 else if(a==='kind-manage'){kindSheet()}
 else if(a==='kind-new'){kindNew()}
 else if(a==='kind-load-kaoyan'){
  var exist=(ST.examKinds||[]).filter(function(k){return k.id==='kaoyan'})[0];
  if(exist){ST.activeKind='kaoyan';resetKindTypes();save();kindSheet();toast('已切到考研预置品类')}
  else{ST.examKinds.push(makeKaoyanKind());ST.activeKind='kaoyan';resetKindTypes();save();kindSheet();toast('考研预置已载入，科目和模块都能改')}
 }
 else if(a==='kind-switch'){kindSwitch(id)}
 else if(a==='kind-save'){kindSave()}
 else if(a==='kind-add-subject'){kindAddSubject()}
 else if(a==='kind-add-module'){kindAddModule(el.getAttribute('data-i'))}
 else if(a==='kind-del-subject'){kindSyncDraft();UI.kindDraft.subjects.splice(+el.getAttribute('data-i'),1);kindSheetRender()}
 else if(a==='kind-del-module'){kindSyncDraft();UI.kindDraft.subjects[+el.getAttribute('data-i')].modules.splice(+el.getAttribute('data-j'),1);kindSheetRender()}
 else if(a==='kind-delete'){kindDelete()}
 else if(a==='toggle-srs-anti'){ST.settings=ST.settings||{};ST.settings.srsAnti=!srsAntiEnabled();save();toast(ST.settings.srsAnti?'复习防堆积已开启':'已关闭，复习恢复原样');renderMe()}
 else if(a==='save-backup-remind'){var br=num(document.getElementById('set-backup-remind').value);if(br!=null&&br>=0){ST.settings.backupRemindDays=Math.min(90,Math.round(br));save();toast(br>0?'备份提醒已设为每 '+ST.settings.backupRemindDays+' 天':'备份提醒已关闭');renderMe()}}
 else if(a==='backup-remind-off'){ST.settings.backupRemindDays=0;save();renderWork();toast('已关闭备份提醒，需开可到「我的 → 数据管理」设置')}
 else if(a==='tier-sheet'){tierSheet()}
 else if(a==='save-tiers'){var tmods=[];(kindHasTables()?activeSubjects():[{modules:XC}]).forEach(function(s){(s.modules||[]).forEach(function(m){tmods.push(m)})});
  ['70','75','80'].forEach(function(k){var tb=kindHasTables()?{subs:{}}:{};if(!kindHasTables()){ST.tiers[k]=ST.tiers[k]||{}}tmods.forEach(function(m){
  var md=tb[m.key]=tb[m.key]||{subs:{}},c=document.querySelector('[data-tier="'+k+'"][data-m="'+m.key+'"][data-k="c"]:not([data-s])'),t=document.querySelector('[data-tier="'+k+'"][data-m="'+m.key+'"][data-k="t"]:not([data-s])'),r=document.querySelector('[data-tier="'+k+'"][data-m="'+m.key+'"][data-k="rate"]:not([data-s])');
  md.c=c&&c.value!==''?num(c.value):null;md.t=t&&t.value!==''?num(t.value):null;md.rate=r&&r.value!==''?num(r.value):null;
  md.subs=md.subs||{};(m.subs||[]).forEach(function(s){var sc=document.querySelector('[data-tier="'+k+'"][data-m="'+m.key+'"][data-s="'+s.key+'"][data-k="c"]'),st3=document.querySelector('[data-tier="'+k+'"][data-m="'+m.key+'"][data-s="'+s.key+'"][data-k="t"]'),sr=document.querySelector('[data-tier="'+k+'"][data-m="'+m.key+'"][data-s="'+s.key+'"][data-k="rate"]');md.subs[s.key]={c:sc&&sc.value!==''?num(sc.value):null,t:st3&&st3.value!==''?num(st3.value):null,rate:sr&&sr.value!==''?num(sr.value):null}});
 });if(kindHasTables()){var kk=activeKind();kk.tiers=kk.tiers||{};kk.tiers[k]=tb}else{Object.keys(tb).forEach(function(mk){ST.tiers[k][mk]=tb[mk]})}});save();hideSheet();toast('分档标准已保存（含细分）');renderMe()}
else if(a==='export'){exportData()}
else if(a==='backup-sheet'){backupSheet()}
else if(a==='backup-download'){var bf=UI.backupFile;if(bf){saveBlob(bf.blob,bf.name);markBackup();toast('备份已下载，记得上传到夸克网盘');renderMe()}}
else if(a==='backup-share'){var sf=UI.backupFile;if(!sf)return;var fl=new File([sf.blob],sf.name,{type:'application/json'});navigator.share({files:[fl],title:'考公工作台备份',text:'换手机时用它恢复数据'}).then(function(){markBackup();toast('已调起分享，选夸克网盘上传')}).catch(function(err){if(!err||err.name!=='AbortError')toast('分享失败，可先下载再手动上传')})}
else if(a==='backup-import'){document.getElementById('import-file').click()}
else if(a==='import'){document.getElementById('import-file').click()}
 else if(a==='clear-all'){confirmBox('清空所有数据？建议先导出备份，此操作不可撤销。',function(){ST=blankData();ST.papers=[seedPaper()];save();hideSheet();go('work')})}
 else if(a==='sheet-close'){if(UI.fdTick){clearInterval(UI.fdTick);UI.fdTick=null}hideSheet();if(UI.tab==='work')renderWork()}
 else if(a==='confirm-yes'){var cb=document.getElementById('sheet')._cb;hideSheet();if(cb)cb()}
});
document.addEventListener('input',function(e){
 var t=e.target;if(!t||t.id!=='srch-mistake'&&t.id!=='srch-note')return;
 var sc=t.getAttribute('data-scope'),val=t.value,pos=t.selectionStart;
 if(sc==='mistake')UI.searchMistake=val;else UI.searchNote=val;
 render();
 var again=document.getElementById(t.id);if(again){again.focus();try{again.setSelectionRange(pos,pos)}catch(err){}}
});
document.addEventListener('change',function(e){
 if(e.target.id==='sel-paper'){UI.anaPaper=e.target.value;renderAnalysis()}
 if(e.target.id==='import-file'){var f=e.target.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){try{var o=JSON.parse(rd.result);if(!o.papers)throw new Error('bad');var imgs=o._images||{};delete o._images;ST=o;normalize();save();Object.keys(imgs).forEach(function(k){idbPut(k,imgs[k]).catch(function(){})});try{localStorage.setItem('kg-last-backup',o.exportedAt||new Date().toISOString())}catch(e){};toast('导入成功（含图片和录音）');go('work')}catch(err){toast('文件格式不对')}};rd.readAsText(f);e.target.value=''}
 if(e.target.id==='ex-audio'){
  var af=e.target.files[0],tp=e.target.getAttribute('data-ex-type')||'xingce';if(!af)return;
  toast('正在保存录音 0%…');
  idbPutAudio(examAudioUrl(tp),af,function(done,total){toast('正在保存录音 '+Math.round(done/total*100)+'%…')})
  .then(function(meta){
   ST.examCfg=ST.examCfg||{};ST.examCfg.audioNames=ST.examCfg.audioNames||{};
   ST.examCfg.audioNames[examAudioUrl(tp)]=af.name.replace(/\.[^.]+$/,'');
   save();renderExam();toast('录音已存本机，'+Math.round(meta.size/1048576)+'MB，以后不用再导');
  }).catch(function(err){toast('录音保存失败：'+((err&&err.message)||'存储空间不足'))});
  e.target.value=''
 }
});
document.getElementById('mask').addEventListener('click',hideSheet);
var WNAV_TICK=false;
window.addEventListener('scroll',function(){
 if(UI.tab!=='work'||WNAV_TICK)return;
 WNAV_TICK=true;requestAnimationFrame(function(){WNAV_TICK=false;workNavHighlight()});
},{passive:true});
load();ensureKinds();applyVariantTotals();rolloverTasks();UI.rebased=maybeRebaseOverdue();
/* v212：GitHub 私有仓库双向同步——拉取到新数据后重载界面 */
if(window.SYNC){
 SYNC.on(function(ev){
  if(ev.type==='pull-changed'){
   try{load();ensureKinds();applyVariantTotals();renderNav();render();toast('已从'+(ev.from==='pc'?'电脑':'手机')+'同步最新数据');}catch(e){}
   if(typeof drillAlertsQueue==='function')drillAlertsQueue();
  }
  /* v303：题图从云端补齐后重绘当前页，错题题目不再空白 */
  if(ev.type==='img-pull'){try{render()}catch(e){}}
  if(ev.type==='error'&&UI.tab==='me'&&UI.meSettingsOpen){try{renderMe()}catch(e){}}
 });
 if(SYNC.available)SYNC.autoOn();
 setTimeout(function(){if(SYNC.available&&SYNC.enabled)SYNC.pull(false).catch(function(){})},1200);
}
/* v217：电脑端值守罚单结算——先拉云端再结算，避免和云同步相互覆盖；延时 1.8s 让首屏和同步都起来 */
setTimeout(function(){if(typeof settlePcGuard==='function')settlePcGuard();if(typeof settleApkGuard==='function')settleApkGuard();if(typeof syncWakeRampEarly==='function')syncWakeRampEarly();if(typeof collectDeviceUsage==='function')collectDeviceUsage()},1800);
/* v315：题单开始/结束时段提醒——启动/跨天/数据变更后全量重排，网页版前台轮询兜底 */
setTimeout(function(){if(typeof drillAlertsSync==='function')drillAlertsSync()},2500);
setInterval(function(){if(typeof drillAlertPoll==='function')drillAlertPoll();if(typeof dayRolloverCheck==='function'&&dayRolloverCheck()&&typeof drillAlertsSync==='function')drillAlertsSync()},20000);
/* v260：APK 值守罚单明细 + 使用时长，定时与切回前台时同步 */
setInterval(function(){if(typeof settleApkGuard==='function')settleApkGuard();if(typeof collectDeviceUsage==='function')collectDeviceUsage()},60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden){if(typeof settleApkGuard==='function')settleApkGuard();if(typeof collectDeviceUsage==='function')collectDeviceUsage();if(typeof drillAlertsSync==='function')drillAlertsSync()}});
/* 从守卫页返回时带 ?tab=xxx，恢复到来源页签 */
try{var _q=new URLSearchParams(location.search).get('tab');if(_q&&['work','game','add','analysis','mistakes','recite','notes','me'].indexOf(_q)>=0){UI.tab=_q;document.querySelectorAll('.page').forEach(function(el){el.classList.remove('on')});var _pg=document.getElementById('page-'+_q);if(_pg)_pg.classList.add('on')}}catch(e){}
document.addEventListener('change',function(e){
 if(e.target&&e.target.id==='dr-date'){UI.drDate=e.target.value;UI.drDraft=null;renderAdd();}
 var pc=e.target&&e.target.getAttribute&&e.target.getAttribute('data-pick-cat');
 if(pc){
  var w=usageWg(),al=w?ST.usage.allow:ST.usage.pcAllow;
  al=Array.isArray(al)?al.slice():[];
  var pi=al.indexOf(pc),val=e.target.value;
  ST.usage.overrides=ST.usage.overrides||{};
  if(!val){if(pi>=0)al.splice(pi,1);delete ST.usage.overrides[pc];}
  else{if(pi<0)al.push(pc);ST.usage.overrides[pc]=val;}
  if(w)ST.usage.allow=al;else ST.usage.pcAllow=al;
  save();usagePushPcConfig();
  var nm=(UI.usagePickApps||[]).filter(function(x){return x.pkg===pc}).map(function(x){return x.name})[0]||USAGE_LABELS[pc]||pc;
  toast(val?'已把「'+nm+'」归为「'+((USAGE_CATS.find(function(c){return c.key===val})||{}).name||val)+'」':'已把「'+nm+'」移出统计');
  var pl=document.getElementById('usage-pick-list');if(pl)pl.innerHTML=usagePickGroupsHTML();
  return;
 }
});
document.addEventListener('input',function(e){
 if(e.target&&e.target.id==='usage-pick-q'){UI.usagePickQ=e.target.value;var pl=document.getElementById('usage-pick-list');if(pl)pl.innerHTML=usagePickGroupsHTML()}
});
renderNav();render();initImgViewer();
if(UI.rebased>0)setTimeout(function(){toast('断更的 '+UI.rebased+' 项复习已摊到后面几天，慢慢来 ✅')},500);
if(window.innerWidth>820&&ST.sbCollapsed)document.body.classList.add('sb-collapsed');
renderSidebar();
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js?v='+APP_VER.slice(1)).catch(function(){})});
/* v307：跨天自动重绘——App 长时间不关时，0 点后自动切到新的一天，不再停在昨天 */
UI.renderDay=today();
function dayRolloverCheck(){
 var d=today();
 if(UI.renderDay===d)return false;
 UI.renderDay=d;delete UI.viewDate;delete UI.drDraft;
 try{renderNav();render();toast('新的一天 '+cnDate(d)+' 已自动刷新');}catch(e){}
 return true;
}
/* v285：当日截止自动结算 */
setInterval(function(){
 var c=classState(),d=today();
 dayRolloverCheck();
 if(c.enabled&&UI.classSettleDay!==d&&classNowMin()>=classCutoffMin()){UI.classSettleDay=d;classSettleDay(d,false)}
},1000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)dayRolloverCheck()});
/* v201：守卫页内嵌高度自适应——iframe 把内容高度报上来，跟着长高 */
window.addEventListener('message',function(e){if(!e||!e.data||e.data.type!=='guard-h')return;var f=document.getElementById('guardEmbed');if(f&&e.data.h>0)f.style.height=e.data.h+'px'});
/* v201：把顶层 Capacitor 桥注入内嵌守卫页，否则 iframe 里拿不到原生插件 */
document.addEventListener('load',function(e){var f=e.target&&e.target.id==='guardEmbed'?e.target:document.getElementById('guardEmbed');if(f&&window.Capacitor){try{f.contentWindow.Capacitor=window.Capacitor}catch(err){}}},true);
