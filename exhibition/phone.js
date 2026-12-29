/* 手機版展覽廳介面（液態玻璃）。電腦版不執行。場景操作透過 exhibition.js 的 window.MFX。 */
(function(){
if(!window.MF_PH||!window.MFX)return;
const M=window.MFX, FN=['OX','服裝','髮型','帽子'], TABS=['全景',...FN];
let S={};try{S=JSON.parse(localStorage.getItem('mingfly-settings-v1')||'{}')}catch(e){}
// 跟著「設定 → 液態玻璃」的透明度與模糊（沒調過就是全站預設 55／30）
const op=(S.op!=null?S.op:55)/100, bl=S.bl!=null?S.bl:30, root=document.documentElement;
root.style.setProperty('--tint',Math.max(.14,.2+(op-.55)*.708));
root.style.setProperty('--big',Math.max(.3,.5+(op-.55)));
root.style.setProperty('--bs',(bl*.1)+'px'); root.style.setProperty('--bb',(bl/30*16)+'px');
const css=document.createElement('style');css.textContent=`
#tip,#src{display:none!important}
.mk,#snd,#hud{position:fixed!important;z-index:6;box-sizing:border-box;margin:0;border:0;color:#2b3040;font:600 13px -apple-system,'PingFang TC','Noto Sans TC',sans-serif;
 background:rgba(255,255,255,var(--tint))!important;-webkit-backdrop-filter:blur(var(--bs)) saturate(1.35) brightness(1.12)!important;backdrop-filter:blur(var(--bs)) saturate(1.35) brightness(1.12)!important;
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.4),inset 2px 2px 1.5px -1px rgba(255,255,255,.95),inset -2px -2px 1.5px -1px rgba(255,255,255,.7),inset 0 0 12px rgba(255,255,255,.3),inset 0 -6px 10px -6px rgba(255,255,255,.8),0 0 0 .5px rgba(0,0,0,.08),0 14px 34px -12px rgba(17,24,39,.34),0 2px 6px -2px rgba(17,24,39,.12)!important}
.mk{display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent;padding:0}
.big{background:linear-gradient(165deg,rgba(255,255,255,var(--big)),rgba(236,240,250,calc(var(--big) - .16)) 55%,rgba(244,246,252,calc(var(--big) - .08)))!important;-webkit-backdrop-filter:blur(var(--bb)) saturate(1.35) brightness(1.12)!important;backdrop-filter:blur(var(--bb)) saturate(1.35) brightness(1.12)!important}
.mk svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.r{width:44px;height:44px;border-radius:22px;top:16px}
#hud{left:50%!important;top:16px!important;transform:translateX(-50%)!important;height:44px;padding:0 16px!important;border-radius:22px!important;display:flex;align-items:center;white-space:nowrap;-webkit-tap-highlight-color:transparent;transition:scale .2s}#hud:active{scale:.96}#hud b{font-size:13px!important}
#snd{right:12px!important;top:16px!important;width:44px!important;height:44px!important;border-radius:22px!important}
.tabs{left:12px;right:12px;bottom:36px;height:52px;border-radius:26px;padding:4px!important;justify-content:flex-start;touch-action:none}
.mk.tabs{background:rgba(232,232,235,.7)!important}
.tabs span{position:relative;flex:1;height:44px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:400;color:#5c6272}
.th{position:absolute;left:4px;top:4px;height:44px;z-index:2;border-radius:99px;pointer-events:none;display:flex;align-items:center;justify-content:center;font-style:normal;color:#1d1d1f;white-space:nowrap;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18),0 0 0 .5px rgba(0,0,0,.05);transition:background .18s,box-shadow .18s}
.th b{font-weight:400;transition:opacity .1s}
.th.lens{background:rgba(255,255,255,.14);-webkit-backdrop-filter:blur(.8px) saturate(1.5) brightness(1.1);backdrop-filter:blur(.8px) saturate(1.5) brightness(1.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.5),inset 2px 2px 1.5px -1px rgba(255,255,255,.95),inset -2px -2px 1.5px -1px rgba(255,255,255,.65),inset 0 0 12px rgba(255,255,255,.3),inset 0 -6px 10px -6px rgba(255,255,255,.8),0 0 0 .5px rgba(0,0,0,.08),0 12px 20px -8px rgba(17,24,39,.42)}
.th.lens b{opacity:0}
.hint{left:50%;transform:translateX(-50%);bottom:100px;height:32px;padding:0 14px;border-radius:16px;font-size:12px;white-space:nowrap;pointer-events:none;transition:opacity .4s}
.card{left:12px;right:12px;bottom:98px;min-height:76px;border-radius:26px;padding:0 10px;justify-content:space-between;text-align:center;transition:opacity .25s,transform .25s}
.card b{display:block;font-size:17px;color:#1d1d1f}.card small{color:#5a6070;font-weight:500;font-size:12px}
.card button{width:44px;height:44px;flex:none;border:0;border-radius:22px;color:#2b3040;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.34);box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 2px 6px rgba(17,24,39,.14)}
.sheet{left:8px;right:8px;bottom:8px;display:block;border-radius:34px;padding:12px 22px 24px!important;line-height:1.6;max-height:70%;overflow:auto;z-index:8;font-weight:500;transition:opacity .25s,transform .3s}
.sheet u{display:block;width:36px;height:5px;border-radius:3px;background:rgba(0,0,0,.2);margin:0 auto 12px}.sheet h4{margin:0 0 6px;font-size:16px;color:#1d1d1f}.sheet p{margin:10px 0 0}.sheet b{display:block}.sheet small{display:block;font-size:12px;color:#4b5163}
.off-v{opacity:0!important;transform:translateY(16px);pointer-events:none!important;visibility:hidden}.hint.off-v{transform:translateX(-50%)}`;
document.head.appendChild(css);
const el=(cls,html,tag='div')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;document.body.appendChild(e);return e};
const svg=d=>`<svg viewBox="0 0 24 24">${d}</svg>`;
if(parent!==window){const b=el('mk r',svg('<path d="M15 5l-7 7 7 7"/>'),'button');b.style.left='12px';b.setAttribute('aria-label','返回');b.onclick=()=>parent.postMessage({mf:'exh-close'},'*')}
const sheet=el('mk big sheet off-v','<u></u>'+document.getElementById('src').innerHTML);
// 和電腦版一樣：點中間的「展覽廳」標題看說明
const hud=document.getElementById('hud');hud.setAttribute('role','button');hud.setAttribute('aria-label','展覽廳說明');
hud.addEventListener('click',()=>sheet.classList.toggle('off-v'));
document.addEventListener('pointerdown',e=>{if(!sheet.contains(e.target)&&!hud.contains(e.target))sheet.classList.add('off-v')},true);
const hint=el('mk hint','左右滑動旋轉・雙指縮放');let ht;
const say=t=>{hint.textContent=t;hint.classList.remove('off-v');clearTimeout(ht);ht=setTimeout(()=>hint.classList.add('off-v'),4000)};say(hint.textContent);
// 底部分頁：點選或按住拖曳，按住時滑塊變成透明透鏡
const tabs=el('mk tabs','<i class="th"><b></b></i>'+TABS.map(t=>`<span>${t}</span>`).join('')),th=tabs.firstChild,tt=th.firstChild,sp=[...tabs.querySelectorAll('span')];
// 滑塊跟「設定」的分段切換同一套：按住放大成透明玻璃、跟著手指走，放開吸附後變回白色
let tab=0,drag=false,cx=0,tx=0,tw=0,thh=44,raf=0,last=0,since=0;
const box=i=>({c:sp[i].offsetLeft+sp[i].offsetWidth/2,w:sp[i].offsetWidth});
const place=()=>{th.style.width=tw+'px';th.style.height=thh+'px';th.style.left=(tx-tw/2)+'px';th.style.top=(26-thh/2)+'px'};
const rest=()=>{const b=box(tab);tx=b.c;tw=b.w;thh=44;place()};
function tick(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;const b=box(tab),T=drag?{c:cx,w:b.w+18,h:58}:{c:b.c,w:b.w,h:44},k=Math.min(1,dt*(drag?20:14));
 tx+=(T.c-tx)*k;tw+=(T.w-tw)*k;thh+=(T.h-thh)*k;place();
 if(!drag&&Math.abs(b.c-tx)<6&&now-since>220)th.classList.remove('lens');
 if(drag||th.classList.contains('lens')||Math.abs(T.c-tx)>.3||Math.abs(T.w-tw)>.3||Math.abs(T.h-thh)>.3)raf=requestAnimationFrame(tick);else{raf=0;rest()}}
const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
const paint=i=>{tab=i;tt.textContent=TABS[i];go()};tt.textContent=TABS[0];
new ResizeObserver(()=>{if(!raf&&sp[0].offsetWidth)rest()}).observe(tabs);
const at=e=>{const r=tabs.getBoundingClientRect(),x=e.clientX-r.left;cx=Math.max(box(0).c,Math.min(box(4).c,x));return Math.max(0,Math.min(4,Math.floor((x-4)/((r.width-8)/5))))};
tabs.addEventListener('pointerdown',e=>{drag=true;since=performance.now();try{tabs.setPointerCapture(e.pointerId)}catch(_){}th.classList.add('lens');paint(at(e))});
tabs.addEventListener('pointermove',e=>{if(drag)paint(at(e))});
tabs.addEventListener('pointerup',e=>{if(!drag)return;drag=false;const i=at(e);paint(i);turned=false;if(i){M.face(i-1);say('點一下公仔看近一點')}else{M.all();say('左右滑動旋轉・雙指縮放')}});
tabs.addEventListener('pointercancel',()=>{drag=false;go()});
// 名稱卡
const card=el('mk big card off-v',`<button aria-label="上一位">${svg('<path d="M15 5l-7 7 7 7"/>')}</button><div><b></b><small></small></div><button aria-label="下一位">${svg('<path d="M9 5l7 7-7 7"/>')}</button>`);
const [prev,next]=card.querySelectorAll('button');
const step=d=>{const f=M.focus;if(!f)return;const L=M.items.filter(i=>i.face===f.face).sort((a,b)=>b.tier-a.tier||a.holder.position.x-b.holder.position.x);M.flyTo(L[(L.indexOf(f)+d+L.length)%L.length])};
prev.onclick=()=>step(-1);next.onclick=()=>step(1);
let shown=null,turned=false,down=null;
const cv=document.querySelector('#stage canvas');
cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
cv.addEventListener('pointermove',e=>{if(down&&e.buttons&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>24)turned=true});
setInterval(()=>{const f=M.focus;
  if(f!==shown){shown=f;card.classList.toggle('off-v',!f);if(f){card.querySelector('b').textContent=f.label;card.querySelector('small').textContent=`${f.sub}・${FN[f.face]}櫃${f.tier?'上層':'下層'}`;hint.classList.add('off-v')}}
  if(!drag){const g=f?f.face:turned?M.facing():-1;if(g>=0&&tab!==g+1)paint(g+1)}},150);
})();
