/* 怪事圖鑑（精修液態玻璃）：收錄看過的怪事，紀錄存在瀏覽器（mingfly-dex-v1） */
(function(){
if(!window.MF_DEXPROBE)return;
const PH=!!window.MF_PH;
/* [代號, 名稱, 收錄後的說明, 未收錄的提示] */
const D=[['swap','換牌','趁沒看時換裝','有人趁你不注意'],['eyes','睜眼','盯著天使太久','天使不喜歡被盯著'],['boom','想到爆炸','想得太用力了','有人想太多了'],['drop','掉頭','看著看著就掉了','看久一點會掉'],
['mirror','鏡中異象','鏡子裡不太一樣','鏡子裡好像有人'],['dark','熄燈換位','燈亮後位置換了','燈一暗要注意'],['black','黑眼','眼睛全黑了','看看它的眼睛'],['plate','名牌低語','名牌寫了別的字','名牌在說話'],
['vanish','公仔失蹤','有一格空了','少了誰？'],['peek','探頭','貼著鏡頭看你','邊緣有東西'],['tilt','歪頭','頭慢慢歪了','被盯太久了'],['thief','機器人偷頭','小銘抱走一顆頭','機器人不老實']];
const KEY='mingfly-dex-v1',N=D.length;let got={};
try{got=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const has=id=>!!got[id],count=()=>D.filter(d=>has(d[0])).length,no=i=>'No.'+String(i+1).padStart(2,'0');
window.__dexNeed=id=>!has(id);
/* 訪客實拍（存在自己的瀏覽器）；還沒有實拍的才用預設縮圖 */
const SKEY='mingfly-dex-shots-v1';let shots={};
try{shots=JSON.parse(localStorage.getItem(SKEY)||'{}')||{}}catch(e){}
const pic=id=>shots[id]||'dex/'+id+'.jpg';
const INK='#1d1f23';
const edge='box-shadow:inset 1px 1px 0 rgba(255,255,255,.95),inset -1px -1px 0 rgba(30,34,45,.07),0 0 0 .5px rgba(30,34,45,.10),0 4px 14px -6px rgba(30,34,45,.22)!important';
const bg=PH?'background:rgba(255,255,255,var(--tint))!important;-webkit-backdrop-filter:blur(var(--bs)) saturate(1.25)!important;backdrop-filter:blur(var(--bs)) saturate(1.25)!important'
  :'background:rgba(255,255,255,.38)!important;-webkit-backdrop-filter:blur(14px) saturate(1.25)!important;backdrop-filter:blur(14px) saturate(1.25)!important';
const css=document.createElement('style');css.textContent=`
#hud,#snd,#dexb,#dext{${bg};${edge};color:${INK}!important}
.mk:not(.sheet):not(.card),.mk.card,.mk.sheet{${edge}}
#dexb,#dext,#dexw{box-sizing:border-box;font:700 13px -apple-system,'PingFang TC','Noto Sans TC',sans-serif;color:${INK};-webkit-tap-highlight-color:transparent}
#dexb{position:fixed;z-index:6;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;right:82px;top:18.5px;height:46px;border-radius:23px;padding:0 18px;transition:scale .2s}
#dexb:active{scale:.96}#dexb span{font-weight:500;color:#6a6d75}
#dexb svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#dexb i{display:none}
#dext{position:fixed;z-index:9;left:50%;top:84px;display:flex;align-items:center;gap:12px;padding:7px 18px 7px 7px;border:0;border-radius:16px;white-space:nowrap;cursor:pointer;text-align:left;opacity:0;pointer-events:none;transform:translate(-50%,-8px);transition:opacity .3s,transform .3s}
#dext.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#dext img{width:42px;height:42px;border-radius:10px}#dext small{display:block;font-size:11px;font-weight:500;color:#6a6d75}
#dexw{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(25,27,34,.2);opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}
#dexw.on{opacity:1;visibility:visible}
#dexp{position:relative;box-sizing:border-box;width:860px;max-width:100%;max-height:100%;overflow:auto;overscroll-behavior:contain;border-radius:22px;padding:24px 28px;background:rgba(246,247,249,.8);-webkit-backdrop-filter:blur(40px) saturate(1.05);backdrop-filter:blur(40px) saturate(1.05);box-shadow:inset 1px 1px 0 rgba(255,255,255,.95),0 0 0 .5px rgba(30,34,45,.14),0 24px 60px -24px rgba(30,34,45,.4)}
.dx-h{display:flex;align-items:baseline;justify-content:space-between;padding-right:40px}.dx-h b{font-size:17px}.dx-h span{font-size:12px;font-weight:500;color:#6a6d75}
.dx-bar{height:2px;background:rgba(30,34,45,.1);margin:12px 0 16px}.dx-bar div{height:100%;background:${INK};transition:width .4s}
.dx-g{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:18px 14px}
.dx-t{aspect-ratio:1;border-radius:12px;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;background:rgba(255,255,255,.35);box-shadow:inset 0 0 0 .5px rgba(30,34,45,.14)}
.dx-t img{width:100%;height:100%;object-fit:cover;display:block}.dx-t svg{width:88%;height:88%;fill:rgba(40,42,50,.13)}
.got .dx-t{background:#fff;box-shadow:0 0 0 .5px rgba(30,34,45,.14),0 2px 6px -3px rgba(30,34,45,.25)}
.dx-n{font-size:10px;font-weight:500;color:#777a82;margin-top:7px;letter-spacing:.04em}.dx-g b{display:block;font-size:13px;color:#80838b}.dx-g .got b{color:${INK}}
.dx-g small{display:block;font-size:10px;font-weight:500;color:#6a6d75;line-height:1.35}
.dx-s{font-size:10px;color:#777a82;letter-spacing:.12em;margin:16px 0 8px}
.dx-x{display:flex;gap:14px;align-items:center;padding:10px;border-radius:14px;background:${INK};color:#fff}
.dx-x img{width:76px;height:76px;border-radius:10px;object-fit:cover}.dx-x i{display:block;font:500 10px/1.4 inherit;font-style:normal;color:#a4a7af}.dx-x b{display:block;font-size:14px}.dx-x small{display:block;font-size:10px;font-weight:500;color:#c6c8ce;line-height:1.4}
.dx-f{margin-top:16px;padding-top:12px;border-top:.5px solid rgba(30,34,45,.14);display:flex;justify-content:space-between;gap:12px;font-size:12px;font-weight:500;color:#55585f}
.dx-r{margin-top:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 12px 12px 16px;border-radius:16px;background:rgba(255,255,255,.7);box-shadow:inset 1px 1px 0 #fff,0 0 0 .5px rgba(30,34,45,.14)}
.dx-r b{display:block;font-size:14px}.dx-r small{display:block;font-size:11px;font-weight:500;color:#6a6d75;line-height:1.4}
.dx-r button{flex:0 0 auto;border:0;border-radius:22px;height:44px;padding:0 20px;background:${INK};color:#fff;font:700 13px -apple-system,'PingFang TC','Noto Sans TC',sans-serif;cursor:pointer}
#dexx{position:absolute;right:12px;top:12px;width:40px;height:40px;border:0;border-radius:20px;background:transparent;color:#55585f;font:300 24px/1 -apple-system,sans-serif;cursor:pointer}
#dexu{display:none;width:36px;height:4px;border-radius:2px;background:rgba(0,0,0,.16);margin:0 auto 12px}`+(PH?`
#dexb{right:64px;top:16px;width:44px;height:44px;padding:0;border-radius:22px}#dexb em,#dexb span{display:none}
#dexb i{display:block;position:absolute;right:-2px;top:-2px;min-width:16px;background:${INK};color:#fff;font:700 10px/16px sans-serif;border-radius:8px;padding:0 3px}
#dext{top:70px}#dexw{align-items:flex-end;padding:0}
#dexp{max-height:86%;border-radius:22px 22px 0 0;padding:10px 14px calc(22px + env(safe-area-inset-bottom));transform:translateY(24px);transition:transform .3s}#dexw.on #dexp{transform:none}
#dexu{display:block}#dexx{top:18px;right:8px}
.dx-s{margin:10px 0 6px}.dx-x{padding:8px}.dx-x img{width:48px;height:48px}
.dx-g{grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 8px}.dx-g b{font-size:12px}
@media (max-width:374px){#hud{padding:0 8px!important}#dexb{right:60px}}`:'');
/* 通行證畫面：只有自轉的卡片與兩顆液態玻璃按鈕，背後是原本的展覽廳 */
css.textContent+=`
#dexv{position:fixed;inset:0;z-index:30;display:none;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;font:700 15px -apple-system,'PingFang TC','Noto Sans TC',sans-serif}
#dexv.on{display:block}
body.dx-v #hud,body.dx-v #snd,body.dx-v #dexb,body.dx-v #dext,body.dx-v #tip,body.dx-v .mk{visibility:hidden!important}
.pv-bg{position:absolute;inset:0;-webkit-backdrop-filter:blur(1.5px);backdrop-filter:blur(1.5px)}
.pv-st,.pv-sh{position:absolute;left:50%;top:var(--cy);width:var(--w);margin-left:calc(var(--w) / -2)}
.pv-st{height:calc(var(--w) * .735);margin-top:calc(var(--w) * -.3675);-webkit-perspective:calc(var(--w) * 3);perspective:calc(var(--w) * 3);opacity:0;cursor:grab}
.pv-st:active{cursor:grabbing}
.pv-sh{height:calc(var(--w) * .05);margin-top:calc(var(--w) * .395);width:calc(var(--w) * .82);margin-left:calc(var(--w) * -.41);border-radius:50%;background:rgba(40,42,52,.3);filter:blur(18px);pointer-events:none}
.pv-c,.pv-c>*{position:absolute;inset:0;border-radius:calc(var(--w) * .04)}
.pv-c{-webkit-transform-style:preserve-3d;transform-style:preserve-3d}
.pv-l{background:#b9bcc6}
.pv-c>.pv-em{inset:auto;border-radius:0;pointer-events:none;filter:brightness(var(--b,1));-webkit-backface-visibility:hidden;backface-visibility:hidden}
.pv-f{overflow:hidden;-webkit-backface-visibility:hidden;backface-visibility:hidden;box-shadow:inset 1px 1px 0 rgba(255,255,255,.95)}
.pv-f canvas{display:block;width:100%;height:100%}
.pv-f:after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 1.5px 1.5px 0 rgba(255,255,255,.95),inset -1px -1px 0 rgba(255,255,255,.35);
  background:linear-gradient(100deg,rgba(38,42,58,var(--l,0)),rgba(38,42,58,var(--d,0)) 50%,rgba(38,42,58,var(--r,0))),radial-gradient(ellipse 75% 120% at var(--p,40%) 20%,rgba(255,255,255,.14),rgba(255,255,255,0) 100%)}
.pv-bt{position:absolute;left:0;right:0;bottom:44px;display:flex;justify-content:center;gap:14px}
.pv-bt button{height:52px;width:172px;max-width:44vw;border:0;border-radius:26px;cursor:pointer;color:${INK};font:inherit;letter-spacing:.04em;text-shadow:0 1px 0 rgba(255,255,255,.6);-webkit-tap-highlight-color:transparent;transition:scale .2s,color .25s;
  background:linear-gradient(160deg,rgba(255,255,255,.3),rgba(255,255,255,.1) 45%,rgba(255,255,255,.18));-webkit-backdrop-filter:blur(10px) saturate(1.8);backdrop-filter:blur(10px) saturate(1.8);
  box-shadow:inset 1.5px 1.5px 0 -.5px rgba(255,255,255,.9),inset -1.5px -1.5px 0 -.5px rgba(255,255,255,.55),inset 0 0 10px rgba(255,255,255,.28),0 0 0 .5px rgba(30,34,45,.14),0 10px 26px -10px rgba(30,34,45,.38)}
.pv-bt button:active{scale:.96}
.pv-bt button.ink-w{color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.55)}
/* 進出場：圖鑑與通行證交叉淡入淡出，卡片浮出、按鈕跟著升上來 */
#dexp{transition:transform .36s cubic-bezier(.2,.8,.2,1)}
body.dx-v #dexw{opacity:0!important;visibility:hidden!important;transition:opacity .28s ease,visibility 0s .28s}
body.dx-v #dexp{transform:scale(.95)!important}
body.dx-back #hud,body.dx-back #snd,body.dx-back #dexb,body.dx-back #dext{animation:pvfade .4s ease both}@keyframes pvfade{from{opacity:0}}
.pv-bg,.pv-sh{opacity:0;transition:opacity .35s ease}
.pv-st{transform:translateY(34px) scale(.6);transition:opacity .34s ease,transform .8s cubic-bezier(.2,.9,.25,1)}
.pv-bt button{opacity:0;translate:0 22px;transition:opacity .34s ease .24s,translate .5s cubic-bezier(.2,.9,.25,1) .24s,scale .2s,color .25s}
#dexv.in .pv-bg,#dexv.in .pv-st{opacity:1}#dexv.in .pv-sh{opacity:1;transition:opacity .6s ease .2s}
#dexv.in .pv-st{transform:none}#dexv.in .pv-bt button{opacity:1;translate:0 0}
#dexv.out{pointer-events:none}
#dexv.out .pv-st{transition:opacity .3s ease .06s,transform .38s cubic-bezier(.5,0,.75,.35)}
#dexv.out .pv-bt button{transition:opacity .2s ease,translate .28s ease}
#dexpass.busy{opacity:.6;pointer-events:none}
@media (prefers-reduced-motion:reduce){.pv-st,#dexp{transform:none!important}.pv-bt button{translate:none!important}}`+(PH?`
/* 柔焦直接模糊展覽廳畫面（程度同原本的 1.5px） */
.pv-bg{-webkit-backdrop-filter:none;backdrop-filter:none}body.dx-v #stage canvas{filter:blur(1.5px)}
/* 手機按鈕拉高，避免點到底部手勢區 */
.pv-bt{bottom:calc(100px + env(safe-area-inset-bottom))}
.pv-bt button{width:120px}
@media (max-height:520px){.pv-bt{bottom:12px}}`:'');
document.head.appendChild(css);
const el=(tag,id,html,parent)=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;(parent||document.body).appendChild(e);return e};
const btn=el('button','dexb','<svg viewBox="0 0 24 24"><path d="M12 6.5C10 5 7 4.600 3.500 5v13.500c3.500-.4 6.500 0 8.500 1.500 2-1.500 5-1.900 8.500-1.500V5c-3.500-.4-6.500 0-8.500 1.500zM12 6.500V20"/></svg><em style="font-style:normal">圖鑑</em><span></span><i></i>');
const toast=el('button','dext','<img alt=""><div><small></small><div></div></div>');
const wrap=el('div','dexw','<div id="dexp" role="dialog" aria-label="怪事圖鑑"></div>'),panel=wrap.firstChild;
const view=el('div','dexv','<div class="pv-bg"></div><div class="pv-sh"></div><div class="pv-st"><div class="pv-c" role="img" aria-label="展覽廳通行證"><i class="pv-l" style="transform:translateZ(-1px)"></i><i class="pv-l" style="transform:translateZ(-2px)"></i>'+
  '<div class="pv-f" style="transform:translateZ(.6px)"><canvas width="1200" height="882"></canvas></div><div class="pv-f" style="transform:rotateY(180deg) translateZ(2.6px)"><canvas width="1200" height="882"></canvas></div></div></div>'+
  '<div class="pv-bt"><button id="dexback">返回圖鑑</button><button id="dexsave">儲存圖片</button></div>');
const sil='<svg viewBox="0 0 100 100"><path fill-rule="evenodd" d="M29 37a21 21 0 1 0 42 0a21 21 0 1 0-42 0zM37.500 39a5 6 0 1 0 10 0a5 6 0 1 0-10 0zM52.500 39a5 6 0 1 0 10 0a5 6 0 1 0-10 0z"/><path d="M31 92c0-22 5-34 19-34s19 12 19 34z"/></svg>';
function paint(){const n=count();btn.querySelector('span').textContent=n+' / '+N;btn.querySelector('i').textContent=n;btn.setAttribute('aria-label','怪事圖鑑，已收錄 '+n+' 件，共 '+N+' 件');
  panel.innerHTML='<i id="dexu"></i><button id="dexx" aria-label="關閉">×</button><div class="dx-h"><b>怪事圖鑑</b><span>已收錄 '+n+' / '+N+'</span></div><div class="dx-bar"><div style="width:'+(n/N*100)+'%"></div></div><div class="dx-g">'+
    D.map(([id,name,done,tip],i)=>{const g=has(id);return '<div class="'+(g?'got':'')+'"><div class="dx-t">'+(g?'<img src="'+pic(id)+'" alt="'+name+'">':sil)+'</div><div class="dx-n">'+no(i)+'</div><b>'+(g?name:'未收錄')+'</b><small>'+(g?done:tip)+'</small></div>'}).join('')+
    '</div>'+
    /* 隱藏紀錄：經歷過崩解的人才看得到，不算在 12 件裡 */
    (n===N?'<div class="dx-r"><div><b>獎勵已解鎖</b><small>限定桌布「閉館後」已加入「設定」的桌布</small></div><button id="dexpass">查看通行證</button></div>':'')+
    (got.collapse?'<div class="dx-s">隱藏紀錄</div><div class="dx-x"><img src="'+pic('collapse')+'" alt="崩解"><div><i>No.13</i><b>崩解</b><small>安靜太久，整座展覽廳散掉了</small></div></div>':'')+
    '<div class="dx-f"><span>'+(n<N?'在展覽廳多看一會兒，怪事就會出現':'全部收錄完成')+'</span><span>'+(n<N?'還差 '+(N-n)+' 件':'')+'</span></div>'}
/* 通行證：集滿 12 件後，用自己的實拍畫成一張圖（可儲存） */
const loadImg=src=>new Promise(res=>{const m=new Image();m.onload=()=>res(m);m.onerror=()=>res(null);m.src=src});
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
function passInfo(){if(!got.pass){got.pass={no:String(1+Math.floor(Math.random()*9999)).padStart(4,'0'),d:Math.max(...D.map(d=>got[d[0]]||0))};save(KEY,got)}
  const t=new Date(got.pass.d),p=v=>String(v).padStart(2,'0');return {no:'No. MF-'+t.getFullYear()+'-'+got.pass.no,date:t.getFullYear()+'.'+p(t.getMonth()+1)+'.'+p(t.getDate())}}
async function drawPass(){
  try{const f=new FontFace('MFSyne','url(../fonts/Syne.ttf)',{weight:'100 900'});document.fonts.add(await f.load())}catch(e){}
  /* 中文固定用思源黑體（只含通行證用到的字），每台裝置看到的都一樣；改通行證文字時要重做字型子集 */
  await Promise.all([400,500,700].map(async w=>{try{const f=new FontFace('MFHan','url(dex/pass-'+w+'.woff)',{weight:String(w)});document.fonts.add(await f.load())}catch(e){}}));
  const [seal,...imgs]=await Promise.all(['dex/seal.png',...D.map(d=>pic(d[0]))].map(loadImg));
  const cv=document.createElement('canvas');cv.width=1280;cv.height=1002;const c=cv.getContext('2d'),F="MFHan,'Noto Sans TC','PingFang TC','Noto Sans TC','Microsoft JhengHei',sans-serif",info=passInfo();
  /* 背景保持透明：存出來的 PNG 只有卡片和陰影 */
  const g=c.createLinearGradient(0,40,0,922);g.addColorStop(0,'#f7f8fa');g.addColorStop(1,'#e7e9ee');
  c.save();c.shadowColor='rgba(30,34,45,.35)';c.shadowBlur=40;c.shadowOffsetY=16;rr(c,40,40,1200,882,48);c.fillStyle=g;c.fill();c.restore();
  const text=(s,x,y,font,color,sp,align)=>{c.font=font;c.fillStyle=color;c.letterSpacing=sp||'0px';c.textAlign=align||'left';c.fillText(s,x,y);c.letterSpacing='0px'};
  text('MingFly.',100,142,'800 44px MFSyne,'+F,INK);text('EXHIBITION PASS',1180,142,'800 22px MFSyne,'+F,'#777a82','3px','right');
  text('展覽廳通行證',100,214,'700 56px '+F,INK,'3px');text('12 件怪事全數收錄，特此認定為「怪事目擊者」。',100,268,'400 26px '+F,'#55585f');
  const S=(1080-5*16)/6;
  imgs.forEach((m,i)=>{const x=100+(i%6)*(S+16),y=308+Math.floor(i/6)*(S+16);c.save();rr(c,x,y,S,S,18);c.fillStyle='#fff';c.fill();c.clip();
    if(m){const k=Math.max(S/m.width,S/m.height);c.drawImage(m,x+(S-m.width*k)/2,y+(S-m.height*k)/2,m.width*k,m.height*k)}c.restore();rr(c,x,y,S,S,18);c.strokeStyle='rgba(30,34,45,.16)';c.lineWidth=1.5;c.stroke()});
  c.fillStyle='rgba(30,34,45,.12)';c.fillRect(100,714,1080,2);
  text('編號',100,784,'500 20px '+F,'#777a82','3px');text(info.no,100,828,'700 30px '+F,INK);
  text('認定日期',440,784,'500 20px '+F,'#777a82','3px');text(info.date,440,828,'700 30px '+F,INK);
  if(seal){c.save();c.translate(1076,776);c.rotate(-12*Math.PI/180);c.drawImage(seal,-112,-112,224,224);c.restore()}
  return cv}
/* 背面：品牌字樣＋同一個位置壓出來的凹鋼印（左右相反） */
async function drawBack(cv){
  const seal=await loadImg('dex/seal-back.png'),c=cv.getContext('2d');
  const g=c.createLinearGradient(0,0,500,882);g.addColorStop(0,'#fbfbfd');g.addColorStop(1,'#e7e9ee');c.fillStyle=g;c.fillRect(0,0,1200,882);
  c.textAlign='center';c.fillStyle=INK;c.font='800 120px MFSyne,sans-serif';c.fillText('MingFly.',600,452);
  c.letterSpacing='8px';c.fillStyle='#7b7f88';c.font='800 26px MFSyne,sans-serif';c.fillText('EXHIBITION PASS',604,522);c.letterSpacing='0px';
  if(seal){c.save();c.translate(164,736);c.rotate(12*Math.PI/180);c.drawImage(seal,-112,-112,224,224);c.restore()}}
/* 鋼印的線條一層層疊高，轉到側面看得出壓凸（只凸線條，紙面維持平的） */
async function relief(src){
  const m=await loadImg('dex/seal-line.png'),card=view.querySelector('.pv-c');card.querySelectorAll('.pv-em').forEach(e=>e.remove());if(!m)return;
  const R=112,X=1036,Y=736,S=336,n=12;
  for(let i=1;i<=n;i++){const t=i/n,cv=document.createElement('canvas'),c=cv.getContext('2d');cv.width=cv.height=S;
    c.drawImage(src,X-R,Y-R,R*2,R*2,0,0,S,S);
    if(i<n){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(120,128,150,'+(.22-.12*t).toFixed(3)+')';c.fillRect(0,0,S,S)}
    c.globalCompositeOperation='destination-in';c.drawImage(m,0,0,S,S);
    cv.className='pv-em';cv.style.cssText='left:'+(X-R)/12+'%;top:'+(Y-R)/8.82+'%;width:'+R/6+'%;height:'+R*2/8.82+'%;transform:translateZ(calc(.6px + min(var(--w) * .0075,3.5px) * '+t.toFixed(3)+'))';
    card.appendChild(cv)}}
/* 像地球自轉：軸心微傾、等速轉一圈 8 秒；按住可以撥著轉，放開後接著轉 */
const card=view.querySelector('.pv-c'),stage=view.querySelector('.pv-st'),faces=view.querySelectorAll('.pv-f'),btnSave=view.querySelector('#dexsave');
const calm=matchMedia('(prefers-reduced-motion: reduce)'),SPEED=45;
let ang=-24,vel=SPEED,held=null,raf=0,last=0,url='',file=null,job=0;
let tw=null,off=0,timers=[];
const turn=(from,to,dur,ease)=>{tw=calm.matches?null:{from,to,dur,ease,t0:performance.now()};off=calm.matches?0:from};
let tick=0;
function pose(){const y=ang+off;card.style.transform='rotateZ(-9deg) rotateX(-6deg) rotateY('+y+'deg)';
  if(PH&&tick++%3)return; // 手機的明暗每 3 格更新一次，轉動仍是每格
  { const r=y*Math.PI/180;card.style.setProperty('--b',(1-(.38*(1-Math.cos(r))+.2*Math.sin(r))*.7).toFixed(3)) }
  faces.forEach((f,i)=>{const t=((y-i*180)%360+540)%360-180,r=t*Math.PI/180,d=.38*(1-Math.cos(r)),k=.2*Math.sin(r),S=(n,v)=>f.style.setProperty(n,Math.max(0,v).toFixed(3));
    S('--d',d);S('--l',d-k);S('--r',d+k);f.style.setProperty('--p',(45+t*.7)+'%')})}
/* 讀按鈕後方展覽廳的亮度：暗就改白字，亮就改黑字（兩個門檻不同，避免在邊界閃爍） */
const probe=document.createElement('canvas');probe.width=8;probe.height=4;const pc=probe.getContext('2d',{willReadFrequently:true});let seen=0;
function tone(){const src=document.querySelector('#stage canvas');if(!src)return;const R=src.getBoundingClientRect(),vg=+(document.getElementById('fx')?.style.getPropertyValue('--vg')||0);
  view.querySelectorAll('.pv-bt button').forEach(b=>{const r=b.getBoundingClientRect();if(!r.width||!R.width)return;const kx=src.width/R.width,ky=src.height/R.height;let L=0;
    try{pc.drawImage(src,(r.left-R.left)*kx,(r.top-R.top)*ky,r.width*kx,r.height*ky,0,0,8,4);const d=pc.getImageData(0,0,8,4).data;for(let i=0;i<d.length;i+=4)L+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];L/=d.length/4}catch(e){return}
    /* 再扣掉畫面四周的暗角 */
    const q=Math.hypot((r.left+r.width/2)/innerWidth*2-1,(r.top+r.height/2)/innerHeight*2-1)/Math.SQRT2,s0=.52-vg*.16,va=Math.max(0,Math.min(1,(q-s0)/(1-s0)))*(.28+vg*.3);L*=1-va*.64;
    if(L<128)b.classList.add('ink-w');else if(L>148)b.classList.remove('ink-w')})}
/* 手機版的亮度取樣改成非同步讀取（直接讀畫面會讓動畫頓一下） */
let fence=null,pbo=[],boxes=[];
function toneA(now){const src=document.querySelector('#stage canvas'),gl=src&&src.getContext('webgl2');if(!gl)return;
  if(fence){const s=gl.clientWaitSync(fence,0,0);if(s===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(fence);fence=null;
    boxes.forEach((o,i)=>{const d=new Uint8Array(o.w*o.h*4);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo[i]);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,d);let L=0,n=0;
      for(let k=0;k<d.length;k+=64){L+=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];n++}L=L/n*o.shade;
      if(L<128)o.b.classList.add('ink-w');else if(L>148)o.b.classList.remove('ink-w')});gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);return}
  if(now-seen<400)return;seen=now;const R=src.getBoundingClientRect(),vg=+(document.getElementById('fx')?.style.getPropertyValue('--vg')||0),kx=src.width/R.width,ky=src.height/R.height;boxes=[];
  view.querySelectorAll('.pv-bt button').forEach(b=>{const r=b.getBoundingClientRect();if(!r.width||!R.width)return;
    const x=Math.max(0,Math.round((r.left-R.left)*kx)),y=Math.max(0,Math.round(src.height-(r.bottom-R.top)*ky)),w=Math.max(1,Math.round(r.width*kx)),h=Math.max(1,Math.round(r.height*ky)),i=boxes.length;
    const q=Math.hypot((r.left+r.width/2)/innerWidth*2-1,(r.top+r.height/2)/innerHeight*2-1)/Math.SQRT2,s0=.52-vg*.16,va=Math.max(0,Math.min(1,(q-s0)/(1-s0)))*(.28+vg*.3);
    pbo[i]=pbo[i]||gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo[i]);gl.bufferData(gl.PIXEL_PACK_BUFFER,w*h*4,gl.STREAM_READ);gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0);
    boxes.push({b,w,h,shade:1-va*.64})});
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
function spin(now){const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(tw){const k=Math.min(1,Math.max(0,(now-tw.t0)/tw.dur));off=tw.from+(tw.to-tw.from)*tw.ease(k);if(k>=1&&!tw.to)tw=null}
  if(!held){const base=calm.matches?0:SPEED;vel+=(base-vel)*Math.min(1,dt*2.2);ang=(ang+vel*dt)%360;pose()}else if(tw)pose();
  if(PH)toneA(now);else if(now-seen>150){seen=now;tone()}
  raf=requestAnimationFrame(spin)}
function fit(){const bt=view.querySelector('.pv-bt').getBoundingClientRect(),avail=(bt.height?bt.top:innerHeight-116)-36,
    w=Math.max(180,Math.min(660,(innerWidth-24)/1.14,avail/.975));
  view.style.setProperty('--w',w+'px');view.style.setProperty('--cy',16+Math.max(0,avail-.96*w)/2+.448*w+'px')}
addEventListener('resize',()=>{if(view.classList.contains('on'))fit()});
stage.addEventListener('pointerdown',e=>{held={x:e.clientX,t:e.timeStamp};vel=0;try{stage.setPointerCapture(e.pointerId)}catch(_){}});
stage.addEventListener('pointermove',e=>{if(!held)return;const dx=e.clientX-held.x,dt=Math.max(8,e.timeStamp-held.t)/1000;held={x:e.clientX,t:e.timeStamp};ang=(ang+dx*.45)%360;vel=Math.max(-540,Math.min(540,dx*.45/dt));pose()});
const drop=()=>{held=null};stage.addEventListener('pointerup',drop);stage.addEventListener('pointercancel',drop);
function hidePass(){job++;timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);held=null;tw=null;off=0;
  if(PH){window.__lite?.(false);fence=null}view.classList.remove('on','in','out');document.body.classList.remove('dx-v','dx-back');document.getElementById('dexpass')?.classList.remove('busy')}
/* 返回圖鑑：卡片縮小淡出的同時，圖鑑淡入 */
function leavePass(){if(!view.classList.contains('in'))return;job++;view.classList.remove('in');view.classList.add('out');turn(0,120,380,k=>k*k);
  timers.push(setTimeout(()=>{document.body.classList.add('dx-back');document.body.classList.remove('dx-v')},150),setTimeout(hidePass,620))}
/* 先在背後把卡片畫好，再一次換場，中間不會空掉 */
async function showPass(){
  hidePass();const me=++job,pb=document.getElementById('dexpass');if(PH)window.__lite?.(true);pb?.classList.add('busy');url='';file=null;
  try{const cv=await drawPass();if(me!==job)return;
    const front=faces[0].firstChild.getContext('2d');front.clearRect(0,0,1200,882);front.drawImage(cv,40,40,1200,882,0,0,1200,882);
    await relief(faces[0].firstChild);await drawBack(faces[1].firstChild);if(me!==job)return;
    if(!PH)url=cv.toDataURL('image/png');pb?.classList.remove('busy');
    ang=-24;vel=calm.matches?0:SPEED;view.classList.add('on');fit();turn(-200,0,1000,k=>1-Math.pow(1-k,3));pose();if(!PH)tone();else seen=0;
    void view.offsetWidth;view.classList.add('in');document.body.classList.add('dx-v');last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(spin);
    const pack=()=>cv.toBlob(b=>{if(b&&me===job){if(PH)url=URL.createObjectURL(b);try{file=new File([b],'MingFly-pass.png',{type:'image/png'})}catch(e){}}},'image/png');
    if(PH)timers.push(setTimeout(pack,1100));else pack() // 手機等進場動畫跑完再壓圖
  }catch(e){hidePass();alert('這個瀏覽器無法產生通行證圖片')}}
const dl=()=>{const a=document.createElement('a');a.href=url;a.download='MingFly-pass.png';document.body.appendChild(a);a.click();a.remove()};
view.querySelector('#dexback').onclick=leavePass;
btnSave.onclick=()=>{if(!url)return;if(PH&&file&&navigator.canShare&&navigator.canShare({files:[file]}))navigator.share({files:[file]}).catch(e=>{if(e.name!=='AbortError')dl()});else dl()};
const open=()=>{hidePass();paint();wrap.classList.add('on');toast.classList.remove('on')},close=()=>{hidePass();wrap.classList.remove('on')};
btn.onclick=open;toast.onclick=open;
wrap.addEventListener('click',e=>{if(e.target.id==='dexpass'){showPass();return}if(e.target===wrap||e.target.id==='dexx')close()});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(view.classList.contains('on'))leavePass();else close()});
const queue=[];let tt=0;
function next(){if(tt||!queue.length)return;const i=queue.shift(),hid=i===-1,all=i===-2,[id,name]=hid?['collapse','崩解']:all?['thief','通行證與限定桌布']:D[i];
  toast.querySelector('img').src=pic(id);toast.querySelector('small').textContent=all?'12 件全部收錄 · 獎勵解鎖':hid?'發現隱藏紀錄 · No.13':'新發現 · '+no(i);toast.querySelector('div div').textContent=name;
  if(!wrap.classList.contains('on'))toast.classList.add('on');
  tt=setTimeout(()=>{toast.classList.remove('on');setTimeout(()=>{tt=0;next()},400)},3400)}
/* 連續看到約 0.6 秒才收錄；圖鑑打開時不算 */
const hit={};
setInterval(()=>{if(document.hidden||wrap.classList.contains('on'))return;const now=window.MF_DEXPROBE();
  D.forEach(([id],i)=>{hit[id]=now.includes(id)?(hit[id]||0)+1:0;if(hit[id]<3||(has(id)&&shots[id]))return;
    const url=window.MF_DEXSHOT&&window.MF_DEXSHOT(id);
    if(url){shots[id]=url;try{localStorage.setItem(SKEY,JSON.stringify(shots))}catch(e){}}
    if(!has(id)){got[id]=Date.now();try{localStorage.setItem(KEY,JSON.stringify(got))}catch(e){}queue.push(i);if(count()===N)queue.push(-2);next()}
    paint()})},200);
/* 崩解當下只記錄、不跳通知；下次打開展覽廳才提示 */
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
window.__dexCrash=url=>{if(url&&!shots.collapse){shots.collapse=url;save(SKEY,shots)}if(!got.collapse){got.collapse=Date.now();save(KEY,got)}};
if(got.collapse&&!got.collapseSeen)setTimeout(()=>{got.collapseSeen=1;save(KEY,got);queue.push(-1);next()},2500);
window.__dex={open,close,D};
paint();
})();
