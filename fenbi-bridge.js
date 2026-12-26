/* 考公工作台 × 粉笔 Kindle 插件 · 自动收取桥接（v284）
 * 独立文件：不改动 app.js / sync.js 的既有函数。
 * 复用 window.SYNC.cfg（token/owner/repo），定时扫 GitHub 私有仓库 fenbi-inbox/，
 * 按题目 key 去重写入 ST.mistakes / ST.practiceLogs，再走 SYNC.schedulePush 推给电脑和手机。
 */
(function () {
'use strict';

var API = 'https://api.github.com';
var INBOX = 'fenbi-inbox';
var DONE_KEY = 'kg-fenbi-done';
var LAST_KEY = 'kg-fenbi-last';
var SOURCE_TYPE = '粉笔 · Kindle';
var MATERIAL_ID = 'fenbi-kindle-mat';
var TOPIC_ID = 'fenbi-kindle-topic';
var TAG_LABEL = {
  careless: '粗心', memory: '没记住', misread: '看错题',
  unknown: '不会', guessed: '蒙对存疑'
};
var TAG_CODES = {
  careless: ['3.1', '3.2', '3.3', '3.4'],
  memory:   ['1.1', '1.3', '1.4', '1.5'],
  misread:  ['2.1', '2.2', '2.3', '2.4', '2.5'],
  unknown:  ['1.2', '1.4', '1.5'],
  guessed:  ['4.5']
};
var MODULE_KW = [
  ['言语理解', /言语|逻辑填空|片段阅读|成语|语句/],
  ['判断推理', /判断|图形推理|定义判断|类比推理|逻辑判断|一拖五/],
  ['资料分析', /资料分析|增长率|比重|基期|现期/],
  ['数量关系', /数量|数学运算|工程|行程/],
  ['政治理论', /政治|时政|理论/],
  ['常识判断', /常识|法律|人文|科技/],
  ['申论', /申论/]
];

var state = { running: false, busy: false, lastCount: 0, lastError: '' };

function cfg() {
  return (window.SYNC && window.SYNC.cfg) || null;
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
  });
}
function doneList() {
  try { var a = JSON.parse(localStorage.getItem(DONE_KEY) || '[]'); return Array.isArray(a) ? a : []; }
  catch (e) { return []; }
}
function markDone(name) {
  var a = doneList();
  if (a.indexOf(name) < 0) a.push(name);
  try { localStorage.setItem(DONE_KEY, JSON.stringify(a.slice(-500))); } catch (e) {}
}
function req(path, opt) {
  var c = cfg();
  if (!c || !c.token) return Promise.reject(new Error('未配置云同步 token'));
  opt = opt || {};
  var h = {
    'Accept': 'application/vnd.github+json',
    'Authorization': 'Bearer ' + c.token,
    'User-Agent': 'kg-fenbi-bridge',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (opt.body) h['Content-Type'] = 'application/json';
  return fetch(API + '/repos/' + c.owner + '/' + c.repo + path, {
    method: opt.method || 'GET', headers: h,
    body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store'
  }).then(function (r) {
    if (r.status === 404) return null;
    if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ' ' + t.slice(0, 120)); });
    return r.json();
  });
}
function b64ToText(b64) {
  var bin = atob(String(b64 || '').replace(/\s/g, ''));
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}
function guessModule(text) {
  text = String(text || '');
  for (var i = 0; i < MODULE_KW.length; i++) {
    if (MODULE_KW[i][1].test(text)) return MODULE_KW[i][0];
  }
  return '';
}
function normModule(name) {
  var m = guessModule(name);
  if (m) return m;
  var hit = (window.XC || []).filter(function (x) { return name && name.indexOf(x.name) >= 0; })[0];
  return hit ? hit.name : '';
}
function normSub(module, sub) {
  sub = String(sub || '').trim();
  if (!sub || !module) return '';
  var entry = (window.XC || []).filter(function (x) { return x.name === module; })[0];
  var hit = entry && (entry.subs || []).filter(function (s) { return sub.indexOf(s.name) >= 0 || s.name.indexOf(sub) >= 0; })[0];
  return hit ? hit.name : '';
}

function ensureMaterial() {
  if (!Array.isArray(ST.materials)) ST.materials = [];
  var mat = ST.materials.filter(function (x) { return x && x.id === MATERIAL_ID; })[0];
  if (!mat) {
    mat = {
      id: MATERIAL_ID, name: '粉笔 · Kindle',
      topics: [{ id: TOPIC_ID, name: 'Kindle 专项练习', status: '在看' }],
      lastNote: '由 Kindle 粉笔插件自动同步', createdAt: Date.now()
    };
    ST.materials.push(mat);
  }
  if (!Array.isArray(mat.topics)) mat.topics = [];
  if (!mat.topics.some(function (t) { return t.id === TOPIC_ID; })) {
    mat.topics.push({ id: TOPIC_ID, name: 'Kindle 专项练习', status: '在看' });
  }
  return mat;
}

function buildMistake(session, item, idx) {
  var opts = (item.options || []).map(function (o) { return (o.k || '') + '. ' + (o.t || ''); }).join('\n');
  var stem = (item.material ? '【材料】' + item.material + '\n\n' : '') + (item.stem || '') + (opts ? '\n' + opts : '');
  var ans = '【正确答案】' + (item.answer || '') + '\n【你的作答】' + (item.mine || '未作答')
    + (item.analysis ? '\n\n【粉笔解析】\n' + item.analysis : '');
  var mod = normModule(session.module || session.title || '') || guessModule(item.stem || '');
  var sub = normSub(mod, session.subModule || '');
  var tag = item.tag || '';
  var note = item.myNote || '';
  var d = today();
  return {
    id: uid(),
    examType: (session.module && session.module.indexOf('申论') >= 0) ? 'shenlun' : 'xingce',
    sourceType: SOURCE_TYPE,
    sourceName: session.title || (session.module || '粉笔 · Kindle'),
    sourceDetail: '第 ' + (item.qNo || idx + 1) + ' 题' + (session.date ? ' · ' + session.date : ''),
    module: mod || '其他',
    subModule: sub,
    qNo: String(item.qNo || ''),
    freq: '', difficulty: '',
    content: stem,
    answer: ans,
    category: '', reasonCode: '', reasonDetail: note,
    fixMethod: '', concrete: '',
    reasons: [{ category: '', reasonCode: '', reasonDetail: note, fixMethod: '', concrete: '' }],
    noteLinks: [],
    baseDate: d,
    due: d,
    srs: { due: d, interval: 0, reps: 0, lapses: 0 },
    rounds: [],
    imgId: '', answerImgId: '', understandImgId: '', stemImgId: '', stemLabel: '',
    review5: {},
    createdAt: Date.now(),
    fenbi: {
      sessionId: session.id,
      key: String(item.key || ''),
      tag: tag, tagLabel: TAG_LABEL[tag] || '',
      myNote: note,
      starred: !!item.starred,
      hasImage: !!item.hasImage,
      images: Array.isArray(item.images) ? item.images : [],
      pendingReason: true,
      importedAt: Date.now()
    }
  };
}

function itemKey(session, item) {
  return String(item.key || '') + '|' + String(item.stem || '').slice(0, 60);
}

function applyPayload(payload) {
  if (!payload || payload.schema !== 'kaogong.fenbi.export/1' || !Array.isArray(payload.sessions)) return 0;
  if (!Array.isArray(ST.mistakes)) ST.mistakes = [];
  if (!Array.isArray(ST.practiceLogs)) ST.practiceLogs = [];
  var existing = {};
  ST.mistakes.forEach(function (m) {
    if (m && m.fenbi && m.fenbi.key) existing[m.fenbi.key + '|' + String(m.content || '').slice(0, 60)] = true;
  });
  var added = 0, logs = 0;
  payload.sessions.forEach(function (s) {
    if (!s || !Array.isArray(s.items)) return;
    var items = s.items || [];
    items.forEach(function (item, idx) {
      var k = itemKey(s, item);
      if (existing[k]) return;
      existing[k] = true;
      ST.mistakes.push(buildMistake(s, item, idx));
      added++;
    });
    var logId = 'fb-log-' + s.id;
    if (!ST.practiceLogs.some(function (l) { return l && l.fenbiId === logId; })) {
      ensureMaterial();
      ST.practiceLogs.push({
        id: uid(), fenbiId: logId,
        materialId: MATERIAL_ID, topicId: TOPIC_ID,
        materialName: '粉笔 · Kindle',
        topicName: s.subModule || s.module || '专项练习',
        module: normModule(s.module || s.title || '') || '其他',
        subKey: '',
        total: Number(s.total) || 0,
        correct: Number(s.correct) || 0,
        tier: ST.tier || '70',
        planRate: null,
        note: 'Kindle 粉笔练习 · 用时 ' + (Number(s.durationSec) || 0) + ' 秒',
        date: s.date || today(),
        createdAt: Date.now()
      });
      logs++;
    }
  });
  if (added || logs) save();
  return added;
}

function collect(silent) {
  if (state.busy) return Promise.resolve(0);
  if (!cfg() || !cfg().token) return Promise.resolve(0);
  state.busy = true;
  var done = doneList();
  return req('/contents/' + INBOX).then(function (files) {
    if (!Array.isArray(files) || !files.length) return 0;
    var fresh = files.filter(function (f) { return f && /\.json$/i.test(f.name) && done.indexOf(f.name) < 0; });
    if (!fresh.length) return 0;
    var chain = Promise.resolve();
    var total = 0;
    fresh.forEach(function (f) {
      chain = chain.then(function () {
        return req('/contents/' + INBOX + '/' + encodeURIComponent(f.name)).then(function (o) {
          if (!o || !o.content) return;
          var text = b64ToText(o.content);
          var payload = JSON.parse(text);
          total += applyPayload(payload);
          markDone(f.name);
        }).catch(function (e) {
          state.lastError = String(e && e.message || e);
          console.warn('[FenbiBridge] skip', f.name, state.lastError);
        });
      });
    });
    return chain.then(function () { return total; });
  }).catch(function (e) {
    state.lastError = String(e && e.message || e);
    if (!silent) console.warn('[FenbiBridge] collect failed', state.lastError);
    return 0;
  }).then(function (n) {
    state.busy = false;
    state.lastCount += n;
    try { localStorage.setItem(LAST_KEY, String(Date.now())); } catch (e) {}
    if (n > 0 && typeof toast === 'function') {
      toast('已从 Kindle 收取 ' + n + ' 道错题，已同步到三端');
    }
    return n;
  });
}

/* ---------- 详情增强：待补细分错因 + 粉笔原图 ---------- */
function detailEnhance(id) {
  var sheet = document.getElementById('sheet');
  if (!sheet || !sheet.classList.contains('on')) return;
  var m = getMistake(id);
  if (!m || !m.fenbi) return;
  if (sheet.querySelector('[data-fenbi-ui="detail"]')) return;
  var fb = m.fenbi;
  var tag = fb.tagLabel || TAG_LABEL[fb.tag] || '';
  var codes = TAG_CODES[fb.tag] || [];
  var h = '<div class="card" data-fenbi-ui="detail" style="margin-bottom:10px;border:1px solid #E8E2F5;background:#FBFAFE">';
  h += '<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:5px">'
    + '<b style="font-size:12px">粉笔 · Kindle</b><span class="tiny muted">' + esc(m.sourceDetail || '') + '</span></div>';
  h += '<div class="tiny muted" style="line-height:1.6">'
    + '现象初标：' + (tag ? '<b>' + esc(tag) + '</b>' : '未标')
    + (fb.myNote ? ' · 思路：' + esc(fb.myNote) : '')
    + (fb.starred ? ' · ★ 存疑' : '')
    + (m.reasonCode ? ' · 细分错因：' + esc(reasonCodeText(m.reasonCode)) : ' · <b style="color:#534AB7">待补细分错因</b>')
    + '</div>';
  if (!m.reasonCode && codes.length) {
    h += '<div class="tiny" style="margin:7px 0 4px;color:#5F5E5A">点一个细码补齐（自动带出一级错因和改正方法）：</div>';
    h += '<div class="row" style="gap:5px;flex-wrap:wrap">';
    codes.forEach(function (c) {
      var d = (window.DICT || []).filter(function (x) { return x[0] === c; })[0];
      h += '<button class="btn sm" type="button" data-fb-code="' + esc(c) + '" data-fb-id="' + esc(m.id) + '" '
        + 'style="border-color:#DCD5F0;background:#fff;color:#534AB7">' + esc(c) + ' ' + esc(d ? d[1].slice(0, 12) : '') + '</button>';
    });
    h += '<button class="btn sm" type="button" data-fb-code="__all__" data-fb-id="' + esc(m.id) + '">完整错因表单…</button>';
    h += '</div>';
  }
  if (fb.hasImage && Array.isArray(fb.images) && fb.images.length) {
    h += '<div style="margin-top:8px"><button class="btn sm" type="button" data-fb-img="' + esc(m.id) + '">🖼 查看粉笔原图（' + fb.images.length + ' 张）</button></div>';
  }
  h += '</div>';
  var target = sheet.querySelector('h2');
  if (target && target.parentNode) target.parentNode.insertAdjacentHTML('afterend', h);
  else sheet.insertAdjacentHTML('afterbegin', h);
}

function bindDetailEvents() {
  var sheet = document.getElementById('sheet');
  if (!sheet || sheet.dataset.fenbiBound) return;
  sheet.dataset.fenbiBound = '1';
  sheet.addEventListener('click', function (e) {
    var codeBtn = e.target.closest('[data-fb-code]');
    if (codeBtn) {
      var id = codeBtn.getAttribute('data-fb-id');
      var code = codeBtn.getAttribute('data-fb-code');
      if (code === '__all__') { mistakeForm(getMistake(id)); return; }
      var m = getMistake(id);
      var d = (window.DICT || []).filter(function (x) { return x[0] === code; })[0];
      if (!m || !d) return;
      var cat = (window.CATS || [])[parseInt(code, 10) - 1] || '';
      m.category = cat;
      m.reasonCode = code;
      m.fixMethod = d[2] || '';
      m.reasons = [{ category: cat, reasonCode: code, reasonDetail: m.reasonDetail || '', fixMethod: m.fixMethod, concrete: '' }];
      if (m.fenbi) m.fenbi.pendingReason = false;
      save();
      if (typeof toast === 'function') toast('已补细分错因：' + code);
      sheet.querySelector('[data-fenbi-ui="detail"]').remove();
      detailEnhance(id);
      return;
    }
    var imgBtn = e.target.closest('[data-fb-img]');
    if (imgBtn) {
      var mi = getMistake(imgBtn.getAttribute('data-fb-img'));
      if (!mi || !mi.fenbi || !mi.fenbi.images || !mi.fenbi.images.length) return;
      var urls = mi.fenbi.images;
      var html = '<h2>粉笔原图</h2><div class="tiny muted" style="margin-bottom:8px">联网从粉笔图片地址加载；共 ' + urls.length + ' 张。</div>';
      urls.forEach(function (u, i) {
        html += '<div class="card tight" style="margin-bottom:8px"><div class="tiny muted">图 ' + (i + 1) + '</div>'
          + '<img class="zoomimg" src="' + esc(u) + '" style="width:100%;max-height:340px;object-fit:contain;border-radius:8px;background:#F1EFE8" alt="粉笔原图"></div>';
      });
      if (typeof showSheet === 'function') showSheet(html, true);
    }
  });
}

/* 错题本顶部挂「⇅ 收取粉笔」按钮（不改 app.js） */
function decorateList() {
  var app = document.getElementById('app');
  if (!app) return;
  var heads = app.querySelectorAll('.head');
  for (var i = 0; i < heads.length; i++) {
    var h1 = heads[i].querySelector('h1');
    if (!h1 || h1.textContent.indexOf('错题本') < 0) continue;
    if (heads[i].querySelector('[data-fenbi-ui="sync"]')) continue;
    var b = document.createElement('button');
    b.className = 'btn sm';
    b.setAttribute('data-fenbi-ui', 'sync');
    b.textContent = '⇅ 收取粉笔';
    b.title = '从 GitHub 收件箱收取 Kindle 上刷的错题';
    b.addEventListener('click', function () {
      if (typeof toast === 'function') toast('正在收取 Kindle 错题…');
      collect(false).then(function (n) {
        if (typeof render === 'function') render();
      });
    });
    var target = heads[i].querySelector('[data-act="pack-import"]');
    if (target && target.parentNode) target.parentNode.insertBefore(b, target);
    else heads[i].appendChild(b);
  }
}

function start() {
  if (state.running) return;
  state.running = true;
  // 运行时包装 mistakeDetail，拿到错题 id 后注入细分错因与原图入口
  if (typeof window.mistakeDetail === 'function') {
    var orig = window.mistakeDetail;
    window.mistakeDetail = function (id) {
      orig(id);
      try { bindDetailEvents(); detailEnhance(id); } catch (e) {}
    };
  }
  var observer = new MutationObserver(function () {
    try { decorateList(); } catch (e) {}
  });
  var app = document.getElementById('app');
  if (app) observer.observe(app, { childList: true, subtree: true });
  decorateList();

  // 启动收取 + 30 秒轮询 + 切回前台收取，和 SYNC 的节奏一致
  function tick() {
    if (cfg() && cfg().token && !state.busy) collect(true);
  }
  setTimeout(tick, 2200);
  setInterval(tick, 30000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') setTimeout(tick, 600);
  });
  if (window.SYNC && typeof SYNC.on === 'function') {
    SYNC.on(function (ev) {
      if (ev.type === 'enabled' || ev.type === 'pull-changed') setTimeout(tick, 1500);
    });
  }
}

window.FenbiBridge = {
  collect: collect,
  syncNow: function () { return collect(false); },
  status: function () {
    var c = cfg();
    return {
      available: !!(c && c.token),
      busy: state.busy,
      totalImported: state.lastCount,
      doneFiles: doneList().length,
      lastError: state.lastError
    };
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
})();
