(function(){
const T=THREE, D=Math.PI/180;
// 手機版判斷：看外層網站（展覽廳放在 iframe 裡，電腦版小視窗不能被誤判成手機）
const PH=(()=>{const q='(max-width: 700px), (hover: none) and (pointer: coarse)';try{return parent.matchMedia(q).matches}catch(e){return matchMedia(q).matches}})();
window.MF_PH=PH;
const wrap=document.getElementById('stage'), tip=document.getElementById('tip');
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,PH?1.5:2)); renderer.setSize(wrap.clientWidth,wrap.clientHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.VSMShadowMap; wrap.appendChild(renderer.domElement);
// 手機通行證開著時：背景照常動，但降解析度、陰影不重算，讓卡片轉得順
window.__lite=on=>{renderer.setPixelRatio(on?.75:Math.min(devicePixelRatio,PH?1.5:2));renderer.shadowMap.autoUpdate=!on};
const scene=new T.Scene(); scene.background=new T.Color(0xf7f6ec); scene.fog=new T.Fog(0xf7f6ec,PH?58:16,PH?170:78);
const cam=new T.PerspectiveCamera(36,wrap.clientWidth/wrap.clientHeight,.1,150);
const ctl=new T.OrbitControls(cam,renderer.domElement); ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.enablePan=true; ctl.screenSpacePanning=true; ctl.panSpeed=.9; ctl.mouseButtons={LEFT:T.MOUSE.ROTATE,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.PAN}; window.__ctl=ctl;
ctl.minDistance=7; ctl.maxDistance=PH?64:44; ctl.minPolarAngle=55*D; ctl.maxPolarAngle=92*D; ctl.autoRotate=true; ctl.autoRotateSpeed=1.2;

const std=(c,r=.6,m=0,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const box=(w,h,d,mat,x,y,z,p,shadow=true)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;(p||scene).add(m);return m};
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=8;return t}

/* ---------- 尺寸 ---------- */
const HW=6.2, CORE=4.0, TH=2.85, PL=.62, TIERS=2, TOP=PL+TIERS*TH;   // HW：柱子外緣半寬；CORE：中心實心柱半寬
/* ---------- 展場：明亮的空間 ---------- */
const R=80;
const floorTex=tex(1024,1024,(g,w,h)=>{g.fillStyle='#e8dfd2';g.fillRect(0,0,w,h);for(let i=0;i<16;i++){g.fillStyle=i%2?'#e2d8c9':'#ebe3d6';g.fillRect(0,i*64,w,64);g.strokeStyle='rgba(120,100,80,.18)';g.lineWidth=2;g.strokeRect(0,i*64,w,64);
  for(let k=0;k<5;k++){const x=((i*173+k*251)%w);g.beginPath();g.moveTo(x,i*64);g.lineTo(x,i*64+64);g.stroke()}}});
floorTex.wrapS=floorTex.wrapT=T.RepeatWrapping; floorTex.repeat.set(5,5);
const floor=new T.Mesh(new T.PlaneGeometry(R*2,R*2),new T.MeshStandardMaterial({color:0xf1f1f2,roughness:.5,metalness:0})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);
const wallM=std(0xffffff,1), WH=16;
[[0,WH/2,-R,0],[0,WH/2,R,Math.PI],[-R,WH/2,0,Math.PI/2],[R,WH/2,0,-Math.PI/2]].forEach(([x,y,z,ry])=>{const w=new T.Mesh(new T.PlaneGeometry(R*2,WH),wallM);w.position.set(x,y,z);w.rotation.y=ry;w.receiveShadow=true;scene.add(w);
  });
const ceilTex=tex(256,256,(g,w,h)=>{g.fillStyle='#f6f5ee';g.fillRect(0,0,w,h);g.strokeStyle='rgba(150,148,130,.5)';g.lineWidth=3;g.strokeRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle='rgba(120,118,100,'+(Math.random()*.08)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}});ceilTex.wrapS=ceilTex.wrapT=T.RepeatWrapping;ceilTex.repeat.set(R/2.5,R/2.5);
const ceil=new T.Mesh(new T.PlaneGeometry(R*2,R*2),new T.MeshBasicMaterial({map:ceilTex})); ceil.rotation.x=Math.PI/2; ceil.position.y=WH; scene.add(ceil);
// 天花板燈板
const panels=[];
for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const m=new T.MeshBasicMaterial({color:0xfffff0});const l=new T.Mesh(new T.PlaneGeometry(2.6,1.1),m);l.rotation.x=Math.PI/2;l.position.set(i*9,WH-.03,j*9);scene.add(l);panels.push({m,t:0,off:0,gx:i,gz:j})}
{const near=panels.filter(q=>Math.abs(q.gx)<=2&&Math.abs(q.gz)<=2).sort(()=>Math.random()-.5);near.slice(0,3).forEach(q=>q.dead=true)}
// 遠處的柱廊：一排一排空白方柱，延伸進霧裡

// 牆上大標題
const title=tex(2048,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#1d2233';g.font='800 150px "PingFang TC","Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('MingFly. 角色展',w/2,h/2-30);g.fillStyle='#7a8094';g.font='500 54px "PingFang TC","Noto Sans TC",sans-serif';g.fillText('OX SURVIVAL × 求職島　全員到齊',w/2,h/2+90)});
[[0,-R+.1,0],[0,R-.1,Math.PI],[-R+.1,0,Math.PI/2],[R-.1,0,-Math.PI/2]].forEach(([a,b,c],i)=>{const m=new T.Mesh(new T.PlaneGeometry(14,3.5),new T.MeshBasicMaterial({map:title,transparent:true}));
  if(i<2){m.position.set(0,7.2,b)}else{m.position.set(a,7.2,0)} m.rotation.y=i===0?0:i===1?Math.PI:i===2?Math.PI/2:-Math.PI/2; });
// 展區地毯
const rug=new T.Mesh(new T.PlaneGeometry(HW*2+8,HW*2+8),std(0xf4f5f8,.95)); 
const rugB=new T.Mesh(new T.PlaneGeometry(HW*2+8.6,HW*2+8.6),std(0x2f3445,.9)); rugB.rotation.x=-Math.PI/2; rugB.position.y=.006;
// 四張長椅
[[0,1],[0,-1],[1,0],[-1,0]].forEach(([x,z])=>{const g=new T.Group();box(4.2,.12,1,std(0xb48a5e,.55),0,.62,0,g);box(.12,.6,.9,std(0x2f3445,.4,.4),-1.7,.3,0,g);box(.12,.6,.9,std(0x2f3445,.4,.4),1.7,.3,0,g);
  g.position.set(x*(HW+6.2),0,z*(HW+6.2));g.rotation.y=x?Math.PI/2:0;/* 長椅已移除 */});

/* ---------- 光 ---------- */
const hemi=new T.HemisphereLight(0xfffff0,0xe6e6dc,.8); scene.add(hemi);
const sun=new T.DirectionalLight(0xfffbe6,.6); sun.position.set(9,22,12); sun.castShadow=true; sun.shadow.mapSize.set(PH?1024:2048,PH?1024:2048);sun.shadow.blurSamples=22;
Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60}); sun.shadow.bias=-.0003; sun.shadow.normalBias=.03; sun.shadow.radius=7; scene.add(sun);

/* ---------- 展示柱 ---------- */
const pillar=new T.Group(); scene.add(pillar);
const frameM=std(0xc9cacf,.3,.4), whiteM=std(0xfdfdfd,.35,.02), woodM=std(0xe4e4e6,.5);
box(HW*2+.5,PL,HW*2+.5,woodM,0,PL/2,0,pillar);                              // 底座
box(HW*2+.2,.08,HW*2+.2,std(0xe3e4e7,.4,.2),0,PL+.04,0,pillar);
box(CORE*2,TIERS*TH,CORE*2,std(0xf7f7f8,.8),0,PL+TIERS*TH/2,0,pillar);        // 中心實心柱（四面共用的背板）
box(HW*2+.4,.5,HW*2+.4,whiteM,0,TOP+.25,0,pillar,false);                           // 頂蓋
// 四個轉角立柱
[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>box(.16,TIERS*TH,.16,frameM,a*HW,PL+TIERS*TH/2,b*HW,pillar));
[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const L=Math.SQRT2*(HW-CORE)+.1,m=box(L,TIERS*TH,.1,whiteM,(CORE+HW)/2*a,PL+TIERS*TH/2,(CORE+HW)/2*b,pillar);m.rotation.y=Math.atan2(-b,a)});
const mirrors=[],plights=[],leds=[];const FXH={on(){},off(){}};
function mir(w,h,x,y,z,ry,parent){if(PH&&!parent)return null;   /* 手機：省掉轉角斜鏡 */
  const m=new T.Reflector(new T.PlaneBufferGeometry(w,h),{textureWidth:/lo=1/.test(location.search)?160:PH?384:768,textureHeight:/lo=1/.test(location.search)?160:PH?384:768,color:0xd5dbe6,clipBias:.003});m.position.set(x,y,z);m.rotation.y=ry;(parent||pillar).add(m);mirrors.push(m);
  const ob=m.onBeforeRender;m.onBeforeRender=function(...a){if(mirrors.busy)return;mirrors.busy=true;const vis=mirrors.map(q=>q.visible);mirrors.forEach(q=>{if(q!==m)q.visible=false});FXH.on();try{ob.apply(this,a)}finally{FXH.off();mirrors.forEach((q,i)=>q.visible=vis[i]);mirrors.busy=false}};return m}
[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const th=Math.atan2(-b,a),L=Math.SQRT2*(HW-CORE)-.1,cx=(CORE+HW)/2*a,cz=(CORE+HW)/2*b,nx=Math.sin(th),nz=Math.cos(th);
  [1,-1].forEach(d=>mir(L,TIERS*TH-.2,cx+nx*.07*d,PL+TIERS*TH/2,cz+nz*.07*d,d>0?th:th+Math.PI))});
const faces=[];  // 每一面一個群組：+z 為外側
const FACE=[{k:'ox',name:'OX SURVIVAL',c:0xffc928},{k:'outfit',name:'求職島｜服裝',c:0x35c7b5},{k:'hair',name:'求職島｜髮型',c:0x35c7b5},{k:'hat',name:'求職島｜帽子',c:0x35c7b5}];
const GL=tex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(.2,'rgba(255,255,255,0)');gr.addColorStop(.32,'rgba(255,255,255,.07)');gr.addColorStop(.44,'rgba(255,255,255,0)');gr.addColorStop(.62,'rgba(255,255,255,0)');gr.addColorStop(.7,'rgba(255,255,255,.04)');gr.addColorStop(.78,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
FACE.forEach((F,f)=>{
  const g=new T.Group(); g.rotation.y=f*Math.PI/2; pillar.add(g); faces.push(g);
  for(let t=0;t<TIERS;t++){
    const y=PL+t*TH;
    box(HW*2-.1,.12,HW-CORE,whiteM,0,y+.06,CORE+(HW-CORE)/2,g,false);                 // 層板
    const led=new T.Mesh(new T.BoxGeometry(HW*2-.5,.05,.12),new T.MeshBasicMaterial({color:0xfff6e0}));led.position.set(0,y+TH-.08,HW-.22);g.add(led);leds.push(led);
    const pl=new T.PointLight(0xfff4e2,.45,10,1.6);pl.position.set(0,y+TH-.5,HW-1.1);g.add(pl);plights.push(pl);
  }
  box(HW*2-.1,.1,HW-CORE,whiteM,0,TOP-.05,CORE+(HW-CORE)/2,g,false);
  mir(CORE*2,TIERS*TH-.12,0,PL+TIERS*TH/2,CORE+.02,0,g);
  const glass=new T.Mesh(new T.PlaneGeometry(HW*2,TIERS*TH),new T.MeshBasicMaterial({map:GL,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glass.position.set(0,PL+TIERS*TH/2,HW+.01);glass.renderOrder=5;g.add(glass);
  const pane=new T.Mesh(new T.PlaneGeometry(HW*2-.1,TIERS*TH-.05),new T.MeshStandardMaterial({color:0xeaf4ff,transparent:true,opacity:.09,roughness:.04,metalness:.35,depthWrite:false}));pane.position.set(0,PL+TIERS*TH/2,HW-.02);pane.renderOrder=4;g.add(pane);
  // 頂蓋文字
  const lab=tex(1024,128,(c,w,h)=>{c.fillStyle='#1d2233';c.font='800 78px "PingFang TC","Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(F.name,w/2,h/2+4)});
  const lm=new T.Mesh(new T.PlaneGeometry(5,.62),new T.MeshBasicMaterial({map:lab,transparent:true}));lm.position.set(0,TOP+.25,HW+.23);
  const bar=new T.Mesh(new T.BoxGeometry(HW*2+.2,.06,.04),new T.MeshBasicMaterial({color:F.c}));bar.position.set(0,TOP+.02,HW+.22);g.add(bar);
});

/* ---------- 公仔 ---------- */
const items=[];
function fitTo(obj,h,fixed){obj.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj),s=fixed||h/(b.max.y-b.min.y);obj.scale.multiplyScalar(s);obj.updateMatrixWorld(true);const b2=new T.Box3().setFromObject(obj);obj.position.y-=b2.min.y;obj.position.x-=(b2.min.x+b2.max.x)/2;obj.position.z-=(b2.min.z+b2.max.z)/2}
function place(obj,face,tier,x,{label,sub,accent,h=1.7,fixed,zoff=0}){
  const holder=new T.Group(); holder.position.set(x,PL+tier*TH+.12,HW-.95+zoff); faces[face].add(holder);
  const base=new T.Mesh(new T.CylinderGeometry(.52,.57,.12,36),std(0xffffff,.3)); base.position.y=.06; base.castShadow=base.receiveShadow=true; holder.add(base);
  const ring=new T.Mesh(new T.TorusGeometry(.52,.016,8,40),new T.MeshBasicMaterial({color:accent})); ring.rotation.x=Math.PI/2; ring.position.y=.125; holder.add(ring);
  const spin=new T.Group(); spin.position.y=.12; holder.add(spin); spin.add(obj); fitTo(obj,h,fixed);
  obj.traverse(o=>{if(o.isMesh){o.castShadow=true}});
  const text=sub.indexOf('求職島・')===0?label+' | '+sub.slice(4)+' | 求職島':label+' | '+sub;
  const plate=tex(512,80,(g,w,hh)=>{g.fillStyle='#ffffff';g.beginPath();g.roundRect?g.roundRect(4,4,w-8,hh-8,22):g.rect(4,4,w-8,hh-8);g.fill();g.strokeStyle='rgba(30,35,50,.18)';g.lineWidth=3;g.stroke();
    g.fillStyle='#1d2233';g.font='700 32px "PingFang TC","Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,hh/2+2)});
  const pm=new T.Mesh(new T.PlaneGeometry(1.1,.172),new T.MeshBasicMaterial({map:plate,transparent:true})); pm.position.set(0,.2,.72); pm.rotation.x=-.5; holder.add(pm);
  const it={holder,spin,pm,plate,hp:obj.userData.hp||null,label,sub,text,face,tier,ring,accent,speed:0,home:0,seen:false,stare:0,tiltDir:Math.random()<.5?-1:1,rec:false}; items.push(it); return it;
}
const loader=new T.GLTFLoader();
const PRESETS=[{id:'astronaut',name:'太空人'},{id:'cat',name:'橘貓咪'},{id:'robot',name:'機器人'},{id:'knight',name:'小騎士'},{id:'frog',name:'青蛙君'},{id:'berry',name:'莓果怪'}];
let glbLeft=PRESETS.length;const ld=document.getElementById('loading');
PRESETS.forEach((p,i)=>{
  const onG=gltf=>{const g=gltf.scene;g.traverse(o=>{if(o.isMesh&&o.material){o.material.roughness=.55;o.material.metalness=0}});
    const row=i<3?1:0, col=i%3;                               // 上排 3 隻、下排 3 隻，比求職島的公仔大一點
    place(g,0,row,(col-1)*2.6,{label:p.name,sub:'OX SURVIVAL',accent:0xffc928,h:2.05,zoff:.1});
    if(--glbLeft<=0&&ld)ld.classList.add('done')};
  const onE=e=>{console.error('glb',p.id,e);if(--glbLeft<=0&&ld)ld.classList.add('done')};
  if(window.OX_GLB){const bin=atob(window.OX_GLB[p.id]),buf=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)buf[k]=bin.charCodeAt(k);loader.parse(buf.buffer,'',onG,onE)}   // 本機直接開檔（file://）時用內嵌版
  else loader.load('models/'+p.id+'.glb',onG,undefined,onE);
});
const JI=0x35c7b5; let JS=null;
{const r=Mascot2(false,{hair:0,hat:0,outfit:0,color:0,pants:0}).root;const q=new T.Group();q.add(r);q.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(q);JS=1.72/(bb.max.y-bb.min.y)}
const FIT=['大學T','帽T','吊帶褲','開襟外套','襯衫領結','西裝外套','條紋短T','針織背心'], FIT_F={0:'大學T洋裝',2:'吊帶裙',3:'開襟洋裝'};
const HAIR_M=['短平頭','自然捲','俏皮短髮','旁分瀏海'], HAIR_F=['雙馬尾','鮑伯頭','雙丸子頭','低馬尾'], HAT=['漁夫帽','棒球帽','毛帽','無帽'];
const mk=(girl,o)=>{const F=Mascot2(girl,Object.assign({hair:0,hat:0,outfit:0,color:0,pants:0},o));F.root.userData.hp=F.headPivot;return F.root};
const sx8=i=>(i-3.5)*1.12, sx4=i=>(i-1.5)*1.95;
// 面 1：服裝（上排男、下排女）
[[false,1,'男'],[true,0,'女']].forEach(([girl,tier,s])=>{for(let i=0;i<8;i++)place(mk(girl,{hat:0,outfit:i,color:i,pants:i%4}),1,tier,sx8(i),{label:(girl&&FIT_F[i])||FIT[i],sub:'求職島・'+s,accent:JI,fixed:JS})});
// 面 2：髮型（上排男、下排女）
[[false,1,'男',HAIR_M],[true,0,'女',HAIR_F]].forEach(([girl,tier,s,N])=>{for(let k=0;k<4;k++)place(mk(girl,{hair:k,hat:3,outfit:1,color:k+(girl?4:0),pants:k}),2,tier,sx4(k),{label:N[k],sub:'求職島・'+s,accent:JI,fixed:JS})});
// 面 3：帽子（下排左男右女；上排是《誰是瞎掰王》）
[[false,'男'],[true,'女']].forEach(([girl,s])=>{for(let k=0;k<4;k++)place(mk(girl,{hair:0,hat:k,outfit:0,color:k+(girl?4:0),pants:k}),3,0,sx8(k+(girl?4:0)),{label:HAT[k],sub:'求職島・'+s,accent:JI,fixed:JS})});


/* ---------- 誰是瞎掰王：帽子面上排 ---------- */
// 展廳裡的其他公仔沒有描邊：拿掉模型的黑色外殼，材質與亮度比照 OX；只有問號泡泡留淺灰邊，避免融進白背景
function wibStyle(root){
  root.updateMatrixWorld(true); const lines=[],solid=[],done=new Set(),c=o=>new T.Box3().setFromObject(o).getCenter(new T.Vector3());
  root.traverse(o=>{if(!o.isMesh)return;const m=o.material;
    if(m.name==='outline'){lines.push(o);return}
    solid.push(o); if(done.has(m))return; done.add(m); m.roughness=.55; m.metalness=0;
    const hi=Math.max(m.color.r,m.color.g,m.color.b); if(hi>.1)m.color.multiplyScalar(Math.min(1.3,1/hi))});
  const bubble=solid.find(o=>o.material.map); const at=bubble&&c(bubble);
  lines.forEach(o=>{const q=at&&c(o);if(q&&Math.hypot(q.x-at.x,q.y-at.y)<.12){   /* 泡泡本體在文字貼圖正後方 */o.material=o.material.clone();o.material.color.set(0x8f97aa)}else o.parent.remove(o)});
}
['Thinker','Truthteller','Bullshitter'].forEach((n,i)=>loader.load('models/'+n+'.glb',g=>{wibStyle(g.scene);
  wibInit(place(g.scene,3,1,(i-1)*2.6,{label:n,sub:'Who is Bullshitter',accent:0x8b6cf0,fixed:.54,zoff:.1}),n)},undefined,e=>console.error('glb',n,e)));

/* ---------- 怪事（低頻率，不看它才會發生）---------- */
const FX={nextMirror:6,nextDark:35,nextEye:38,nextPlate:25,nextVanish:42,nextBrown:15,peek:null,nextDrop:49,drop:null,mirror:null,darkT:-1,darkSwap:false,eye:null,ghost:null,plate:null,vanish:null,brownT:-1,elapsed:0,shake:0};
const PLATE_TXT=['別回頭','它在看你','你不是第一個','不要一直看','還在嗎'];
const wv=new T.Vector3();
function seenInfo(it){it.holder.getWorldPosition(wv);wv.y+=1.0;const a=it.face*Math.PI/2,dot=Math.sin(a)*cam.position.x+Math.cos(a)*cam.position.z;
  const v=wv.clone().project(cam);const inView=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05&&dot>HW-.3;
  return {seen:inView,center:inView&&Math.abs(v.x)<.3&&Math.abs(v.y)<.38}}
function mkGhost(){if(FX.ghost)return FX.ghost;const g=new T.Group();const fig=mk(Math.random()<.5,{hair:(Math.random()*4)|0,hat:3,outfit:(Math.random()*8)|0,color:(Math.random()*8)|0,pants:(Math.random()*4)|0});g.add(fig);fitTo(fig,0,JS);fig.traverse(o=>{if(o.isMesh)o.castShadow=false});g.visible=false;FX.ghost=g;return g}
// 觀眾這一刻「看得到」某一面（含兩側的斜角鏡）：鏡中異象只在觀眾看不到的時候出現／消失
function faceObservable(f){const a=f*Math.PI/2,l=Math.hypot(cam.position.x,cam.position.z)||1;return (Math.sin(a)*cam.position.x+Math.cos(a)*cam.position.z)/l>-.35}
function startMirror(type,force){const vill=items.filter(i=>i.hp&&!i.headOff&&(force||!faceObservable(i.face)));const it=vill[(Math.random()*vill.length)|0];if(!it)return false;
  FX.mirror={type,it,until:performance.now()/1000+7+Math.random()*3,t0:0};
  if(type==='ghost'){const g=mkGhost();faces[it.face].add(g);const sgn=Math.random()<.5?-1:1;g.position.set(Math.max(-3.1,Math.min(3.1,it.holder.position.x+sgn*(it.face===0?1.3:.56))),PL+it.tier*TH+.12,CORE+.75);g.rotation.y=Math.PI}}
let fxNow=0;
FXH.on=()=>{const e=FX.mirror;if(!e)return;e.saved=e.it.spin.rotation.y;
  if(e.type==='ghost'&&FX.ghost)FX.ghost.visible=true;
  else if(e.type==='turn'){e.it.spin.rotation.y=Math.PI;if(e.it.hp)e.hsaved=e.it.hp.rotation.z,e.it.hp.rotation.z=.5}
  e.on=true};
FXH.off=()=>{const e=FX.mirror;if(!e||!e.on)return;e.on=false;
  if(e.type==='ghost'&&FX.ghost)FX.ghost.visible=false;
  else if(e.type==='turn'){e.it.spin.rotation.y=e.saved;if(e.it.hp)e.it.hp.rotation.z=e.hsaved||0}};
function faceMat(it){if(it.fm!==undefined)return it.fm;it.fm=null;if(it.hp)it.hp.traverse(o=>{if(!it.fm&&o.isMesh&&o.material&&o.material.map&&o.material.map.image&&o.material.map.image.width===1024&&o.material.map.image.height===512)it.fm=o.material});
  if(it.fm){it.fm.userData.orig=it.fm.map;if(!FX.blackTex){const src=it.fm.map.image,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);g.scale(.5,.5);const S=2048/(Math.PI*2),cx=512,cy=512;
      [-1,1].forEach(s=>{g.fillStyle='#050505';g.beginPath();g.ellipse(cx+s*.38*S,cy+.13*S,66,62,0,0,Math.PI*2);g.fill()});FX.blackTex=new T.CanvasTexture(c);FX.blackTex.anisotropy=8}}
  return it.fm}
function pickSeenVillager(){const c=items.filter(i=>i.hp&&!i.headOff&&i.seen);return c.length?c[(Math.random()*c.length)|0]:null}
function startDark(){FX.darkT=0;FX.darkSwap=false;window.__sfx&&window.__sfx('dark')}
function mkPlateTex(txt){return tex(512,80,(g,w,hh)=>{g.fillStyle='#1b1b1b';g.beginPath();g.roundRect?g.roundRect(4,4,w-8,hh-8,22):g.rect(4,4,w-8,hh-8);g.fill();g.strokeStyle='rgba(160,20,20,.55)';g.lineWidth=3;g.stroke();g.fillStyle='#b3261e';g.font='700 34px "PingFang TC","Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,hh/2+2)})}
function doSwap(){const byKey={};const pool=items.filter(i=>!i.seen&&!i.headOff);items.forEach(i=>{if(i.seen||i.headOff)return;const k=i.face+'_'+i.tier;(byKey[k]=byKey[k]||[]).push(i)});const keys=Object.keys(byKey);
  for(let n=0;n<2;n++){const arr=byKey[keys[(Math.random()*keys.length)|0]];if(!arr||arr.length<2)continue;const a=arr[(Math.random()*arr.length)|0];let b=arr[(Math.random()*arr.length)|0];if(a===b)continue;const x=a.holder.position.x;a.holder.position.x=b.holder.position.x;b.holder.position.x=x}
  for(let n=0;n<3&&pool.length;n++){const it=pool[(Math.random()*pool.length)|0];it.spin.rotation.y+=(Math.random()<.5?-1:1)*(.9+Math.random()*.7);it.rec=false;it.hold=5;it.odd=true;it.oddT=0;if(it.hp&&!it.headOff)it.hp.rotation.z=(Math.random()-.5)*.3}}
/* 頭突然掉下來：落地彈跳、滾動，最後停住（物理模擬，座標在公仔台座的區域座標裡） */
function startDrop(it){const hp=it.hp;hp.updateMatrixWorld(true);const b=new T.Box3().setFromObject(hp),c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());
  const hd=new T.Group();it.holder.add(hd);hd.position.copy(it.holder.worldToLocal(c.clone()));
  const saved={parent:hp.parent,pos:hp.position.clone(),rot:hp.rotation.clone(),scale:hp.scale.clone()};hd.attach(hp);it.headOff=true;
  FX.drop={it,hd,hp,saved,t:0,phase:0,R:Math.max(.25,Math.max(sz.x,sz.y,sz.z)*.5*.8),v:new T.Vector3(),w:new T.Vector3(),rest:0,x0:hd.position.x,z0:hd.position.z};
  window.__sfx&&window.__sfx('snap')}
const _q=new T.Quaternion(),_ax=new T.Vector3();
function dropUpdate(dt){const d=FX.drop;if(!d)return;d.t+=dt;const it=d.it,hd=d.hd,p=hd.position,v=d.v,w=d.w,R=d.R;
  if(d.phase===0){hd.position.x=d.x0+(Math.random()-.5)*.025;hd.position.z=d.z0+(Math.random()-.5)*.025;
    if(d.t>.3){d.phase=1;v.set((Math.random()-.5)*1.2,.4,.5+Math.random()*.9);w.set((Math.random()-.5)*7,(Math.random()-.5)*4,(Math.random()-.5)*7)}return}
  if(d.phase===1){
    const hx=it.holder.position.x,hz=it.holder.position.z,xmin=-(HW-.45)-hx,xmax=(HW-.45)-hx,zmin=CORE+.45-hz,zmax=HW-.2-hz;
    const n=Math.max(1,Math.ceil(dt/.011)),h=dt/n;
    for(let k=0;k<n;k++){
      v.y-=9.8*h;p.x+=v.x*h;p.y+=v.y*h;p.z+=v.z*h;
      if(p.x<xmin){p.x=xmin;v.x=Math.abs(v.x)*.4}else if(p.x>xmax){p.x=xmax;v.x=-Math.abs(v.x)*.4}
      if(p.z<zmin){p.z=zmin;v.z=Math.abs(v.z)*.4}else if(p.z>zmax){p.z=zmax;v.z=-Math.abs(v.z)*.4}
      const g=Math.hypot(p.x,p.z)<.55?.12:-.04;let touch=false;
      if(p.y-R<g){p.y=g+R;touch=true;if(v.y<-.7){window.__sfx&&window.__sfx('thud',Math.min(1,-v.y/5.5));v.y=-v.y*.45;v.x*=.88;v.z*=.88;w.multiplyScalar(.9)}else v.y=0}
      if(touch&&v.y<.3){const wx=v.z/R,wz=-v.x/R,a=Math.min(1,10*h);w.x+=(wx-w.x)*a;w.z+=(wz-w.z)*a;w.y*=1-2*h;const f=1-.55*h;v.x*=f;v.z*=f}
      const m=w.length();if(m>1e-4){_ax.copy(w).multiplyScalar(1/m);_q.setFromAxisAngle(_ax,m*h);hd.quaternion.premultiply(_q)}
      if(touch&&Math.hypot(v.x,v.z)<.09&&Math.abs(v.y)<.05&&w.length()<.5){d.phase=2;break}
    }
    if(d.t>14)d.phase=2;return}
  d.rest+=dt;if(d.rest>7&&!it.seen){it.headOff=false;d.saved.parent.add(d.hp);d.hp.position.copy(d.saved.pos);d.hp.rotation.copy(d.saved.rot);d.hp.scale.copy(d.saved.scale);it.holder.remove(hd);FX.drop=null}}
/* 消失的公仔偶爾（不是每次）會突然從畫面邊緣探出頭（連身體一起），貼近鏡頭盯著觀眾：從下往上、或從左邊／右邊 */
function startPeek(it){const hp=it.hp,body=it.spin.children[0];if(!hp||!body||!it.holder.parent)return false;
  it.holder.updateMatrixWorld(true);hp.updateMatrixWorld(true);body.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(hp),ctr=bb.getCenter(new T.Vector3()),sp=it.spin;
  const Mb=new T.Matrix4().copy(sp.matrixWorld).invert().multiply(body.matrixWorld);
  const clone=body.clone(true);Mb.decompose(clone.position,clone.quaternion,clone.scale);
  clone.position.sub(sp.worldToLocal(ctr.clone()));
  const pk=new T.Group();pk.add(clone);pk.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});scene.add(pk);
  const eyes=Math.random()<.6&&faceMat(it),r=Math.random(),mode=window.__peekMode||(r<.4?'bottom':r<.7?'left':'right'),side=mode==='left'?-1:mode==='right'?1:(Math.random()<.5?-1:1);
  const roll=mode==='bottom'?side*(.12+Math.random()*.25):side*(1.05+Math.random()*.25);   // 左右探出時身體橫著從邊緣伸進來
  FX.peek={it,pk,t:0,side,mode,roll,jit:(Math.random()-.5)*.16,eyes,eyeOn:false,out:false};
  window.__sfx&&window.__sfx('peek',{side,mode});return true}
const _pv=new T.Vector3(),_pr=new T.Vector3(),_pu=new T.Vector3();
function peekUpdate(dt){const e=FX.peek;if(!e)return;e.t+=dt;const T_IN=.18,HOLD=4.4,T_OUT=.28,tot=T_IN+HOLD+T_OUT;
  let k;if(e.t<T_IN){const u=e.t/T_IN;k=1-Math.pow(1-u,4)}else if(e.t<T_IN+HOLD)k=1;else{k=Math.max(0,1-(e.t-T_IN-HOLD)/T_OUT);if(!e.out){e.out=true;window.__sfx&&window.__sfx('peekout',{side:e.side,mode:e.mode})}}
  const vh=2*Math.tan(cam.fov*Math.PI/360),hold=Math.min(1,Math.max(0,(e.t-T_IN)/HOLD));
  const lunge=e.t<T_IN?(1-k)*.7:0,d=2.5-.55*hold+lunge;cam.getWorldDirection(_pv);_pr.set(1,0,0).applyQuaternion(cam.quaternion);_pu.set(0,1,0).applyQuaternion(cam.quaternion);
  const vhd=vh*d,vw=vhd*cam.aspect;
  // 最終停留的位置（相機座標）與進出方向（沿著身體伸出去的方向）
  let fx,fy,L;if(e.mode==='bottom'){fx=vw*(e.side*.16+e.jit);fy=-vhd*.1;L=vhd*.95}else{fx=e.side*vw*.27;fy=-vhd*(.02+Math.abs(e.jit));L=vw*.75}
  const th=e.roll,tx=Math.sin(th),ty=-Math.cos(th);
  const wob=Math.sin(e.t*1.9)*.01*hold;
  const px=fx+(1-k)*tx*L+wob,py=fy+(1-k)*ty*L+wob;
  e.pk.position.copy(cam.position).addScaledVector(_pv,d).addScaledVector(_pr,px).addScaledVector(_pu,py);
  e.pk.quaternion.copy(cam.quaternion);e.pk.rotateZ(th*(.9+.1*hold));e.pk.rotateY(-e.side*.12*(1-hold*.6));
  if(e.eyes){const on=e.t>.9&&e.t<T_IN+HOLD-.2&&!(e.t>2.2&&e.t<2.3);if(on!==e.eyeOn){e.eyeOn=on;e.it.fm.map=on?FX.blackTex:e.it.fm.userData.orig}}
  if(e.t>tot){if(e.eyes)e.it.fm.map=e.it.fm.userData.orig;scene.remove(e.pk);FX.peek=null}}
/* ---------- 誰是瞎掰王：三隻角色各自的變異事件（換牌／睜眼／想到爆炸），一次只演一個 ---------- */
const WB={c:{},act:null,dis:null,wait:{A:8,B:0,C:22},stare:0,built:false};
/* 零件全部攤平到轉盤底下，方便各別移動；順序就是模型檔裡的零件順序 */
function wibInit(it,name){const ms=[];it.spin.children[0].traverse(o=>{if(o.isMesh)ms.push(o)});it.spin.updateWorldMatrix(true,true);ms.forEach(m=>it.spin.attach(m));it.parts=ms;WB.c[name]=it}
function wibCenter(it,m){it.spin.updateWorldMatrix(true,true);return it.spin.worldToLocal(new T.Box3().setFromObject(m).getCenter(new T.Vector3()))}
function wibBall(parent,r,mat,x,y,z,s){const o=new T.Mesh(new T.SphereGeometry(r,20,14),mat);o.position.set(x,y,z);if(s)o.scale.set(...s);o.visible=false;parent.add(o);return o}
function wibBuild(){const B=WB.c.Bullshitter,U=WB.c.Truthteller,K=WB.c.Thinker;if(!B||!U||!K)return false;
  /* 換牌用：天使的光環與笑臉 */
  const h=U.parts[68],halo=new T.Group(),hm=h.clone();const hc=wibCenter(U,h);hm.position.sub(hc);halo.add(hm);B.spin.add(halo);halo.visible=false;
  const face=[51,52,53].map(i=>{const m=U.parts[i].clone();m.position.x-=.13;m.position.y-=.03;m.position.z-=.27;m.visible=false;B.spin.add(m);return m});
  /* 睜眼用：全黑大眼、反光點、一字嘴 */
  const bk=new T.MeshBasicMaterial({color:0x050505}),wh=new T.MeshBasicMaterial({color:0xffffff}),eyes=[];
  [-.25,.17].forEach(x=>{eyes.push(wibBall(U.spin,.14,bk,x,1.25,.6,[1,1.12,.55]),wibBall(U.spin,.02,wh,x+.045,1.31,.685))});
  const mouth=new T.Mesh(new T.BoxGeometry(.2,.022,.02),bk);mouth.position.set(-.03,.93,.66);mouth.visible=false;U.spin.add(mouth);eyes.push(mouth);
  const plate=tex(512,80,(g,w,hh)=>{g.fillStyle='#1b1b1b';g.beginPath();g.roundRect?g.roundRect(4,4,w-8,hh-8,22):g.rect(4,4,w-8,hh-8);g.fill();g.fillStyle='#e0342a';g.font='700 38px "PingFang TC","Noto Sans TC",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('我說的是實話！',w/2,hh/2+2)});
  /* 爆炸用：記住頭部零件原本的位置，外加煙霧 */
  const piv=new T.Vector3(-.28,.8,0),mid=new T.Vector3(-.28,1.3,0),head=[];
  for(let i=5;i<=30;i++){const m=K.parts[i],c=wibCenter(K,m),d=c.clone().sub(mid);if(d.length()<.05)d.set(0,.6,0);d.normalize();
    head.push({i,m,c,d,p:m.position.clone(),q:m.quaternion.clone(),s:m.scale.clone(),mat:m.material,far:.35+(i%4)*.13,spin:new T.Vector3((i%5-2)*.5,(i%2-.5),(i%3-1)*.8),glass:[10,11,16,17,23].includes(i)})}
  const skin=head[0].mat.clone(),lens=new T.MeshBasicMaterial({color:0xdff2ff,transparent:true,opacity:.35});
  const sm=new T.MeshStandardMaterial({color:0xb9b9c4,roughness:.9,transparent:true,opacity:.75,depthWrite:false}),smoke=[];
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;smoke.push({a,o:wibBall(K.spin,.13+(i%3)*.04,sm,0,1.3,-.1)})}
  Object.assign(WB,{halo,hm,face,eyes,plate,head,skin,lens,smoke,sm,piv,built:true});return true}
function wibFaceB(on){const B=WB.c.Bullshitter;for(const i of [0,1,3,4,5,6,7,8,9,10,11,12,13,14,15,16,19,20])B.parts[i].visible=!on;WB.face.forEach(m=>m.visible=on)}
function wibEyes(on){const U=WB.c.Truthteller;U.parts[51].visible=U.parts[52].visible=U.parts[53].visible=!on;WB.eyes.forEach(o=>o.visible=on);U.pm.material.map=on?WB.plate:U.plate}
/* sc：頭的脹大倍率；out：零件炸開程度 0～1；only：只剩眼鏡 */
function wibHead(sc,out,only,lift){const v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
  WB.head.forEach(h=>{const m=h.m,keep=only&&h.glass,o=keep?0:out;
    q.setFromEuler(e.set(h.spin.x*o,h.spin.y*o,h.spin.z*o));
    v.copy(h.p).sub(h.c).applyQuaternion(q).add(h.c).addScaledVector(h.d,h.far*o);v.sub(WB.piv).multiplyScalar(sc).add(WB.piv);
    m.position.copy(v);if(keep)m.position.y+=lift;m.quaternion.copy(q).multiply(h.q);m.scale.copy(h.s).multiplyScalar(sc);
    m.visible=!(only&&!h.glass)&&!(out>.2&&(h.i===5||h.i===21));m.material=(only&&(h.i===11||h.i===17))?WB.lens:(h.i===5&&sc>1.001)?WB.skin:h.mat});}
function wibSmoke(k,spread){WB.smoke.forEach((s,i)=>{s.o.visible=k>0;if(k<=0)return;const r=(.3+(i%3)*.12)*spread;s.o.position.set(-.28+Math.cos(s.a)*r,1.3+Math.sin(s.a)*r*.8+spread*.25,-.12);s.o.scale.setScalar(k)})}
function wibEnd(){const a=WB.act;if(!a)return;
  if(a.k==='A'){WB.halo.visible=false;wibFaceB(false);WB.wait.A=45+Math.random()*30}
  if(a.k==='B'){wibEyes(false);WB.wait.B=40+Math.random()*30;WB.stare=0}
  if(a.k==='C'){wibHead(1,0,false,0);wibSmoke(0,0);WB.wait.C=60+Math.random()*30}
  WB.c[a.who].fxBusy=false;WB.act=null}
function wibStart(k){const who=k==='A'?'Bullshitter':k==='B'?'Truthteller':'Thinker';
  if(k==='A'){WB.dis=null;wibFaceB(true);WB.halo.position.set(-.14,2.02,0);WB.halo.rotation.set(0,0,0);WB.halo.visible=true}
  if(k==='B'){wibEyes(true);window.__sfx&&window.__sfx('eye')}
  WB.act={k,who,t:0,hit:false};WB.c[who].fxBusy=true}
function wibReset(){if(!WB.built)return;wibEnd();if(WB.dis){WB.dis=null;WB.halo.visible=false;wibFaceB(false);WB.c.Bullshitter.fxBusy=false}}
function wibUpdate(dt){if(!WB.built&&!wibBuild())return;
  const B=WB.c.Bullshitter,U=WB.c.Truthteller,K=WB.c.Thinker,free=it=>it.holder.visible&&!it.fxBusy&&!(FX.plate&&FX.plate.it===it)&&FX.darkT<0;
  for(const k in WB.wait)if(WB.wait[k]>0)WB.wait[k]-=dt;
  /* 換牌：沒人看時偷偷換裝，被正面看到才露餡 */
  if(!WB.dis&&!WB.act&&WB.wait.A<=0&&free(B)&&!B.seen){wibStart('A');WB.dis=WB.act;WB.act=null}
  if(WB.dis){const d=WB.dis;if(seenInfo(B).center&&B.holder.visible&&FX.darkT<0)d.t+=dt;if(d.t>1.6&&!WB.act){WB.act=d;WB.dis=null;d.t=0}}
  /* 睜眼：盯著天使看一陣子 */
  WB.stare=seenInfo(U).center?WB.stare+dt:Math.max(0,WB.stare-dt*2);
  if(!WB.act&&WB.wait.B<=0&&WB.stare>4&&free(U))wibStart('B');
  if(!WB.act&&WB.wait.C<=0&&seenInfo(K).center&&free(K))wibStart('C');
  const a=WB.act;if(!a)return;a.t+=dt;const t=a.t,cl=x=>Math.max(0,Math.min(1,x));
  if(a.k==='A'){const y=Math.max(.17,2.02-4.9*t*t),land=y<=.17;
    if(!a.hit){a.hit=true;wibFaceB(false);window.__sfx&&window.__sfx('snap')}
    const u=cl(t/.62);WB.halo.position.set(-.14+.5*u,land?.17+Math.abs(Math.sin((t-.62)*11))*Math.max(0,.16-(t-.62)*.2):y,.62*u);WB.halo.rotation.z=-.12*u;
    if(land&&a.hit===true){a.hit=2;window.__sfx&&window.__sfx('thud',.5)}
    if(t>6)wibEnd()}
  else if(a.k==='B'){const blink=(t>1.3&&t<1.42)||(t>3.1&&t<3.22);wibEyes(!blink);if(t>5)wibEnd()}
  else{
    if(t<1.8){const u=t/1.8;wibHead(1+.45*u+Math.sin(t*38)*.02*u,0,false,0);WB.skin.color.copy(WB.head[0].mat.color).lerp(new T.Color(0xe0483a),.55*u);wibSmoke(u*.8,.7+u*.3)}
    else if(t<2.9){if(!a.hit){a.hit=true;window.__sfx&&window.__sfx('snap');window.__sfx&&window.__sfx('thud',1)}const u=cl((t-1.8)/.35),o=1-Math.pow(1-u,3);wibHead(1.45-.45*o,o*1.3,false,0);wibSmoke(1.2,.8+(t-1.8)*.55)}
    else if(t<6){const f=cl((t-2.9)/.8);wibHead(1,0,true,Math.sin((t-2.9)*3)*.05);wibSmoke(1-f,1.4+f*.3)}
    else if(t<7){const o=1-cl((t-6)/1);wibHead(1,o*o*1.3,false,0);wibSmoke(0,0)}
    else wibEnd()}}
window.__wib=k=>{if(!WB.built&&!wibBuild())return false;wibReset();wibStart(k);if(k==='A'){WB.dis=WB.act;WB.act=null}return true};window.__WB=WB;
function fxUpdate(dt,now){
  fxNow=now;
  // 鏡中異象
  FX.nextMirror-=dt;if(FX.nextMirror<=0&&!FX.mirror){if(startMirror(Math.random()<.55?'ghost':'turn')!==false)FX.nextMirror=6+Math.random()*10;else FX.nextMirror=2}
  if(FX.mirror&&now>FX.mirror.until+1&&!faceObservable(FX.mirror.it.face)){if(FX.mirror.type==='ghost'&&FX.ghost&&FX.ghost.parent)FX.ghost.parent.remove(FX.ghost);FX.mirror=null;FX.ghost=null}
  // 熄燈換位
  FX.nextDark-=dt;if(FX.nextDark<=0&&FX.darkT<0&&!WK.ev){startDark();FX.nextDark=49+Math.random()*35}
  let dk=1;
  if(FX.darkT>=0){FX.darkT+=dt;const T0=FX.darkT,D=3;
    if(T0<.15)dk=1-T0/.15*.97;else if(T0<D-.5)dk=.03;else if(T0<D)dk=.03+(Math.random()<.5?.5:0);else {dk=1;FX.darkT=-1;window.__sfx&&window.__sfx('lights')}
    if(!FX.darkSwap&&T0>1.3){FX.darkSwap=true;doSwap()}}
  // 眼睛變黑（持續約 5 秒，中間短暫恢復又變黑）
  FX.nextEye-=dt;if(FX.nextEye<=0&&!FX.eye&&!WK.ev&&FX.darkT<0){const it=pickSeenVillager();if(it&&faceMat(it)){FX.eye={it,t:0};window.__sfx&&window.__sfx('eye');FX.nextEye=42+Math.random()*42}else FX.nextEye=6}
  if(FX.eye){const e=FX.eye;e.t+=dt;const blk=e.t<5.2&&!((e.t>.5&&e.t<.64)||(e.t>2.3&&e.t<2.42)||(e.t>3.6&&e.t<3.7));const fm=e.it.fm;if(fm){fm.map=blk?FX.blackTex:fm.userData.orig}if(e.t>5.4){if(fm)fm.map=fm.userData.orig;FX.eye=null}}
  // 銘牌文字變異
  FX.nextPlate-=dt;if(FX.nextPlate<=0&&!FX.plate){const c=items.filter(i=>i.seen&&!i.fxBusy);if(c.length){const it=c[(Math.random()*c.length)|0];FX.plate={it,t:0,tex:mkPlateTex(PLATE_TXT[(Math.random()*PLATE_TXT.length)|0])};window.__sfx&&window.__sfx('plate')}FX.nextPlate=28+Math.random()*35}
  if(FX.plate){const e=FX.plate;e.t+=dt;const bad=e.t<3.2&&!((e.t>.8&&e.t<.9)||(e.t>1.7&&e.t<1.78));e.it.pm.material.map=bad?e.tex:e.it.plate;if(e.t>3.3){e.it.pm.material.map=e.it.plate;e.tex.dispose();FX.plate=null}}
  // 公仔不見了：趁你沒看的時候消失一陣子，再悄悄回來
  FX.nextVanish-=dt;if(FX.nextVanish<=0&&!FX.vanish){const c=items.filter(i=>!i.seen&&i.holder.visible&&!i.fxBusy);if(c.length){const it=c[(Math.random()*c.length)|0];it.holder.visible=false;FX.vanish={it,t:0,peekAt:it.hp&&Math.random()<(window.__dexNeed&&window.__dexNeed('peek')?.8:.4)?10+Math.random()*16:-1}}FX.nextVanish=42+Math.random()*49}
  if(FX.vanish){const e=FX.vanish;e.t+=dt;if(e.peekAt>0&&e.t>e.peekAt&&!FX.peek&&!FX.eye&&FX.darkT<0&&FX.brownT<0&&!FX.drop){e.peekAt=-1;startPeek(e.it)}
  if(e.t>22&&!e.it.seen&&!FX.peek&&e.peekAt<0||e.t>22&&!e.it.seen&&e.peekAt>0&&e.t>e.peekAt+40){e.it.holder.visible=true;FX.vanish=null}}
  // 燈光忽明忽暗（局部變暗＋抖動）
  FX.nextBrown-=dt;if(FX.nextBrown<=0&&FX.brownT<0&&FX.darkT<0&&!WK.ev){FX.brownT=0;window.__sfx&&window.__sfx('brown');FX.nextBrown=18+Math.random()*24}
  FX.shake=0;
  if(FX.brownT>=0){FX.brownT+=dt;const b=FX.brownT,D=2.4;if(b<D){const base=.42+(Math.random()<.5?.35:0)*(b<1.6?1:0);dk=Math.min(dk,b<.2?1-b/.2*.58:base);FX.shake=1}else FX.brownT=-1}
  if(FX.eye)FX.shake=Math.max(FX.shake,.5);
  // 頭掉下來
  FX.nextDrop-=dt;if(FX.nextDrop<=0&&!FX.drop&&!WK.ev){const c=items.filter(i=>i.hp&&!i.headOff&&i.seen&&!(FX.eye&&FX.eye.it===i)&&!(FX.mirror&&FX.mirror.it===i)&&!(FX.vanish&&FX.vanish.it===i));if(c.length)startDrop(c[(Math.random()*c.length)|0]);FX.nextDrop=52+Math.random()*63}
  dropUpdate(dt);peekUpdate(dt);wibUpdate(dt);
  FX.elapsed+=dt;  return dk}
window.__fx=(n)=>{if(n==='ghost')startMirror('ghost',1);if(n==='turn')startMirror('turn',1);if(n==='dark')startDark();if(n==='drop'){const it=items.find(i=>i.hp&&i.seen&&!i.headOff);if(it&&!FX.drop)startDrop(it)}if(n==='brown'){FX.brownT=0;window.__sfx&&window.__sfx('brown')}if(n==='plate'){const it=items.find(i=>i.seen)||items[0];FX.plate={it,t:0,tex:mkPlateTex('別回頭')}}if(n==='vanish'){const it=items.find(i=>!i.seen&&i.hp);if(it){it.holder.visible=false;FX.vanish={it,t:0,peekAt:-1}}}if(n.indexOf('peek')===0){const it=items.find(i=>i.hp&&!i.headOff);if(it&&!FX.peek)startPeek(it,n.split(':')[1])}if(n==='eye'){const it=items.find(i=>i.hp);if(it&&faceMat(it))FX.eye={it,t:0}}
  if(n==='tilt'){items.forEach(i=>{if(i.hp)i.stare=30})};if(FX.mirror)FX.mirror.until=1e9};
/* 怪事圖鑑：回傳此刻畫面上「看得到」的怪事代號（面板與收錄紀錄在 dex.js） */
const DXT={};   /* 每件怪事此刻發生在哪裡（快拍用） */
window.MF_DEXPROBE=()=>{const out=[];if(CR.on||window.__pause)return out;
  const v=new T.Vector3(),H=wrap.clientHeight,k=2*Math.tan(cam.fov*Math.PI/360);
  /* 在畫面中間範圍內，而且夠大看得清楚（約 40px 以上） */
  const vis=(it,mx=.92,my=.86)=>{if(!it||!seenInfo(it).seen)return false;it.holder.getWorldPosition(v);v.y+=1;if(1.8*H/(k*cam.position.distanceTo(v))<40)return false;v.project(cam);return Math.abs(v.x)<mx&&Math.abs(v.y)<my};
  /* up：畫面中心離台座多高；r：畫面要涵蓋多大範圍 */
  const at=(id,it,up,r)=>{const c=new T.Vector3();it.holder.getWorldPosition(c);c.y+=up;DXT[id]={c,r};out.push(id)};
  const a=WB.act;if(a){const it=WB.c[a.who];if(vis(it)){
    if(a.k==='B'&&a.t>.4&&WB.eyes[0].visible)at('eyes',it,1,2.5);
    if(a.k==='C'&&a.t>3&&a.t<5.9)at('boom',it,1.15,2.6)}}
  /* 換牌要拍到「還在假扮」的樣子：正面看著、光環還沒掉下來的那一刻 */
  if(WB.dis&&WB.dis.t>.6&&vis(WB.c.Bullshitter))at('swap',WB.c.Bullshitter,1.15,2.5);
  const d=FX.drop;if(d&&d.phase>0&&d.t>1.2&&vis(d.it)){const h=d.hd.getWorldPosition(new T.Vector3()),c=new T.Vector3();d.it.holder.getWorldPosition(c);c.y+=.9;const gap=c.distanceTo(h);c.lerp(h,.5);DXT.drop={c,r:Math.max(2.4,gap+1.5)};out.push('drop')}
  if(FX.mirror&&facing()===FX.mirror.it.face&&vis(FX.mirror.it,.7,.8))at('mirror',FX.mirror.it,1,2.8);
  if(FX.darkT>.3&&FX.darkT<2.4&&items.some(i=>i.seen)){const f=facing(),n=f<0?0:f*Math.PI/2;DXT.dark={c:f<0?ctl.target.clone():new T.Vector3(Math.sin(n)*HW,PL+TH,Math.cos(n)*HW),r:8};out.push('dark')}
  if(FX.eye&&FX.eye.it.fm&&FX.eye.it.fm.map===FX.blackTex&&vis(FX.eye.it))at('black',FX.eye.it,1.15,2.1);
  if(FX.plate&&FX.plate.it.pm.material.map===FX.plate.tex&&vis(FX.plate.it))at('plate',FX.plate.it,.6,2.1);
  if(FX.vanish&&FX.vanish.t>1&&vis(FX.vanish.it,.6,.7))at('vanish',FX.vanish.it,.9,3.4);
  if(FX.peek&&FX.peek.t>.5&&FX.peek.t<4){const c=FX.peek.pk.position.clone();DXT.peek={c,r:k*cam.position.distanceTo(c)*.85};out.push('peek')}
  const tl=items.find(i=>i.hp&&!i.headOff&&i.stare>12&&Math.abs(i.hp.rotation.z)>.3&&vis(i));if(tl)at('tilt',tl,1.1,2.2);
  if(TF.w&&!(WK.dk<.9)&&thiefClear(TF.w)&&(v=>Math.abs(v.x)<.6&&Math.abs(v.y)<.65)(wNdc(TF.w))){const c=new T.Vector3();TF.w.holder.getWorldPosition(c);c.y+=1.2;DXT.thief={c,r:2.9};out.push('thief')}
  return out};
/* 快拍：用訪客當下的視角，只把異象那一塊重畫成整張畫布（遠看也清楚），存完立刻畫回原本畫面 */
window.MF_DEXSHOT=id=>{const t=DXT[id];if(!t)return null;try{
  const W=wrap.clientWidth,H=wrap.clientHeight,p=t.c.clone().project(cam);if(p.z>1)return null;
  const s=Math.min(Math.max(W,H),t.r*H/(2*Math.tan(cam.fov*Math.PI/360)*cam.position.distanceTo(t.c)));
  cam.setViewOffset(W,H,(p.x+1)/2*W-s/2,(1-p.y)/2*H-s/2,s,s);renderer.render(scene,cam);
  const c=document.createElement('canvas');c.width=c.height=300;const g=c.getContext('2d');g.drawImage(renderer.domElement,0,0,300,300);
  cam.clearViewOffset();renderer.render(scene,cam);
  if(id==='vanish'){const it=FX.vanish.it;
    /* 只把消失的那一隻畫成白色遮罩 */
    const keep=[],bg=scene.background,fg=scene.fog,om=scene.overrideMaterial,vis=it.holder.visible;it.holder.visible=true;it.spin.traverse(o=>{keep.push([o,o.layers.mask]);o.layers.enable(1)});
    cam.setViewOffset(W,H,(p.x+1)/2*W-s/2,(1-p.y)/2*H-s/2,s,s);cam.layers.set(1);scene.background=new T.Color(0);scene.fog=null;scene.overrideMaterial=new T.MeshBasicMaterial({color:0xffffff});renderer.render(scene,cam);
    const m=document.createElement('canvas');m.width=m.height=300;const mg=m.getContext('2d');mg.drawImage(renderer.domElement,0,0,300,300);
    cam.layers.set(0);scene.background=bg;scene.fog=fg;scene.overrideMaterial=om;it.holder.visible=vis;keep.forEach(([o,k])=>o.layers.mask=k);cam.clearViewOffset();renderer.render(scene,cam);
    const d=mg.getImageData(0,0,300,300),px=d.data,on=new Uint8Array(90000);for(let i=0;i<90000;i++)on[i]=px[i*4]>128?1:0;
    /* 淡紅剪影＋紅色虛線輪廓 */
    for(let y=0;y<300;y++)for(let x=0;x<300;x++){const i=y*300+x,o=i*4;let c2=[0,0,0,0];
      if(on[i]){c2=[200,40,30,60];let edge=false;for(const [dx,dy] of [[3,0],[-3,0],[0,3],[0,-3]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>299||Y>299||!on[Y*300+X])edge=true}if(edge)c2=[200,40,30,((x+y)%14<9)?235:60]}
      px[o]=c2[0];px[o+1]=c2[1];px[o+2]=c2[2];px[o+3]=c2[3]}
    mg.putImageData(d,0,0);g.drawImage(m,0,0)}
  return c.toDataURL('image/jpeg',.82)}catch(e){cam.clearViewOffset();return null}};
window.__itemInfo=i=>{const it=items[i];const v=new T.Vector3();it.holder.getWorldPosition(v);return [v.x,v.y,v.z,it.face]};
window.__fxInfo=()=>FX.mirror?{face:FX.mirror.it.face,gx:FX.ghost?FX.ghost.position.x:null,idx:items.indexOf(FX.mirror.it)}:null;
window.__setDark=t=>{FX.darkT=t;FX.darkSwap=true};
/* ---------- 互動 ---------- */
const ray=new T.Raycaster(), mouse=new T.Vector2(); let hover=null, focus=null, tween=null, idleT=0;
function pick(e){const r=renderer.domElement.getBoundingClientRect();mouse.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mouse,cam);
  const af=facing();if(af<0)return null;
  const hits=ray.intersectObjects(items.filter(i=>i.face===af).map(i=>i.holder),true);if(!hits.length)return null;let o=hits[0].object;while(o&&!items.find(i=>i.holder===o))o=o.parent;return items.find(i=>i.holder===o)||null}
// 只有「正對」的那一面才會觸發懸浮／旋轉／點擊：鏡頭方位與該面法線夾角約 45° 內
function facing(){const x=cam.position.x-ctl.target.x,z=cam.position.z-ctl.target.z,l=Math.hypot(x,z)||1;let b=-1,bd=.72;for(let f=0;f<4;f++){const a=f*Math.PI/2,d=(Math.sin(a)*x+Math.cos(a)*z)/l;if(d>bd){bd=d;b=f}}return b}
const stopAuto=()=>{ctl.autoRotate=false;idleT=0};
renderer.domElement.addEventListener('pointermove',e=>{hover=pick(e);renderer.domElement.style.cursor=hover?'pointer':'grab';
  if(hover){tip.textContent=hover.text;tip.style.opacity=1;tip.style.left=e.clientX+14+'px';tip.style.top=e.clientY+14+'px'}else tip.style.opacity=0});
let down=null;renderer.domElement.addEventListener('pointerdown',e=>{down=e.button===0?[e.clientX,e.clientY]:null;stopAuto()});
renderer.domElement.addEventListener('dblclick',e=>{if(!PH&&e.button===0&&!pick(e)){focus=null;window.__all();ctl.autoRotate=false}});
renderer.domElement.addEventListener('wheel',stopAuto,{passive:true});
renderer.domElement.addEventListener('pointerup',e=>{if(e.__wk)return;if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>(PH?10:5))return;const it=pick(e);
  if(it&&it!==focus){focus=it;flyTo(it)}else if(!it&&focus){focus=null;faceView(it?it.face:curFace)}});
window.__dropInfo=()=>FX.drop?{ph:FX.drop.phase,t:+FX.drop.t.toFixed(2),p:FX.drop.hd.position.toArray().map(v=>+v.toFixed(2)),R:+FX.drop.R.toFixed(2)}:null;
window.__peekOn=()=>!!FX.peek;
window.__tgt=()=>ctl.target.toArray();
const wp=new T.Vector3();
const fitD=half=>half/(Math.tan(cam.fov*D/2)*cam.aspect);   // 直式螢幕：依寬度算鏡頭距離
function flyTo(it){it.holder.getWorldPosition(wp);const a=it.face*Math.PI/2,n=new T.Vector3(Math.sin(a),0,Math.cos(a));go(wp.clone().addScaledVector(n,PH?fitD(1.7):5.2).setY(wp.y+(PH?1.5:1.2)),wp.clone().setY(wp.y+(PH?.55:.95)))}
function go(p,t){tween={t:0,p0:cam.position.clone(),t0:ctl.target.clone(),p1:p.clone(),t1:t.clone()}}
let curFace=0;
function faceView(f){curFace=f;focus=null;const a=f*Math.PI/2,n=new T.Vector3(Math.sin(a),0,Math.cos(a));go(n.multiplyScalar(PH?Math.min(60,HW+fitD(6.8)):21).setY(PL+TH+(PH?2.6:1.6)),new T.Vector3(0,PL+TH,0))}
window.__face=f=>{stopAuto();faceView(f);0};
window.__all=()=>{focus=null;ctl.autoRotate=true;go(new T.Vector3(...(PH?[18,13.5,26]:[19,11,27])),new T.Vector3(0,PL+TH,0));0};

window.__setView=(p,t)=>{cam.position.set(...p);ctl.target.set(...t);ctl.update()};
window.__focus=i=>{const it=items[i];focus=it;it.holder.getWorldPosition(wp);const a=it.face*Math.PI/2;cam.position.set(wp.x+Math.sin(a)*5.2,wp.y+1.2,wp.z+Math.cos(a)*5.2);ctl.target.set(wp.x,wp.y+.95,wp.z);ctl.update()};
cam.position.set(...(PH?[18,13.5,26]:[19,11,27])); ctl.target.set(0,PL+TH,0); ctl.update();
addEventListener('resize',()=>{renderer.setSize(wrap.clientWidth,wrap.clientHeight);cam.aspect=wrap.clientWidth/wrap.clientHeight;cam.updateProjectionMatrix()});
const clock=new T.Clock();
// 手機介面（phone.js）要用的操作
window.MFX={items,flyTo:it=>{stopAuto();curFace=it.face;focus=it;flyTo(it)},face:f=>{stopAuto();faceView(f)},all:()=>{window.__all()},facing,get focus(){return focus},clear:()=>{focus=null}};
const ONCE=/once=1/.test(location.search);window.__step=()=>loop(1/30);window.__sun=a=>{sunA=a};
let clk=0,dip=0,sunA=.9;

/* ---------- 走來走去的小銘（6 隻）：繞著展示櫃逛、看公仔、互相打招呼、推櫃子推不動，臉會換表情 ---------- */
const WK={list:[],ready:false,tex:{},mat:{}};
const WFACES = {"happy": "<path d=\"M14.4 21.8 q2.6 -4.6 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M26.4 21.8 q2.6 -4.6 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M18.6 25 q4.4 4.8 8.8 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "wink": "<rect x=\"14.3\" y=\"17\" width=\"5.4\" height=\"6.2\" rx=\"1.2\" fill=\"#FFC928\"/><circle cx=\"18.2\" cy=\"18.5\" r=\".95\" fill=\"#fff\"/><path d=\"M26.4 20.6 h5.4\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M19.2 25.2 q3.8 3.6 7.6 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "heart": "<path d=\"M17 23.6 c-3.6 -2.3 -3.9 -4.5 -2.6 -5.5 c1.1 -.9 2.2 -.4 2.6 .6 c.4 -1 1.5 -1.5 2.6 -.6 c1.3 1 1 3.2 -2.6 5.5z\" fill=\"#FF5C7A\"/><path d=\"M29 23.6 c-3.6 -2.3 -3.9 -4.5 -2.6 -5.5 c1.1 -.9 2.2 -.4 2.6 .6 c.4 -1 1.5 -1.5 2.6 -.6 c1.3 1 1 3.2 -2.6 5.5z\" fill=\"#FF5C7A\"/><path d=\"M19.6 25.4 q3.4 3 6.8 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "shock": "<rect x=\"14.1\" y=\"16.4\" width=\"5.8\" height=\"7.6\" rx=\"1.2\" fill=\"#FFC928\"/><circle cx=\"18.0\" cy=\"17.9\" r=\".95\" fill=\"#fff\"/><rect x=\"26.1\" y=\"16.4\" width=\"5.8\" height=\"7.6\" rx=\"1.2\" fill=\"#FFC928\"/><circle cx=\"30.0\" cy=\"17.9\" r=\".95\" fill=\"#fff\"/><ellipse cx=\"23\" cy=\"27\" rx=\"1.7\" ry=\"2\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.2\"/>", "star": "<path d=\"M17 17.2 l1.3 2.6 l2.9 .4 l-2.1 2 l.5 2.9 l-2.6 -1.4 l-2.6 1.4 l.5 -2.9 l-2.1 -2 l2.9 -.4z\" fill=\"#FFC928\"/><path d=\"M29 17.2 l1.3 2.6 l2.9 .4 l-2.1 2 l.5 2.9 l-2.6 -1.4 l-2.6 1.4 l.5 -2.9 l-2.1 -2 l2.9 -.4z\" fill=\"#FFC928\"/><path d=\"M20 26.6 q3 2.4 6 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "sleep": "<path d=\"M14.4 20.4 q2.6 2.6 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M26.4 20.4 q2.6 2.6 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M21.6 26.2 h3.8\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "huh": "<rect x=\"14.3\" y=\"17\" width=\"5.4\" height=\"6.2\" rx=\"1.2\" fill=\"#FFC928\"/><circle cx=\"18.2\" cy=\"18.5\" r=\".95\" fill=\"#fff\"/><rect x=\"27\" y=\"18.4\" width=\"4\" height=\"4.6\" rx=\"1\" fill=\"#FFC928\"/><path d=\"M19.6 26.6 q1.6 -1.8 3.2 0 t3.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"32.2\" y=\"17\" font-size=\"5\" font-weight=\"800\" fill=\"#FFC928\" font-family=\"sans-serif\">?</text>", "tired": "<path d=\"M14.3 20 h5.4 v1.2 a1.2 1.2 0 0 1 -1.2 1.2 h-3 a1.2 1.2 0 0 1 -1.2 -1.2z\" fill=\"#FFC928\"/><path d=\"M14 19.4 h6\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M26.3 20 h5.4 v1.2 a1.2 1.2 0 0 1 -1.2 1.2 h-3 a1.2 1.2 0 0 1 -1.2 -1.2z\" fill=\"#FFC928\"/><path d=\"M26 19.4 h6\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20.4 26.8 q2.6 -1.6 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "shy": "<path d=\"M14.4 21.8 q2.6 -4.2 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M26.4 21.8 q2.6 -4.2 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><ellipse cx=\"13.4\" cy=\"25.6\" rx=\"2\" ry=\"1.1\" fill=\"#FF7A9A\" opacity=\".75\"/><ellipse cx=\"32.6\" cy=\"25.6\" rx=\"2\" ry=\"1.1\" fill=\"#FF7A9A\" opacity=\".75\"/><path d=\"M20.4 26 q2.6 2 5.2 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "dizzy": "<path d=\"M14.6 18 l4.8 4.8 M19.4 18 l-4.8 4.8\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M26.6 18 l4.8 4.8 M31.4 18 l-4.8 4.8\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M19.4 26.8 q1.2 -1.6 2.4 0 t2.4 0 t2.4 0\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "push": "<path d=\"M14.6 17.8 l4.8 2.6 l-4.8 2.6\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M31.4 17.8 l-4.8 2.6 l4.8 2.6\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M20.4 26.4 h5.2\" fill=\"none\" stroke=\"#FFC928\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"};
WFACES.blank='';
const WAR=HW+1.25, WLIM=12.5, WSC=2.4/3.6;   // 展示櫃周圍的禁區半寬、可走範圍、縮放（身高約 2.4，比櫃子裡求職島公仔略高，遠看才清楚）
const wRnd=(a,b)=>a+Math.random()*(b-a), wClamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function wFaceMat(f){
  if(WK.mat[f])return WK.mat[f];
  const c=document.createElement('canvas');c.width=508;c.height=320;const t=new T.CanvasTexture(c);t.anisotropy=4;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="10.3 14 25.4 16" width="508" height="320"><rect x="10.3" y="14" width="25.4" height="16" rx="3.6" fill="#101D42"/>'+WFACES[f]+'</svg>';
  const im=new Image();im.onload=()=>{c.getContext('2d').drawImage(im,0,0,508,320);t.needsUpdate=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  return WK.mat[f]=new T.MeshBasicMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
}
const W_PAL=[[0xe53935,0xff9f0a],[0xff8a3d,0x35c7b5],[0x34c759,0xff5c7a],[0xa86cf5,0xffc928],[0xff5c9a,0x4cabf7],[0x2fd2e0,0xe53935]];   // 每隻的天線球／耳罩顏色，一眼分得出是不同個體
const W_SAY=['歡迎來到展覽廳！','我也在櫃子裡喔','今天來看公仔嗎？','這些都是我的朋友','小心地滑～','要不要抱抱？'];
const W_SAY2=['你剛剛有看到嗎','別一直看我們','第七隻不是我們的','你數過我們幾隻嗎','我們一直都在','不要回頭','它剛剛動了'];
function wMake(src,i,pal){
  const root=src.clone(true);
  const holder=new T.Group();holder.add(root);root.scale.setScalar(WSC);
  // 換掉共用的材質（只有天線球與耳罩要變色，其他共用）
  const ball=root.getObjectByName('body_13'),ear=root.getObjectByName('body_12');
  ball.material=ball.material.clone();pal=pal||W_PAL[i];ball.material.color.setHex(pal[0]);ear.material=ear.material.clone();ear.material.color.setHex(pal[1]);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});
  const eyes=[root.getObjectByName('body_7'),root.getObjectByName('body_8')];
  const plane=new T.Mesh(new T.PlaneGeometry(1.2,.76),wFaceMat('happy'));plane.position.set(0,2.34,.74);plane.visible=false;root.add(plane);
  const glow=new T.Sprite(new T.SpriteMaterial({map:WK.gtex||(WK.gtex=wGlowTex()),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));glow.scale.set(3.4,2.6,1);glow.position.set(0,2.34,1.05);root.add(glow);
  // 手臂的轉軸原本在模型原點（偏內側），揮手時圓球與手臂會分離；改成繞肩膀圓球中心轉
  const mkPiv=(n,sx)=>{const arm=root.getObjectByName(n),pv=new T.Group();pv.position.set(sx*.73,1.32,0);root.add(pv);arm.position.set(arm.position.x-pv.position.x,arm.position.y-pv.position.y,0);pv.add(arm);return pv};
  const armL=mkPiv('arm_L_side',-1),armR=mkPiv('arm_R_side',1);
  const w={glow,i,holder,root,plane,eyes,armL,armR,legL:root.getObjectByName('leg_L_side'),legR:root.getObjectByName('leg_R_side'),
    x:0,z:0,yaw:0,tx:0,tz:0,mode:'walk',t:0,ph:Math.random()*6,speed:wRnd(1.15,1.55),face:'',faceT:wRnd(2,5),talk:0,cool:wRnd(4,10),lean:0,hop:0,buddy:null,say:0};
  return w;
}
function wSetFace(w,f){const dark=!!WK.dark&&f!=='blank';if(f===w.face&&w.gOn===dark)return;w.face=f;w.gOn=dark;const ff=f||(dark?'happy':'');if(!ff){w.plane.visible=false;w.eyes.forEach(m=>m.visible=true)}else{w.plane.material=wFaceMat(ff);w.plane.visible=true;w.eyes.forEach(m=>m.visible=false)}}
function wGlowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,238,150,.95)');r.addColorStop(.35,'rgba(255,214,90,.38)');r.addColorStop(1,'rgba(255,200,60,0)');g.fillStyle=r;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
function wSegHits(ax,az,bx,bz,m){for(let k=1;k<=14;k++){const u=k/15;if(wInBox(ax+(bx-ax)*u,az+(bz-az)*u,m))return true}return false}
function wRoute(w){   // 目標被展示櫃擋住時，先繞去最近的角落（選定後不反覆切換）
  if(!wSegHits(w.x,w.z,w.tx,w.tz,0)){w.wp=null;return [w.tx,w.tz]}
  if(w.wp&&Math.hypot(w.wp[0]-w.x,w.wp[1]-w.z)>.5)return w.wp;
  const C=WAR+.7,cs=[[C,C],[C,-C],[-C,C],[-C,-C]];let best=null,bd=1e9;
  cs.forEach(c=>{const d=Math.hypot(c[0]-w.x,c[1]-w.z)+(wSegHits(c[0],c[1],w.tx,w.tz,0)?1000:0)+Math.hypot(c[0]-w.tx,c[1]-w.tz)*.5;if(d<bd){bd=d;best=c}});
  return w.wp=best;
}
const wInBox=(x,z,m=0)=>Math.abs(x)<WAR+m&&Math.abs(z)<WAR+m;
function wPickGoal(w){   // 在可走範圍挑一個點（禁區外）
  for(let k=0;k<20;k++){const x=wRnd(-WLIM,WLIM),z=wRnd(-WLIM,WLIM);if(!wInBox(x,z,.4)){w.tx=x;w.tz=z;return}}
  w.tx=WLIM;w.tz=WLIM;
}
function wGoalCabinet(w){   // 走到某一面櫃子前面
  const f=(Math.random()*4)|0,a=wRnd(-HW*.7,HW*.7),d=WAR+.15;
  const p=[[a,d],[d,a],[a,-d],[-d,a]][f];w.tx=p[0];w.tz=p[1];w.faceCab=true;
}
function wStart(w,mode,t,face){w.stk=0;w.wp=null;w.mode=mode;w.t=t;if(face!==undefined)wSetFace(w,face)}
function wNext(w){
  const r=Math.random();w.faceCab=false;
  if(r<.22){wGoalCabinet(w);wStart(w,'walk',30,'')}
  else if(r<.42){wStart(w,'idle',wRnd(1.5,3.5),['','','happy','wink','shy'][(Math.random()*5)|0])}
  else if(r<.52&&WK.camWave){wStart(w,'wave',wRnd(1.8,2.6),['happy','wink','heart','star'][(Math.random()*4)|0])}
  else if(r<.60){wGoalCabinet(w);w.push=true;wStart(w,'walk',30,'')}
  else if(r<.66){wStart(w,'sleep',wRnd(4,7),'sleep')}
  else{wPickGoal(w);wStart(w,'walk',30,Math.random()<.2?'happy':'')}
}
function wReact(w){   // 被點到：跳一下、驚訝、然後開心揮手、說一句話
  w.hop=1;wStart(w,'wave',2.2,'shock');w.faceT=.5;w.after='happy';
  
}
function wUpdate(dt,now){
  const cx=cam.position.x,cz=cam.position.z;
  WK.camWave=true;
  {const dk=WK.dk===undefined?1:WK.dk;
   if(dk<.5&&!WK.dark){WK.dark=true;WK.glowT=0;WK.list.forEach(w=>{if(w.mode!=='frozen'){w.mode='stare';w.t=4;w.push=false;w.faceCab=false;w.bad=0}});WK.list.forEach(w=>wSetFace(w,w.face))}
   if(WK.dark){WK.glowT+=dt;if(dk>.9&&WK.glowT>2.5){WK.dark=false;WK.list.forEach(w=>wSetFace(w,w.face))}}
   WK.gl+=((WK.dark?1:0)-WK.gl)*Math.min(1,dt*(WK.dark?9:2.5));
   const fl=WK.dark?(dk<.2?1:.55+Math.random()*.4):1;let near=null,nd=1e9;
   WK.list.forEach(w=>{w.glow.material.opacity=WK.gl*fl*.8;w.glow.visible=WK.gl>.02;const d=Math.hypot(w.x-cam.position.x,w.z-cam.position.z);if(d<nd){nd=d;near=w}});
   if(WK.lamp){WK.lamp.intensity=WK.gl*fl*1.6;if(near)WK.lamp.position.set(near.x,2.2,near.z)}}
  WK.list.forEach((w,idx)=>{
    w.ph+=dt;w.cool-=dt;w.t-=dt;w.faceT-=dt;
    if(w.bad&&(w.bad-=dt)<=0){w.bad=0;wSetFace(w,'');w.faceT=wRnd(2,4)}
    if(w.faceT<=0&&w.after!==undefined){wSetFace(w,w.after);w.after=undefined;w.faceT=wRnd(2,4)}
    let moving=false,wantYaw=null;
    if(w.mode==='walk'){
      const rt=wRoute(w),isW=rt[0]!==w.tx||rt[1]!==w.tz;
      const dx=rt[0]-w.x,dz=rt[1]-w.z,d=Math.hypot(dx,dz),gd=Math.hypot(w.tx-w.x,w.tz-w.z);
      if(w.stk>1.6){w.stk=0;w.push=false;w.faceCab=false;wNext(w)}
      else if(gd<.45||(!isW&&d<.35)){
        if(w.push){w.push=false;w.mode='push';w.t=3.2;wSetFace(w,'push');wantYaw=Math.atan2(-w.x,-w.z)}
        else if(w.faceCab){w.faceCab=false;w.mode='look';w.t=wRnd(3,5);wSetFace(w,['star','heart','happy','shock'][(Math.random()*4)|0])}
        else wNext(w);
      }else{
        let sx=dx/d,sz=dz/d;
        // 避開別隻小銘
        WK.list.forEach(o=>{if(o===w)return;const ox=w.x-o.x,oz=w.z-o.z,od=Math.hypot(ox,oz);if(od<1.5&&od>.001){sx+=ox/od*(1.5-od)*1.2;sz+=oz/od*(1.5-od)*1.2}});
        const sl=Math.hypot(sx,sz)||1;sx/=sl;sz/=sl;
        // 方向平滑：避免和別隻互相推開、或繞角時方向一幀反轉造成抖動
        if(w.dx===undefined){w.dx=sx;w.dz=sz}
        else{w.dx+=(sx-w.dx)*Math.min(1,dt*5);w.dz+=(sz-w.dz)*Math.min(1,dt*5);let ml=Math.hypot(w.dx,w.dz);if(ml<.3){const px=-w.dz||1,pz=w.dx;w.dx=px;w.dz=pz;ml=Math.hypot(w.dx,w.dz)||1}w.dx/=ml;w.dz/=ml}
        sx=w.dx;sz=w.dz;
        let nx=w.x+sx*w.speed*dt,nz=w.z+sz*w.speed*dt;
        if(wInBox(nx,nz)){   // 撞到展示櫃禁區：沿著邊滑過去
          const px=wClamp(nx,-WAR,WAR),pz=wClamp(nz,-WAR,WAR);
          const ex=WAR-Math.abs(nx),ez=WAR-Math.abs(nz);
          if(ex<ez)nx=Math.sign(nx||1)*WAR;else nz=Math.sign(nz||1)*WAR;
          // 沿邊滑動時偏向目標比較近的那個方向（避免卡住）
          if(Math.abs(nx)===WAR&&Math.abs(dz)>.2)nz+=Math.sign(dz)*w.speed*dt*.6;else if(Math.abs(nz)===WAR&&Math.abs(dx)>.2)nx+=Math.sign(dx)*w.speed*dt*.6;
        }
        const ox0=w.x,oz0=w.z;
        w.x=wClamp(nx,-WLIM,WLIM);w.z=wClamp(nz,-WLIM,WLIM);wantYaw=Math.atan2(sx,sz);moving=true;
        w.stk=Math.hypot(w.x-ox0,w.z-oz0)<w.speed*dt*.4?(w.stk||0)+dt:Math.max(0,(w.stk||0)-dt*2);
        // 遇到別隻：停下來互相打招呼
        if(w.cool<=0){const o=WK.list.find(o=>o!==w&&o.mode==='walk'&&o.cool<=0&&Math.hypot(o.x-w.x,o.z-w.z)<2.1);
          if(o){const f=['heart','happy','wink'][(Math.random()*3)|0];[w,o].forEach(q=>{q.cool=wRnd(14,24);wStart(q,'meet',2.4,f)});w.buddy=o;o.buddy=w}}
      }
    }else if(w.mode==='meet'){
      const o=w.buddy;if(o)wantYaw=Math.atan2(o.x-w.x,o.z-w.z);
      if(w.t<=0)wNext(w);
    }else if(w.mode==='look'||w.mode==='push'){
      wantYaw=Math.atan2(-w.x,-w.z);
      if(w.mode==='push'&&w.t<=0){w.mode='tired';w.t=3;wSetFace(w,'tired')}
      else if(w.mode==='look'&&w.t<=0)wNext(w);
    }else if(w.mode==='tired'){wantYaw=Math.atan2(-w.x,-w.z);if(w.t<=0){w.after='happy';w.faceT=.1;wStart(w,'idle',1.2)}}
    else if(w.mode==='stare'){wantYaw=Math.atan2(cx-w.x,cz-w.z);if(w.t<=0){w.pose=null;wNext(w)}}
    else if(w.mode==='frozen'){/* 定格：位置與姿勢由 wEerie 控制 */}
    else if(w.mode==='wave'){wantYaw=Math.atan2(cx-w.x,cz-w.z);if(w.t<=0)wNext(w)}
    else if(w.mode==='idle'){if(w.t<=0)wNext(w)}
    else if(w.mode==='sleep'){if(w.t<=0){wSetFace(w,'');w.hop=.4;wStart(w,'wave',1.2,'happy')}}
    // 偶爾換一下表情（走路／發呆時）
    if(w.faceT<=0&&(w.mode==='walk'||w.mode==='idle')&&!w.push&&!w.bad){w.faceT=wRnd(3,7);wSetFace(w,Math.random()<.55?'':['happy','wink','shy','huh','heart'][(Math.random()*5)|0])}
    // 轉身
    if(wantYaw!==null){let dy=wantYaw-w.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));w.yaw+=dy*Math.min(1,dt*(w.mode==='walk'?7:5))}
    // 動作
    const k=moving?1:0;w.sw=(w.sw||0)+(k-(w.sw||0))*Math.min(1,dt*8);
    const sp=Math.sin(w.ph*w.speed*5.2),a=sp*.75*w.sw;
    let aL=a,aR=-a,lL=-a*.8,lR=a*.8,azL=0,azR=0,lean=0;
    if(w.mode==='wave'||w.mode==='meet'){aR=0;azR=2.05+Math.sin(w.ph*11)*.32;aL=0}
    if(w.mode==='push'){aL=aR=-1.45;lean=.16+Math.sin(w.ph*14)*.04;lL=lR=0}
    if(w.mode==='tired'){aL=aR=.15;lean=.3;lL=lR=0}
    if(w.mode==='sleep'){aL=aR=.1;lean=.2+Math.sin(w.ph*2)*.03;lL=lR=0}
    if(w.mode==='look'){aL=aR=0;lL=lR=0}
    if(w.mode==='stare'){aL=aR=0;lL=lR=0;azL=azR=0;lean=0}
    if(w.pose&&w.mode==='frozen'){aL=w.pose.aL;aR=w.pose.aR;lL=w.pose.lL;lR=w.pose.lR;azL=w.pose.azL||0;azR=w.pose.azR||0;lean=w.pose.lean||0}
    if(TF.w===w){aL=aR=TF.ax;azL=TF.azL;azR=TF.azR;lean=0}   // 捧著頭時手臂固定，不受揮手、推櫃、走路擺動等任何動作影響
    w.armL.rotation.x=aL;w.armR.rotation.x=aR;w.armL.rotation.z=azL;w.armR.rotation.z=azR;w.legL.rotation.x=lL;w.legR.rotation.x=lR;
    w.lean+=(lean-w.lean)*Math.min(1,dt*6);
    w.hop=Math.max(0,w.hop-dt*2.2);
    const bob=Math.abs(sp)*.05*w.sw*WSC*3.6/2.05*.55+Math.sin(w.hop*Math.PI)*.9;
    w.holder.position.set(w.x,bob,w.z);w.holder.rotation.set(w.lean,w.yaw,0,'YXZ');
  });
  wEerie(dt,cx,cz);
  // 說話泡泡（點到之後）
  const b=WK.bub;if(b){const w=WK.bubW;if(w&&w.say>0){w.say-=dt;const v=new T.Vector3(w.x,2.75,w.z).project(cam),r=renderer.domElement.getBoundingClientRect();
      b.style.left=((v.x*.5+.5)*r.width+r.left)+'px';b.style.top=((-v.y*.5+.5)*r.height+r.top-14)+'px';b.style.opacity=v.z<1?1:0}else b.style.opacity=0}
}

/* ---------- 詭譎事件（低頻；停留一段時間後才開始，一次只發生一種）---------- */
const wNdc=(w,y)=>new T.Vector3(w.x,y||1.2,w.z).project(cam);
const wSeen=w=>{const v=wNdc(w);const seen=v.z<1&&Math.abs(v.x)<1.02&&Math.abs(v.y)<1.02;return {seen,center:seen&&Math.abs(v.x)<.3&&Math.abs(v.y)<.42}};
WK.gl=0;WK.dark=false;WK.el=0;WK.next=60;WK.ev=null;WK.last='';WK.eerieOn=false;WK.cabHide=null;
function wEerieStart(force){
  const kinds=['freeze','turn','seventh','badface'].filter(k=>k!==WK.last);const k=force||kinds[(Math.random()*kinds.length)|0];WK.last=k;
  const ws=WK.list;
  if(k==='turn'){ws.forEach(w=>{w.mode='stare';w.t=4+wRnd(0,.5);w.push=false;w.faceCab=false;w.bad=0;wSetFace(w,'')});WK.ev={k,t:5.2};window.__crackle&&window.__crackle()}
  else if(k==='badface'){const w=ws[(Math.random()*ws.length)|0];if(w.mode==='walk'||w.mode==='idle'){const f=['sleep','happy','dizzy'][(Math.random()*3)|0];wSetFace(w,f);w.bad=wRnd(6,10);w.faceT=99}WK.ev={k,t:10}}
  else if(k==='freeze'){WK.ev={k,t:26,w:null,seenT:0,unseenT:0,steps:0}}
  else if(k==='seventh'){const S=WK.seventh;if(S){const L=ws.filter(w=>w.mode==='walk')[0]||ws[0];S.leader=L;S.holder.visible=true;S.age=0;S.look=0;S.on=true;WK.ev={k,t:30};{const it=items.find(i=>i.label==='機器人'&&i.sub==='OX SURVIVAL');if(it&&it.holder.visible){it.holder.visible=false;WK.cabHide={it,t:0}}}window.__crackle&&window.__crackle()}}
}
function wEerie(dt,cx,cz){
  WK.el+=dt;
  if(WK.cabHide&&!(WK.ev&&WK.ev.k==='seventh'&&WK.seventh&&WK.seventh.on)){const c=WK.cabHide;c.t+=dt;if(c.t>2&&!c.it.seen||c.t>25){c.it.holder.visible=true;WK.cabHide=null}}
  if(!WK.ev){if(WK.el>=WK.next&&FX.darkT<0&&FX.brownT<0&&!FX.eye&&!FX.drop&&!FX.peek){WK.eerieOn=true;wEerieStart()}return}
  const E=WK.ev;E.t-=dt;
  if(E.k==='freeze'){
    if(!E.w){   // 先等有一隻走進視野正中央，被盯著一下
      WK.list.forEach(w=>{if(E.w||w.mode!=='walk')return;const s=wSeen(w);if(s.center){w.cs=(w.cs||0)+dt;if(w.cs>1.1){E.w=w}}else w.cs=0});
      if(E.w){const w=E.w;w.mode='frozen';w.pose={aL:w.armL.rotation.x,aR:w.armR.rotation.x,lL:w.legL.rotation.x,lR:w.legR.rotation.x,azL:0,azR:0,lean:0};wSetFace(w,'');E.t=Math.max(E.t,18)}
    }else{
      const w=E.w,s=wSeen(w);
      if(s.seen){E.unseenT=0;E.seenT+=dt}else{E.seenT=0;E.unseenT+=dt}
      if(E.unseenT>.7){   // 你一轉開視線：他悄悄靠近一步、換一個姿勢
        E.unseenT=-99;E.steps++;
        const dx=cx-w.x,dz=cz-w.z,d=Math.hypot(dx,dz)||1,nx=w.x+dx/d*1.7,nz=w.z+dz/d*1.7;
        if(!wInBox(nx,nz,.4)&&Math.abs(nx)<WLIM&&Math.abs(nz)<WLIM){w.x=nx;w.z=nz}
        w.yaw=Math.atan2(dx,dz)+wRnd(-.25,.25);
        const R=()=>wRnd(-1,1);w.pose={aL:R()*1.2,aR:R()*1.2,lL:R()*.5,lR:R()*.5,azL:Math.random()<.4?-2.3:0,azR:Math.random()<.4?2.3:0,lean:R()*.15};
      }
      if(E.unseenT===-99&&s.seen)E.unseenT=0;
      if(E.steps>=3||E.seenT>12){w.pose=null;wNext(w);w.cs=0;WK.ev={k:'done',t:0};}
    }
  }else if(E.k==='seventh'){
    const S=WK.seventh;if(S&&S.on){
      S.age+=dt;const L=S.leader;
      if(!L||wInBox(S.x,S.z,-.2)){}
      // 完全複製帶頭那隻的動作，跟在他斜後方
      const c=Math.cos(L.yaw),sn=Math.sin(L.yaw),ox=1.0,oz=-1.9;
      S.x=L.x+c*ox+sn*oz;S.z=L.z-sn*ox+c*oz;S.yaw=L.yaw;
      S.armL.rotation.copy(L.armL.rotation);S.armR.rotation.copy(L.armR.rotation);S.legL.rotation.copy(L.legL.rotation);S.legR.rotation.copy(L.legR.rotation);
      S.holder.position.set(S.x,L.holder.position.y,S.z);S.holder.rotation.copy(L.holder.rotation);
      const sv=wSeen(S);if(sv.center)S.look+=dt;else S.look=Math.max(0,S.look-dt*.5);
      S.holder.visible=!wInBox(S.x,S.z,-.1)&&Math.abs(S.x)<WLIM+2&&Math.abs(S.z)<WLIM+2;
      if(S.look>1.3||S.age>28||L.mode==='frozen'){S.on=false;S.holder.visible=false;WK.ev={k:'done',t:0}}   // 一被盯著就不見
    }else E.t=0;
  }
  if(E.k==='freeze'&&E.w&&E.w.mode!=='frozen'&&E.t>0)E.t=0;
  if(E.t<=0){
    if(E.k==='freeze'&&E.w&&E.w.mode==='frozen'){E.w.pose=null;wNext(E.w)}
    if(E.k==='seventh'&&WK.seventh){WK.seventh.on=false;WK.seventh.holder.visible=false}
    WK.ev=null;WK.next=WK.el+wRnd(35,70);
  }
}
function wInit(src){
  for(let i=0,N=PH?3:6;i<N;i++){const w=wMake(src,i);const ang=i/N*Math.PI*2+wRnd(-.3,.3),r=WAR+wRnd(1.5,4.5);w.x=Math.sin(ang)*r;w.z=Math.cos(ang)*r;w.yaw=wRnd(-3,3);wPickGoal(w);scene.add(w.holder);WK.list.push(w)}
  WK.lamp=new T.PointLight(0xffd866,0,9,1.6);scene.add(WK.lamp);
  {const S=wMake(src,6,[0x23262e,0xf2f2f2]);S.holder.visible=false;wSetFace(S,'blank');scene.add(S.holder);WK.seventh=S}
  const b=document.createElement('div');b.style.cssText="position:fixed;z-index:5;transform:translate(-50%,-100%);padding:7px 14px;border-radius:99px;color:#4a5064;font:600 13px -apple-system,'PingFang TC','Noto Sans TC',sans-serif;background:linear-gradient(135deg,rgba(255,255,255,.8),rgba(255,255,255,.5));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 4px 14px rgba(40,50,80,.14),inset 0 0 0 1px rgba(255,255,255,.7);pointer-events:none;opacity:0;transition:opacity .2s;white-space:nowrap";document.body.appendChild(b);WK.bub=b;
  // 點到小銘：優先反應，不讓背後的公仔被選中
  const ray=new T.Raycaster(),m2=new T.Vector2();let dn=null;
  const hitW=e=>{const r=renderer.domElement.getBoundingClientRect();m2.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(m2,cam);
    const hs=ray.intersectObjects(WK.list.map(w=>w.holder),true);if(!hs.length)return null;let o=hs[0].object;while(o&&!WK.list.some(w=>w.holder===o))o=o.parent;return WK.list.find(w=>w.holder===o)||null};
  renderer.domElement.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY]},true);
  renderer.domElement.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>5)return;const w=hitW(e);if(w){wReact(w);e.__wk=true}},true);   // 只做標記，不能中斷事件：OrbitControls 的 pointerup 掛在 document，被擋掉會一直停在拖曳狀態
  renderer.domElement.addEventListener('pointermove',e=>{if(hitW(e))renderer.domElement.style.cursor='pointer'},true);
  WK.ready=true;WK.setFace=wSetFace;WK.start=wEerieStart;WK.upd=wUpdate;WK.cam=cam;window.__walkers=WK;
}
if(!/walkers=0/.test(location.search)){
  const cb=g=>{g.scene.traverse(o=>{if(o.isMesh&&o.material){o.material.roughness=.55;o.material.metalness=0}});wInit(g.scene)};
  if(window.OX_GLB){const bin=atob(window.OX_GLB.robot),buf=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)buf[k]=bin.charCodeAt(k);loader.parse(buf.buffer,'',cb,e=>console.error('walkers',e))}
  else loader.load('models/robot.glb',cb,undefined,e=>console.error('walkers',e));
}


/* ---------- 當機彩蛋：公仔瓦解 → 畫面故障 → 螢幕熄滅（只在 MingFly. OS 裡，由外層閒置時通知；不影響單獨開啟）---------- */
const CR={on:false,t:0,pieces:[],fx:null,nextG:0,sent:false,ph:0};
function crCollect(root,fy,cx,cz,d0){
  root.updateWorldMatrix(true,true);const ms=[];root.traverse(o=>{if(o.isMesh&&o.visible)ms.push(o)});
  ms.forEach(m0=>{let m=m0;
    if(m0.isSkinnedMesh){   // 有骨架的模型：站姿＝原始姿勢，直接用靜態網格代替（骨架模型移動後畫面不會跟著動）
      m=new T.Mesh(m0.geometry,m0.material);m0.matrixWorld.decompose(m.position,m.quaternion,m.scale);scene.add(m);m0.visible=false;m.castShadow=true}
    const bb=new T.Box3().setFromObject(m),c=bb.getCenter(new T.Vector3()),z=bb.getSize(new T.Vector3());
    // 很多零件的原點在腳底、形狀卻在上方：另外包一個放在零件正中心的轉軸，讓它以「身體中心」下落、翻滾、著地，才不會懸在半空
    const pv=new T.Group();pv.position.copy(c);scene.add(pv);pv.attach(m);m=pv;
    const ex=[z.x,z.y,z.z].sort((a,b)=>a-b);
    const dx=c.x-cx,dz=c.z-cz,dl=Math.hypot(dx,dz)||1,R=Math.random;
    CR.pieces.push({m,d:d0+R()*.7,bx:m.position.x,by:m.position.y,bz:m.position.z,vx:dx/dl*(.2+R()*.7)+(R()-.5)*.6,vy:.8+R()*1.8,vz:dz/dl*(.2+R()*.7)+(R()-.5)*.6,wx:(R()-.5)*9,wy:(R()-.5)*9,wz:(R()-.5)*9,fy,r:Math.max(.03,ex[1]*.4),go:false,rest:false,bn:0})})
}

// ── 偷頭：小銘在視線外取下櫃內某隻公仔的頭，抱著走進畫面；等他與那隻公仔都離開視線，頭才歸位（與其他事件不互斥）──
const TF={next:40,w:null,it:null,hp:null,saved:null,carry:null,shown:false,t:0,c:0,react:false,lift:0};
function thiefTip(w,arm){   // 這條手臂最遠那個頂點（＝手掌）在機器人本體座標的位置
  w.holder.updateMatrixWorld(true);const inv=new T.Matrix4().copy(w.root.matrixWorld).invert(),sh=new T.Vector3();arm.updateMatrixWorld(true);arm.getWorldPosition(sh);sh.applyMatrix4(inv);
  let best=new T.Vector3(),bd=-1;const v=new T.Vector3();
  arm.traverse(o=>{if(o.isMesh){const pa=o.geometry.attributes.position;for(let n=0;n<pa.count;n++){v.fromBufferAttribute(pa,n).applyMatrix4(o.matrixWorld).applyMatrix4(inv);const d=v.distanceTo(sh);if(d>bd){bd=d;best.copy(v)}}}});
  return best}
/* 被展示櫃擋住也算「沒被看到」：電腦版畫面寬，六隻常常全在畫面裡，只看有沒有出畫面會永遠偷不成 */
const thiefSee=w=>{const s=wSeen(w);if(!s.seen)return s;const c=cam.position;
  for(let k=1;k<48;k++){const u=k/48,x=c.x+(w.x-c.x)*u,y=c.y+(1.2-c.y)*u,z=c.z+(w.z-c.z)*u;if(Math.abs(x)<CORE&&Math.abs(z)<CORE&&y<TOP)return {seen:false,center:false}}
  return s};
const thiefClear=w=>{const c=cam.position;for(let k=1;k<64;k++){const u=k/64,x=c.x+(w.x-c.x)*u,y=c.y+(1.2-c.y)*u,z=c.z+(w.z-c.z)*u;if(Math.abs(x)<HW+.3&&Math.abs(z)<HW+.3&&y<TOP)return false}return true};
function thiefSteal(force){
  const busy=i=>(FX.eye&&FX.eye.it===i)||(FX.mirror&&FX.mirror.it===i)||(FX.drop&&FX.drop.it===i)||(FX.vanish&&FX.vanish.it===i);
  const ws=WK.list.filter(w=>w.mode==='walk'&&(force||!thiefSee(w).seen));
  const its=items.filter(i=>i.hp&&!i.headOff&&i.holder.visible&&!busy(i)&&(force||!i.seen));
  if(!ws.length||!its.length)return false;
  const w=ws[(Math.random()*ws.length)|0],it=its[(Math.random()*its.length)|0],hp=it.hp;
  hp.updateMatrixWorld(true);const wsc=hp.getWorldScale(new T.Vector3());   // 頭維持原本大小，不縮小
  const saved={parent:hp.parent,pos:hp.position.clone(),rot:hp.rotation.clone(),scale:hp.scale.clone()};
  const carry=new T.Group();w.root.add(carry);carry.add(hp);hp.position.set(0,0,0);hp.rotation.set(0,0,0);hp.scale.copy(wsc).divideScalar(WSC);
  w.holder.updateMatrixWorld(true);
  let b=new T.Box3().setFromObject(hp);const sz=b.getSize(new T.Vector3()),hw=sz.x/2/WSC,dep=sz.z/WSC;
  hp.position.sub(carry.worldToLocal(b.getCenter(new T.Vector3())));   // 先把頭的中心放到 carry 原點
  // 雙手向前、手掌從左右兩側托住頭：手臂略為加長，並依這顆頭的寬度挑選向內收的角度
  const AX=-1.3,SY=1.7;w.armL.scale.set(1,SY,1);w.armR.scale.set(1,SY,1);
  let az=0,tip=null;
  for(let a=0;a>=-1.6;a-=.04){w.armR.rotation.set(AX,0,a);tip=thiefTip(w,w.armR);az=a;if(tip.x<=Math.max(.35,hw*.88))break}
  w.armR.rotation.set(AX,0,az);tip=thiefTip(w,w.armR);
  carry.position.set(0,tip.y+.18,tip.z+dep*.02);
  it.headOff=true;Object.assign(TF,{nt:0,w,it,hp,saved,carry,shown:false,t:0,c:0,react:false,ax:AX,azR:az,azL:-az});return true}
function thiefReturn(){
  if(!TF.w)return;const {it,hp,saved,carry}=TF;
  saved.parent.add(hp);hp.position.copy(saved.pos);hp.rotation.copy(saved.rot);hp.scale.copy(saved.scale);
  it.headOff=false;if(carry.parent)carry.parent.remove(carry);TF.w.armL.scale.set(1,1,1);TF.w.armR.scale.set(1,1,1);TF.w=null;TF.it=null;TF.next=30+Math.random()*40}
function thiefUpdate(dt){
  if(CR.on)return;
  if(!TF.w){TF.next-=dt;if(TF.next<=0){if(!thiefSteal())TF.next=6}return}
  const w=TF.w,it=TF.it,s=thiefSee(w);TF.t+=dt;
  if(s.seen)TF.shown=true;else TF.react=false;
  // 還沒被觀眾看到之前，每 18 秒把他的目的地設在鏡頭前方可見的地板上，提高被看到的機率
  if(!TF.shown&&w.mode==='walk'&&TF.t>=(TF.nt||0)){TF.nt=TF.t+18;const dx=ctl.target.x-cam.position.x,dz=ctl.target.z-cam.position.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,L=(Math.random()-.5)*5,f=Math.min(d*.7,d-1);
    let x=cam.position.x+ux*f-uz*L,z=cam.position.z+uz*f+ux*L;x=wClamp(x,-WLIM,WLIM);z=wClamp(z,-WLIM,WLIM);
    if(Math.abs(x)<WAR+.8&&Math.abs(z)<WAR+.8){if(Math.abs(x)>Math.abs(z))x=Math.sign(x||1)*(WAR+.8);else z=Math.sign(z||1)*(WAR+.8)}
    w.tx=x;w.tz=z;w.push=false;w.faceCab=false;w.stk=0}
  // 被盯著看（鏡頭正對他一陣子）：停下、轉向觀眾，把頭舉高讓你看清楚
  if(s.center){TF.c+=dt;if(TF.c>1.1&&!TF.react&&w.mode==='walk'){TF.react=true;w.mode='stare';w.t=3.6;w.push=false;w.faceCab=false;w.bad=0;wSetFace(w,'')}}else TF.c=0;
  if(!window.__thiefHold&&!s.seen&&!it.seen&&(TF.shown||TF.t>150))thiefReturn()}
window.__thief=f=>f===0?thiefReturn():thiefSteal(true);window.__TF=TF;window.__thiefInfo=()=>({on:!!TF.w,shown:TF.shown,t:TF.t,next:TF.next});
function startCollapse(){wibReset();
  if(CR.on)return;CR.on=true;CR.t=0;thiefReturn();
  Object.keys(FX).forEach(k=>{if(/^next/.test(k))FX[k]=1e9});
  items.forEach(it=>{if(it.headOff)return;const v=new T.Vector3();it.holder.getWorldPosition(v);crCollect(it.spin,v.y+.02,v.x,v.z,Math.random()*2.3)});
  if(WK&&WK.list){WK.ready=false;WK.list.forEach(w=>{const v=new T.Vector3();w.holder.getWorldPosition(v);crCollect(w.root,0,v.x,v.z,Math.random()*2.3);if(w.glow)w.glow.visible=false});if(WK.seventh)WK.seventh.holder.visible=false;if(WK.lamp)WK.lamp.intensity=0;const b=WK.bub;if(b)b.style.display='none'}
  const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;z-index:30;pointer-events:none;overflow:hidden;opacity:0';
  f.innerHTML='<div class="crs" style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px);mix-blend-mode:multiply"></div><div class="crb"></div>';
  document.body.appendChild(f);CR.fx=f;
}
function crUpdate(dt){
  CR.t+=dt;CR.th=(CR.th||0)-dt;const t=CR.t,cv=renderer.domElement;let dk=1;
  // 零件：先抖一下，再掉落、彈跳、停住
  CR.pieces.forEach(p=>{
    if(p.rest)return;const m=p.m;
    if(!p.go){if(t<p.d-.45)return;if(t<p.d){m.position.set(p.bx+(Math.random()-.5)*.03,p.by+(Math.random()-.5)*.03,p.bz+(Math.random()-.5)*.03);return}p.go=true}
    p.vy-=14*dt;m.position.x+=p.vx*dt;m.position.y+=p.vy*dt;m.position.z+=p.vz*dt;m.rotation.x+=p.wx*dt;m.rotation.y+=p.wy*dt;m.rotation.z+=p.wz*dt;
    if(m.position.y<=p.fy+p.r){m.position.y=p.fy+p.r;p.vy=-p.vy*.32;p.vx*=.55;p.vz*=.55;p.wx*=.5;p.wy*=.5;p.wz*=.5;if(Math.abs(p.vy)>.7&&CR.th<=0){CR.th=.07;window.__sfx&&window.__sfx("thud",Math.min(.5,Math.abs(p.vy)/5))}p.bn++;if(p.bn>3||Math.abs(p.vy)<.5){p.rest=true}}
  });
  // 畫面故障：由輕到重
  const fx=CR.fx,bars=fx&&fx.querySelector('.crb');
  const glitch=(lv)=>{
    const R=Math.random;cv.style.transform='translate('+((R()-.5)*30*lv).toFixed(1)+'px,'+((R()-.5)*10*lv).toFixed(1)+'px) skewX('+((R()-.5)*8*lv).toFixed(1)+'deg)';
    const a=(4+R()*14)*lv;cv.style.filter='drop-shadow('+a.toFixed(1)+'px 0 rgba(255,0,60,.85)) drop-shadow('+(-a).toFixed(1)+'px 0 rgba(0,220,255,.85))'+(R()<.18*lv?' invert(1)':'')+(R()<.25*lv?' hue-rotate('+((R()*360)|0)+'deg) contrast(1.6)':'');
    if(bars){let h='';const n=(2+R()*5*lv)|0;for(let i=0;i<n;i++){const c=['#ff2d55','#00e5ff','#fff','#111','#7cff00'][(R()*5)|0];h+='<i style="position:absolute;left:'+((R()*40-10)|0)+'%;width:'+((40+R()*70)|0)+'%;top:'+((R()*100)|0)+'%;height:'+((2+R()*22*lv)|0)+'px;background:'+c+';opacity:'+(.25+R()*.55).toFixed(2)+'"></i>'}bars.innerHTML=h}
  };
  if(t>1.2&&t<3.4){if(fx)fx.style.opacity=Math.min(1,(t-1.2)/1.2)*.6;if(t>CR.nextG){CR.nextG=t+.35+Math.random()*.7;glitch(.4);dk=Math.random()<.4?.25:1;window.__crackle&&window.__crackle()}else if(t>CR.nextG-.25&&t<CR.nextG){cv.style.transform='';cv.style.filter='';if(bars)bars.innerHTML=''}}
  else if(t>=3.4&&t<6.3){if(t>5.2&&!CR.dis){CR.dis=1;window.__dissolve&&window.__dissolve(6)}if(fx)fx.style.opacity=1;glitch(1);dk=Math.random()<.5?.04:Math.random()<.5?1:.4;if(t>CR.nextG){CR.nextG=t+.3+Math.random()*.3;window.__crackle&&window.__crackle();if(Math.random()<.5)window.__sfx&&window.__sfx('brown')}}
  else if(t>=6.3){   // 像舊電視關機：縮成一條線，再縮成一個點，最後全黑
    if(!CR.po){CR.po=1;window.__sfx&&window.__sfx('poweroff');if(!CR.dis){CR.dis=1;window.__dissolve&&window.__dissolve(5)}}
    if(bars)bars.innerHTML='';cv.style.filter='brightness(2.2)';wrap.style.background='#000';
    const k=Math.min(1,(t-6.3)/.55);
    if(k<.55){const q=k/.55;cv.style.transform='scale(1,'+(1-.985*q*q).toFixed(4)+')'}
    else{const q=(k-.55)/.45;cv.style.transform='scale('+(1-q).toFixed(3)+',.015)';cv.style.filter='brightness(3)'}
    dk=1;if(k>=1&&!CR.blk){CR.blk=1;cv.style.visibility='hidden';if(fx)fx.remove();CR.fx=null;const k2=document.createElement('div');k2.style.cssText='position:fixed;inset:0;z-index:60;background:#000';document.body.appendChild(k2)}
    if(t>11.4&&!CR.sent){CR.sent=true;window.__dexCrash&&window.__dexCrash();   /* 就算沒拍到畫面，崩解也一定要記下來 */try{parent!==window&&parent.postMessage({mf:'exh-crashed'},'*')}catch(e){}}
  }
  return dk;
}
window.__collapse=startCollapse;window.__crStep=(n,dt)=>{for(let i=0;i<n;i++)crUpdate(dt)};window.__crInfo=()=>{const P=CR.pieces;return {n:P.length,rest:P.filter(p=>p.rest).length,hover:P.filter(p=>p.go&&p.m.position.y>p.fy+p.r+.5).length,maxAbove:Math.max(...P.map(p=>p.m.position.y-p.fy-p.r))}};
addEventListener('message',e=>{if(e.data&&e.data.mf==='exh-collapse')startCollapse()});
{let lastA=0;const act=()=>{const n=performance.now();if(n-lastA<800)return;lastA=n;try{parent!==window&&parent.postMessage({mf:'exh-act'},'*')}catch(e){}};
 ['pointermove','pointerdown','keydown','wheel','touchstart'].forEach(ev=>addEventListener(ev,act,{passive:true,capture:true}))}
function loop(fdt){if(!ONCE)requestAnimationFrame(()=>loop());const dt=ONCE?fdt:Math.min(clock.getDelta(),.05);
  if(WK.ready&&!window.__pause)wUpdate(dt);
  if(WK.ready&&!window.__pause)thiefUpdate(dt);
  if(tween){tween.t=Math.min(1,tween.t+dt*1.7);const k=1-Math.pow(1-tween.t,3);cam.position.lerpVectors(tween.p0,tween.p1,k);ctl.target.lerpVectors(tween.t0,tween.t1,k);if(tween.t>=1)tween=null}
  if(!ctl.autoRotate&&!focus&&!tween){idleT+=dt;if(idleT>2)ctl.autoRotate=true}
  if(hover&&hover.face!==facing()){hover=null;tip.style.opacity=0;renderer.domElement.style.cursor='grab'}
  items.forEach(it=>{const on=it===hover||it===focus;it.speed+=((on?1.4:0)-it.speed)*Math.min(1,dt*6);it.spin.rotation.y+=it.speed*dt*1.6;
    const sv=seenInfo(it);it.seen=sv.seen;if(on)it.rec=true;
    if(it.odd){if(it.seen){it.oddT+=dt;if(it.oddT>4)it.odd=false}else it.oddT=0;it.hold=it.odd?5:0}else it.hold=Math.max(0,(it.hold||0)-dt);
    if(!on&&Math.abs(it.speed)<.02&&it.hold<=0){const lp=it.holder.worldToLocal(cam.position.clone());const tg=Math.max(-1.15,Math.min(1.15,Math.atan2(lp.x,lp.z)));const d=((it.spin.rotation.y-tg+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;it.spin.rotation.y-=d*Math.min(1,dt*1.3);if(Math.abs(d)<.05)it.rec=false}
    if(it.hp&&!it.headOff){if(sv.center)it.stare+=dt;else it.stare=Math.max(0,it.stare-dt*2);const k=Math.max(0,Math.min(1,(it.stare-7)/14));const tz=it.tiltDir*k*.8;it.hp.rotation.z+=(tz-it.hp.rotation.z)*Math.min(1,dt*1.5)}
    {const lp=it.holder.worldToLocal(cam.position.clone()),pt=Math.atan2(lp.y-1.25,Math.hypot(lp.x,lp.z));
      if(it.headOff){}else if(it.hp){const tg=-Math.max(-.6,Math.min(.6,pt*1.0));it.hp.rotation.x+=(tg-it.hp.rotation.x)*Math.min(1,dt*3)}
      else{const tg=-Math.max(-.14,Math.min(.14,pt*.35));it.spin.rotation.x+=(tg-it.spin.rotation.x)*Math.min(1,dt*3)}}
    it.ring.material.color.setHex(it.accent).multiplyScalar(on?1.5:.85)});
  let dk=fxUpdate(dt,performance.now()/1000+(ONCE?(window.__tt=(window.__tt||0)+dt):0));if(CR.on)dk=Math.min(dk,crUpdate(dt));WK.dk=dk;
  clk+=dt;if(clk>.12){clk=0;if(Math.random()<.12){const p=panels[(Math.random()*panels.length)|0];p.t=.3+Math.random()*.9}if(Math.random()<.03){dip=.5;window.__crackle&&window.__crackle()}}
  panels.forEach(p=>{if(dk<.6)p.m.color.setHex(0x0b0b0a);else if(p.dead)p.m.color.setHex(0x0b0b0a);else if(p.t>0){p.t-=dt;p.m.color.setHex(Math.random()<.5?0x8c8c80:0xfffff0)}else p.m.color.setHex(0xfffff0)});plights.forEach(p=>p.intensity=.45*dk);leds.forEach(l=>l.material.color.setHex(dk<.6?0x111111:0xfff6e0));sun.intensity=.6*dk;{const bc=.03+.97*dk;scene.background.setRGB(.969*bc,.965*bc,.925*bc);scene.fog.color.copy(scene.background)}
  sunA+=dt*.04;sun.position.set(Math.cos(sunA)*14,20+Math.sin(sunA*.7)*2.5,Math.sin(sunA)*14);
  dip=Math.max(0,dip-dt);hemi.intensity=.8*dk*(1-(dip>0?(Math.random()<.5?.3:.04):0));
  {const dr=Math.min(1,FX.elapsed/200);scene.fog.far=78-26*dr;scene.fog.near=16-5*dr;const fxEl=document.getElementById('fx');if(fxEl)fxEl.style.setProperty('--vg',(dr*.9+(dk<.9?.35:0)).toFixed(3));window.__dread=dr;
   const sh=FX.shake;renderer.domElement.style.transform=sh?'translate('+((Math.random()-.5)*3.2*sh).toFixed(1)+'px,'+((Math.random()-.5)*3.2*sh).toFixed(1)+'px)':''}
  if(!window.__pause){ctl.update();{const t=ctl.target,r=Math.hypot(t.x,t.z);if(r>12){const k=12/r;cam.position.x-=t.x*(1-k);cam.position.z-=t.z*(1-k);t.x*=k;t.z*=k}const ny=Math.max(0,Math.min(9,t.y));cam.position.y+=ny-t.y;t.y=ny}renderer.render(scene,cam);
    /* 崩解：零件散落、燈還亮著的那一刻拍下隱藏紀錄（要緊接在 render 之後取畫布） */
    if(CR.on&&!CR.shot&&CR.t>2.6&&CR.t<6&&dk>.9&&window.__dexCrash){CR.shot=1;try{const cv=renderer.domElement,s=Math.min(cv.width,cv.height),c=document.createElement('canvas');c.width=c.height=300;c.getContext('2d').drawImage(cv,(cv.width-s)/2,(cv.height-s)/2,s,s,0,0,300,300);window.__dexCrash(c.toDataURL('image/jpeg',.82))}catch(e){window.__dexCrash(null)}}}}
new IntersectionObserver(es=>{const v=es[0].isIntersecting;window.__pause=!v;if(window.__audioVis)window.__audioVis(v)}).observe(document.getElementById('stage'));
loop(0);
window.__items=items;window.__ready=true;
})();

;(function(){
let ctx=null,master,rev,send,dryBus,hum,started=false,on=true,ana;const oscs=[];
const btn=document.getElementById('snd');
const setLab=()=>{if(btn){const o=started&&on;btn.classList.toggle('off',!o);btn.setAttribute('aria-label',o?'聲音開':'聲音關')}};
function nb(sec){const n=ctx.sampleRate*sec,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
function ir(sec){const n=ctx.sampleRate*sec,b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n;lp+=((Math.random()*2-1)-lp)*(.3*(1-t)+.035);d[i]=lp*Math.pow(1-t,2.4)*3.2}}return b}
function out(node,wet){node.connect(dryBus);const w=ctx.createGain();w.gain.value=wet;node.connect(w);w.connect(send)}
function pan(v){if(!ctx.createStereoPanner)return null;const p=ctx.createStereoPanner();p.pan.value=v;return p}
function start(){
  if(started)return;started=true;
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  {const co=ctx.createOscillator.bind(ctx);ctx.createOscillator=()=>{const o=co();oscs.push(o);return o}}   // 記下常駐的持續音，當機時讓它們一起往下掉
  master=ctx.createGain();master.gain.value=0;ana=ctx.createAnalyser();master.connect(ana);ana.connect(ctx.destination);
  const comp=ctx.createDynamicsCompressor();comp.connect(master);
  dryBus=ctx.createGain();dryBus.gain.value=.5;dryBus.connect(comp);
  rev=ctx.createConvolver();rev.buffer=ir(7);const rg=ctx.createGain();rg.gain.value=1;rev.connect(rg);rg.connect(comp);
  send=ctx.createGain();send.connect(rev);
  // 低頻鼓動：兩支微失諧的鋸齒波 + 低音
  const dg=ctx.createGain();dg.gain.value=.2;const dl=ctx.createBiquadFilter();dl.type='lowpass';dl.frequency.value=150;dl.connect(dg);out(dg,.5);
  [[55,'sawtooth',.3],[55.4,'sawtooth',.3],[82.4,'sine',.4]].forEach(([f,t,v])=>{const o=ctx.createOscillator();o.type=t;o.frequency.value=f;const g=ctx.createGain();g.gain.value=v;o.connect(g);g.connect(dl);o.start()});
  const l1=ctx.createOscillator();l1.frequency.value=.06;const l1g=ctx.createGain();l1g.gain.value=.07;l1.connect(l1g);l1g.connect(dg.gain);l1.start();
  // 不協和的長音（小二度），緩慢起伏
  const pg=ctx.createGain();pg.gain.value=.035;const pl=ctx.createBiquadFilter();pl.type='lowpass';pl.frequency.value=700;pl.connect(pg);out(pg,.9);
  [220,233.1,329.6].forEach((f,i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;const g=ctx.createGain();g.gain.value=.3;o.connect(g);g.connect(pl);o.start();
    const lf=ctx.createOscillator();lf.frequency.value=.03+i*.021;const lgn=ctx.createGain();lgn.gain.value=.25;lf.connect(lgn);lgn.connect(g.gain);lf.start()});
  // 日光燈嗡嗡聲 + 細微嘶聲
  hum=ctx.createGain();hum.gain.value=.016;out(hum,.12);
  [120,240,360,480].forEach((f,i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;const g=ctx.createGain();g.gain.value=1/(i+1);o.connect(g);g.connect(hum);o.start()});
  const hs=ctx.createBufferSource();hs.buffer=nb(2);hs.loop=true;const hb=ctx.createBiquadFilter();hb.type='bandpass';hb.frequency.value=7000;hb.Q.value=.7;const hsg=ctx.createGain();hsg.gain.value=.005;hs.connect(hb);hb.connect(hsg);out(hsg,.3);hs.start();
  ctx.createOscillator=ctx.__proto__.createOscillator;   // 之後的音效不再記錄
  master.gain.linearRampToValueAtTime(on?.5:0,ctx.currentTime+5);
  setLab();setTimeout(ev,5000);
}
const rnd=(a,b)=>a+Math.random()*(b-a);
function ev(){
  if(!ctx)return;const t=ctx.currentTime+.05,r=Math.random();const P=pan(rnd(-.9,.9));
  const tail=n=>{if(P){n.connect(P);return P}return n};
  if(r<.17){ // 遠處悶響
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(rnd(62,80),t);o.frequency.exponentialRampToValueAtTime(30,t+.7);
    const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+1.4);
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=220;o.connect(lp);lp.connect(g);out(tail(g),1.1);o.start(t);o.stop(t+1.6);
  }else if(r<.34){ // 遠處腳步聲：由遠而近或由近而遠，間隔不太規律
    const n=5+((Math.random()*5)|0),dir=Math.random()<.5?-1:1,p0=rnd(-.8,.8);let tt=t;
    for(let k=0;k<n;k++){const P2=pan(Math.max(-1,Math.min(1,p0+dir*k*.06)));const vol=.22*(1-k/(n+2));
      const s=ctx.createBufferSource();s.buffer=nb(.25);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=rnd(180,300);const g=ctx.createGain();g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(vol,tt+.01);g.gain.exponentialRampToValueAtTime(.001,tt+.22);
      s.connect(lp);lp.connect(g);let nd=g;if(P2){g.connect(P2);nd=P2}out(nd,1.3);s.start(tt);s.stop(tt+.25);
      const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(95,tt);o.frequency.exponentialRampToValueAtTime(45,tt+.18);const og=ctx.createGain();og.gain.setValueAtTime(vol*1.4,tt);og.gain.exponentialRampToValueAtTime(.001,tt+.25);o.connect(og);let n2=og;if(P2){og.connect(P2);n2=P2}out(n2,1.1);o.start(tt);o.stop(tt+.3);
      tt+=rnd(.5,.8)+(k%3===2?rnd(.2,.5):0)}
  }else if(r<.5){ // 聽不清楚的低語
    const s=ctx.createBufferSource();s.buffer=nb(3);const f1=ctx.createBiquadFilter(),f2=ctx.createBiquadFilter();f1.type=f2.type='bandpass';f1.Q.value=f2.Q.value=5;
    f1.frequency.setValueAtTime(rnd(380,560),t);f1.frequency.linearRampToValueAtTime(rnd(300,700),t+2.4);f2.frequency.setValueAtTime(rnd(1500,2100),t);f2.frequency.linearRampToValueAtTime(rnd(1200,2400),t+2.4);
    const g=ctx.createGain();g.gain.value=0;for(let k=0;k<9;k++){const a=t+k*.27+Math.random()*.08;g.gain.setTargetAtTime(rnd(.05,.1),a,.03);g.gain.setTargetAtTime(0,a+.12+Math.random()*.08,.05)}
    s.connect(f1);s.connect(f2);f1.connect(g);f2.connect(g);const W=pan(rnd(-1,1));let nd=g;if(W){g.connect(W);nd=W}out(nd,1.5);s.start(t);s.stop(t+3);
  }else if(r<.58){ // 很細的高音，像有人在遠處拉著不該有的聲音
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(rnd(1500,2400),t);o.frequency.linearRampToValueAtTime(o.frequency.value*rnd(.94,1.05),t+4);
    const vb=ctx.createOscillator();vb.frequency.value=5.5;const vg=ctx.createGain();vg.gain.value=9;vb.connect(vg);vg.connect(o.frequency);
    const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+1.6);g.gain.linearRampToValueAtTime(0,t+4.2);o.connect(g);out(tail(g),1.3);o.start(t);vb.start(t);o.stop(t+4.4);vb.stop(t+4.4);
  }else if(r<.78){ // 遠處金屬輕敲
    const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+2.2);
    const base=rnd(700,1300);[1,1.51,2.33,3.1].forEach((m,i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=base*m;const og=ctx.createGain();og.gain.value=1/(i+1.4);o.connect(og);og.connect(g);o.start(t);o.stop(t+2.4)});
    out(tail(g),1.2);
  }else{ // 像有人呼出一口氣的氣流聲
    const s=ctx.createBufferSource();s.buffer=nb(4);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(rnd(300,500),t);bp.frequency.linearRampToValueAtTime(rnd(700,1000),t+3.2);
    const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+1.4);g.gain.linearRampToValueAtTime(0,t+3.4);s.connect(bp);bp.connect(g);out(tail(g),.9);s.start(t);s.stop(t+4);
  }
  setTimeout(ev,rnd(9000,22000)*(1-.5*(window.__dread||0)));
}
// 日光燈閃爍時的電流聲
window.__crackle=function(){if(!ctx||!on)return;const t=ctx.currentTime,s=ctx.createBufferSource();s.buffer=nb(.2);const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=2500;const g=ctx.createGain();g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);s.connect(hp);hp.connect(g);out(g,.25);s.start(t);s.stop(t+.2);
  hum.gain.cancelScheduledValues(t);hum.gain.setValueAtTime(.002,t);hum.gain.linearRampToValueAtTime(.016,t+.5)};
// 事件音效：熄燈、燈亮、眼睛變黑、燈光抖動、銘牌變異
window.__sfx=function(name,vv){if(!ctx||!on)return;const t=ctx.currentTime+.02;
  if(name==='peek'||name==='peekout'){ // 從邊緣衝進來／縮回去：由外往內（或反向）的氣流、衣料摩擦、落點的悶響，之後是呼吸
    const side=(vv&&vv.side)||0,mode=(vv&&vv.mode)||'bottom',inn=name==='peek',pn=mode==='bottom'?side*.25:side*.9;
    const s=ctx.createBufferSource();s.buffer=nb(.6);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=.8;
    bp.frequency.setValueAtTime(inn?350:1900,t);bp.frequency.exponentialRampToValueAtTime(inn?2000:300,t+(inn?.22:.26));
    const ng=ctx.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(inn?.28:.2,t+(inn?.12:.05));ng.gain.linearRampToValueAtTime(0,t+.38);
    const P=pan(inn?pn:0);if(P&&inn){P.pan.setValueAtTime(pn,t);P.pan.linearRampToValueAtTime(pn*.15,t+.2)}else if(P){P.pan.setValueAtTime(0,t);P.pan.linearRampToValueAtTime(pn,t+.26)}
    s.connect(bp);bp.connect(ng);let nd=ng;if(P){ng.connect(P);nd=P}out(nd,.35);s.start(t);s.stop(t+.6);
    if(inn){const t2=t+.17; // 到位的重擊
      const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(92,t2);o.frequency.exponentialRampToValueAtTime(34,t2+.5);const g=ctx.createGain();g.gain.setValueAtTime(0,t2);g.gain.linearRampToValueAtTime(.7,t2+.012);g.gain.exponentialRampToValueAtTime(.001,t2+.9);o.connect(g);out(g,.55);o.start(t2);o.stop(t2+1);
      const c=ctx.createBufferSource();c.buffer=nb(.2);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1200;const cg=ctx.createGain();cg.gain.setValueAtTime(.22,t2);cg.gain.exponentialRampToValueAtTime(.001,t2+.15);c.connect(lp);lp.connect(cg);out(cg,.3);c.start(t2);c.stop(t2+.2);
      const so=ctx.createOscillator();so.type='sawtooth';so.frequency.setValueAtTime(311,t2);so.frequency.linearRampToValueAtTime(294,t2+1.4);const sf=ctx.createBiquadFilter();sf.type='lowpass';sf.frequency.value=900;const sg=ctx.createGain();sg.gain.setValueAtTime(0,t2);sg.gain.linearRampToValueAtTime(.045,t2+.05);sg.gain.linearRampToValueAtTime(0,t2+1.5);so.connect(sf);sf.connect(sg);out(sg,.7);so.start(t2);so.stop(t2+1.6);
      for(let k=0;k<2;k++){const tt=t2+.9+k*1.7;const b=ctx.createBufferSource();b.buffer=nb(1.4);const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=1.2;const bg=ctx.createGain();bg.gain.setValueAtTime(0,tt);bg.gain.linearRampToValueAtTime(.07,tt+.5);bg.gain.linearRampToValueAtTime(0,tt+1.3);b.connect(f);f.connect(bg);out(bg,.5);b.start(tt);b.stop(tt+1.4)}}
  }else if(name==='snap'){ // 頭鬆脫前的一聲乾裂聲
    const s=ctx.createBufferSource();s.buffer=nb(.12);const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=1400;const g=ctx.createGain();g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);s.connect(hp);hp.connect(g);out(g,.5);s.start(t);s.stop(t+.12)
  }else if(name==='thud'){ // 頭落地彈跳，力道越大聲音越響越低
    const v=Math.max(.15,Math.min(1,vv||.5));const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(190-90*v,t);o.frequency.exponentialRampToValueAtTime(70,t+.22);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55*v,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g);out(g,.35+.4*v);o.start(t);o.stop(t+.4);
    const s=ctx.createBufferSource();s.buffer=nb(.1);const lp=ctx.createBiquadFilter();lp.type='bandpass';lp.frequency.value=900;lp.Q.value=.8;const ng=ctx.createGain();ng.gain.setValueAtTime(.18*v,t);ng.gain.exponentialRampToValueAtTime(.001,t+.07);s.connect(lp);lp.connect(ng);out(ng,.3);s.start(t);s.stop(t+.1)
  }else if(name==='dark'){ // 熄燈前的低頻上升
    const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(38,t);o.frequency.exponentialRampToValueAtTime(110,t+1.4);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(120,t);lp.frequency.exponentialRampToValueAtTime(900,t+1.4);
    const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+1.2);g.gain.linearRampToValueAtTime(0,t+1.6);o.connect(lp);lp.connect(g);out(g,.9);o.start(t);o.stop(t+1.7)
  }else if(name==='lights'){ // 燈重新亮起時一聲沉悶的重擊
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(26,t+1.1);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.8,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+1.6);o.connect(g);out(g,1.2);o.start(t);o.stop(t+1.8);
    const s=ctx.createBufferSource();s.buffer=nb(.5);const bp=ctx.createBiquadFilter();bp.type='lowpass';bp.frequency.value=500;const ng=ctx.createGain();ng.gain.setValueAtTime(.3,t);ng.gain.exponentialRampToValueAtTime(.001,t+.4);s.connect(bp);bp.connect(ng);out(ng,1);s.start(t);s.stop(t+.5)
  }else if(name==='eye'){ // 心跳＋下滑的細音
    for(let k=0;k<6;k++)[0,.2].forEach((d,j)=>{const tt=t+k*.9+d;const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(j?58:70,tt);o.frequency.exponentialRampToValueAtTime(34,tt+.16);const g=ctx.createGain();g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(j?.32:.45,tt+.012);g.gain.exponentialRampToValueAtTime(.001,tt+.2);o.connect(g);out(g,.5);o.start(tt);o.stop(tt+.25)});
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(1100,t);o.frequency.exponentialRampToValueAtTime(260,t+3);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.03,t+.4);g.gain.linearRampToValueAtTime(0,t+3.2);o.connect(g);out(g,1);o.start(t);o.stop(t+3.3)
  }else if(name==='brown'){ // 電流不穩的啪啪聲
    for(let k=0;k<7;k++){const tt=t+k*.3+Math.random()*.12;const s=ctx.createBufferSource();s.buffer=nb(.12);const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=1800;const g=ctx.createGain();g.gain.setValueAtTime(.14,tt);g.gain.exponentialRampToValueAtTime(.001,tt+.1);s.connect(hp);hp.connect(g);out(g,.3);s.start(tt);s.stop(tt+.12)}
    const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(100,t);o.frequency.linearRampToValueAtTime(60,t+2.2);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07,t+.3);g.gain.linearRampToValueAtTime(0,t+2.4);o.connect(lp);lp.connect(g);out(g,.6);o.start(t);o.stop(t+2.5)
  }else if(name==='poweroff'){ // 螢幕關機：高頻細鳴往下滑、一聲沉下去的低音，都帶很長的殘響
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(5200,t);o.frequency.exponentialRampToValueAtTime(140,t+.55);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);out(g,1.6);o.start(t);o.stop(t+.8);
    const b=ctx.createOscillator();b.type='sine';b.frequency.setValueAtTime(90,t);b.frequency.exponentialRampToValueAtTime(24,t+1.6);const bg=ctx.createGain();bg.gain.setValueAtTime(0,t);bg.gain.linearRampToValueAtTime(.55,t+.04);bg.gain.exponentialRampToValueAtTime(.001,t+2.4);b.connect(bg);out(bg,1.8);b.start(t);b.stop(t+2.5)
  }else if(name==='plate'){ // 低低的一聲敲擊
    const o=ctx.createOscillator();o.type='triangle';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(60,t+.4);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g);out(g,1);o.start(t);o.stop(t+1)
  }};

// 當機收尾：聲音不要硬切，而是「散開」——持續音往下掉並彼此失諧、乾聲退掉只剩越來越大的殘響、一股寬廣的氣流掃過左右，最後才緩緩收成靜音
window.__dissolve=function(sec){
  if(!ctx||!on)return;const t=ctx.currentTime+.02;
  oscs.forEach((o,i)=>{try{const f=o.frequency.value;if(f<20)return;o.frequency.cancelScheduledValues(t);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(i%2?.38:.6)*(.9+Math.random()*.2),t+sec)}catch(e){}});
  dryBus.gain.cancelScheduledValues(t);dryBus.gain.setValueAtTime(dryBus.gain.value,t);dryBus.gain.linearRampToValueAtTime(0,t+sec*.55);
  send.gain.cancelScheduledValues(t);send.gain.setValueAtTime(send.gain.value,t);send.gain.linearRampToValueAtTime(3,t+sec*.5);
  master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(master.gain.value,t+sec*.5);master.gain.linearRampToValueAtTime(0,t+sec);
  // 往下滑的寬廣和聲（只走殘響，沒有乾聲）
  [[880,.045],[659,.04],[523,.035]].forEach(([f,v],i)=>{const o=ctx.createOscillator();o.type=i?'sine':'triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.07,t+sec);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.8);g.gain.linearRampToValueAtTime(0,t+sec*.9);const P=pan(i-1);o.connect(g);let nd=g;if(P){g.connect(P);nd=P}nd.connect(send);o.start(t);o.stop(t+sec+.1)});
  // 氣流：頻率由亮到暗，聲像緩慢由一側掃到另一側（空間往兩邊散開）
  const s=ctx.createBufferSource();s.buffer=nb(sec+.5);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=.7;bp.frequency.setValueAtTime(4200,t);bp.frequency.exponentialRampToValueAtTime(220,t+sec);
  const ng=ctx.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.16,t+1.2);ng.gain.linearRampToValueAtTime(0,t+sec*.95);const Pn=pan(-1);if(Pn){Pn.pan.setValueAtTime(-1,t);Pn.pan.linearRampToValueAtTime(1,t+sec*.8)}
  s.connect(bp);bp.connect(ng);let nd=ng;if(Pn){ng.connect(Pn);nd=Pn}nd.connect(send);s.start(t);s.stop(t+sec+.4);
};
window.__audioStart=start;window.__audioVis=v=>{if(!ctx)return;v?ctx.resume():ctx.suspend()};
window.__level=()=>{if(!ana)return -1;const d=new Float32Array(ana.fftSize);ana.getFloatTimeDomainData(d);let s=0;for(const v of d)s+=v*v;return Math.sqrt(s/d.length)};
window.__audioState=()=>ctx&&ctx.state;
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#snd'))return;start()},{once:false});
if(btn)btn.addEventListener('click',()=>{if(!started){start();return}on=!on;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(on?.5:0,ctx.currentTime,.4);setLab()});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});
setLab();
})();
