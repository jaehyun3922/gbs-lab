// 3D 화면. 캐릭터는 ../world.js의 하댕이, 하냥이 모델을 그대로 가져와 DIMM 보드에 태운다.
import * as T from './vendor/three.js';
import {LEN,HBM,LANE,laneX,random} from './sim.js';
const LANES=['#3f8f78','#4a9c84','#3f8f78','#4a9c84','#3f8f78','#4a9c84','#3f8f78','#4a9c84'];
const DAY={sky:new T.Color('#bfe0ee'),h:2.1,s:2.3},DARK={sky:new T.Color('#0b1420'),h:.28,s:.08};

function fromFaces(faces){const p=[],n=[],c=[],col=new T.Color();for(const f of faces){col.set(f.base||f.c);for(let i=1;i<f.pts.length-1;i++)for(const j of [0,i,i+1]){p.push(...f.pts[j]);n.push(...(f.vertexNormals?.[j]||f.normal));c.push(col.r,col.g,col.b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
const lam=(color,o={})=>new T.MeshLambertMaterial({color,...o});
function picture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const FONT='Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';
const plate=(text,bg,fg)=>picture(512,144,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=`800 92px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+6)});
const cube=(text,bg,fg)=>picture(128,128,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=fg;x.lineWidth=8;x.strokeRect(10,10,w-20,h-20);x.fillStyle=fg;x.font=`800 84px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2+6)});

export class Stage{
 constructor(canvas){
  this.r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});this.r.outputColorSpace=T.SRGBColorSpace;
  this.ratio=Math.min(2,devicePixelRatio||1);this.r.setPixelRatio(this.ratio);
  this.scene=new T.Scene();this.scene.background=DAY.sky.clone();this.scene.fog=new T.Fog(DAY.sky.clone(),70,230);
  this.cam=new T.PerspectiveCamera(60,1,.1,400);this.hemi=new T.HemisphereLight('#ffffff','#7fa695',DAY.h);this.sun=new T.DirectionalLight('#fff3dc',DAY.s);this.sun.position.set(-4,8,6);
  this.scene.add(this.hemi,this.sun,this.sun.target);this.riders=new Map();this.track=null;this.dark=0;this.slowFrames=0;this.o=new T.Object3D();
  this.geo={cat:fromFaces(GBSWorld.figure('cat').mesh),dog:fromFaces(GBSWorld.figure('dog').mesh)};this.skin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  this.board=this.boardGeo();this.ground();this.city();addEventListener('resize',()=>this.size());this.size()}
 boardGeo(){const m=[],B=(...a)=>GBSWorld.box(m,...a);B(0,.10,0,1.25,.12,3.1,'#1c6b4c');for(const z of [-1.18,1.18])for(const x of [-.32,.32])B(x,.20,z,.44,.10,.46,'#25272b');for(let i=0;i<12;i++)if(i!==5)for(const s of [-1,1])B(s*.615,.10,-1.38+i*.25,.05,.14,.15,'#e2b049');return fromFaces(m)}
 size(){const w=innerWidth,h=innerHeight;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
 box(w,h,d,c,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);this.scene.add(m);return m}
 // list=[x,y,z,sx,sy,sz,색?]
 many(geo,mat,list,to=this.scene){const m=new T.InstancedMesh(geo,mat,Math.max(1,list.length)),o=this.o,c=new T.Color();m.count=list.length;list.forEach(([x,y,z,a=1,b=1,d=1,col],i)=>{o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.set(a,b,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(col)m.setColorAt(i,c.set(col))});m.frustumCulled=false;to.add(m);return m}
 ground(){
  this.box(400,.2,LEN+500,'#206b52',0,-.32,-LEN/2);
  for(let i=0;i<8;i++){const inner=i>1&&i<6,a=inner?60:-HBM,len=inner?LEN+120:LEN+60-HBM;this.box(LANE-.12,.2,len,LANES[i],laneX(i),-.1,a-len/2)}
  // 금색 배선과 시작선, 결승선
  const gold=[];for(const s of [-1,1]){gold.push([s*6.3,.02,-HBM/2+30,.14,.06,HBM+60]);gold.push([s*12.3,.02,-(HBM+LEN+60)/2,.14,.06,LEN+60-HBM])}
  for(let z=60;z>-LEN-100;z-=26)for(const s of [-1,1])gold.push([s*31,-.2,z,36,.05,.35]);
  this.many(new T.BoxGeometry(1,1,1),lam('#e2b049'),gold);
  const checks=[];for(const [z,a,b] of [[-3,2,5],[-LEN,0,7]])for(let i=a;i<=b;i++)for(let k=0;k<4;k++)for(let j=0;j<2;j++)if((k+j)%2)checks.push([laneX(i)-1.1+k*.73,.02,z-j*.73,.73,.04,.73]);
  this.many(new T.BoxGeometry(1,1,1),lam('#f5f7f4'),checks);
  this.arch(-HBM,13.4,'HBM 구간','#ff7a4d','#1f0f09');this.arch(-LEN,13.4,'도착','#ffffff','#15231d')}
 arch(z,half,text,bg,fg){for(const s of [-1,1])this.box(.7,8,.7,'#2c3431',s*half,4,z);const m=new T.Mesh(new T.PlaneGeometry(10,2.8),new T.MeshBasicMaterial({map:plate(text,bg,fg)}));m.position.set(0,8,z+.4);this.scene.add(m);this.box(half*2+.7,.7,.7,'#2c3431',0,8,z)}
 // 길가: 검은 칩 패키지, 콘덴서, 뒤로 갈수록 많아지는 적층 다이 탑
 city(){const r=random(7),chips=[],legs=[],marks=[],caps=[],die=[];
  for(let z=70;z>-LEN-160;z-=17)for(const s of [-1,1]){const near=z<-HBM+30?19:12.5,x=s*(near+3+r()*5),w=5+r()*4,d=8+r()*4,h=1.6+r()*r()*7;
   if(r()<(z<-HBM+40?.65:.16)){const n=6+Math.floor(r()*7);for(let i=0;i<n;i++)die.push([x,.5+i*.95,z,w-.6,.68,d-2,['#7fa8d8','#a9c4e6','#6f93c4'][i%3]]);chips.push([x,.02,z,w,.3,d,'#33393b'])}
   else{chips.push([x,h/2-.2,z,w,h,d,r()<.5?'#2d3234':'#3a4143']);marks.push([x-w*.3,h-.19,z+d*.32,.7,.04,.7]);for(let k=0;k<6;k++)legs.push([x-s*(w/2+.35),.1,z-d/2+1+k*(d-2)/5,.9,.3,.5])}
   if(r()<.8)caps.push([s*(near-3.2),.65,z+8,1,1,1,r()<.5?'#d9a066':'#d6dcd8']);
   if(r()<.5){const H=5+r()*16;chips.push([s*(34+r()*22),H/2,z,9+r()*7,H,11,'#4a5553'])}}
  const b=new T.BoxGeometry(1,1,1);this.many(b,lam('#fff'),chips);this.many(b,lam('#dfe5e3'),legs);this.many(b,lam('#c9d0cd'),marks);this.many(b,lam('#fff'),die);this.many(new T.CylinderGeometry(.62,.62,1.5,14),lam('#fff'),caps)}
 setTrack(track){if(this.track)this.scene.remove(this.track);const g=this.track=new T.Group();this.scene.add(g);const b=new T.BoxGeometry(1,1,1),pick=k=>track.filter(q=>q.k===k);
  this.slot=new Map();this.data=[0,1].map(bit=>{const list=pick('data').filter(q=>q.id%2===bit),m=this.many(b,new T.MeshLambertMaterial({map:cube(bit,bit?'#fff6d8':'#ffffff',bit?'#d7551f':'#1c5fa8'),emissive:'#ffffff',emissiveIntensity:.12}),list.map(q=>[laneX(q.l),.95,-q.d,.8,.8,.8]),g);list.forEach((q,i)=>this.slot.set(q.id,{m,i,q}));return{m,list}});this.taken=new Set();
  this.many(b,new T.MeshLambertMaterial({map:cube('×','#8e2433','#ffd3cc')}),pick('bad').map(q=>[laneX(q.l),.75,-q.d,2,1.5,1.2]),g);
  for(const [k,text,bg,fg] of [['ref','리프레시','#ffd23f','#2b2203'],['nand','낸드 저장','#1f56c4','#ffffff']]){const list=pick(k),mat=new T.MeshBasicMaterial({color:bg});
   this.many(b,mat,list.map(q=>[laneX(q.l),.03,-q.d,2.7,.06,4]),g);this.many(b,mat,list.flatMap(q=>[-1.35,1.35].map(s=>[laneX(q.l)+s,1.7,-q.d,.16,3.4,.16])),g);
   const p=this.many(new T.PlaneGeometry(2.86,.8),new T.MeshBasicMaterial({map:plate(text,bg,fg)}),list.map(q=>[laneX(q.l),3.6,-q.d]),g);p.renderOrder=1}}
 take(id){this.taken.add(id);const s=this.slot?.get(id);if(!s)return;this.o.scale.setScalar(0);this.o.updateMatrix();s.m.setMatrixAt(s.i,this.o.matrix);s.m.instanceMatrix.needsUpdate=true}
 spin(t,d){for(const {m,list} of this.data||[]){let hit=false;list.forEach((q,i)=>{if(q.d<d-6||q.d>d+75||this.taken.has(q.id))return;this.o.position.set(laneX(q.l),.95+Math.sin(t*4+q.d)*.1,-q.d);this.o.rotation.set(0,Math.sin(t*2.2+q.d*.2)*.7,0);this.o.scale.setScalar(.8);this.o.updateMatrix();m.setMatrixAt(i,this.o.matrix);hit=true});if(hit)m.instanceMatrix.needsUpdate=true}}
 setRiders(list,me){
  for(const [id,r] of this.riders)if(!list.some(q=>q.id===id&&q.name===r.name&&q.kind===r.kind)){this.scene.remove(r.g);r.tag.material.map.dispose();r.tag.material.dispose();this.riders.delete(id)}
  for(const q of list){if(this.riders.has(q.id))continue;const g=new T.Group(),body=new T.Mesh(this.geo[q.kind],this.skin),board=new T.Mesh(this.board,this.skin);body.position.y=.16;body.rotation.y=Math.PI;g.add(body,board);
   const glow=new T.Mesh(new T.CircleGeometry(1.5,24),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.5,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.y=.035;glow.scale.set(.75,1.35,1);g.add(glow);
   const mine=q.id===me,tag=new T.Sprite(new T.SpriteMaterial({map:picture(384,96,(x,w,h)=>{x.font=`800 50px ${FONT}`;const tw=Math.min(w-12,x.measureText(q.name).width+44);x.fillStyle=mine?'#ff7a4d':'#ffffff';x.beginPath();x.roundRect((w-tw)/2,8,tw,h-16,16);x.fill();x.fillStyle='#15231d';x.textAlign='center';x.textBaseline='middle';x.fillText(q.name,w/2,h/2+4,w-40)}),depthTest:false}));tag.scale.set(2.2,.55,1);tag.position.y=2.5;tag.renderOrder=5;g.add(tag);
   this.scene.add(g);this.riders.set(q.id,{...q,g,body,board,glow,tag,px:0})}}
 pose(id,x,d,bat,t,o={}){const r=this.riders.get(id);if(!r)return;const vx=x-r.px;r.px=x;const lean=Math.max(-.35,Math.min(.35,-vx*2.2));r.lean=(r.lean||0)*.8+lean*.2;
  r.g.position.set(x,o.y||0,-d+(o.back||0));r.g.rotation.set(0,o.turn||0,0);const hop=o.stall?0:Math.sin(t*9+d*.05)*.035;r.board.position.y=.14+hop;r.body.position.y=.34+hop;r.body.rotation.set(o.stall?.12*Math.sin(t*30):0,Math.PI,r.lean);r.board.rotation.z=r.lean*.6;
  r.glow.material.opacity=o.stall?0:.12+.5*bat/100;r.glow.material.color.set(bat<30?'#ff5a3c':'#ffd23f');r.tag.visible=!o.noTag}
 // 보여 줄 가로 폭(half)이 화면에 다 들어오도록 화각을 맞춘다.
 view(eye,at,half,dist,ease=1){const v=2*Math.atan(half/dist/this.cam.aspect)*180/Math.PI,f=Math.max(48,Math.min(82,v));this.cam.fov+=(f-this.cam.fov)*ease;this.cam.updateProjectionMatrix();
  this.eye??=new T.Vector3(...eye);this.at??=new T.Vector3(...at);this.eye.lerp(new T.Vector3(...eye),ease);this.at.lerp(new T.Vector3(...at),ease);this.cam.position.copy(this.eye);this.cam.lookAt(this.at)}
 draw(dt,dark){this.dark+=((dark?1:0)-this.dark)*Math.min(1,dt*(dark?14:4));const k=this.dark;this.hemi.intensity=DAY.h+(DARK.h-DAY.h)*k;this.sun.intensity=DAY.s+(DARK.s-DAY.s)*k;this.scene.background.lerpColors(DAY.sky,DARK.sky,k);this.scene.fog.color.copy(this.scene.background);
  // 느린 기기에서는 해상도를 단계적으로 낮춘다.
  if(dt>.028&&dt<.3)this.slowFrames++;else this.slowFrames=Math.max(0,this.slowFrames-1);if(this.slowFrames>45&&this.ratio>.75){this.ratio=Math.max(.75,this.ratio*.75);this.r.setPixelRatio(this.ratio);this.size();this.slowFrames=0}
  this.r.render(this.scene,this.cam)}
}
