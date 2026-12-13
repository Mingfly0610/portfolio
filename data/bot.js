/* 小銘 的問答資料 —— 想改答案只要改這個檔，不用動 index.html
   欄位說明：
   id    每題的代號（不能重複）
   q     點按鈕時顯示成「訪客提問」的句子
   keys  關鍵字清單：訪客輸入的文字只要「包含」其中任何一個就會對到這題（英文不分大小寫）
   a     小銘的回答（換行用 \n）
   next  回答後面接著顯示的「相關問題」按鈕（填別題的 id）
   apps  回答後面顯示的「開啟 App」按鈕：[App 代號, 按鈕文字]
         可用代號：works code motion visual play about resume contact settings terminal gallery music camera mine
   ★ 目前的答案都是暫定的範例，之後請換成你自己的內容。
   ★ 提到程式能力時請寫「運用 AI 協作開發互動網頁」或「運用 AI 協作完成」。 */
window.MF_BOT = {
  name: '小銘',
  greet: '嗨，我是小銘，MingFly. 作品集的小助理。想先看哪一塊？點下面的問題，或直接輸入關鍵字都可以。',
  chips: ['who', 'works', 'skills', 'contact'],
  fallback: '這題我還沒學會。我只回答和作品集有關的問題，試試下面這些：',
  qa: [
    { id: 'who', q: '你是誰？', keys: ['你是誰', '自我介紹', '介紹一下', '關於', 'about', '作者', '設計師'],
      a: '我是小銘，MingFly. 作品集的小助理。MingFly. 是做品牌視覺、動態影像和互動網頁的創作者，你現在看到的這個桌面，就是他的作品集。',
      next: ['works', 'skills', 'site'], apps: [['about', '關於我']] },
    { id: 'works', q: '做過哪些作品？', keys: ['作品', '專案', '案子', '做過哪些', '做過什麼', '代表作', 'portfolio', 'work'],
      a: '作品分成視覺設計、動態影片和互動網頁三大類，都可以直接開啟來看。',
      next: ['game', 'skills'], apps: [['works', '全部作品'], ['visual', '視覺設計'], ['motion', '動態影片'], ['code', '互動網頁']] },
    { id: 'skills', q: '擅長什麼？', keys: ['擅長', '專長', '技能', '會什麼', '強項', '能力', 'skill'],
      a: '擅長視覺設計、動態影片，以及運用 AI 協作開發互動網頁，把品牌概念做成可以操作、可以玩的體驗。',
      next: ['code', 'works', 'contact'] },
    { id: 'code', q: '會寫程式嗎？', keys: ['程式', '寫code', '寫碼', '工程', '開發', '前端', 'coding', 'code', 'ai'],
      a: '網站和互動作品都是運用 AI 協作開發互動網頁的方式完成的，由 MingFly. 負責構想、設計與驗證成品。想看實際成果，可以開「所有 App」裡的終端機、踩地雷，或是作品裡的互動網頁。',
      next: ['works', 'game'], apps: [['code', '互動網頁作品'], ['terminal', '終端機']] },
    { id: 'game', q: '有可以玩的嗎？', keys: ['遊戲', '試玩', '可以玩', '好玩', '互動', 'game', 'play'],
      a: '有。「試玩」裡有可以直接操作的互動作品，另外「所有 App」裡還放了踩地雷，可以順手玩一局。',
      next: ['code', 'works'], apps: [['play', '試玩'], ['mine', '踩地雷']] },
    { id: 'contact', q: '怎麼合作與聯絡？', keys: ['合作', '聯絡', '聯繫', '找你', '洽詢', '詢問', '報價', '價格', '費用', '接案', '委託', '邀約', 'contact', 'hire'],
      a: '想合作或詢問的話，請到「聯絡」App 留言，說明你的需求和時程，會比較容易回覆。報價要依案子內容討論。',
      next: ['resume', 'works'], apps: [['contact', '聯絡'], ['resume', '履歷']] },
    { id: 'resume', q: '有履歷嗎？', keys: ['履歷', '經歷', '學歷', '背景', '工作經驗', 'resume', 'cv'],
      a: '有，履歷放在「履歷」App 裡，可以直接查看。',
      next: ['contact', 'skills'], apps: [['resume', '履歷']] },
    { id: 'site', q: '這個網站怎麼做的？', keys: ['網站', '桌面', '怎麼做', '介面', '這個網頁', 'macos', 'os', '雙擊', '深色', '淺色'],
      a: 'MingFly. OS 是用 macOS 風格桌面加 iOS 風格手機主畫面做成的作品集。雙擊桌面可以整理圖示，也可以到「設定」切換淺色與深色。整個網站運用 AI 協作完成。',
      next: ['code', 'works'], apps: [['settings', '設定']] },
    { id: 'bot', q: '你是真人還是 AI？', keys: ['真人', '機器人', '是ai', '人工智慧', '你是人', '自動回覆', '誰在回'],
      a: '我是 MingFly. 事先設定好答案的小助理，不是即時生成的 AI，所以只回答和作品集有關的問題。我的長相來自 MingFly. 另一款遊戲「3D 島嶼 OX 生存戰」的機器人角色。',
      next: ['who', 'works'] },
    { id: 'hi', q: '嗨！', keys: ['你好', '哈囉', '嗨', 'hello', 'hi', 'hey', '早安', '午安', '晚安'],
      a: '嗨！想看作品、問問專長，還是想聯絡 MingFly.？',
      next: ['works', 'skills', 'contact'] },
    { id: 'thanks', q: '謝謝！', keys: ['謝謝', '感謝', 'thanks', 'thank', '掰掰', '再見', 'bye'],
      a: '不客氣，逛得開心！有想合作的話，記得到「聯絡」App 留言。',
      apps: [['contact', '聯絡']] }
  ]
};
