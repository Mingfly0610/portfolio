(function(){
const T=THREE, D=Math.PI/180;
const wrap=document.getElementById('stage'), tip=document.getElementById('tip');
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(wrap.clientWidth,wrap.clientHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.VSMShadowMap; wrap.appendChild(renderer.domElement);
const scene=new T.Scene(); scene.background=new T.Color(0xf7f6ec); scene.fog=new T.Fog(0xf7f6ec,16,78);
const cam=new T.PerspectiveCamera(36,wrap.clientWidth/wrap.clientHeight,.1,150);
const ctl=new T.OrbitControls(cam,renderer.domElement); ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.enablePan=true; ctl.screenSpacePanning=true; ctl.panSpeed=.9; ctl.mouseButtons={LEFT:T.MOUSE.ROTATE,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.PAN};
ctl.minDistance=7; ctl.maxDistance=44; ctl.minPolarAngle=55*D; ctl.maxPolarAngle=92*D; ctl.autoRotate=true; ctl.autoRotateSpeed=.7;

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
const sun=new T.DirectionalLight(0xfffbe6,.6); sun.position.set(9,22,12); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);sun.shadow.blurSamples=22;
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
function mir(w,h,x,y,z,ry,parent){const m=new T.Reflector(new T.PlaneBufferGeometry(w,h),{textureWidth:/lo=1/.test(location.search)?160:768,textureHeight:/lo=1/.test(location.search)?160:768,color:0xd5dbe6,clipBias:.003});m.position.set(x,y,z);m.rotation.y=ry;(parent||pillar).add(m);mirrors.push(m);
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
// 面 3：帽子（上排男、下排女）
[[false,1,'男'],[true,0,'女']].forEach(([girl,tier,s])=>{for(let k=0;k<4;k++)place(mk(girl,{hair:0,hat:k,outfit:0,color:k+(girl?4:0),pants:k}),3,tier,sx4(k),{label:HAT[k],sub:'求職島・'+s,accent:JI,fixed:JS})});


/* ---------- 怪事（低頻率，不看它才會發生）---------- */
const FX={nextMirror:16,nextDark:50,nextEye:55,nextPlate:35,nextVanish:60,nextBrown:22,peek:null,nextDrop:70,drop:null,mirror:null,darkT:-1,darkSwap:false,eye:null,ghost:null,plate:null,vanish:null,brownT:-1,elapsed:0,shake:0};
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
/* 消失的公仔偶爾（不是每次）會突然探出頭，貼近鏡頭盯著觀眾 */
function startPeek(it,df){const hp=it.hp,obj=it.spin.children[0];if(!hp||!obj||!it.holder.parent)return false;
  it.holder.updateMatrixWorld(true);hp.updateMatrixWorld(true);
  const bb=new T.Box3().setFromObject(hp),ctr=it.spin.worldToLocal(bb.getCenter(new T.Vector3()));
  const fig=obj.clone(true);fig.position.copy(obj.position).sub(ctr);   // 整個身體：原點放在頭的中心，身體往下垂
  const pk=new T.Group();pk.add(fig);pk.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false}});scene.add(pk);
  const eyes=Math.random()<.6&&faceMat(it),r=Math.random(),dir=df||(r<.4?'up':r<.7?'left':'right');
  FX.peek={it,pk,t:0,dir,off:(Math.random()-.5)*.36,tilt:(Math.random()<.5?-1:1)*(.14+Math.random()*.2),eyes,eyeOn:false,lunged:false};
  window.__sfx&&window.__sfx('peek',dir==='left'?-1:dir==='right'?1:(Math.random()<.5?-.35:.35));return true}
const _pv=new T.Vector3(),_pr=new T.Vector3(),_pu=new T.Vector3();
function peekUpdate(dt){const e=FX.peek;if(!e)return;e.t+=dt;const T_IN=.18,HOLD=4.4,T_OUT=.28,tot=T_IN+HOLD+T_OUT;
  let k;if(e.t<T_IN){const u=e.t/T_IN;k=1-Math.pow(1-u,3)}else if(e.t<T_IN+HOLD)k=1;else k=Math.max(0,1-(e.t-T_IN-HOLD)/T_OUT);
  const vh=2*Math.tan(cam.fov*Math.PI/360),hold=Math.min(1,Math.max(0,(e.t-T_IN)/HOLD));
  let d=2.8-.5*hold;if(e.t>1.9&&e.t<2.5){const u=(e.t-1.9)/.6;d-=.5*Math.sin(Math.min(1,u*1.6)*Math.PI*.5)*(u<1?1:0)}   // 中途突然再靠近一下
  cam.getWorldDirection(_pv);_pr.set(1,0,0).applyQuaternion(cam.quaternion);_pu.set(0,1,0).applyQuaternion(cam.quaternion);
  const vw=vh*d*cam.aspect,vhd=vh*d,sway=Math.sin(e.t*1.6)*.015;let x,y,roll;
  if(e.dir==='up'){x=e.off*vw;y=-vhd*.1-(1-k)*vhd*.95+sway;roll=e.tilt*(.4+.6*hold)}
  else{const sd=e.dir==='left'?-1:1;x=sd*(vw*.5-vw*.2*k+(1-k)*vw*.35);y=e.off*vhd*.8+sway;roll=sd*(Math.PI/2)*.92+e.tilt*.6*(.4+.6*hold)}
  e.pk.position.copy(cam.position).addScaledVector(_pv,d).addScaledVector(_pr,x).addScaledVector(_pu,y);
  e.pk.quaternion.copy(cam.quaternion);e.pk.rotateZ(roll);
  if(e.eyes){const on=e.t>.9&&e.t<T_IN+HOLD-.2&&!(e.t>2.2&&e.t<2.3);if(on!==e.eyeOn){e.eyeOn=on;e.it.fm.map=on?FX.blackTex:e.it.fm.userData.orig}}
  if(!e.lunged&&e.t>1.9){e.lunged=true;window.__sfx&&window.__sfx('lunge',e.dir==='left'?-1:e.dir==='right'?1:0)}
  if(e.t>T_IN+HOLD&&!e.out){e.out=true;window.__sfx&&window.__sfx('swishOut',e.dir==='left'?-1:e.dir==='right'?1:0)}
  if(e.t>tot){if(e.eyes)e.it.fm.map=e.it.fm.userData.orig;scene.remove(e.pk);FX.peek=null}}
function fxUpdate(dt,now){
  fxNow=now;
  // 鏡中異象
  FX.nextMirror-=dt;if(FX.nextMirror<=0&&!FX.mirror){if(startMirror(Math.random()<.55?'ghost':'turn')!==false)FX.nextMirror=22+Math.random()*28;else FX.nextMirror=2}
  if(FX.mirror&&now>FX.mirror.until+1&&!faceObservable(FX.mirror.it.face)){if(FX.mirror.type==='ghost'&&FX.ghost&&FX.ghost.parent)FX.ghost.parent.remove(FX.ghost);FX.mirror=null;FX.ghost=null}
  // 熄燈換位
  FX.nextDark-=dt;if(FX.nextDark<=0&&FX.darkT<0){startDark();FX.nextDark=70+Math.random()*50}
  let dk=1;
  if(FX.darkT>=0){FX.darkT+=dt;const T0=FX.darkT,D=3;
    if(T0<.15)dk=1-T0/.15*.97;else if(T0<D-.5)dk=.03;else if(T0<D)dk=.03+(Math.random()<.5?.5:0);else {dk=1;FX.darkT=-1;window.__sfx&&window.__sfx('lights')}
    if(!FX.darkSwap&&T0>1.3){FX.darkSwap=true;doSwap()}}
  // 眼睛變黑（持續約 5 秒，中間短暫恢復又變黑）
  FX.nextEye-=dt;if(FX.nextEye<=0&&!FX.eye){const it=pickSeenVillager();if(it&&faceMat(it)){FX.eye={it,t:0};window.__sfx&&window.__sfx('eye');FX.nextEye=60+Math.random()*60}else FX.nextEye=6}
  if(FX.eye){const e=FX.eye;e.t+=dt;const blk=e.t<5.2&&!((e.t>.5&&e.t<.64)||(e.t>2.3&&e.t<2.42)||(e.t>3.6&&e.t<3.7));const fm=e.it.fm;if(fm){fm.map=blk?FX.blackTex:fm.userData.orig}if(e.t>5.4){if(fm)fm.map=fm.userData.orig;FX.eye=null}}
  // 銘牌文字變異
  FX.nextPlate-=dt;if(FX.nextPlate<=0&&!FX.plate){const c=items.filter(i=>i.seen);if(c.length){const it=c[(Math.random()*c.length)|0];FX.plate={it,t:0,tex:mkPlateTex(PLATE_TXT[(Math.random()*PLATE_TXT.length)|0])};window.__sfx&&window.__sfx('plate')}FX.nextPlate=40+Math.random()*50}
  if(FX.plate){const e=FX.plate;e.t+=dt;const bad=e.t<3.2&&!((e.t>.8&&e.t<.9)||(e.t>1.7&&e.t<1.78));e.it.pm.material.map=bad?e.tex:e.it.plate;if(e.t>3.3){e.it.pm.material.map=e.it.plate;e.tex.dispose();FX.plate=null}}
  // 公仔不見了：趁你沒看的時候消失一陣子，再悄悄回來
  FX.nextVanish-=dt;if(FX.nextVanish<=0&&!FX.vanish){const c=items.filter(i=>!i.seen&&i.holder.visible);if(c.length){const it=c[(Math.random()*c.length)|0];it.holder.visible=false;FX.vanish={it,t:0,peekAt:it.hp&&Math.random()<.4?10+Math.random()*16:-1}}FX.nextVanish=60+Math.random()*70}
  if(FX.vanish){const e=FX.vanish;e.t+=dt;if(e.peekAt>0&&e.t>e.peekAt&&!FX.peek&&!FX.eye&&FX.darkT<0&&FX.brownT<0&&!FX.drop&&Math.hypot(cam.position.x,cam.position.z)<32){e.peekAt=-1;startPeek(e.it)}
  if(e.t>22&&!e.it.seen&&!FX.peek&&e.peekAt<0||e.t>22&&!e.it.seen&&e.peekAt>0&&e.t>e.peekAt+40){e.it.holder.visible=true;FX.vanish=null}}
  // 燈光忽明忽暗（局部變暗＋抖動）
  FX.nextBrown-=dt;if(FX.nextBrown<=0&&FX.brownT<0&&FX.darkT<0){FX.brownT=0;window.__sfx&&window.__sfx('brown');FX.nextBrown=26+Math.random()*34}
  FX.shake=0;
  if(FX.brownT>=0){FX.brownT+=dt;const b=FX.brownT,D=2.4;if(b<D){const base=.42+(Math.random()<.5?.35:0)*(b<1.6?1:0);dk=Math.min(dk,b<.2?1-b/.2*.58:base);FX.shake=1}else FX.brownT=-1}
  if(FX.eye)FX.shake=Math.max(FX.shake,.5);
  // 頭掉下來
  FX.nextDrop-=dt;if(FX.nextDrop<=0&&!FX.drop){const c=items.filter(i=>i.hp&&!i.headOff&&i.seen&&!(FX.eye&&FX.eye.it===i)&&!(FX.mirror&&FX.mirror.it===i)&&!(FX.vanish&&FX.vanish.it===i));if(c.length)startDrop(c[(Math.random()*c.length)|0]);FX.nextDrop=75+Math.random()*90}
  dropUpdate(dt);peekUpdate(dt);
  FX.elapsed+=dt;  return dk}
window.__fx=(n)=>{if(n==='ghost')startMirror('ghost',1);if(n==='turn')startMirror('turn',1);if(n==='dark')startDark();if(n==='drop'){const it=items.find(i=>i.hp&&i.seen&&!i.headOff);if(it&&!FX.drop)startDrop(it)}if(n==='brown'){FX.brownT=0;window.__sfx&&window.__sfx('brown')}if(n==='plate'){const it=items.find(i=>i.seen)||items[0];FX.plate={it,t:0,tex:mkPlateTex('別回頭')}}if(n==='vanish'){const it=items.find(i=>!i.seen&&i.hp);if(it){it.holder.visible=false;FX.vanish={it,t:0,peekAt:-1}}}if(n.indexOf('peek')===0){const it=items.find(i=>i.hp&&!i.headOff);if(it&&!FX.peek)startPeek(it,n.split(':')[1])}if(n==='eye'){const it=items.find(i=>i.hp);if(it&&faceMat(it))FX.eye={it,t:0}}
  if(n==='tilt'){items.forEach(i=>{if(i.hp)i.stare=30})};if(FX.mirror)FX.mirror.until=1e9};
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
renderer.domElement.addEventListener('dblclick',e=>{if(e.button===0&&!pick(e)){focus=null;window.__all();ctl.autoRotate=false}});
renderer.domElement.addEventListener('wheel',stopAuto,{passive:true});
renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const it=pick(e);
  if(it&&it!==focus){focus=it;flyTo(it)}else if(!it&&focus){focus=null;faceView(it?it.face:curFace)}});
window.__dropInfo=()=>FX.drop?{ph:FX.drop.phase,t:+FX.drop.t.toFixed(2),p:FX.drop.hd.position.toArray().map(v=>+v.toFixed(2)),R:+FX.drop.R.toFixed(2)}:null;
window.__peekOn=()=>!!FX.peek;
window.__tgt=()=>ctl.target.toArray();
const wp=new T.Vector3();
function flyTo(it){it.holder.getWorldPosition(wp);const a=it.face*Math.PI/2,n=new T.Vector3(Math.sin(a),0,Math.cos(a));go(wp.clone().addScaledVector(n,5.2).setY(wp.y+1.2),wp.clone().setY(wp.y+.95))}
function go(p,t){tween={t:0,p0:cam.position.clone(),t0:ctl.target.clone(),p1:p.clone(),t1:t.clone()}}
let curFace=0;
function faceView(f){curFace=f;focus=null;const a=f*Math.PI/2,n=new T.Vector3(Math.sin(a),0,Math.cos(a));go(n.multiplyScalar(21).setY(PL+TH+1.6),new T.Vector3(0,PL+TH,0))}
window.__face=f=>{stopAuto();faceView(f);0};
window.__all=()=>{focus=null;ctl.autoRotate=true;go(new T.Vector3(19,11,27),new T.Vector3(0,PL+TH,0));0};

window.__setView=(p,t)=>{cam.position.set(...p);ctl.target.set(...t);ctl.update()};
window.__focus=i=>{const it=items[i];focus=it;it.holder.getWorldPosition(wp);const a=it.face*Math.PI/2;cam.position.set(wp.x+Math.sin(a)*5.2,wp.y+1.2,wp.z+Math.cos(a)*5.2);ctl.target.set(wp.x,wp.y+.95,wp.z);ctl.update()};
cam.position.set(19,11,27); ctl.target.set(0,PL+TH,0); ctl.update();
addEventListener('resize',()=>{renderer.setSize(wrap.clientWidth,wrap.clientHeight);cam.aspect=wrap.clientWidth/wrap.clientHeight;cam.updateProjectionMatrix()});
const clock=new T.Clock();
const ONCE=/once=1/.test(location.search);window.__step=()=>loop(1/30);window.__sun=a=>{sunA=a};
let clk=0,dip=0,sunA=.9;
function loop(fdt){if(!ONCE)requestAnimationFrame(()=>loop());const dt=ONCE?fdt:Math.min(clock.getDelta(),.05);
  if(tween){tween.t=Math.min(1,tween.t+dt*1.7);const k=1-Math.pow(1-tween.t,3);cam.position.lerpVectors(tween.p0,tween.p1,k);ctl.target.lerpVectors(tween.t0,tween.t1,k);if(tween.t>=1)tween=null}
  if(!ctl.autoRotate&&!focus&&!tween){idleT+=dt;if(idleT>14)ctl.autoRotate=true}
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
  const dk=fxUpdate(dt,performance.now()/1000+(ONCE?(window.__tt=(window.__tt||0)+dt):0));
  clk+=dt;if(clk>.12){clk=0;if(Math.random()<.12){const p=panels[(Math.random()*panels.length)|0];p.t=.3+Math.random()*.9}if(Math.random()<.03){dip=.5;window.__crackle&&window.__crackle()}}
  panels.forEach(p=>{if(dk<.6)p.m.color.setHex(0x0b0b0a);else if(p.dead)p.m.color.setHex(0x0b0b0a);else if(p.t>0){p.t-=dt;p.m.color.setHex(Math.random()<.5?0x8c8c80:0xfffff0)}else p.m.color.setHex(0xfffff0)});plights.forEach(p=>p.intensity=.45*dk);leds.forEach(l=>l.material.color.setHex(dk<.6?0x111111:0xfff6e0));sun.intensity=.6*dk;{const bc=.03+.97*dk;scene.background.setRGB(.969*bc,.965*bc,.925*bc);scene.fog.color.copy(scene.background)}
  sunA+=dt*.04;sun.position.set(Math.cos(sunA)*14,20+Math.sin(sunA*.7)*2.5,Math.sin(sunA)*14);
  dip=Math.max(0,dip-dt);hemi.intensity=.8*dk*(1-(dip>0?(Math.random()<.5?.3:.04):0));
  {const dr=Math.min(1,FX.elapsed/200);scene.fog.far=78-26*dr;scene.fog.near=16-5*dr;const fxEl=document.getElementById('fx');if(fxEl)fxEl.style.setProperty('--vg',(dr*.9+(dk<.9?.35:0)).toFixed(3));window.__dread=dr;
   const sh=FX.shake;renderer.domElement.style.transform=sh?'translate('+((Math.random()-.5)*3.2*sh).toFixed(1)+'px,'+((Math.random()-.5)*3.2*sh).toFixed(1)+'px)':''}
  if(!window.__pause){ctl.update();{const t=ctl.target,r=Math.hypot(t.x,t.z);if(r>12){const k=12/r;cam.position.x-=t.x*(1-k);cam.position.z-=t.z*(1-k);t.x*=k;t.z*=k}const ny=Math.max(0,Math.min(9,t.y));cam.position.y+=ny-t.y;t.y=ny}renderer.render(scene,cam)}}
new IntersectionObserver(es=>{const v=es[0].isIntersecting;window.__pause=!v;if(window.__audioVis)window.__audioVis(v)}).observe(document.getElementById('stage'));
loop(0);
window.__items=items;window.__ready=true;
})();

;(function(){
let ctx=null,master,rev,send,dryBus,hum,started=false,on=true,ana;
const btn=document.getElementById('snd');
const setLab=()=>{if(btn){const o=started&&on;btn.classList.toggle('off',!o);btn.setAttribute('aria-label',o?'聲音開':'聲音關')}};
function nb(sec){const n=ctx.sampleRate*sec,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
function ir(sec){const n=ctx.sampleRate*sec,b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n;lp+=((Math.random()*2-1)-lp)*(.3*(1-t)+.035);d[i]=lp*Math.pow(1-t,2.4)*3.2}}return b}
function out(node,wet){node.connect(dryBus);const w=ctx.createGain();w.gain.value=wet;node.connect(w);w.connect(send)}
function pan(v){if(!ctx.createStereoPanner)return null;const p=ctx.createStereoPanner();p.pan.value=v;return p}
function start(){
  if(started)return;started=true;
  ctx=new (window.AudioContext||window.webkitAudioContext)();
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
  if(name==='peek'){ // 突然從邊緣竄出：快速的揮動聲＋布料摩擦＋靠近的悶響，接著緩慢呼吸
    const pn=Math.max(-1,Math.min(1,vv||0));const PP=ctx.createStereoPanner?ctx.createStereoPanner():null;const hop=n=>{if(PP){PP.pan.value=pn;n.connect(PP);return PP}return n};
    const s=ctx.createBufferSource();s.buffer=nb(.45);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=.8;bp.frequency.setValueAtTime(350,t);bp.frequency.exponentialRampToValueAtTime(2600,t+.17);bp.frequency.exponentialRampToValueAtTime(900,t+.4);
    const ng=ctx.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.34,t+.1);ng.gain.exponentialRampToValueAtTime(.001,t+.42);s.connect(bp);bp.connect(ng);out(hop(ng),.35);s.start(t);s.stop(t+.45);
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(96,t+.1);o.frequency.exponentialRampToValueAtTime(34,t+.7);const g=ctx.createGain();g.gain.setValueAtTime(0,t+.1);g.gain.linearRampToValueAtTime(.7,t+.115);g.gain.exponentialRampToValueAtTime(.001,t+1);o.connect(g);out(g,.6);o.start(t+.1);o.stop(t+1.1);
    const c=ctx.createBufferSource();c.buffer=nb(.6);const hp2=ctx.createBiquadFilter();hp2.type='highpass';hp2.frequency.value=3200;const cg=ctx.createGain();cg.gain.setValueAtTime(0,t+.05);cg.gain.linearRampToValueAtTime(.08,t+.12);cg.gain.exponentialRampToValueAtTime(.001,t+.55);c.connect(hp2);hp2.connect(cg);out(hop(cg),.3);c.start(t+.05);c.stop(t+.65);
    const sting=ctx.createOscillator();sting.type='sawtooth';sting.frequency.setValueAtTime(311,t+.12);sting.frequency.linearRampToValueAtTime(293,t+2.4);const sf=ctx.createBiquadFilter();sf.type='lowpass';sf.frequency.value=520;const sg=ctx.createGain();sg.gain.setValueAtTime(0,t+.12);sg.gain.linearRampToValueAtTime(.05,t+.4);sg.gain.linearRampToValueAtTime(0,t+3);sting.connect(sf);sf.connect(sg);out(sg,.9);sting.start(t+.12);sting.stop(t+3.1);
    for(let k=0;k<3;k++){const tt=t+.9+k*1.35;const b=ctx.createBufferSource();b.buffer=nb(1.2);const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=1.3;const bg=ctx.createGain();bg.gain.setValueAtTime(0,tt);bg.gain.linearRampToValueAtTime(.075,tt+.45);bg.gain.linearRampToValueAtTime(0,tt+1.1);b.connect(f);f.connect(bg);out(hop(bg),.5);b.start(tt);b.stop(tt+1.2)}
  }else if(name==='lunge'){ // 中途再貼近一下
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(70,t);o.frequency.exponentialRampToValueAtTime(30,t+.5);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);out(g,.5);o.start(t);o.stop(t+.8);
    const s=ctx.createBufferSource();s.buffer=nb(.3);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1200;bp.Q.value=.8;const ng=ctx.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.12,t+.08);ng.gain.exponentialRampToValueAtTime(.001,t+.28);s.connect(bp);bp.connect(ng);out(ng,.3);s.start(t);s.stop(t+.3)
  }else if(name==='swishOut'){ // 縮回去
    const s=ctx.createBufferSource();s.buffer=nb(.4);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=.9;bp.frequency.setValueAtTime(2200,t);bp.frequency.exponentialRampToValueAtTime(320,t+.3);const ng=ctx.createGain();ng.gain.setValueAtTime(.22,t);ng.gain.exponentialRampToValueAtTime(.001,t+.34);s.connect(bp);bp.connect(ng);out(ng,.4);s.start(t);s.stop(t+.4)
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
  }else if(name==='plate'){ // 低低的一聲敲擊
    const o=ctx.createOscillator();o.type='triangle';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(60,t+.4);const g=ctx.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.9);o.connect(g);out(g,1);o.start(t);o.stop(t+1)
  }};
window.__audioStart=start;window.__audioVis=v=>{if(!ctx)return;v?ctx.resume():ctx.suspend()};
window.__level=()=>{if(!ana)return -1;const d=new Float32Array(ana.fftSize);ana.getFloatTimeDomainData(d);let s=0;for(const v of d)s+=v*v;return Math.sqrt(s/d.length)};
window.__audioState=()=>ctx&&ctx.state;
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#snd'))return;start()},{once:false});
if(btn)btn.addEventListener('click',()=>{if(!started){start();return}on=!on;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(on?.5:0,ctx.currentTime,.4);setLab()});
document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});
setLab();
})();
