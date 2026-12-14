/* 小銘 的作品搜尋引擎 —— 讓小銘「讀得懂」data/projects.js 裡所有作品
   做法：把每件作品的名稱、客戶、負責項目、年份、分類，以及專案內容全文都整理成可搜尋文字，
   訪客輸入的字只要在其中出現，小銘就會找出對應作品並用內容回答。
   新增作品只要寫進 data/projects.js，小銘就會自動認得，不用改這裡。
   想讓某個說法也對得到作品（例如「尾牙」對到「旺年會」），加在下面的 SYN 同義詞即可。 */
(function () {
  const CAT = { event: '活動視覺設計', animation: '動態視覺設計', programming: '互動網頁設計' };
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
      { // 直接說出類別名稱：「程式設計」「動態設計」「活動視覺」→ 列出該類作品
        let n = norm(text); ['有哪些', '你有', '你的', '你', '做過', '全部', '所有', '作品', '專案', '類', '的', '想看', '看看', '給我', '請問', '嗎', '呢'].forEach(g => { n = n.split(norm(g)).join(''); });
        const CM = { programming: ['程式設計', '程式', '互動網頁設計', '互動網頁', '網頁設計', '互動設計', '寫程式'], animation: ['動態設計', '動態視覺設計', '動態視覺', '動態影片', '影片設計'], event: ['活動視覺設計', '活動視覺', '活動設計', '活動主視覺'] };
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
    return { answer, describe, section, sectionList, followup, cleanTitle, CAT, search, tokens, cats, byCat };
  }
  window.MF_BOT_SEARCH = { create, tokens, norm };
})();
