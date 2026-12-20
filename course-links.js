/* 考公罗盘 · 任务一键打开网课（电脑端 + 网站版；手机版不加载本文件）
 * 任务 [课NN] 编号 / 课程名 → 课程主页链接。
 * 超格系的课有官网课程主页（chaogejiaoyu.com），已登录可直接看；
 * 薛睿/花生/齐麟等网盘课只在夸克，用文件夹深链；无主页的超格专项课用官网搜索。
 * 夸克深链格式经真机验证：https://pan.quark.cn/list#/list/all/<fid>-<encodeURIComponent(folder)>
 */
window.KG_COURSE_LINKS = (function(){
  var CHAO = 'https://chaogejiaoyu.com';
  var SHARE = 'https://pan.quark.cn/s/b7f35bcbb2f9';
  function chao(id){ return CHAO + '/course/' + id; }                 // 超格课程主页
  function room(id){ return CHAO + '/course/room/' + id; }            // 超格单讲回放
  function chaoSearch(kw){ return CHAO + '/search?keyword=' + encodeURIComponent(kw); }
  function folder(fid, name){ return 'https://pan.quark.cn/list#/list/all/' + fid + '-' + encodeURIComponent(name); }
  function search(kw){ return 'https://pan.quark.cn/list#/list/search?keyword=' + encodeURIComponent(kw); }

  /* key = 课编号（两位字符串）。url 一律指向「课程主页」，点开就能看。 */
  var C = {
    /* —— 超格系：官网课程主页（已登录可直接看） —— */
    '01': { name:'超格理论实战', url:chao('513471'), note:'超格官网·理论实战班（全家桶第一阶段）' },
    '02': { name:'超格夸夸刷', url:chao('518689'), note:'超格官网·夸夸刷刷题营（全家桶第二阶段）' },
    '03': { name:'超格超大杯刷题营', url:chao('547372'), note:'超格官网·3月省考版超大杯（含2500题）' },
    '04': { name:'超格套卷＋冲刺点睛', url:chao('532921'), note:'超格官网·套卷实战+冲刺点睛礼包' },
    '05': { name:'事业编A快学桶', url:chao('544379'), note:'超格官网·事业单位快学礼包' },
    '06': { name:'超格政治理论早自习', url:chao('530378'), note:'超格官网·政治理论背诵手册·3月省考版' },
    '07': { name:'超格挑战图推700题', url:chaoSearch('图推 700题'), note:'超格官网搜索（专项课无独立主页）' },
    '08': { name:'超格老于言语进阶600题', url:chaoSearch('言语 600题'), note:'超格官网搜索（专项课无独立主页）' },
    '09': { name:'超格逻辑填空400词', url:chaoSearch('逻辑填空 400词'), note:'超格官网搜索（专项课无独立主页）' },
    '10': { name:'超格老牟深算·速算大练兵', url:room('513563'), note:'超格官网·速算技巧回放' },
    '23': { name:'超格璐璐·政治理论碎碎念', url:chaoSearch('璐璐 政治理论'), note:'超格官网搜索' },
    /* —— 网盘系：只在夸克，用文件夹深链 —— */
    '11': { name:'薛睿·逻辑判断系统课', url:folder('d39e6a4729bc415689ab9bec69695cd1','【029】2027年公考薛睿逻辑判断系统课') },
    '12': { name:'薛睿·一拖五系统课', url:folder('70442b640ce141f3abf860d360c21679','【027】2027年公考薛睿一拖五系统课（实战应用指南）') },
    '13': { name:'花生十三·逻辑判断600题精讲', url:folder('007ba279fb2943f281f256fe3f98fb9e','2027花生十三逻辑判断600题精讲课') },
    '14': { name:'花生十三·资料分析600题精讲', url:folder('98d824f90c3345219f7b9c4822f8683a','2027花生十三资料分析600题精讲课') },
    '15': { name:'花生十三·片段阅读600题精讲', url:folder('c197133f63cc4e9f8013627b1b885a37','片段阅读600题') },
    '16': { name:'花生十三·数量关系600题精讲', url:folder('b904e57a9d4d4b329c70bb1845c9586e','2027年花生十三数量关系600题精讲') },
    '17': { name:'齐麟·判断推理刷题组', url:folder('007515e6c5f94906904ba46ed8e3e7e5','【刷题】王晓霞判断刷题组（2023-2027）') },
    '18': { name:'欣说言语·刷题集', url:folder('bcef27086eca4264825013f01a05c3fb','【刷题】欣说言语刷题集（2023-2027）') },
    '19': { name:'袁东·申论大作文领跑营', url:folder('6667df8e371645db9d02411e02f14d4a','2027年国省考袁东申论大作文领跑营') },
    '20': { name:'小黑·政治理论常识全家桶（法律部分）', url:folder('4b5c8a522d844a1ba94c6a536f3d4e65','法律篇') },
    '21': { name:'陈怀安·资料分析系统课', url:folder('8be9d19765c64f03a81b8d52ed17bad8','2027陈怀安行测圣经资料分析系统课') },
    '22': { name:'四海拾伊·数量基础理论课', url:folder('8f56937b724640ba855bd72436df396c','2027四海拾伊数量基础理论课') }
  };

  function byCode(k){ var c=C[k]; return c?{code:k,name:c.name,url:c.url,note:c.note||''}:null; }
  /* 任务显示的是课程名（[课NN] 已被清洗成结构化 ref）。优先按课程名匹配；原始文本还留着 [课NN] 时也认。 */
  function pick(text, courseName){
    var m = String(text||'').match(/\[课\s*(\d{1,2})/);
    if(m) return byCode(('0'+m[1]).slice(-2));
    var nm = String(courseName||'').trim();
    if(!nm) return null;
    var keys=Object.keys(C);
    for(var i=0;i<keys.length;i++){
      var c=C[keys[i]];
      if(nm===c.name||nm.indexOf(c.name)>=0||c.name.indexOf(nm)>=0) return byCode(keys[i]);
    }
    var alias={'政治早自习':'06','政治理论早自习':'06','夸夸刷':'02','超大杯':'03','套卷点睛':'04','套卷实战':'04',
      '理论实战':'01','老于言语':'08','速算大练兵':'10','速算技巧':'10','逻辑判断':'11','一拖五':'12','资料分析':'14',
      '片段阅读':'15','数量关系':'16','判断推理刷题':'17','欣说言语':'18','申论大作文':'19','政治常识':'20','陈怀安':'21','四海拾伊':'22'};
    for(var a in alias) if(nm.indexOf(a)>=0) return byCode(alias[a]);
    return null;
  }
  return { pick:pick, share:SHARE, all:C };
})();
