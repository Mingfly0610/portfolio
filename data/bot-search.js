/* 小銘 的作品搜尋引擎 —— 讓小銘「讀得懂」data/projects.js 裡所有作品
   做法：把每件作品的名稱、客戶、負責項目、年份、分類，以及專案內容全文都整理成可搜尋文字，
   訪客輸入的字只要在其中出現，小銘就會找出對應作品並用內容回答。
   新增作品只要寫進 data/projects.js，小銘就會自動認得，不用改這裡。
   想讓某個說法也對得到作品（例如「尾牙」對到「旺年會」），加在下面的 SYN 同義詞即可。 */
(function () {
  const CAT = { event: '平面視覺設計', animation: '動態視覺設計', programming: '互動網頁設計' };
  // 同義詞：訪客輸入左邊的字，也會用右邊的字去搜尋
  const SYN = {
    '徵才': ['就業博覽會', '就業博', '就博'], '就博': ['就業博覽會', '徵才'], '博覽會': ['就業博覽會'],
    '尾牙': ['旺年會'], '年會': ['旺年會'], '家庭日': ['家庭日'], '開幕': ['成立典禮', '啟動儀式'], '典禮': ['啟動儀式', '成立典禮'],
    '影片': ['動畫'], '短片': ['動畫'], '動態': ['動畫', '動態'], '片頭': ['啟動儀式動畫', '進場前導動畫'], '開場': ['啟動儀式', '進場前導'],
    '懶人包': ['懶人包'], '抽獎': ['抽獎'], '塗鴉': ['塗鴉牆'], '賽車': ['racing', '派對遊戲'], '競速': ['racing'],
    '島': ['求職島'], '心理測驗': ['人格', '適性', '風格', '測驗'], '測驗': ['人格', '適性', '風格'], '人格': ['人格', '風格'],
    '3d': ['3d'], '網站': ['作品集網站'], '安全': ['職業安全', '安全衛生'], '消防': ['消防局'], '菸酒': ['菸酒法令'],
    '客家': ['客家魂', '客家事務'], '台積電': ['台積公司'], '台積': ['台積公司'], '佈置': ['佈置', '背板', '攤位'], '攤位': ['攤位', '背板']
  };
  // 太常見、對找作品沒幫助的字
  const STOP = new Set(['你是', '的嗎', '你的', '我的', '他的', '是什', '作品', '專案', '案子', '什麼', '哪些', '有沒', '沒有', '可以', '怎麼', '告訴', '介紹', '一下', '關於', '請問', '想知', '知道', '你們', '你有', '我想', '想看', '看看', '一個', '這個', '那個', '是不', '不是', '有哪', '哪個', '的作', '設計', '活動', '視覺', 'ai', '協作', '完成', '開發', '互動', '網頁', '做過', '做的', '有做', '的案', '的專']);

  const norm = s => String(s).toLowerCase().replace(/[\s,.。，、！!？?~～…\-_'"「」『』()（）:：;；/／·・|｜&＆+＋]/g, '');
  const strip = h => String(h || '').replace(/<\/(h4|p|li|div)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[ \t　]+/g, ' ');
  const cleanTitle = t => String(t).replace(/\s+/g, ' ').trim();

  function sections(p) {   // 把專案內容依小標題（專案背景、設計思維…）拆開
    const out = [], html = String(p.detailsHTML || ''), re = /<h4[^>]*>([\s\S]*?)<\/h4>/gi;
    let m, last = null, idx = 0;
    const heads = []; while ((m = re.exec(html))) heads.push({ h: strip(m[1]).replace(/\s+/g, ' ').trim(), s: m.index, e: re.lastIndex });
    heads.forEach((h, i) => { const body = strip(html.slice(h.e, i + 1 < heads.length ? heads[i + 1].s : html.length)).replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n{2,}/g, '\n').trim(); if (h.h && body) out.push({ h: h.h, t: body }); });
    if (!out.length) { const t = strip(html).replace(/\s+/g, ' ').trim(); if (t) out.push({ h: '作品介紹', t }); }
    return out;
  }

  let CLAIM = [];   // 小銘「一般問答」的關鍵字，先從問句裡拿掉，剩下的才拿去找作品（例如「介紹一下求職島」→「求職島」）
  function tokens(q) {
    let n = norm(q); CLAIM.forEach(k => { n = n.split(k).join(' '); }); n = n.replace(/\s+/g, ' ');
    const set = new Set();
    (n.match(/[a-z0-9]+/g) || []).forEach(w => { if (w.length >= 2) set.add(w); });
    (n.match(/[㐀-鿿]+/g) || []).forEach(run => { for (let i = 0; i + 2 <= run.length; i++) set.add(run.slice(i, i + 2)); });
    Object.keys(SYN).forEach(k => { if (n.includes(norm(k))) SYN[k].forEach(s => set.add(norm(s))); });
    return [...set].filter(t => !STOP.has(t));
  }

  function create(P, QA) {
    const N = P.length || 1;
    const idx = P.map((p, i) => {
      const S = norm([cleanTitle(p.title), CAT[p.category] || '', p.client && p.client !== '—' ? p.client : '', p.role || '', p.year + '年'].join(' '));
      const secs = sections(p), W = norm(secs.map(s => s.h + s.t).join(' '));
      return { i, p, S, W, secs };
    });
    const qaClaimed = new Set(); (QA || []).forEach(q => (q.keys || []).forEach(k => { const nk = norm(k); if (nk.length === 2) qaClaimed.add(nk); }));
    CLAIM = [...new Set((QA || []).flatMap(q => (q.keys || []).map(norm)).filter(k => /[\u3400-\u9fff]/.test(k) ? k.length >= 3 || k.length === 2 && ['你是', '是誰', '互動', '遊戲', '試玩'].includes(k) : k.length >= 4))].sort((a, b) => b.length - a.length);
    const df = (t, f) => idx.reduce((a, x) => a + (x[f].includes(t) ? 1 : 0), 0);

    function search(text) {
      const toks = tokens(text).filter(t => !qaClaimed.has(t));
      if (!toks.length) return [];
      const stat = toks.map(t => ({ t, ds: df(t, 'S'), dw: df(t, 'W') })).filter(x => x.dw <= N * 0.6 || x.ds > 0 && x.ds <= N * 0.6);
      const res = idx.map(x => {
        let sc = 0, hits = 0, sh = 0;
        stat.forEach(({ t, ds, dw }) => {
          const w = Math.min(t.length, 4) * 0.5;
          if (x.S.includes(t)) { sc += (3 + w) * Math.max(.3, 1 - ds / N); hits++; sh++; }
          else if (x.W.includes(t)) { sc += (0.9 + w * .2) * Math.max(.3, 1 - dw / N); hits++; }
        });
        return { x, sc, hits, sh };
      }).filter(r => r.sc > 0).sort((a, b) => b.sc - a.sc || (+b.x.p.year) - (+a.x.p.year));
      return res;
    }

    // 籠統問法：只問「設計」「視覺」「平面」這類每件作品都有的字，就請訪客挑類別
    const GENERIC = ['視覺設計', '設計作品', '設計類', '設計', '視覺', '美術', '平面', '美編', '排版', '版面', '創意', '作品集', '全部', '所有', '有哪些', '哪些', '都有', '什麼', '做過', '你的', '你', '的', '嗎', '呢', '請問', '想看', '看', '給我', '我', '想', '了解', '介紹', '一下', '類', '種', '都'];
    function isGeneric(text) {
      let n = norm(text); if (!n) return false;
      if (!/設計|視覺|美術|平面|美編|排版|版面|創意/.test(n)) return false;
      GENERIC.slice().sort((x, y) => y.length - x.length).forEach(g => { n = n.split(norm(g)).join(''); });
      return n.length === 0;
    }
    function cats() { return Object.keys(CAT).map(k => ({ cat: k, label: CAT[k], n: P.filter(p => p.category === k).length })).filter(c => c.n); }
    function byCat(cat) { return idx.filter(x => x.p.category === cat).sort((a, b) => (+b.p.year) - (+a.p.year)).map(x => x.i); }

    // 回傳 { kind: 'one'|'many'|'maybe'|'cats'|null, items:[project index], text }
    function answer(text) {
      { // 直接說出類別名稱：「程式設計」「動態設計」「平面視覺設計」→ 列出該類作品
        let n = norm(text); ['有哪些', '你有', '你的', '你', '做過', '全部', '所有', '作品', '專案', '類', '的', '想看', '看看', '給我', '請問', '嗎', '呢'].forEach(g => { n = n.split(norm(g)).join(''); });
        const CM = { programming: ['程式設計', '程式', '互動網頁設計', '互動網頁', '網頁設計', '互動設計', '寫程式'], animation: ['動態設計', '動態視覺設計', '動態視覺', '動態影片', '影片設計'], event: ['平面視覺設計', '平面設計', '平面視覺', '平面', '活動視覺設計', '活動視覺', '活動設計', '活動主視覺'] };
        for (const k of Object.keys(CM)) if (CM[k].some(w => n === norm(w))) return { kind: 'catlist', cat: k };
      }
      { const n = norm(text);   // 問「合作過哪些客戶」：直接從作品資料彙整，新增作品會自動更新
        if (/客戶|單位|合作過|合作對象|哪些公司|品牌/.test(n) && !search(text).some(r => r.sh > 0 && r.sc >= 3)) {
          const cl = [...new Set(P.map(p => p.client).filter(c => c && c !== '—' && c !== '個人專案').flatMap(c => String(c).split(/[、，,／\/]/)).map(c => c.replace(/\s+/g, ' ').trim()).filter(Boolean))];
          if (cl.length) return { kind: 'clients', clients: cl };
        }
      }
      if (isGeneric(text)) return { kind: 'cats' };
      const res = search(text), TH = 2.4;
      const good = res.filter(r => r.sc >= TH);
      if (good.length) {
        const top = good[0];
        const single = good.length === 1 || top.sc >= good[1].sc * 1.6;
        const strong = top.sh > 0;   // 有對到作品名稱／客戶／負責項目，而不只是內文碰巧出現
        if (single) return { kind: 'one', i: top.x.i, strong };
        const cut = Math.max(TH, top.sc * 0.45), list = good.filter(r => r.sc >= cut).map(r => r.x.i);
        return { kind: 'many', items: list, total: list.length, strong };
      }
      if (res.length && res[0].sc >= 0.9) return { kind: 'maybe', items: res.slice(0, 3).map(r => r.x.i) };
      return { kind: null };
    }

    function describe(i) {   // 單一作品的回答文字
      const p = P[i], x = idx[i], t = cleanTitle(p.title), cat = CAT[p.category] || '';
      const who = p.client && p.client !== '—' ? (p.client === '個人專案' ? '個人專案' : '客戶／單位：' + p.client) : '';
      const first = x.secs[0] ? x.secs[0].t : '';
      const sum = shorten(first, 150);
      return '「' + t + '」是 ' + p.year + ' 年的' + cat + '作品。\n' + (who ? who + '；' : '') + '負責：' + (p.role || '設計') + '。\n' + sum;
    }
    function shorten(s, n) {   // 在句號處收尾，不硬切
      s = String(s).replace(/\s+/g, ' ').trim(); if (s.length <= n) return s;
      const cut = s.slice(0, n), k = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('！'), cut.lastIndexOf('？'));
      return (k > n * 0.45 ? cut.slice(0, k + 1) : cut.replace(/[，、；\s]+$/, '') + '…');
    }
    function section(i, si) { const s = idx[i].secs[si]; return s ? s.h + '\n' + shorten(s.t.replace(/\n/g, ' '), 330) : ''; }
    function sectionList(i) { return idx[i].secs.map((s, k) => ({ k, h: s.h })); }
    // 追問：「設計想法」「用什麼軟體」之類，對到上一件作品的某個段落
    function followup(text, i) {
      const n = norm(text); if (i == null) return -1;
      const map = [[/設計|想法|概念|思維|風格|為什麼|靈感|創意/, /設計|思維/], [/軟體|工具|技術|怎麼做|用什麼|製作|ae|aftereffects|3d/, /技術|軟體|製作/], [/背景|目的|客戶|活動內容|緣由|是什麼|關於/, /背景/]];
      for (const [q, h] of map) if (q.test(n)) { const k = idx[i].secs.findIndex(s => h.test(s.h)); if (k >= 0) return k; }
      return -1;
    }

    // ================= 對話脈絡與意圖分流（純規則式，不接外部 AI） =================
    // cx（對話脈絡）：cur 目前討論的作品、list 最近一次列出的作品、cmp 正在比較的作品、filter 目前的篩選條件、topic 最近的話題
    // 作品的「人數／運作方式」事實：作品資料裡沒寫的，在這裡補上本人確認過的說法；沒有寫的作品一律回答「資料未記載」，不替作品保證。
    const FACTS = {
      'prog-ox-survival': { mode: '即時多人同步：主持人用大螢幕出題，玩家用自己的手機加入同一場遊戲', sync: true,
        scale: '同一場能參與的人數有上限，不適合直接當成數百人的同場競賽；活動人數較多時，請先和本人確認可行的規模。' },
      'prog-job-island': { mode: '各自操作的單機式體驗：每個人用自己的手機或電腦探索，不會被其他使用者影響', solo: true,
        scale: '每個人各看各的，其他人同時使用不會干擾你的體驗；資料中沒有另外記載同時使用人數的實測。' },
      'prog-tsrc-racing': { mode: '大螢幕 × 手機的即時競賽：來賓掃 QR Code 加入，多隊同場競速', sync: true },
      'prog-bullshitter': { mode: '多人同步的手機派對遊戲：3 至 20 人各用自己的手機加入，主持人也能一起玩', sync: true },
      'prog-interactive-wall': { mode: '參與者用手機畫圖，作品即時出現在活動現場的大螢幕', sync: true }
    };
    const MULTI = P.map((p, i) => p.embed && /大螢幕/.test(idx[i].W + idx[i].S) && /手機/.test(idx[i].W) ? i : -1).filter(i => i >= 0);
    const nm = i => cleanTitle(P[i].title).replace(/^\d{4}年\s*/, '').replace(/\s*\([^)]*\)/g, '').trim();
    const lab = i => { const t = nm(i); return P[i].year + '・' + (t.length > 20 ? t.slice(0, 20) + '…' : t); };
    const secOf = (i, re) => { const s = idx[i].secs.find(s => re.test(s.h)); return s ? s.t.replace(/\s+/g, ' ').trim() : ''; };
    const secK = (i, re) => idx[i].secs.findIndex(s => re.test(s.h));
    const fact = i => FACTS[P[i].id] || {};
    const capOf = i => { const m = (idx[i].W || '').match(/規劃(\d+)人同時連線/); return m ? +m[1] : 0; };   // 作品資料自己寫的「規劃 N 人」
    const TH2 = 2.4;
    function named(seg) {   // 一小段文字裡明確指到哪一件作品（沒有或不確定就回 null）
      const res = search(seg).filter(r => r.sh > 0 && r.sc >= TH2); if (!res.length) return null;
      return res.length === 1 || res[0].sc >= res[1].sc * 1.6 ? res[0].x.i : null;
    }
    function namedAll(text) {
      const out = [], add = i => { if (i != null && !out.includes(i)) out.push(i); };
      String(text).split(/跟|和|與|及|\bvs\b|比起|、|還是|或是|或|，|,/).forEach(s => { if (norm(s).length >= 2) add(named(s)); });
      if (!out.length) add(named(text));
      return out;
    }
    const lines = a => a.filter(Boolean).join('\n');
    const pron = /它|這個|這件|這款|該作品|那個|那件|前面那/;
    function chipsFor(items, n) { return items.slice(0, n || 8).map(i => ({ i, label: lab(i) })); }
    function openChips(i) { const c = [{ i, label: '開啟作品', kind: 'app' }]; if (P[i].embed) c.push({ i, label: '立即試玩', kind: 'app', trial: 1 }); return c; }

    // ---- 篩選（地區／年份／分類）----
    const REGIONS = [['高雄', /高雄/], ['嘉義', /嘉義/], ['台南', /[台臺]南/], ['雲嘉南', /雲嘉南/]];
    const CATW = [['event', /活動|平面|主視覺/], ['animation', /動畫|動態|影片|短片/], ['programming', /互動|網頁|程式/]];
    const maxYear = Math.max.apply(null, P.map(p => +p.year));
    function parseFilter(text) {
      const f = { region: null, year: null, inc: [], exc: [] };
      REGIONS.forEach(([k, re]) => { if (re.test(text) && !f.region) f.region = k; });
      const y = text.match(/(20\d\d)/); if (y) f.year = y[1]; else if (/今年/.test(text)) f.year = String(maxYear); else if (/去年/.test(text)) f.year = String(maxYear - 1);
      const m = text.match(/(不要|排除|不含|除了|不看)([^，,。？?]*)/); let rest = text;
      if (m) { rest = text.replace(m[0], ' '); CATW.forEach(([k, re]) => { if (re.test(m[2])) f.exc.push(k); }); }
      CATW.forEach(([k, re]) => { if (re.test(rest) && !f.exc.includes(k)) f.inc.push(k); });
      return f;
    }
    const hasF = f => f.region || f.year || f.inc.length || f.exc.length;
    function applyFilter(f) {
      return idx.filter(x => {
        const p = x.p, txt = cleanTitle(p.title) + ' ' + (p.client || '');
        if (f.region && !REGIONS.find(r => r[0] === f.region)[1].test(txt)) return false;
        if (f.year && String(p.year) !== f.year) return false;
        if (f.inc.length && !f.inc.includes(p.category)) return false;
        if (f.exc.includes(p.category)) return false;
        return true;
      }).sort((a, b) => (+b.p.year) - (+a.p.year)).map(x => x.i);
    }
    const fLabel = f => [f.region, f.year && f.year + ' 年', f.inc.length && f.inc.map(k => CAT[k]).join('、'), !f.inc.length && f.exc.length && '不含' + f.exc.map(k => CAT[k]).join('、')].filter(Boolean).join('・');

    // ---- 客戶／政府單位彙整 ----
    const GOV = /政府|委員會|署|局|處/;
    function orgs() {
      const m = new Map();
      P.forEach((p, i) => String(p.client || '').split(/[、，,／\/]/).map(c => c.replace(/\s+/g, ' ').trim()).filter(c => c && c !== '—' && c !== '個人專案').forEach(c => { if (!m.has(c)) m.set(c, new Set()); m.get(c).add(i); }));
      return m;
    }
    function clientsAnswer(text) {
      const m = orgs(), onlyGov = /政府|機關|公部門|公家/.test(text);
      const gov = [...m].filter(([c]) => GOV.test(c)), biz = [...m].filter(([c]) => !GOV.test(c));
      const groups = new Map();
      gov.forEach(([c, set]) => { const k = c.match(/^(.*?政府)(.+)$/); const parent = k ? k[1] : c, dept = k ? k[2] : ''; if (!groups.has(parent)) groups.set(parent, []); groups.get(parent).push([dept, set]); });
      const gl = [...groups].map(([parent, ds]) => ds.length === 1 && !ds[0][0] ? parent + '（' + ds[0][1].size + ' 件）' : parent + '：' + ds.map(([d, s]) => (d || '其他') + '（' + s.size + ' 件）').join('、'));
      const govIdx = [...new Set(gov.flatMap(([, s]) => [...s]))].sort((a, b) => (+P[b].year) - (+P[a].year));
      let txt = '作品資料裡出現過的政府／公部門單位共 ' + groups.size + ' 組：\n' + gl.map(x => '・' + x).join('\n');
      if (!onlyGov && biz.length) txt += '\n\n企業與其他單位：' + biz.map(([c]) => c).join('、') + '。';
      txt += '\n\n以上依作品資料的「客戶／單位」欄整理，活動名稱不算在內。想看某個單位的作品，直接輸入單位名稱就可以。';
      return { text: txt, chips: chipsFor(govIdx), set: { cur: null, cmp: [], list: govIdx, filter: null, topic: 'clients' } };
    }

    // ---- 負責內容 ----
    const ROLEW = [['主視覺', /主視覺/], ['延伸應用', /延伸應用/], ['背板', /背板|攤位/], ['動畫', /動畫/], ['介面', /介面|UI/i], ['視覺設計', /視覺設計|視覺與/], ['開發', /開發|程式/], ['規劃', /規劃|企劃/], ['企劃', /企劃/], ['剪輯', /剪輯/], ['執行', /執行/]];
    function roleAnswer(text, cx, singles) {
      if (singles.length === 1 || (cx.cur != null && !/哪(個|件|些|一)/.test(text) && !ROLEW.some(([w]) => text.includes(w)))) {
        const i = singles.length === 1 ? singles[0] : cx.cur, p = P[i];
        return { text: lines(['「' + nm(i) + '」（' + p.year + '）', p.client && p.client !== '—' ? '客戶／單位：' + p.client : '', '負責項目：' + (p.role || '資料未記載')]), chips: openChips(i), set: { cur: i, cmp: [], list: [i], filter: null, topic: 'role' } };
      }
      const kw = ROLEW.find(([w]) => text.includes(w));
      if (kw) {
        const re = kw[1], hit = idx.filter(x => re.test(x.p.role || '')).sort((a, b) => (+b.p.year) - (+a.p.year)).map(x => x.i);
        if (!hit.length) return { text: '作品資料的「負責項目」裡沒有出現「' + kw[0] + '」，我不能替它補上沒記載的內容。要不要看看有哪些負責項目？輸入「你負責哪些內容」就會整理給你。', set: { cur: null, cmp: [], filter: null, topic: 'role' } };
        const kinds = [...new Set(hit.map(i => P[i].role))];
        return { text: lines(['負責項目含「' + kw[0] + '」的作品有 ' + hit.length + ' 件' + (hit.length > 8 ? '，先列出最近的 8 件' : '') + '。', '這些作品的負責項目寫法：' + kinds.slice(0, 4).join('；') + '。']), chips: chipsFor(hit), set: { cur: null, cmp: [], list: hit, filter: null, topic: 'role' } };
      }
      // 整體：優先整理「最近一次列出的作品」，沒有就整理全部
      const base = cx.list && cx.list.length > 1 ? cx.list : idx.map(x => x.i), g = new Map();
      base.forEach(i => { const r = P[i].role || '資料未記載'; if (!g.has(r)) g.set(r, []); g.get(r).push(i); });
      const body = [...g].sort((a, b) => b[1].length - a[1].length).map(([r, a]) => '・' + r + '（' + a.length + ' 件）：' + a.slice(0, 3).map(nm).join('、') + (a.length > 3 ? ' 等' : ''));
      return { text: (base.length === P.length ? '全部 ' + base.length + ' 件作品的負責項目整理如下：\n' : '剛剛列出的 ' + base.length + ' 件作品，負責項目整理如下：\n') + body.join('\n') + '\n\n想看哪一件的詳細負責內容，直接輸入作品名稱就可以。', set: { cur: null, cmp: [], list: base, filter: null, topic: 'role' } };
    }

    // ---- 人數／規模 ----
    function scaleAnswer(text, cx, singles) {
      let items = singles.length ? singles : cx.cmp && cx.cmp.length > 1 ? cx.cmp : cx.cur != null ? [cx.cur] : cx.list && cx.list.length ? cx.list : MULTI.concat(P.map((p, i) => fact(P[i]).solo ? i : -1).filter(i => i >= 0));
      items = [...new Set(items)].slice(0, 6);
      const N = (text.match(/(\d+)\s*人(?!力|才|員|事)/) || [])[1];
      const part = items.map(i => {
        const f = fact(i), cap = capOf(i);
        const info = lines([f.mode ? '運作方式：' + f.mode + '。' : '', f.scale ? f.scale : cap ? '作品資料寫的是「規劃 ' + cap + ' 人同時連線」，那是設計目標，不是實測紀錄' + (N && cap < +N ? '，也低於你說的 ' + N + ' 人。' : '。') : '作品資料沒有記載人數上限或實測規模。']);
        return '「' + nm(i) + '」\n' + info;
      });
      const solo = items.filter(i => fact(i).solo), sync = items.filter(i => fact(i).sync);
      let tail = '資料裡沒有任何作品記載驗證過' + (N ? ' ' + N + ' 人' : '大型活動') + '同場使用的實測，所以我不能替它們保證。';
      if (solo.length && sync.length) tail = '簡單說：如果想讓很多人「各自使用」，' + solo.map(nm).join('、') + '不會互相影響；需要「同場一起玩」的作品（' + sync.map(nm).join('、') + '）人數有限制，大型活動要先和本人確認規模。' + tail;
      return { text: part.join('\n\n') + '\n\n' + tail, chips: items.length > 1 ? chipsFor(items) : openChips(items[0]), set: { cur: items.length === 1 ? items[0] : null, cmp: singles.length > 1 || (cx.cmp && cx.cmp.length > 1) ? items : [], list: items, filter: null, topic: 'scale' } };
    }

    // ---- 比較 ----
    function compareAnswer(text, items) {
      items = items.slice(0, 3);
      const focus = /技術|軟體|開發|工具|程式/.test(text) ? 'tech' : /設計|風格|概念|想法/.test(text) ? 'design' : /操作|玩法|怎麼玩|試玩/.test(text) ? 'ops' : 'over';
      const sub = (title, fn) => '・' + title + '\n' + items.map(i => '　' + nm(i) + '：' + (fn(i) || '資料未記載')).join('\n');
      const short = (re, n) => i => { const t = secOf(i, re); return t ? shorten(t, n) : ''; };
      let body;
      if (focus === 'tech') body = items.map(i => '【' + nm(i) + '】\n' + (secOf(i, /技術/) ? shorten(secOf(i, /技術/), 220) : '作品資料沒有「技術與軟體」段落；負責項目是：' + (P[i].role || '資料未記載'))).join('\n\n');
      else if (focus === 'design') body = items.map(i => '【' + nm(i) + '】\n' + (secOf(i, /設計思維/) ? shorten(secOf(i, /設計思維/), 200) : '資料未記載')).join('\n\n');
      else if (focus === 'ops') body = items.map(i => '【' + nm(i) + '】\n' + (secOf(i, /操作提示/) ? shorten(secOf(i, /操作提示/), 160) : fact(i).mode || '資料未記載')).join('\n\n');
      else body = [
        '・類型：' + items.map(i => CAT[P[i].category]).join('／'),
        '・年份：' + items.map(i => P[i].year).join('／'),
        '・負責項目：' + items.map(i => P[i].role || '資料未記載').join('／'),
        sub('使用情境', short(/專案背景/, 70)),
        sub('運作方式', i => fact(i).mode || (secOf(i, /操作提示/) ? shorten(secOf(i, /操作提示/), 70) : '')),
        '・線上試玩：' + items.map(i => P[i].embed ? '可以' : '沒有').join('／')
      ].join('\n');
      return { text: '比較：' + items.map(nm).join('／') + (focus === 'over' ? '' : '（' + { tech: '技術與軟體', design: '設計思維', ops: '操作方式' }[focus] + '）') + '\n' + body, chips: items.map(i => ({ i, label: (P[i].embed ? '試玩：' : '開啟：') + nm(i).slice(0, 12), kind: 'app', trial: P[i].embed ? 1 : 0 })), set: { cur: null, cmp: items, list: items, filter: null, topic: 'compare' } };
    }

    // ---- 試玩／玩法 ----
    function playAnswer(text, cx, singles) {
      let c = singles.length ? singles : cx.cur != null ? [cx.cur] : cx.cmp && cx.cmp.length > 1 ? cx.cmp : cx.list && cx.list.length ? cx.list : [];
      const play = c.filter(i => P[i].embed);
      if (c.length && !play.length) return { text: c.length === 1 ? '「' + nm(c[0]) + '」沒有線上試玩，它是' + CAT[P[c[0]].category] + '作品，可以按「開啟作品」看圖片或影片。' : '這幾件作品都沒有線上試玩，可以按各作品的「開啟作品」查看。', chips: c.length === 1 ? openChips(c[0]) : chipsFor(c), set: { topic: 'play' } };
      if (play.length === 1) {
        const i = play[0], how = secOf(i, /操作提示/), bg = secOf(i, /專案背景/);
        return { text: lines(['「' + nm(i) + '」可以直接試玩。', /玩法|怎麼玩|規則/.test(text) && bg ? shorten(bg, 200) : '', how ? shorten(how, 180) : '']), chips: openChips(i), set: { cur: i, cmp: [], list: [i], filter: null, topic: 'play' } };
      }
      const all = play.length ? play : P.map((p, i) => p.embed ? i : -1).filter(i => i >= 0);
      return { text: play.length ? '這幾件都可以試玩，你想試哪一件？' : '可以直接試玩的作品有 ' + all.length + ' 件，點下面就能開始：', chips: all.map(i => ({ i, label: '試玩：' + nm(i).slice(0, 12), kind: 'app', trial: 1 })), set: { cur: null, cmp: [], list: all, filter: null, topic: 'play' } };
    }

    // ---- 作品內的追問（技術／設計／背景／操作…）----
    const SECQ = [[/技術|軟體|工具|開發|程式|用什麼(做|寫)|怎麼(做|實現|同步)|同步/, /技術/, '技術與軟體'], [/設計|想法|概念|思維|風格|靈感|創意/, /設計思維/, '設計思維'], [/背景|目的|緣起|為什麼做|做什麼|是什麼|用途|在做什麼/, /專案背景|創作動機/, '專案背景'], [/操作|玩法|怎麼玩|試玩|怎麼用/, /操作提示/, '操作提示'], [/延伸|應用/, /延伸應用/, '延伸應用'], [/職缺配對|配對/, /職缺配對/, '職缺配對說明'], [/攤位/, /攤位內容/, '攤位內容']];
    function sectionAnswer(text, i) {
      const q = SECQ.find(([re]) => re.test(text)); if (!q) return null;
      const k = secK(i, q[1]);
      if (k < 0) return { text: '「' + nm(i) + '」的作品資料裡沒有「' + q[2] + '」這一段。可以看看它有的內容：', chips: S_chips(i), set: { cur: i, cmp: [], topic: 'sec' } };
      return { text: nm(i) + '・' + section(i, k), chips: S_chips(i, k), set: { cur: i, cmp: [], list: [i], filter: null, topic: 'sec' } };
    }
    function S_chips(i, skip) { const c = sectionList(i).filter(s => s.k !== skip).map(s => ({ i, label: s.h, sec: s.k })); c.unshift({ i, label: '開啟作品', kind: 'app' }); return c; }
    const SW = new Set(['怎麼', '什麼', '哪些', '有沒', '沒有', '可以', '這個', '那個', '作品', '專案', '如何', '為何', '請問', '一下']);
    function findIn(i, text) {   // 在這件作品的內文裡找最相關的句子（例如「主持人要做什麼？」）
      const toks = tokens(text).filter(t => !SW.has(t) && !STOP.has(t)); if (toks.length < 2) return null;
      let best = null;
      idx[i].secs.forEach(s => String(s.t).split(/(?<=[。！？\n])/).forEach(sen => { const n = norm(sen), hit = toks.filter(t => n.includes(t)); if (hit.length >= 2 && (!best || hit.length > best.hit)) best = { hit: hit.length, sen: sen.trim(), h: s.h }; }));
      return best ? { text: '「' + nm(i) + '」資料裡提到：\n' + shorten(best.sen, 220) + '\n（出自「' + best.h + '」）', chips: S_chips(i), set: { cur: i, cmp: [], topic: 'sec' } } : null;
    }

    function route(text, cx, qaScore) {
      try { return route0(String(text), cx || {}, qaScore || (() => 0)); } catch (e) { return null; }
    }
    function route0(text, cx, qaScore) {
      const n = norm(text); if (!n) return null;
      const names = namedAll(text);
      // 1. 「那瑞儀家庭日呢？」：沿用上一個話題，換成指定作品
      const sw = text.match(/^(那|那麼|還有|換成|換)?(.{2,24}?)(呢|怎麼樣|如何)[？?]?$/);
      if (sw && names.length === 1 && cx.topic) {
        const i = names[0], t = cx.topic;
        if (t === 'role') return roleAnswer('負責', { cur: i, list: [] }, [i]);
        if (t === 'scale') return scaleAnswer('人數', cx, [i]);
        if (t === 'play') return playAnswer('試玩', cx, [i]);
        const sa = sectionAnswer(t === 'sec' ? (cx.lastSecQ || '技術') : '', i); if (sa) return sa;
      }
      // 2. 客戶／政府單位彙整
      if (/政府單位|政府機關|公部門|公家|哪些政府|哪些單位|哪些客戶|哪些機關|合作過|服務過|合作對象|客戶有|做過.{0,6}政府|客戶單位/.test(text) && names.length !== 1) return clientsAnswer(text);
      // 3. 人數／規模（沒有證據不替作品保證）
      if (/人數|幾個人|多少人|\d+\s*人(?!力|才|員|事)|[百千萬]人|承載|負荷|撐得住|適合.{0,6}(大型|人|規模)|大型.{0,6}適合|規模/.test(text) && !/就業博覽會|徵才|招募/.test(text.replace(/適合.{0,6}大型/, ''))) return scaleAnswer(text, cx, names);
      // 4. 比較
      if (/不同|差異|差別|比較|比一比|兩者|兩個|它們|這兩|前面那兩|哪(一)?個.{0,4}(好|適合|複雜|難|厲害)/.test(text)) {
        let items = names.length >= 2 ? names : cx.cmp && cx.cmp.length >= 2 ? cx.cmp : cx.list && cx.list.length >= 2 && cx.list.length <= 4 && !names.length ? cx.list : null;
        if (items) return compareAnswer(text, items);
        if (cx.list && cx.list.length > 4) return { text: '剛剛列了 ' + cx.list.length + ' 件作品，想比較哪幾件？直接輸入兩件的名稱（例如「求職島跟 OX 生存戰」），我再幫你比。', set: {} };
      }
      // 5. 負責內容
      if (!/我們|我的|幫我|請你|可以請|能不能|可不可以|願不願意/.test(text) && (/負責|職責|擔任|分工|做了什麼|做哪些|工作內容|角色|參與哪些/.test(text) || (/主視覺|延伸應用|背板|動畫|介面|開發|規劃|企劃|剪輯|執行/.test(text) && /哪(個|件|些|一)/.test(text) && !/動態作品|互動作品/.test(text)))) {
        if (pron.test(text) && !names.length && cx.cur == null && cx.cmp && cx.cmp.length >= 2) return { text: '你說的「它」是指哪一件？', chips: cx.cmp.map(i => ({ i, label: nm(i).slice(0, 14) })), set: {} };
        return roleAnswer(text, cx, names);
      }
      // 6. 多人互動作品
      if (/多人|一起玩|同場|現場互動|大螢幕/.test(text) && /遊戲|互動|作品|有沒有|哪些|有什麼/.test(text)) {
        const items = MULTI; if (items.length) return { text: '可以多人一起參與的互動作品有 ' + items.length + ' 件：\n' + items.map(i => '・' + nm(i) + '：' + (fact(i).mode || '大螢幕與手機同步互動')).join('\n') + '\n\n想知道玩法、人數限制或試玩，直接問我就可以。', chips: chipsFor(items), set: { cur: null, cmp: [], list: items, filter: null, topic: 'multi' } };
      }
      // 7. 試玩／玩法
      if (/試玩|可以玩|怎麼玩|玩法|怎麼操作|如何操作|操作方式|手機.{0,3}(能|可以)(玩|操作|試)|立即體驗/.test(text) && !(/踩地雷|終端機|相機|音樂|展覽廳|桌面|dock/i.test(text) && !names.length)) {
        if (pron.test(text) && !names.length && cx.cur == null && cx.cmp && cx.cmp.length >= 2) return { text: '你說的「它」是指哪一件？', chips: cx.cmp.map(i => ({ i, label: '試玩：' + nm(i).slice(0, 12), kind: 'app', trial: 1 })), set: {} };
        return playAnswer(text, cx, names);
      }
      // 8. 地區／年份／分類篩選（含「只看 2026 年的呢？」這類追加條件）
      const pf = parseFilter(text);
      if (hasF(pf) && !names.length) {
        const follow = cx.filter && (/只看|只要|只有|呢|再|限|不要|排除|不含|除了|改|換/.test(text) || n.length <= 12), fresh = /有沒有|有哪些|哪些|案例|作品|專案|做過|看看|列出|有什麼|只看|只要/.test(text);
        if (follow || fresh) {
          let f = pf;
          if (follow && !/全部|所有|重新|不限/.test(text)) { const o = cx.filter; f = { region: pf.region || o.region, year: pf.year || o.year, inc: pf.inc.length ? pf.inc : (pf.exc.length ? [] : o.inc), exc: [...new Set(o.exc.concat(pf.exc))].filter(k => !pf.inc.includes(k)) }; if (pf.inc.length) f.exc = f.exc.filter(k => !pf.inc.includes(k)); }
          const hit = applyFilter(f);
          if (!hit.length) return { text: '沒有符合「' + fLabel(f) + '」的作品（目前共 ' + P.length + ' 件）。可以放寬條件再試，例如拿掉年份或分類。', set: { cur: null, cmp: [], list: [], filter: f, topic: 'list' } };
          return { text: '符合「' + fLabel(f) + '」的作品有 ' + hit.length + ' 件' + (hit.length > 8 ? '，先列出最近的 8 件' : '') + '：', chips: chipsFor(hit), set: { cur: null, cmp: [], list: hit, filter: f, topic: 'list' } };
        }
      }
      // 9. 作品內的追問：指定作品，或沿用目前作品
      const target = names.length === 1 ? names[0] : cx.cur;
      if (target != null && SECQ.some(([re]) => re.test(text)) && (names.length === 1 || pron.test(text) || cx.cur != null) && qaScore(text) < 6) {
        const q0 = SECQ.find(([re]) => re.test(text)), weak = q0 && q0[2] === '專案背景' && !/背景|目的|緣起/.test(text);
        if (weak) { const f = findIn(target, text); if (f) return f; }   // 「主持人要做什麼？」這類問句，優先找內文裡真正提到的句子
        const r = sectionAnswer(text, target); if (r) { r.set.lastSecQ = text; return r; }
      }
      if (target == null && pron.test(text) && SECQ.some(([re]) => re.test(text)) && cx.cmp && cx.cmp.length >= 2) {
        const q = SECQ.find(([re]) => re.test(text));
        return { text: '你說的「它」是指哪一件？', chips: cx.cmp.map(i => ({ i, label: nm(i).slice(0, 14), sec: Math.max(0, secK(i, q[1])) })), set: {} };
      }
      if (cx.cur != null && qaScore(text) < 3 && names.length === 0) { const r = findIn(cx.cur, text); if (r) return r; }
      return null;
    }

    return { answer, describe, section, sectionList, followup, cleanTitle, CAT, search, tokens, cats, byCat, route };
  }
  window.MF_BOT_SEARCH = { create, tokens, norm };
})();
