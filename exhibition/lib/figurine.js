(function(){
const T=THREE,TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const std=(c,r=0.62,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},o));
function add(p,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m}
function ball(p,r,mat,sx,sy,sz,x,y,z){const m=add(p,new T.SphereGeometry(r,28,20),mat,x,y,z);m.scale.set(sx,sy,sz);return m}
function lathe(pts,seg=64,a=0,len=TAU){
  const cur=new T.SplineCurve(pts.map(p=>new T.Vector2(p[0],p[1])));
  const P=cur.getPoints(48).map(v=>new T.Vector2(Math.max(v.x,0.0001),v.y));
  return new T.LatheGeometry(P,seg,a,len);
}
function tube(p,pts,r,mat,seg=40){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),seg,r,10,false),mat)}
/* 上下粗細不同、兩端圓頭的肢段（從 y=0 往下 len） */
function limb(r0,r1,len){
  const pts=[];
  for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;pts.push(new T.Vector2(Math.max(Math.cos(a)*r1,0.0001),-len+Math.sin(a)*r1));}
  for(let i=1;i<6;i++){const t=i/6;pts.push(new T.Vector2(lerp(r1,r0,t),lerp(-len,0,t)));}
  for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new T.Vector2(Math.max(Math.cos(a)*r0,0.0001),Math.sin(a)*r0));}
  return new T.LatheGeometry(pts,40);
}
/* 圓角盒 */
function rbox(w,h,d,r){
  const g=new T.BoxGeometry(w,h,d,12,12,12),p=g.attributes.position,v=V(),c=V();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);
    c.set(cl(v.x,-w/2+r,w/2-r),cl(v.y,-h/2+r,h/2-r),cl(v.z,-d/2+r,d/2-r));
    v.sub(c).normalize().multiplyScalar(r).add(c);p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();return g;
}

/* 柔光材質：自體微亮＋邊緣光，只作用在人偶本身，不用改遊戲燈光 */
function soft(c,rough=0.48,rim=0xffd6f0,k=0.32,glow=0.16,map){
  const m=new T.MeshStandardMaterial({color:c,roughness:rough,metalness:0,emissive:map?0xffffff:c,emissiveIntensity:glow,map:map||null,emissiveMap:map||null});
  const u={rimC:{value:new T.Color(rim)},rimK:{value:k}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.fragmentShader='uniform vec3 rimC;uniform float rimK;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>',
      'float rimF=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.2);\ngl_FragColor.rgb=mix(gl_FragColor.rgb,rimC,rimF*rimK);\n#include <tonemapping_fragment>')};
  return m;
}
const HR=0.8;
function headPoint(d0,lift=0){
  const d=d0.clone().normalize(),rx=HR*1.08,ry=HR*0.93,rz=HR*1.02;
  const k=1/Math.sqrt((d.x/rx)**2+(d.y/ry)**2+(d.z/rz)**2);
  return d.clone().multiplyScalar(k+lift);
}
const dirOf=(az,th)=>{const a=az*Math.PI/180,t=th*Math.PI/180;return V(Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a))};
const H=(az,th,lift=0)=>headPoint(dirOf(az,th),lift);
const smooth=(x,a,b)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function headGeo(){const g=new T.SphereGeometry(1,64,48),p=g.attributes.position,v=V();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=headPoint(v);p.setXYZ(i,q.x,q.y,q.z)}g.computeVertexNormals();return g}
function faceTex(skin){
  const W=2048,Ht=1024,c=document.createElement('canvas');c.width=W;c.height=Ht;const g=c.getContext('2d');
  g.fillStyle='#'+new T.Color(skin).getHexString();g.fillRect(0,0,W,Ht);
  const S=W/TAU,cx=W*0.25,cy=Ht/2;
  const ell=(x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
  [-1,1].forEach(sd=>{
    const bx=cx+sd*0.58*S,by=cy+0.37*S,gr=g.createRadialGradient(bx,by,4,bx,by,80);
    gr.addColorStop(0,'rgba(255,108,138,.72)');gr.addColorStop(.5,'rgba(255,112,142,.4)');gr.addColorStop(1,'rgba(255,115,145,0)');ell(bx,by,80,66,gr);
    const ex=cx+sd*0.39*S,ey=cy+0.16*S;
    ell(ex,ey,33,42,'#17100f');ell(ex-9,ey-17,12,13,'#fff');ell(ex+11,ey+17,6,6,'#fff');
  });
  const my=cy+0.38*S;
  g.fillStyle='#4a1f22';g.beginPath();g.moveTo(cx-33,my);g.quadraticCurveTo(cx,my+7,cx+33,my);g.bezierCurveTo(cx+28,my+40,cx-28,my+40,cx-33,my);g.fill();
  ell(cx,my+23,15,7,'#f0828c');
  const t=new T.CanvasTexture(c);t.anisotropy=8;return t;
}
/* 一體成形的厚髮殼／帽殼：edge(az) 以上覆蓋，邊緣收圓 */
function shell(parent,mat,edge,lift,strand=0,avg=5){
  const C=72,R=20,pos=[],idx=[],col=[];
  for(let j=0;j<=R;j++)for(let i=0;i<=C;i++){
    const az=-180+360*i/C,u=j/R,e=cl((u-0.84)/0.16,0,1);
    let m=0;for(let k=-avg;k<=avg;k++){let a=az+k;if(a>180)a-=360;if(a<-180)a+=360;m+=edge(a)}
    const th=m/(2*avg+1)*u,q=H(az,th,0.006+lift*Math.sqrt(1-e*e));pos.push(q.x,q.y,q.z);
    /* 很淡的髮絲紋路（只改顏色，不影響輪廓） */
    const w=1-strand*smooth(th,12,40)*(0.5+0.5*Math.sin(az*Math.PI*28/180));col.push(w,w,w);
  }
  for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=j*(C+1)+i,b=a+1,c=a+C+1,d=c+1;idx.push(a,c,b,b,c,d)}
  if(strand){mat=mat.clone();mat.onBeforeCompile=arguments[1].onBeforeCompile;mat.vertexColors=true}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  /* 接縫與頭頂法線抹平 */
  const n=g.attributes.normal;
  for(let j=0;j<=R;j++){const a=j*(C+1),b=a+C,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  for(let i=0;i<=C;i++)n.setXYZ(i,0,1,0);
  return add(parent,g,mat);
}
function lock(parent,pts,w,th,mat,tip=0.02){
  const cur=new T.CatmullRomCurve3(pts),N=18,M=8,pos=[],idx=[];
  for(let i=0;i<=N;i++){
    const t=i/N,p=cur.getPoint(t),tg=cur.getTangent(t).normalize();
    let n=p.clone().normalize();n.sub(tg.clone().multiplyScalar(n.dot(tg))).normalize();
    const s=V().crossVectors(tg,n).normalize();
    const k=Math.max(tip,Math.pow(Math.sin(Math.PI*cl(0.14+t*0.86,0,1)),0.6));
    for(let j=0;j<M;j++){const a=j/M*TAU;
      const q=p.clone().addScaledVector(s,Math.cos(a)*w*k).addScaledVector(n,Math.sin(a)*th*1.25*k);pos.push(q.x,q.y,q.z);}
  }
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;idx.push(a,c,b,b,c,d);}
  for(const [ring,flip] of [[0,false],[N,true]]){const ci=pos.length/3,p=cur.getPoint(ring/N);pos.push(p.x,p.y,p.z);
    for(let j=0;j<M;j++){const a=ring*M+j,b=ring*M+(j+1)%M;flip?idx.push(ci,b,a):idx.push(ci,a,b);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return add(parent,g,mat);
}

/* 一體成形的耳朵：u 朝臉、v 朝上、w 朝外 */
function earMesh(skin,side){
  const R=10,C=24,pos=[],col=[],idx=[],g2=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
  const pt=(rho,a,back)=>{
    const ca=Math.cos(a),sa=Math.sin(a),low=Math.max(0,-sa);
    const u=rho*0.145*ca*(1-0.28*low*low)-0.02*low*rho, v=rho*0.2*sa;
    const edge=Math.sqrt(Math.max(0,1-Math.pow(rho,6)));
    const helix=0.3+0.7*smooth(sa-0.75*ca,-0.9,0.3);             // 上緣與後緣的耳廓較厚
    let w=edge*(0.038+0.062*helix*g2(rho,0.76,0.17));
    w+=0.03*g2(u,0.078,0.038)*g2(v,-0.035,0.045)*edge;          // 耳屏
    w+=0.02*g2(u,-0.01,0.035)*g2(v,0.035,0.075)*edge;           // 對耳輪
    return [u,v,back?-0.035*edge:w];
  };
  [false,true].forEach(back=>{
    const base=pos.length/3;
    for(let j=0;j<=R;j++)for(let i=0;i<=C;i++){
      const rho=j/R,a=i/C*TAU,[u,v,w]=pt(rho,a,back);pos.push(side*w,v,u);
      const c=back?0:g2(Math.hypot((u-0.012)/0.1,(v+0.012)/0.135),0,0.72);   // 內耳漸層
      col.push(1-0.08*c,1-0.36*c,1-0.34*c);
    }
    for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=base+j*(C+1)+i,b=a+1,c=a+C+1,d=c+1;
      if((side<0)!==back)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);}
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=soft(skin,0.55,0xff9fb6,0.24,0.14);m.vertexColors=true;m.side=T.DoubleSide;
  return new T.Mesh(g,m);
}
const azf=(a,pts)=>{ for(let i=1;i<pts.length;i++)if(a<=pts[i][0]){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];return lerp(y0,y1,smooth(a,x0,x1))} return pts[pts.length-1][1] };
function badgeTex(){
  const c=document.createElement('canvas');c.width=256;c.height=336;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,256,336);g.fillStyle='#1f8f86';g.fillRect(0,0,256,92);
  g.textAlign='center';g.fillStyle='#fff';g.font='bold 56px "Noto Sans CJK TC",sans-serif';g.fillText('求職島',128,66);
  g.fillStyle='#f2a33c';g.beginPath();g.arc(128,178,52,0,TAU);g.fill();
  g.fillStyle='#26363b';g.font='bold 42px "Noto Sans CJK TC",sans-serif';g.fillText('求職者',128,290);
  return new T.CanvasTexture(c);
}


/* 耳上圓弧（男女共用） */
const sideArc=(a,E)=>{if(a<=61)return azf(a,E);let m=0;for(let k=-5;k<=5;k++){const b=a+k;m+=azf(b>180?360-b:b,E)}return m/11};
const mEdge=front=>az=>{const a=Math.abs(az);if(a<=56)return front(az);return sideArc(a,[[56,74],[66,112],[76,106],[86,85],[99,85],[112,112],[132,126],[180,132]])};
const fEdge=az=>{const a=Math.abs(az);return azf(a,[[0,66],[38,70],[52,82],[66,112],[76,106],[86,85],[99,85],[112,112],[132,130],[180,136]])-(a<50?7*Math.exp(-Math.pow((az-16)/5,2)):0)};
function tie(head,pos,dir,mat,r=0.15){const t=add(head,new T.TorusGeometry(r,0.055,14,36),mat);t.position.copy(pos);t.lookAt(pos.clone().add(dir))}
const HAIR={
  male:{
    zig:{name:'鋸齒瀏海',make:(h,M)=>shell(h,M.hair,mEdge(az=>{const t=((az+8)/16%1+1)%1;return 74+11*(1-Math.abs(2*t-1))}),0.11,0.11,1)},
    flat:{name:'齊瀏海',make:(h,M)=>shell(h,M.hair,mEdge(()=>80),0.11,0.11,2)},
    side:{name:'旁分',make:(h,M)=>shell(h,M.hair,mEdge(az=>azf(az,[[-56,74],[-42,68],[-30,54],[-20,64],[8,73],[40,84],[56,74]])),0.12,0.14,2)},
    crew:{name:'平頭',make:(h,M)=>{
      const e=az=>{const a=Math.abs(az);return a<=50?68:sideArc(a,[[50,68],[58,74],[66,100],[76,93],[86,80],[99,80],[112,102],[132,118],[180,124]])};
      const m=shell(h,M.hair,e,0.045,0.001,3),c=m.geometry.attributes.color;
      /* 短髮渣的顆粒感：只改頂點顏色 */
      for(let i=0;i<c.count;i++){const n=Math.sin(i*12.9898)*43758.5453,w=1-0.24*(n-Math.floor(n));c.setXYZ(i,w,w,w)}}}
  },
  female:{
    buns:{name:'雙丸子',make:(h,M)=>{shell(h,M.hair,fEdge,0.11);
      [1,-1].forEach(s=>{const d=dirOf(s*68,36),p=H(s*68,36,0.3);ball(h,0.29,M.hair,1,0.95,1,p.x,p.y,p.z);tie(h,H(s*68,36,0.13),d,M.acc,0.17)})}},
    bob:{name:'鮑伯短髮',noEar:true,make:(h,M)=>{
      shell(h,M.hair,az=>azf(Math.abs(az),[[0,79],[40,80],[52,90],[68,126],[100,134],[180,136]]),0.16);
      const p=H(42,58,0.17);ball(h,0.075,M.acc,1.5,0.8,0.6,p.x,p.y,p.z).lookAt(p.clone().multiplyScalar(2))}},
    pony:{name:'高馬尾',make:(h,M)=>{shell(h,M.hair,fEdge,0.11);
      lock(h,[H(180,34,0.05),V(0,0.86,-1.02),V(0,0.66,-1.38),V(0,0.18,-1.52),V(0,-0.3,-1.44),V(0,-0.66,-1.2)],0.24,0.2,M.hair);
      tie(h,V(0,0.83,-0.98),V(0,0.35,-1),M.acc,0.19)}},
    twin:{name:'雙馬尾',make:(h,M)=>{shell(h,M.hair,fEdge,0.11);
      [1,-1].forEach(s=>{const a=H(s*108,58,0.06);
        lock(h,[a,V(s*1.13,0.3,-0.36),V(s*1.25,-0.14,-0.34),V(s*1.18,-0.52,-0.28),V(s*1.0,-0.76,-0.22)],0.22,0.17,M.hair);
        tie(h,H(s*108,58,0.17),dirOf(s*108,75),M.acc,0.13)})}}
  }
};
const COLORS=[['黑色',0x2a2222],['深棕',0x4a2a20],['栗棕',0x6e2a20],['橘棕',0xb4582a],['蜜金',0xd39a3c],['霧灰',0x8b8794],['莓紅',0xa6364f],['藍綠',0x12737e]];

function Figurine(gender,opt={}){
  const male=gender==='male';
  const style=HAIR[gender][opt.hair]||HAIR[gender][male?'zig':'buns'];
  const hc=opt.color!=null?opt.color:(male?0x4a2a20:0xb4582a);
  const hrim=new T.Color(hc).lerp(new T.Color(0xffffff),0.35).getHex();
  const skin=male?0xffd0b4:0xffd5bd;
  const M={skin:soft(skin,0.55,0xff9fb6,0.3,0.15),
    hair:soft(hc,0.45,hrim,0.22,0.1),
    top:soft(male?0x4f86f7:0xff8fb1,0.45,male?0xb9a4ff:0xffd0f2,0.45,0.14),
    topD:soft(male?0x3c68e0:0xf56f9c,0.45,male?0xb9a4ff:0xffd0f2,0.4,0.14),
    white:soft(0xf7f4fb,0.45,0xffc9e8,0.3,0.14),
    pants:soft(0x54619e,0.55,0xc0a8ff,0.35,0.14),
    acc:soft(0xffc43d,0.38,0xfff0b0,0.35,0.16),
    teal:soft(0x25b3a4,0.45,0xb6fff0,0.3,0.14)};
  const root=new T.Group(),hip=new T.Group(),upper=new T.Group();hip.position.y=1.08;root.add(hip);hip.add(upper);
  /* 身體：圓潤的鐘形 */
  const body=new T.Group();body.scale.z=0.82;upper.add(body);
  const prof=male?[[0,-0.1],[0.44,-0.09],[0.53,0.02],[0.52,0.3],[0.47,0.68],[0.39,0.96],[0.24,1.12],[0,1.15]]
                 :[[0,-0.34],[0.55,-0.34],[0.68,-0.27],[0.63,-0.08],[0.5,0.35],[0.42,0.75],[0.34,0.99],[0.2,1.12],[0,1.15]];
  add(body,lathe(prof,48),M.top);
  if(male){const h=add(body,new T.TorusGeometry(0.47,0.075,16,56),M.topD,0,0.0,0);h.rotation.x=Math.PI/2;}
  else{const h=add(body,new T.TorusGeometry(0.625,0.055,16,56),M.white,0,-0.29,0);h.rotation.x=Math.PI/2;}
  const col=add(upper,new T.TorusGeometry(0.27,0.115,20,48),male?M.topD:M.white,0,1.1,0);col.rotation.x=Math.PI/2;col.scale.y=0.85;
  /* 識別證 */
  const fz=male?0.45:0.43;
  [1,-1].forEach(s=>tube(upper,[V(s*0.2,1.08,0.3),V(s*0.11,0.8,fz-0.035),V(s*0.02,0.6,fz)],0.022,M.teal,20));
  add(upper,rbox(0.29,0.35,0.07,0.035),M.white,0,0.42,fz+0.01);
  add(upper,new T.PlaneGeometry(0.235,0.29),new T.MeshStandardMaterial({map:badgeTex(),roughness:0.5,emissive:0x333333}),0,0.42,fz+0.047);
  if(male){const w=add(hip,lathe([[0,-0.2],[0.3,-0.18],[0.4,-0.02],[0.4,0.08],[0,0.08]],40),M.pants);w.scale.z=0.82;}
  /* 腿與圓頭鞋 */
  const legs=[1,-1].map(s=>{
    const th=new T.Group();th.position.set(s*0.21,0,0);hip.add(th);
    add(th,limb(0.17,0.155,0.42),male?M.pants:M.white);
    const kn=new T.Group();kn.position.y=-0.42;th.add(kn);
    add(kn,limb(0.155,0.15,0.44),male?M.pants:M.white);
    ball(kn,0.2,male?M.white:M.topD,1.05,0.78,1.35,0,-0.53,0.07);
    const so=add(kn,new T.TorusGeometry(0.175,0.05,14,36),male?M.acc:M.white,0,-0.61,0.07);so.rotation.x=Math.PI/2;so.scale.y=1.35;
    return {th,kn};
  });
  /* 手臂與圓手 */
  const arms=[1,-1].map(s=>{
    const sh=new T.Group();sh.position.set(s*0.37,0.86,0);upper.add(sh);
    add(sh,limb(0.15,0.14,0.38),M.top);
    const el=new T.Group();el.position.y=-0.38;sh.add(el);
    add(el,limb(0.14,0.135,0.27),M.top);
    const cf=add(el,new T.TorusGeometry(0.115,0.066,16,36),male?M.topD:M.white,0,-0.3,0);cf.rotation.x=Math.PI/2;
    ball(el,0.135,M.skin,1,1.05,1,0,-0.45,0);ball(el,0.058,M.skin,1,1.2,1,-s*0.07,-0.41,0.09);
    sh.rotation.z=s*0.42;el.rotation.z=-s*0.06;
    return {sh,el};
  });
  /* 頭 */
  const hp=new T.Group();hp.position.y=1.2;upper.add(hp);
  const head=new T.Group();head.position.y=0.74;hp.add(head);
  const ft=faceTex(skin),face=add(head,headGeo(),soft(0xffffff,0.6,0xff9fb6,0.3,0.05,ft));
  if(!style.noEar)[1,-1].forEach(s=>{ /* 耳朵 */
    const e=H(s*93,104,0.035),m=earMesh(skin,s);m.position.copy(e);m.scale.setScalar(1.14);m.rotation.set(-0.08,-s*0.34,0,'YXZ');head.add(m);
  });
  style.make(head,M);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=o!==face&&o.material!==M.skin}});
  root.scale.setScalar(0.62);
  return {root,hip,upper,headPivot:hp,head,arms,legs};
}
window._f={soft,earMesh,rbox};window.Figurine=Figurine;Figurine.HAIR=HAIR;Figurine.COLORS=COLORS;
})();

(function(){
const T=THREE,TAU=Math.PI*2,{soft,earMesh}=window._f,HR=0.8;
function pt(d){d=d.clone().normalize();
  const low=Math.max(0,-d.y),g=(x,w)=>Math.exp(-x*x/(w*w));
  let rx=HR*0.93*(1+0.09*g(d.y+0.42,0.28)),ry=HR*(d.y<0?0.96:1.08),rz=HR*0.98;
  const p=Math.pow;let k=1/p(p(Math.abs(d.x/rx),2.25)+p(Math.abs(d.y/ry),2.25)+p(Math.abs(d.z/rz),2.25),1/2.25);
  if(d.z>0){k+=0.075*g(d.x,0.085)*g(d.y+0.29,0.08);                 /* 小鼻子 */
    k+=0.025*g(Math.abs(d.x)-0.48,0.2)*g(d.y+0.4,0.2);              /* 臉頰 */
    k-=0.022*g(Math.abs(d.x)-0.37,0.17)*g(d.y+0.1,0.15);}           /* 眼窩 */
  return d.multiplyScalar(k)}
function tex(style){
  const W=2048,c=document.createElement('canvas');c.width=W/2;c.height=512;const g=c.getContext('2d');g.scale(0.5,0.5);
  g.fillStyle='#efb99c';g.fillRect(0,0,W,1024);
  const S=W/TAU,cx=W/4,cy=512;
  const ell=(x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
  const curve=(w,col,a,b,cc,d)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(...a);g.bezierCurveTo(...b,...cc,...d);g.stroke()};
  [-1,1].forEach(s=>{
    const bx=cx+s*0.55*S,by=cy+0.43*S,gr=g.createRadialGradient(bx,by,4,bx,by,72);
    gr.addColorStop(0,'rgba(255,105,130,.55)');gr.addColorStop(1,'rgba(255,110,140,0)');ell(bx,by,72,54,gr);
    const ex=cx+s*0.38*S,ey=cy+0.13*S;
    const bw=window.BROW||2;
    if(bw===2){g.save();g.translate(ex-s*2,ey-92);g.rotate(s*0.18);ell(0,0,window.BW||32,12,'#6a3e2e');g.restore()}        /* 短圓豆眉 */
    else if(bw===3)curve(13,'#6a3e2e',[ex-s*38,ey-88],[ex-s*12,ey-92],[ex+s*16,ey-92],[ex+s*42,ey-89]);          /* 平直眉 */
    else curve(style==='c'?9:11,'#7a4a38',[ex-s*40,ey-86],[ex-s*14,ey-102],[ex+s*18,ey-102],[ex+s*46,ey-84]);
    if(style==='c'){ell(ex,ey,27,34,'#1d1412');ell(ex-8,ey-13,10,11,'#fff');return}
    if('ghi'.includes(style)){ /* 只有三層：眼白、純色大瞳孔、光點 */
      ell(ex,ey,62,58,'#fffdf9');ell(ex-s*3,ey+2,44,48,{g:'#3f7fc4',h:'#1f8f86',i:'#3a241c'}[style]);ell(ex-17,ey-17,11,11,'#fff');return}
    if('def'.includes(style)){
      const col={d:['#8a4a12','#e09a2c'],e:['#0d5a5c','#2fb3a3'],f:['#2a1a12','#6a4026']}[style];
      ell(ex,ey,57,60,'#fffaf4');ell(ex,ey+3,48,54,col[0]);ell(ex,ey+10,41,43,col[1]);ell(ex,ey+1,20,23,'#24140f');
      if(style==='d'){ell(ex+17,ey-20,13,13,'#fff')}
      else if(style==='e'){g.strokeStyle='#e8fffa';g.lineWidth=9;g.lineCap='round';g.beginPath();g.arc(ex,ey+5,32,0.25*Math.PI,0.75*Math.PI);g.stroke();ell(ex-16,ey-21,11,11,'#fff')}
      else{g.fillStyle='#fff';g.save();g.translate(ex-14,ey-18);g.rotate(-0.7);g.beginPath();g.moveTo(-19,0);g.quadraticCurveTo(0,-15,19,0);g.quadraticCurveTo(0,15,-19,0);g.fill();g.restore();ell(ex+17,ey+22,6,6,'#fff')}
      curve(14,'#33201a',[ex-s*56,ey-26],[ex-s*36,ey-68],[ex+s*34,ey-68],[ex+s*60,ey-22]);return}
    ell(ex,ey,52,60,'#fff');
    const ir=g.createLinearGradient(0,ey-50,0,ey+55),col=style==='a'?['#2a140c','#6b3418','#d38b45']:['#141c3a','#2f4a8c','#7fb6e8'];
    ir.addColorStop(0,col[0]);ir.addColorStop(.55,col[1]);ir.addColorStop(1,col[2]);
    ell(ex,ey+4,41,53,ir);ell(ex,ey+4,19,26,'#120a08');ell(ex-14,ey-18,14,16,'#fff');ell(ex+15,ey+28,7,7,'#fff');
    curve(15,'#2b1712',[ex-s*55,ey-18],[ex-s*42,ey-74],[ex+s*30,ey-78],[ex+s*57,ey-30]);
    if(style==='b'){curve(8,'#2b1712',[ex+s*52,ey-38],[ex+s*62,ey-44],[ex+s*70,ey-52],[ex+s*76,ey-62]);
      curve(7,'#2b1712',[ex+s*56,ey-26],[ex+s*66,ey-28],[ex+s*74,ey-32],[ex+s*82,ey-38])}
  });
  const my=cy+0.52*S;
  if('adefghi'.includes(style))curve(10,'#a9433f',[cx-36,my-6],[cx-18,my+18],[cx+18,my+18],[cx+36,my-6]);
  else if(style==='b'){g.fillStyle='#8c2f33';g.beginPath();g.moveTo(cx-36,my-8);g.quadraticCurveTo(cx,my+2,cx+36,my-8);g.bezierCurveTo(cx+30,my+40,cx-30,my+40,cx-36,my-8);g.fill();ell(cx,my+18,17,8,'#f2848c')}
  else ell(cx,my+2,13,15,'#b9474a');
  const t=new T.CanvasTexture(c);t.anisotropy=8;return t;
}
const TEXC={};window.FacePt=pt;window.FaceHead=function(style){
  const root=new T.Group(),geo=new T.SphereGeometry(1,64,48),p=geo.attributes.position,v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=pt(v);p.setXYZ(i,q.x,q.y,q.z)}
  geo.computeVertexNormals();
  root.add(new T.Mesh(geo,soft(0xffffff,0.6,0xff9fb6,0.28,0.05,TEXC[style]||(TEXC[style]=tex(style)))));
  [1,-1].forEach(s=>{const e=earMesh(0xefb99c,s),q=pt(new T.Vector3(s,-0.2,-0.08));e.position.copy(q);e.scale.setScalar(1.3);e.rotation.set(-0.05,-s*0.35,0,'YXZ');root.add(e)});
  return root;
};
})();

window.Mascot2=function(girl=false,o={}){
  const eye='i',hs=!girl&&o.hair===3?5:!girl&&o.hair===1?11:o.hair||0,ht=[4,5,6,3][o.hat||0],fit=o.outfit||0;
  /* 配色：上衣, 上衣深, 帽, 背包, 背包深, 外搭 */
  const cw=[[0x33a796,0x279c8c,0xf2704a,0xf5b841,0xd9951f,0x3d4a78],[0xf2704a,0xd95a36,0x33a796,0xf5b841,0xd9951f,0x3d4a78],[0xf5b841,0xd9951f,0x3d4a78,0x33a796,0x279c8c,0x3d4a78],[0x4a5c96,0x3d4a78,0xf5b841,0xf2704a,0xd95a36,0x279c8c],[0xe5708f,0xc9577a,0x33a796,0xf5b841,0xd9951f,0x3d4a78],[0x6fae6a,0x5a9657,0xf2704a,0xf5b841,0xd9951f,0x3d4a78],[0x8a7bc2,0x7263a8,0xf5b841,0x33a796,0x279c8c,0x3d4a78],[0xc2523c,0xa5412e,0x4a5c96,0xf5b841,0xd9951f,0x279c8c]][o.color||0];
  /* 褲色獨立：深藍、卡其、炭灰、淺牛仔藍；避免整身同色 */
  let pp=o.pants||0;const of_=o.outfit||0,co=o.color||0;
  if(of_===5&&((co===2&&pp===1)||(co===1&&pp===2)))pp=0;
  if(of_===2&&co===3&&pp===0)pp=1;
  const PC=[0x3d4a78,0x98794f,0x55596a,0x5f86b8][pp];
  const T=THREE,{soft,rbox}=window._f,V=(x,y,z)=>new T.Vector3(x,y,z),P=window.FacePt,D=Math.PI/180;
  const f=Figurine(girl?'female':'male',girl?{}:{hair:'crew'}),map={0x4f86f7:cw[0],0x3c68e0:cw[1],0x54619e:PC,0xffc43d:0xfff3e0,0xf7f4fb:0xf4f0ea,0x25b3a4:0xf2704a,0xff8fb1:cw[0],0xf56f9c:cw[1]};
  f.head.clear();
  const done=new Set();
  f.root.traverse(o=>{if(!o.isMesh)return;const m=o.material,h=m.color&&m.color.getHex();if(!done.has(m)&&map[h]!==undefined){done.add(m);m.color.set(map[h]);m.emissive.set(map[h]);m.roughness=0.7}});
  const face=FaceHead(eye);f.head.add(face);
  if(girl&&hs===1)face.children.slice().forEach(c=>{if(c.isGroup||(c.isMesh&&Math.abs(c.position.x)>0.5))c.visible=false});
  if(girl){ /* 深藍內搭褲＋白鞋，和男生同色系 */
    const navy=soft(PC,0.7,0xc0a8ff,0.3,0.14),shoe=soft(0xf4f0ea,0.6,0xffe0ee,0.3,0.14),sole=soft(0xfff3e0,0.6,0xffffff,0.25,0.14);
    f.legs.forEach(({th,kn})=>{const t=th.children.filter(o=>o.isMesh),k=kn.children.filter(o=>o.isMesh);t[0].material=navy;k[0].material=navy;k[1].material=shoe;k[2].material=sole});
  }
  const at=(az,th,off)=>{const d=V(Math.sin(th*D)*Math.sin(az*D),Math.cos(th*D),Math.sin(th*D)*Math.cos(az*D));const q=P(d);return q.addScaledVector(q.clone().normalize(),off)};
  /* 曲面片：fn(az,u) 回傳點 */
  const surf=(fn,mat,C=120,R=24)=>{C=Math.min(C,72);R=Math.min(R,12);const pos=[],idx=[];for(let j=0;j<=R;j++)for(let i=0;i<=C;i++){const q=fn(-180+360*i/C,j/R);pos.push(q.x,q.y,q.z)}
    for(let j=0;j<R;j++)for(let i=0;i<C;i++){const a=j*(C+1)+i,b=a+1,c=a+C+1,d=c+1;idx.push(a,c,b,b,c,d)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mat.side=T.DoubleSide;const m=new T.Mesh(g,mat);f.head.add(m);return m};
  const lin=(a,pts)=>{for(let i=1;i<pts.length;i++)if(a<=pts[i][0]){const[x0,y0]=pts[i-1],[x1,y1]=pts[i];let t=(a-x0)/(x1-x0);t=t*t*(3-2*t);return y0+(y1-y0)*t}return pts[pts.length-1][1]};
  /* 帽子下露出的短髮 */
  /* 側面髮際線：鬢角靠近耳朵，耳上是半圓弧 */
  const side=a=>{if(a<76)return lin(a,[[44,62],[60,64],[73,101],[76,101]]);
    if(a<=108){const t=(a-95)/19;return 101-27*Math.sqrt(Math.max(0,1-t*t))}
    const H=(x0,y0,m0,x1,y1,m1)=>{const h=x1-x0,t=(a-x0)/h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*y0+(t3-2*t2+t)*h*m0+(-2*t3+3*t2)*y1+(t3-t2)*h*m1};
    if(girl)return a<=128?H(108,81.3,1.33,128,124,0.6):H(128,124,0.6,180,135,0);
    /* 耳後到後頸：單一 Hermite 曲線，起點斜率與耳上圓弧一致 */
    const t=(a-108)/72,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*81.3+(t3-2*t2+t)*72*1.33+(-2*t3+3*t2)*135};
  const front=z=>{const a=Math.abs(z);
    if(!girl&&hs===1)return lin(z,[[-44,62],[-22,70],[2,64],[24,48],[44,62]]);
    if(!girl&&hs===2){const p=((z+44)/17.6)%1;return 61+9*Math.abs(p*2-1)}
    if(!girl&&hs===3)return 60+4*Math.abs(Math.sin(z*9*D));
    if(!girl&&hs===4)return 52+2*(a/44)**4*5;
    if(!girl&&hs===5)return lin(z,[[-44,64],[-24,61],[-10,52],[0,42],[10,52],[24,61],[44,64]]);
    if(!girl&&hs===6)return 56+4*Math.abs(Math.sin(z*7.5*D));
    if(!girl&&hs===7)return lin(z,[[-44,62],[-20,50],[0,48],[20,50],[44,62]]);
    return 62+5*Math.abs(Math.sin(a*7.5*D))};
  const hl=(a,z=a)=>{if(girl&&hs===1){if(a<=44)return 63;return lin(a,[[44,63],[52,86],[68,116],[100,128],[135,132],[180,134]])}
    if(!girl&&hs===5&&a<=72){const C=window.BANG||[[0,37],[5,51],[14,66],[24,73],[34,85],[43,100],[52,94],[62,98],[72,101]];
      for(let i=1;i<C.length;i++)if(a<=C[i][0]){const p0=C[Math.max(0,i-2)],p1=C[i-1],p2=C[i],p3=C[Math.min(C.length-1,i+1)],h=p2[0]-p1[0],t=(a-p1[0])/h,
        m1=(p2[1]-p0[1])/(p2[0]-p0[0])*h,m2=(p3[1]-p1[1])/(p3[0]-p1[0])*h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*p1[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[1]+(t3-t2)*m2}}
    if(!girl&&hs>=8&&a<=72){const C={
        8:[[-72,101],[-60,97],[-46,90],[-30,80],[-12,69],[6,56],[23,41],[34,54],[48,66],[60,82],[72,101]],
        9:[[-72,101],[-58,82],[-42,67],[-30,72],[-19,81],[-10,70],[0,55],[22,40],[33,53],[46,62],[60,82],[72,101]],
        10:[[-72,101],[-58,70],[-42,52],[-22,48],[0,50],[16,47],[24,43],[32,50],[46,55],[60,74],[72,101]],
        11:[[-72,101],[-60,84],[-48,86],[-36,69],[-25,76],[-13,60],[-1,65],[11,47],[23,41],[34,56],[46,63],[60,82],[72,101]],
        12:[[-72,101],[-58,68],[-42,57],[-20,55],[0,52],[16,48],[24,46],[32,50],[46,56],[60,74],[72,101]]}[hs];
      for(let i=1;i<C.length;i++)if(z<=C[i][0]){const p0=C[Math.max(0,i-2)],p1=C[i-1],p2=C[i],p3=C[Math.min(C.length-1,i+1)],h=p2[0]-p1[0],t=(z-p1[0])/h,
        m1=(p2[1]-p0[1])/(p2[0]-p0[0])*h,m2=(p3[1]-p1[1])/(p3[0]-p1[0])*h,t2=t*t,t3=t2*t;return (2*t3-3*t2+1)*p1[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p2[1]+(t3-t2)*m2}}
    if(a<=44)return front(z);if(a<=50)return side(a);const w=3;let m=0;for(let k=-w;k<=w;k++){const b=a+k;m+=side(b>180?360-b:b)}return m/(2*w+1)};
  const dir=(az,th)=>V(Math.sin(th*D)*Math.sin(az*D),Math.cos(th*D),Math.sin(th*D)*Math.cos(az*D));
  const bump=(az,th)=>girl&&hs!==1&&hs!==2&&!(hs===3&&az<0)?0.09*Math.exp(-Math.pow(dir(Math.abs(az),th).angleTo(dir(122,101))/0.2,2)):0;
  surf((az,u)=>{const th=hl(Math.abs(az),az)*u,edgeR=Math.sqrt(Math.max(0,1-Math.pow(u,8-4*Math.min(1,Math.max(0,(Math.abs(az)-105)/30)))));
    let off=0.05+bump(az,th);
    if(girl&&hs===1)off=0.075+0.075*Math.min(1,Math.max(0,(th-60)/55))*Math.min(1,Math.max(0,(Math.abs(az)-50)/25));
    if(!girl&&hs===4)off=0.022;
    if(!girl&&hs===5){const a=Math.abs(az),fr=Math.max(0,1-Math.max(0,a-50)/30),part=Math.max(0,1-a/7)*Math.max(0,1-th/70);
      off=ht===3?0.06+0.06*fr*Math.min(1,a/16)*Math.sin(Math.min(1,th/80)*Math.PI*0.75)-0.03*part:(th<50+14*(1-Math.cos(az*D))/2+6?0.05:0.085)}
    if(!girl&&hs===7&&(ht===3))off=0.05+0.27*Math.exp(-Math.pow(dir(az,th).angleTo(dir(0,34))/0.46,2));
    if(!girl&&hs>=8){const a=Math.abs(az),fr=Math.max(0,1-Math.max(0,a-46)/32),big=1/(1+Math.exp((az-24)/4)),
        cut=Math.exp(-Math.pow((az-24)/3.6,2))*Math.min(1,th/18),vol={8:0.075,9:0.085,10:0.13,11:0.14,12:0.03}[hs],
        lift=Math.sin(Math.min(1,th/(hs===10?92:105))*Math.PI*(hs===10?0.92:0.8));
      if(ht===3)off=0.05+vol*fr*big*lift+0.025*fr*(1-big)*lift-0.036*cut*fr;
      else off=th<50+14*(1-Math.cos(az*D))/2+6?0.05:0.05+vol*0.5*fr*big}
    if(!girl&&hs===11&&ht===3&&Math.abs(az)<60)off+=0.022*Math.max(0,Math.sin((az+th*0.9)*D*11))*Math.min(1,th/25);
    return at(az,th,0.006+off*edgeR)},soft(0x5a3224,0.65,0xc99070,0.18,0.08),360,48);
  if(!girl&&hs===3){const hm=soft(0x5a3224,0.65,0xc99070,0.18,0.08),g=new T.SphereGeometry(0.125,20,14),N=230;
    for(let i=0;i<N;i++){const th=Math.acos(1-2*(i+0.5)/N)/D,az=((i*137.508)%360)-180;
      if(th>hl(Math.abs(az),az)-9||(ht!==3&&th<50+14*(1-Math.cos(az*D))/2+8))continue;
      const m=new T.Mesh(g,hm);m.position.copy(at(az,th,0.045));f.head.add(m)}}
  if(!girl&&hs===6&&ht===3){const hm=soft(0x5a3224,0.65,0xc99070,0.18,0.08),g=new T.LatheGeometry([[0.0001,-0.15],[0.15,-0.15],[0.125,-0.04],[0.09,0.05],[0.055,0.11],[0.03,0.14],[0.0001,0.15]].map(v=>new T.Vector2(v[0],v[1])),24),up=V(0,1,0);
    [[14,60],[14,180],[14,300],[33,0],[33,60],[33,120],[33,180],[33,240],[33,300],[52,30],[52,90],[52,150],[52,210],[52,270],[52,330]].forEach(([th,az])=>{
      const q=at(az,th,0.04),n=q.clone().normalize().add(V(0,0.2,0.2)).normalize(),m=new T.Mesh(g,hm);m.position.copy(q).addScaledVector(n,0.09);m.quaternion.setFromUnitVectors(up,n);f.head.add(m)})}
  if(!girl&&hs===12&&ht===3){const pts=[12,18,24,30,36,41,45].map(th=>at(24,th,0.046));
    f.head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,0.012,10),soft(0xc98a70,0.7,0xc99070,0.1,0.08)))}
  const edge=az=>50+14*(1-Math.cos(az*D))/2,hat=()=>soft(cw[2],0.75,0xffffff,0.18,0.14),cream=()=>soft(0xfff3e0,0.6,0xffffff,0.2,0.14);
  let topY=at(0,0.01,0.09).y;
  /* 有厚度的帽簷：上面→圓邊→下面；base(az,w) 為中線，w=0 帽身、1 外緣 */
  const thickBrim=(base,t,mat,range=180)=>surf((az0,u)=>{const az=az0*range/180,k=range<180?Math.sqrt(Math.max(0,1-(az/range)**2)):1,h=t*(range<180?0.35+0.65*k:1);
    const w=u<0.4?u/0.4:u>0.6?(1-u)/0.4:1,q=base(az,w),d=base(az,1).sub(base(az,0.8)).normalize(),r=q.clone().setY(0).normalize(),n=V(0,1,0).addScaledVector(d,-d.y).normalize();
    if(u>=0.4&&u<=0.6){const a=(u-0.4)/0.2*Math.PI;return q.addScaledVector(n,Math.cos(a)*h).addScaledVector(d,Math.sin(a)*h)}
    return q.addScaledVector(n,u<0.4?h:-h)},mat,160,40);
  const tube=(pts,r,mat)=>f.head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,r,12),mat));
  if(ht===4){ /* 加厚漁夫帽 */
    surf((az,u)=>at(az,Math.max(0.01,edge(az)*u),0.125),hat(),160,32);
    thickBrim((az,w)=>{const q=at(az,edge(az)-1+10*w,0.09+0.22*w);q.y-=0.035*w;return q},0.042,hat());
    surf((az,u)=>at(az,edge(az)-12+10*u,0.13+0.022*Math.sin(u*Math.PI)),cream(),160,10);
    topY=at(0,0.01,0.125).y;
  }else if(ht===5){ /* 加厚棒球帽 */
    const back=az=>{const d=(180-Math.abs(az))/30;return edge(az)-(d<1?22*Math.sqrt(1-d*d):0)};
    const deep=soft(new T.Color(cw[2]).multiplyScalar(0.8).getHex(),0.75,0xffffff,0.12,0.12);
    surf((az,u)=>at(az,Math.max(0.01,back(az)*u),0.125+0.02*Math.max(0,Math.cos(az*D))*Math.sin(u*Math.PI*0.8)),hat(),240,32);
    thickBrim((az,w)=>{const q=at(az,edge(az)-2,0.1),k=Math.sqrt(Math.max(0,Math.cos(az/54*Math.PI/2)));q.z+=0.46*w*k;q.y-=0.13*w*k;return q},0.04,deep,54);
    tube([-150,-165,180,165,150].map(a=>at(a,edge(a)-4,0.135)),0.035,deep);
    [-60,60,-130,130].forEach(a=>tube([3,15,28,40,Math.max(44,back(a)-3)].map(th=>at(a,th,0.128+0.02*Math.max(0,Math.cos(a*D))*Math.sin(th/back(a)*Math.PI*0.8))),0.009,deep));
    const bt=new T.Mesh(new T.SphereGeometry(0.075,24,16),deep);topY=at(0,0.01,0.125).y;bt.position.set(0,topY,0);bt.scale.y=0.6;f.head.add(bt);
    const lg=at(0,30,0.15),c=new T.Mesh(new T.SphereGeometry(0.12,28,18),cream());c.position.copy(lg);c.scale.z=0.3;c.lookAt(lg.clone().multiplyScalar(2));f.head.add(c);
  }else if(ht===6){ /* 加厚毛帽 */
    const bo=th=>0.14+0.15*Math.pow(Math.max(0,1-th/65),1.2);
    surf((az,u)=>{const th=Math.max(0.01,(edge(az)-6)*u);return at(az,th,bo(th)+0.006*Math.abs(Math.sin(az*14*D))*Math.min(1,th/20))},hat(),360,40);
    const cm=soft(new T.Color(cw[2]).lerp(new T.Color(0xffffff),0.8).getHex(),0.8,0xffffff,0.15,0.12);
    surf((az,u)=>at(az,edge(az)-20+23*u,0.1+0.07*u*0+0.1*Math.pow(Math.sin(u*Math.PI),0.45)+0.014*Math.abs(Math.sin(az*18*D))*Math.sin(u*Math.PI)),cm,720,20);
    topY=at(0,0.01,bo(0)).y;
  }else if(ht===0){
    surf((az,u)=>at(az,Math.max(0.01,edge(az)*u),0.09),hat());
    surf((az,u)=>{const q=at(az,edge(az)+9*u,0.09+0.2*u);q.y-=0.03*u;return q},hat(),120,8);
    surf((az,u)=>at(az,edge(az)-9+6*u,0.103),cream(),120,2);
  }else if(ht===1){ /* 棒球帽 */
    surf((az,u)=>at(az,Math.max(0.01,edge(az)*u),0.095),hat());
    surf((az,u)=>{const b=az*52/180,q=at(b,edge(b)-1,0.095),w=Math.cos(b/52*Math.PI/2);q.z+=0.46*u*Math.sqrt(Math.max(0,w));q.y-=0.15*u*Math.sqrt(Math.max(0,w));return q},soft(new T.Color(cw[2]).multiplyScalar(0.82).getHex(),0.7,0xffffff,0.15,0.12),80,8);
    const bt=new T.Mesh(new T.SphereGeometry(0.06,20,14),cream());bt.position.set(0,topY+0.01,0);bt.scale.y=0.6;f.head.add(bt);
    const lg=at(0,30,0.105),c=new T.Mesh(new T.SphereGeometry(0.11,28,18),cream());c.position.copy(lg);c.scale.z=0.25;c.lookAt(lg.clone().multiplyScalar(2));f.head.add(c);
  }else if(ht===2){ /* 毛帽 */
    const bo=th=>0.1+0.1*Math.pow(Math.max(0,1-th/60),1.3);
    surf((az,u)=>{const th=Math.max(0.01,edge(az)*u);return at(az,th,bo(th))},hat(),120,32);
    surf((az,u)=>at(az,edge(az)-13+14*u,0.1+0.05*Math.sin(u*Math.PI)+0.004*Math.abs(Math.sin(az*30*D))),cream(),360,10);
    topY=at(0,0.01,bo(0)).y;
  }else topY=at(0,0.01,hs===3&&!girl?0.11:hs===6&&!girl?0.19:hs===4&&!girl?0.03:0.055).y;
  /* 嫩芽 */
  const leaf=soft(0x6fc24a,0.55,0xe2ffb0,0.25,0.14);
  const st=new T.Mesh(new T.CylinderGeometry(0.025,0.035,0.2,12),leaf);st.position.set(0,topY+0.08,0);f.head.add(st);
  [-1,1].forEach(q=>{const l=new T.Mesh(new T.SphereGeometry(0.13,24,16),leaf);l.scale.set(1.25,0.32,0.75);l.position.set(q*0.14,topY+0.21,0);l.rotation.z=q*0.45;f.head.add(l)});
  if(girl&&hs!==1){ /* 雙馬尾／雙丸子／側馬尾 */
    const hair=soft(0x5a3224,0.65,0xc99070,0.18,0.08),tie=soft(0xf5b841,0.55,0xfff0b0,0.3,0.14);
    /* 一體成形：髮根埋在頭髮裡 → 髮圈收束 → 下方飽滿的馬尾 */
    if(hs===2)[-1,1].forEach(s=>{ /* 丸子：圓球半埋進頭髮，底部套髮圈 */
      const base=ht===3?at(s*108,64,0.07):at(s*114,80,0.07),n=base.clone().normalize();
      const ball=new T.Mesh(new T.SphereGeometry(0.25,40,28),hair);ball.position.copy(base).addScaledVector(n,0.15);f.head.add(ball);
      const r=new T.Mesh(new T.TorusGeometry(0.17,0.042,14,44),tie);r.position.copy(base).addScaledVector(n,0.015);r.quaternion.setFromUnitVectors(V(0,0,1),n);f.head.add(r)});
    else (hs===3?[1]:[-1,1]).forEach(s=>{
      const K=hs===2?at(s*112,68,0.13):at(s*122,101,0.115);
      const sh=hs===2?'round':'blunt',P=(x,y)=>K.clone().add(V(s*x,y,0));
      const path={now:[[.08,-.17],[.17,-.34],[.22,-.5]],round:[[.05,.0],[.1,.0],[.17,-.01]],flip:[[.07,-.19],[.16,-.36],[.29,-.46],[.43,-.43]],blunt:[[.08,-.16],[.16,-.31],[.21,-.43]]}[sh];
      if(hs===3)path.splice(0,3,[.19,-.12],[.34,-.29],[.43,-.48]);
      const cur=new T.CatmullRomCurve3([hs===2?at(s*112,68,0.0):at(s*122,98,0.0),K,...path.map(p=>P(p[0],p[1]))]);
      let tk=0,best=9;for(let i=0;i<=200;i++){const d=cur.getPointAt(i/200).distanceTo(K);if(d<best){best=d;tk=i/200}}
      const old=new T.SplineCurve([[0,0.06],[tk,0.095],[tk+(1-tk)*0.25,0.17],[tk+(1-tk)*0.55,0.215],[tk+(1-tk)*0.82,0.165],[1,0]].map(p=>new T.Vector2(p[0],p[1]))).getPoints(200);
      const rise=(u,m,R)=>0.095+(R-0.095)*Math.sin(Math.min(1,u/m)*Math.PI/2);
      const rad=t=>{if(t<=tk)return 0.06+0.035*t/tk;const u=(t-tk)/(1-tk);
        if(sh==='round')return u<0.5?rise(u,0.5,0.25):0.25*Math.sqrt(Math.max(0,1-Math.pow((u-0.5)/0.5,2)));
        if(sh==='flip')return u<0.38?rise(u,0.34,0.165):0.165*(1-Math.pow((u-0.34)/0.66,2));
        const W=hs===3?0.25:0.21;if(sh==='blunt')return u<0.86?rise(u,0.86,W):W*Math.pow(Math.max(0,1-Math.pow((u-0.86)/0.14,2)),0.3);
        for(let i=1;i<old.length;i++)if(t<=old[i].x){const a=old[i-1],b=old[i];return a.y+(b.y-a.y)*(t-a.x)/Math.max(1e-6,b.x-a.x)}return 0};
      const N=48,M=14,pos=[],idx=[],n=V(1,0,0);
      for(let i=0;i<=N;i++){const t=i/N,c=cur.getPointAt(t),tg=cur.getTangentAt(t).normalize();
        n.sub(tg.clone().multiplyScalar(n.dot(tg))).normalize();const bn=V().crossVectors(tg,n),r=Math.max(0.0005,i===N?0:rad(t));
        for(let j=0;j<=M;j++){const q=j/M*Math.PI*2,v=c.clone().addScaledVector(n,Math.cos(q)*r).addScaledVector(bn,Math.sin(q)*r);pos.push(v.x,v.y,v.z)}}
      for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;idx.push(a,b,c,b,d,c)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
      f.head.add(new T.Mesh(g,hair));
      const r=new T.Mesh(new T.TorusGeometry(0.102,0.045,14,40),tie);r.position.copy(cur.getPointAt(tk));r.quaternion.setFromUnitVectors(V(0,0,1),cur.getTangentAt(tk).normalize());f.head.add(r)});
  }
  /* 背包與背帶 */
  const bag=soft(cw[3],0.65,0xfff0b0,0.2,0.14),dk=soft(cw[4],0.65,0xfff0b0,0.18,0.14);
  const b=new T.Mesh(rbox(0.66,0.68,0.34,0.14),bag);b.position.set(0,0.46,-0.54);f.upper.add(b);
  const pk=new T.Mesh(rbox(0.46,0.28,0.1,0.05),dk);pk.position.set(0,0.33,-0.72);f.upper.add(pk);
  [-1,1].forEach(s=>f.upper.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(s*0.26,0.78,-0.42),V(s*0.3,1.06,-0.1),V(s*0.32,0.86,0.29),V(s*0.36,0.5,0.38),V(s*0.4,0.24,0.18),V(s*0.3,0.2,-0.42)]),40,0.045,10),dk)));
  /* 服裝 */
  const body=f.upper.children[0],prof=girl&&(fit===0||fit===3)?[[-0.34,0.55],[-0.27,0.68],[-0.08,0.63],[0.35,0.5],[0.75,0.42],[0.99,0.34],[1.12,0.2]]:[[-0.1,0.44],[0.02,0.53],[0.3,0.52],[0.68,0.47],[0.96,0.39],[1.12,0.24]];
  /* 半徑直接取身體實際輪廓（曲線比折線略鼓） */
  const rAt=y=>{const P=body.children[0].geometry.parameters.points;let r=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(y>=Math.min(a.y,b.y)&&y<=Math.max(a.y,b.y)&&a.y!==b.y)r=Math.max(r,a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y))}return r||prof[prof.length-1][1]};
  const patch=(y0,y1,w,mat,off=0.014)=>{const pts=[];for(let i=0;i<=90;i++){const y=y0+(y1-y0)*i/90;pts.push(new T.Vector2(rAt(y)+off,y))}mat.side=T.DoubleSide;const m=new T.Mesh(new T.LatheGeometry(pts,w>3?64:28,-w,2*w),mat);body.add(m);return m};
  const onBody=(y,az,off=0.02)=>{const r=rAt(y)+off;return V(Math.sin(az)*r,y,Math.cos(az)*r*0.82)};
  const line=(pts,r,mat)=>f.upper.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,r,10),mat));
  const dot=(p,r,mat)=>{const m=new T.Mesh(new T.SphereGeometry(r,20,14),mat);m.position.copy(p);m.scale.z=0.6;f.upper.add(m)};
  const C=c=>soft(c,0.6,0xffffff,0.18,0.14),y0=girl&&(fit===0||fit===3)?-0.23:-0.06;
    if(girl&&(fit===1||fit===2||fit>=4)){ /* 女生褲裝：身形、下襬、褲頭改成和男生一樣 */
      const body0=f.upper.children[0],lathe=pts=>new T.LatheGeometry(pts.map(v=>new T.Vector2(Math.max(v[0],0.0001),v[1])),48);
      body0.children[0].geometry=lathe([[0,-0.1],[0.44,-0.09],[0.53,0.02],[0.52,0.3],[0.47,0.68],[0.39,0.96],[0.24,1.12],[0,1.15]]);
      body0.children.forEach(o=>{const g=o.isMesh&&o.geometry;if(g&&g.type==='TorusGeometry'){o.geometry=new T.TorusGeometry(0.47,0.075,16,56);o.position.y=0;o.material=C(PC)}});
      const w=new T.Mesh(lathe([[0,-0.2],[0.3,-0.18],[0.4,-0.02],[0.4,0.08],[0,0.08]]),C(PC));w.scale.z=0.82;f.hip.add(w)}
  const C_=c=>soft(c,0.6,0xffffff,0.18,0.14);
  if(girl&&(fit===0||fit===3)){ /* 女生洋裝（大學T、開襟外套）：不穿內搭褲，露出腿部膚色 */
    const skin=soft(0xeeaa88,0.62,0xff9fb6,0.18,0.07);
    f.legs.forEach(({th,kn})=>{[th.children.find(o=>o.isMesh),kn.children.find(o=>o.isMesh)].forEach(m=>{m.material=skin;m.scale.x*=0.9;m.scale.z*=0.9})});
    f.hip.children.forEach(o=>{if(o.isMesh)o.material=C_(cw[0])});
    f.arms.forEach(({el})=>{el.children[2].material=skin;el.children[3].material=skin});
  }
  if(fit===6){ /* 條紋短T（男女同版）：短褲到膝蓋，露出小腿膚色 */
    const skin=soft(0xeeaa88,0.62,0xff9fb6,0.18,0.07);
    f.legs.forEach(({th,kn})=>{const shin=kn.children.find(o=>o.isMesh),pants=th.children.find(o=>o.isMesh).material;shin.material=skin;shin.scale.x*=0.88;shin.scale.z*=0.88;
      });
    widePants(false);
  }
  if(fit===1||fit===2||fit===7) widePants(true); /* 帽T、吊帶褲、針織背心：直筒寬長褲 */
  /* 寬褲：每腳一整片網格，依高度分配給 腰／大腿／小腿，走路坐下時布料跟著彎，不會分段裂開 */
  function widePants(long){
    const A=0.515,B0=0.515*0.82,END=long?-0.82:-0.43,NR=long?22:14;
    const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
    f.root.updateMatrixWorld(true);
    f.legs.forEach(({th,kn})=>{
      const x0=th.position.x,q=x0>0?1:-1,mat=C(PC);mat.side=T.DoubleSide;mat.skinning=true;mat.morphTargets=true;
      const depth=y=>long?B0-(B0-0.31)*sm(-0.25,END,y):B0;
      const gap=y=>-0.006+(long?0.048:0.061)*sm(long?-0.2:-0.24,END,y);
      const ring=y=>{const G=gap(y),B=depth(y),p=[];for(let i=0;i<=40;i++){const t=Math.PI*i/40;p.push(V(q*(G+(A-G)*Math.pow(Math.sin(t),0.8)),y,B*Math.cos(t)))}
        for(let i=1;i<8;i++)p.push(V(q*G,y,-B+2*B*i/8));return p};
      const skin=g=>{const pos=g.attributes.position,si=[],sw=[],mp=[];
        for(let i=0;i<pos.count;i++){const y=pos.getY(i),lo=long?sm(-0.30,-0.54,y):0,hipW=1-sm(0,-0.24,y);
          si.push(0,1,2,0);sw.push(hipW,(1-hipW)*(1-lo),(1-hipW)*lo,0);
          const w=sm(0,-0.22,y),cx=q*0.22; /* 坐下：長褲前後收扁；短褲褲口往腿收圓 */
          if(long)mp.push(pos.getX(i),y,pos.getZ(i)*(1-0.5*w));else mp.push(cx+(pos.getX(i)-cx)*(1-0.42*w),y,pos.getZ(i)*(1-0.55*w))}
        g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));
        g.morphAttributes.position=[new T.Float32BufferAttribute(mp,3)];return g};
      const add=g=>{const m=new T.SkinnedMesh(skin(g),mat);m.frustumCulled=false;f.hip.add(m);m.updateMatrixWorld(true);m.bind(new T.Skeleton([f.hip,th,kn]));m.updateMorphTargets();m.userData.wide=1};
      const rows=[];for(let r=0;r<=NR;r++)rows.push(ring(END*r/NR));
      const n=rows[0].length,pos=[],idx=[];rows.forEach(r=>r.forEach(v=>pos.push(v.x,v.y,v.z)));
      for(let r=0;r<NR;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=a+n,d=b+n;idx.push(a,c,b,b,c,d)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();add(g);
      add(new T.TubeGeometry(new T.CatmullRomCurve3(rows[NR],true),120,0.022,10,true));
      if(long){[th,kn].forEach(o=>{const m=o.children.find(c=>c.isMesh&&!c.isSkinnedMesh);if(m)m.visible=false})}
    });
  }
  const shortSleeve=()=>{
    /* 短袖 */
    f.upper.children.forEach(o=>{const g=o.isMesh&&o.geometry;if(g&&g.type==='TorusGeometry'&&g.parameters.radius===0.27)o.geometry=new T.TorusGeometry(0.27,0.065,16,48)});
    f.upper.children[0].children.forEach(o=>{const g=o.isMesh&&o.geometry;if(g&&g.type==='TorusGeometry'&&g.parameters.radius===0.47)o.material=C(PC)});
    const warm=soft(0xeeaa88,0.62,0xff9fb6,0.18,0.07);
    f.arms.forEach(({sh,el})=>{const up=sh.children[0],fore=el.children[0],cuff=el.children[1],skin=warm,sleeve=up.material;el.children[2].material=warm;el.children[3].material=warm;
      const bare=new T.Mesh(up.geometry,skin);bare.scale.set(0.76,0.74,0.76);bare.position.y=-0.1;sh.add(bare);up.scale.set(1.02,0.5,1.02);
      fore.material=skin;fore.scale.set(0.8,1,0.8);cuff.visible=false;
      const hem=new T.Mesh(new T.TorusGeometry(0.128,0.034,14,40),sleeve);hem.position.y=-0.215;hem.rotation.x=Math.PI/2;sh.add(hem)});
  };
  const sleeves=(mat,cuffMat)=>f.arms.forEach(({sh,el})=>{sh.children[0].material=mat;el.children[0].material=mat;el.children[1].material=cuffMat});
  const collar=mat=>f.upper.children.forEach(o=>{const g=o.isMesh&&o.geometry;if(g&&g.type==='TorusGeometry'&&g.parameters.radius===0.27){o.geometry=new T.TorusGeometry(0.27,0.065,16,48);if(mat)o.material=mat}});
  const hemColor=mat=>body.children.forEach(o=>{const g=o.isMesh&&o.geometry;if(g&&g.type==='TorusGeometry')o.material=mat});
  /* 上寬下寬可變的前片（做 V 領用） */
  const vpatch=(ya,yb,wa,wb,mat,off)=>{const pos=[],idx=[],N=24,M=16;for(let i=0;i<=N;i++){const t=i/N,y=ya+(yb-ya)*t,w=wa+(wb-wa)*t,r=rAt(y)+off;for(let j=0;j<=M;j++){const a=-w+2*w*j/M;pos.push(Math.sin(a)*r,y,Math.cos(a)*r)}}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;idx.push(a,b,c,b,d,c)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();mat.side=T.DoubleSide;body.add(new T.Mesh(g,mat))};
  const points=(mat)=>[-1,1].forEach(q=>{const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(q*0.2,-0.02);sh.lineTo(q*0.1,-0.15);sh.lineTo(0,0);
    const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:0.02,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:2}),mat);m.position.set(q*0.015,1.09,0.33);m.rotation.x=-0.45;f.upper.add(m)});
  if(fit>=3) f.upper.children.forEach(o=>{const g=o.isMesh&&o.geometry;if(!g)return; /* 識別證與掛繩往前移，避免被衣服穿過 */
    if((g.type==='BoxGeometry'&&Math.abs(o.position.y-0.42)<0.01)||g.type==='PlaneGeometry'||(g.type==='TubeGeometry'&&g.parameters.radius===0.022))o.position.z+=0.035});
  if(fit===4){ /* 襯衫＋領結 */
    const w=()=>C(0xf7f6f2);patch(-0.07,1.135,3.1416,w(),0.018);sleeves(w(),w());collar(w());hemColor(w());points(w());
    line([0.9,0.6,0.3,0.05].map(y=>onBody(y,0.3,0.018)),0.008,C(0xd9d6cc));[0.72,0.2,0.04].forEach(y=>dot(onBody(y,0.3,0.028),0.027,C(cw[2])));
    [-1,1].forEach(q=>{const c=new T.Mesh(new T.ConeGeometry(0.075,0.15,24),C(cw[2]));c.rotation.z=q*Math.PI/2;c.position.set(q*0.075,1.01,0.41);c.scale.z=0.55;f.upper.add(c)});dot(V(0,1.01,0.43),0.04,C(cw[2]));
  }else if(fit===5){ /* 西裝外套 */
    const jc=[0x3d4a78,0x5a5f70,0xb0946a,0x2f6e63][o.color||0],jk=()=>C(jc),w=()=>C(0xf7f6f2);patch(-0.07,1.135,3.1416,jk(),0.018);sleeves(jk(),w());collar(w());hemColor(jk());
    vpatch(0.3,1.08,0.02,0.62,w(),0.02);points(w());
    [-1,1].forEach(q=>{line([[1.07,0.66],[0.85,0.55],[0.82,0.46],[0.55,0.27],[0.3,0.03]].map(([y,a])=>onBody(y,q*a,0.03)),0.036,C(new T.Color(jc).multiplyScalar(0.78).getHex()))});
    [0.19,0.04].forEach(y=>dot(onBody(y,0.12,0.032),0.038,C(0xf5b841)));
  }else if(fit===6){ /* 條紋短T */
    [0.05,0.27,0.49,0.71,0.93].forEach(y=>patch(y,y+0.11,3.1416,C(0xfff3e0),0.012));collar();shortSleeve();
    f.arms.forEach(({sh})=>{const r=new T.Mesh(new T.CylinderGeometry(0.156,0.156,0.05,32,1,true),C(0xfff3e0));r.position.y=-0.09;sh.add(r)});
  }else if(fit===7){ /* 針織背心＋襯衫 */
    const w=()=>C(0xf7f6f2),v=()=>C(cw[0]),d=()=>C(cw[1]);patch(-0.07,1.135,3.1416,w(),0.018);sleeves(w(),w());collar(w());hemColor(w());
    patch(-0.03,0.93,3.1416,v(),0.022);vpatch(0.55,0.935,0.02,0.6,w(),0.028);points(w());
    [-1,1].forEach(q=>line([[0.93,0.62],[0.74,0.33],[0.55,0.02]].map(([y,a])=>onBody(y,q*a,0.034)),0.026,d()));
    for(let y of [-0.02,0.05]){const t=new T.Mesh(new T.TorusGeometry(rAt(y)+0.026,0.022,10,64),d());t.rotation.x=Math.PI/2;t.position.y=y;body.add(t)}
  }
  if(fit===1){ /* 帽T */
    patch(0.05,0.25,0.75,C(cw[1]),0.02);
    [-1,1].forEach(s=>{line([onBody(1.03,s*0.5,0.05),onBody(0.86,s*0.62,0.035),onBody(0.68,s*0.66,0.035)],0.022,C(0xfff3e0));dot(onBody(0.66,s*0.66,0.04),0.045,C(0xfff3e0))});
    const hd=new T.Mesh(new T.SphereGeometry(0.38,32,20),C(cw[1]));hd.position.set(0,1.06,-0.26);hd.scale.set(1.45,0.62,0.85);f.upper.add(hd);
  }else if(fit===2){ /* 吊帶褲／吊帶裙 */
    shortSleeve();
    patch(y0,0.27,3.1416,C(PC),0.022);patch(0.25,0.66,0.72,C(PC),0.026);
    [-1,1].forEach(s=>{line([onBody(0.63,s*0.62,0.03),onBody(0.85,s*0.72,0.04),onBody(1.04,s*0.9,0.03)],0.04,C(PC));dot(onBody(0.6,s*0.6,0.04),0.048,C(0xf5b841))});
  }else if(fit===3){ /* 開襟外套＋內搭 */
    patch(y0,1.02,0.34,C(0xfff3e0),0.012);
    [-1,1].forEach(s=>line([1.02,0.8,0.55,0.3,y0].map(y=>onBody(y,s*0.35,0.018)),0.028,C(cw[1])));
    [0.2,0.02].forEach(y=>dot(onBody(y,0.47,0.03),0.04,C(0xf5b841)));
  }
  /* 領口改細、跟衣服同色（襯衫類維持白色細領）；女生袖口與下襬的白邊一併改同色 */
  const white=fit===4||fit===5||fit===7;
  f.upper.children.forEach(o=>{const g=o.isMesh&&o.geometry;if(g&&g.type==='TorusGeometry'&&g.parameters.radius===0.27){o.geometry=new T.TorusGeometry(0.262,0.032,14,56);o.material=C(white?0xf7f6f2:cw[1])}});
  { const cl=f.upper.children.find(o=>o.isMesh&&o.geometry.type==='TorusGeometry'&&o.geometry.parameters.radius===0.262);
    if(cl){const nk=new T.Mesh(new T.CylinderGeometry(0.2,0.225,0.24,40),soft(0xeeaa88,0.62,0xff9fb6,0.18,0.07));nk.position.set(cl.position.x,cl.position.y+0.08,cl.position.z);f.upper.add(nk)} }
  if(girl&&(fit===0||fit===1||fit===3)){
    f.arms.forEach(({el})=>{el.children[1].material=C(cw[1])});
    hemColor(C(cw[1]));
  }
  /* 女生洋裝坐下：裙子前片往上蓋成大腿上的裙面，後片收在座面上；腿從裙襬下方伸出 */
  if(girl&&(fit===0||fit===3)){
    const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
    f.root.updateMatrixWorld(true);
    const inv=new T.Matrix4().copy(f.upper.matrixWorld).invert(),list=[],skip=[f.headPivot,...f.arms.map(a=>a.sh)];
    const walk=o=>{if(skip.includes(o))return;if(o.isMesh&&!o.isSkinnedMesh){
        const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),back=new T.Matrix4().copy(m).invert(),g=o.geometry.clone(),P=g.attributes.position,v=new T.Vector3();
        const base=P.array.slice();let hit=false;
        for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);
          if(v.y<0.34){const fr=sm(0.02,0.36,v.z),u=sm(0.34,-0.3,v.y);
            const yf=v.y+(0.34-v.y)*0.80,yb=Math.max(v.y,-0.15+(v.y+0.34)*0.06);
            v.y=yb+(yf-yb)*fr;v.x*=1+0.05*u;v.z+=0.04*u*fr;hit=true}
          v.applyMatrix4(back);P.setXYZ(i,v.x,v.y,v.z)}
        if(hit){const sit=P.array.slice();g.computeVertexNormals();
          const N=g.attributes.normal,key=i=>base[3*i].toFixed(3)+','+base[3*i+1].toFixed(3)+','+base[3*i+2].toFixed(3),acc={};
          for(let i=0;i<P.count;i++){const k=key(i),a=acc[k]||(acc[k]=[0,0,0]);a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i)}
          for(let i=0;i<P.count;i++){const a=acc[key(i)],l=Math.hypot(...a)||1;N.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}
          const sitN=N.array.slice(),stand=o.geometry;g.attributes.position.array.set(sit);
          g.boundingSphere=null;list.push({o,stand,sit:g})}
      }o.children.forEach(walk)};
    walk(f.upper);
    f.sitSkirt=k=>list.forEach(e=>{e.o.geometry=k?e.sit:e.stand});
  }
  f.root.traverse(o=>{if(o.isMesh)o.castShadow=true});
  return f;
};

