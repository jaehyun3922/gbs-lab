'use strict';
/* GBS LAB — shared previsualization scene, rendered from two viewpoints.
   Meter-space mesh geometry; no external 3D dependency or photo billboard. */
const GBSPrevis=(()=>{
 const v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),
 dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const palette={wall:'#a8a193',floor:'#8b9187',cream:'#ded6bc',ink:'#263c42',copper:'#b7754f',green:'#607d66',dark:'#293239',skin:'#d6b494',white:'#e5e1d5'};
 const key=norm(v(-.6,.9,.55));
 function tint(hex,n){let a=hex.replace('#','');return '#'+[0,2,4].map(i=>Math.round(clamp(parseInt(a.slice(i,i+2),16)*n,0,255)).toString(16).padStart(2,'0')).join('')}
 function face(out,pts,c,kind='solid',shade=true,vertexNormals=null){let normal=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]))),n=shade?.67+.36*Math.max(0,dot(normal,key))+.10*Math.max(0,normal[1]):1;out.push({pts,c:shade?tint(c,n):c,base:c,kind,normal,vertexNormals,cull:shade&&kind==='solid'})}
 function box(out,x,y,z,w,h,d,c,kind='solid',basis=null){let origin=v(x,y,z),p=(a,b,e)=>add(origin,basis?add(add(mul(basis[0],a*w/2),mul(basis[1],b*h/2)),mul(basis[2],e*d/2)):v(a*w/2,b*h/2,e*d/2)),a=p(-1,-1,-1),b=p(1,-1,-1),c1=p(1,1,-1),d1=p(-1,1,-1),e=p(-1,-1,1),f=p(1,-1,1),g=p(1,1,1),h1=p(-1,1,1);
 for(let pts of [[a,d1,c1,b],[e,f,g,h1],[a,e,h1,d1],[b,c1,g,f],[d1,h1,g,c1],[a,b,f,e]])face(out,pts,c,kind)}
 function ellipsoid(out,center,r,c,seg=12,rings=8,kind='solid'){for(let j=0;j<rings;j++){let t0=-Math.PI/2+j*Math.PI/rings,t1=-Math.PI/2+(j+1)*Math.PI/rings;
 for(let i=0;i<seg;i++){let a0=i*2*Math.PI/seg,a1=(i+1)*2*Math.PI/seg,p=(t,a)=>add(center,v(r[0]*Math.cos(t)*Math.cos(a),r[1]*Math.sin(t),r[2]*Math.cos(t)*Math.sin(a)));
 let pts=[p(t0,a0),p(t1,a0),p(t1,a1),p(t0,a1)];face(out,pts,c,kind,true,pts.map(q=>norm(sub(q,center).map((x,j)=>x/(r[j]*r[j])))))
 }}}
 function tube(out,A,B,ra,rb,c,seg=10,kind='solid'){const axis=norm(sub(B,A)),s=norm(cross(axis,Math.abs(axis[1])>.94?v(0,0,1):v(0,1,0))),u=norm(cross(axis,s));let ring=(P,r,a)=>add(P,add(mul(s,r*Math.cos(a)),mul(u,r*Math.sin(a))));for(let i=0;i<seg;i++){let a=i*Math.PI*2/seg,b=(i+1)*Math.PI*2/seg;const side=a=>norm(add(add(mul(s,Math.cos(a)),mul(u,Math.sin(a))),mul(axis,(ra-rb)/(Math.hypot(...sub(B,A))||1))));face(out,[ring(A,ra,a),ring(A,ra,b),ring(B,rb,b),ring(B,rb,a)],c,kind,true,[side(a),side(b),side(b),side(a)])}face(out,Array.from({length:seg},(_,i)=>ring(B,rb,(seg-i)*Math.PI*2/seg)),c,kind)}
 function disc(out,x,z,rx,rz,c,y=.008){const floor=[166,166,158],dark=[101,104,100];for(let i=0;i<9;i++){let q=1-i*.065,m=.05+i*.048,hex='#'+floor.map((v,j)=>Math.round(v+(dark[j]-v)*m).toString(16).padStart(2,'0')).join('');face(out,Array.from({length:36},(_,j)=>v(x+Math.cos(j*Math.PI/18)*rx*q,y+i*.0006,z+Math.sin(j*Math.PI/18)*rz*q)),hex,'shadow',false)}}
 function arch(out,x,z,width,height,c){let outer=[],inner=[],r=width/2,ri=r-.095,base=height-r;for(let i=0;i<=24;i++){let t=Math.PI*i/24;outer.push(v(x+Math.cos(t)*r,base+Math.sin(t)*r,z));inner.push(v(x+Math.cos(t)*ri,base+Math.sin(t)*ri,z+.015))}
 for(let i=0;i<24;i++)face(out,[outer[i],outer[i+1],inner[i+1],inner[i]],c,'solid',false);
 box(out,x-r+.05,base/2,z,.10,base,.09,c);box(out,x+r-.05,base/2,z,.10,base,.09,c)}
 function torus(out,center,major,minor,col,seg=32,rings=12){let pos=(a,b)=>add(center,v((major+minor*Math.cos(b))*Math.cos(a),(major+minor*Math.cos(b))*Math.sin(a),minor*Math.sin(b))),normal=(a,b)=>v(Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b));for(let j=0;j<seg;j++){let a=j*2*Math.PI/seg,c=(j+1)*2*Math.PI/seg;for(let i=0;i<rings;i++){let b=i*2*Math.PI/rings,d=(i+1)*2*Math.PI/rings;let uv=[[a,b],[c,b],[c,d],[a,d]],pts=uv.map(([x,y])=>pos(x,y));face(out,pts,col,'solid',true,uv.map(([x,y])=>normal(x,y)))}}}
 function makeSet(){const m=[];
 // Subdivided limestone floor supports smooth ambient/contact lighting.
 for(let x=-10;x<10;x+=.85)for(let z=-7;z<23;z+=.85)face(m,[v(x,0,z),v(x,0,z+.85),v(x+.85,0,z+.85),v(x+.85,0,z)],'#c7c7c3','floor',true);
 // Back wall with a large blue-grey recess and subtly lit vertical slats.
 for(let x=-10;x<10;x+=.65)for(let y=0;y<6;y+=.65)face(m,[v(x,y,-6),v(x+.65,y,-6),v(x+.65,y+.65,-6),v(x,y+.65,-6)],'#ded6c9','wall',true);
 box(m,0,2.65,-5.90,4.9,5.3,.08,'#7c888d','wall');
 for(let x of [-2.5,2.5]){box(m,x,2.6,-5.83,.10,5.2,.14,'#cec2a9','wall');box(m,x+(x<0?-.06:.06),2.6,-5.78,.035,5.1,.055,'#e9c28a','wall')}
 for(let i=-3;i<=3;i++){if(!i)continue;box(m,i*2.9,2.6,-5.79,.025,5.2,.055,'#b7aa9a','wall')}
 // A large bronze ring for background-scale parallax, refined cylindrical plinth.
 tube(m,v(-2.85,0,-3.3),v(-2.85,.66,-3.3),.50,.50,'#d7c8b4',36);
 torus(m,v(-2.85,1.29,-3.3),.52,.075,'#b78960');
 // Deep-blue architectural column on the opposite side rather than a toy prop.
 box(m,3.45,.63,-3.45,1.12,1.26,.92,'#6c7d87');
 ellipsoid(m,v(3.45,1.60,-3.45),v(.37,.37,.37),'#e0a785',24,14);
 // Neutral near-depth markers positioned off the subject's travel path.
 tube(m,v(-3.05,0,1.55),v(-3.05,.80,1.55),.36,.36,'#9ba9aa',30);
 ellipsoid(m,v(-3.05,1.03,1.55),v(.225,.225,.225),'#ece4cd',24,14);
 tube(m,v(3.05,0,1.05),v(3.05,.55,1.05),.30,.30,'#c99b79',30);
 torus(m,v(3.05,.89,1.05),.27,.045,'#b4c2c7',24,10);
 return m;}
 const set=makeSet();
 function loft(out,rings,col,seg=24){const point=(j,a)=>add(rings[j][0],v(rings[j][1]*Math.cos(a),0,rings[j][2]*Math.sin(a))),normal=(j,a)=>{let v1=rings[Math.max(0,j-1)],v2=rings[Math.min(rings.length-1,j+1)],dy=v2[0][1]-v1[0][1]||1,rx=rings[j][1],rz=rings[j][2],slope=(v2[1]-v1[1])/dy*Math.cos(a)**2+(v2[2]-v1[2])/dy*Math.sin(a)**2,centerSlope=(v2[0][0]-v1[0][0])/dy*Math.cos(a)+(v2[0][2]-v1[0][2])/dy*Math.sin(a);return norm(v(Math.cos(a)/Math.max(.02,rx),-(slope+centerSlope)/Math.max(.02,(rx+rz)/2),Math.sin(a)/Math.max(.02,rz)))};
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<seg;i++){let a=i*2*Math.PI/seg,b=(i+1)*2*Math.PI/seg,uv=[[j,a],[j+1,a],[j+1,b],[j,b]];face(out,uv.map(([k,t])=>point(k,t)),col,'solid',true,uv.map(([k,t])=>normal(k,t)))}
 face(out,Array.from({length:seg},(_,i)=>point(rings.length-1,-i*2*Math.PI/seg)),col);
 }
 // 흰 강아지 캐릭터: 면이 보이는 폴리곤 메시. 앞쪽은 +z, 바닥은 y=0, 키 약 1.78m.
 const FUR='#d3d8de',DARK='#24262b';
 function dog(walkPhase=null,collar='#3d8bdb'){
 const m=[],swing=walkPhase===null?0:Math.sin(walkPhase),bob=walkPhase===null?0:Math.abs(Math.cos(walkPhase))*.025;
 // 수평 단면을 쌓고 면마다 밝기를 조금씩 달리해 로우폴리 질감을 만든다.
 function poly(rings,col,seg=12,vary=.035){
 const pts=rings.map(([x,y,z,rx,rz],j)=>Array.from({length:seg},(_,i)=>{const a=(i+(j%2?.5:0))*Math.PI*2/seg;return v(x+Math.cos(a)*rx,y,z+Math.sin(a)*rz)}));
 const tri=(a,b,c,n)=>face(m,[a,b,c],tint(col,1+((n*37%11)/10-.5)*2*vary));
 for(let j=0;j<pts.length-1;j++)for(let i=0;i<seg;i++){const k=(i+1)%seg,A=pts[j],B=pts[j+1],n=i*5+j*13;
 if(j%2){tri(A[i],B[i],B[k],n);if(true)tri(A[i],B[k],A[k],n+3)}else{tri(A[i],B[i],A[k],n);tri(A[k],B[i],B[k],n+3)}}
 face(m,pts[0],col);face(m,[...pts.at(-1)].reverse(),col)}
 const body=[[.17,.20,.18],[.21,.34,.28],[.29,.43,.355],[.42,.465,.39],[.56,.455,.385],[.70,.445,.37],[.82,.462,.37],[.90,.475,.375],[1.02,.482,.385],[1.15,.476,.385],[1.28,.462,.375],[1.40,.432,.35],[1.49,.375,.305],[1.55,.28,.23],[1.585,.13,.11]];
 poly(body.map(([y,x,z])=>[0,y,0,x,z]),FUR,20);
 // 얼굴 요소를 몸 표면에 붙이기 위한 앞면 깊이
 const surf=(x,y)=>{let j=Math.max(0,body.findIndex(q=>q[0]>=y)-1),a=body[j],b=body[j+1],q=(y-a[0])/(b[0]-a[0]),rx=a[1]+(b[1]-a[1])*q,rz=a[2]+(b[2]-a[2])*q,z=rz*Math.sqrt(Math.max(0,1-(x/rx)**2));
 const e=1-(x/.155)**2-((y-1.205)/.085)**2;return e>0?Math.max(z,.335+.10*Math.sqrt(e)):z};
 const decal=(points,cx,cy,col,lift)=>{const at=([x,y])=>v(x,y,surf(x,y)+lift),c=at([cx,cy]);for(let i=0;i<points.length;i++){face(m,[c,at(points[i]),at(points[(i+1)%points.length])],col,'solid',false);m.at(-1).cull=false;m.at(-1).doubleSided=true}};
 const oval=(cx,cy,rx,ry,n=10)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i*2*Math.PI/n)*rx,cy+Math.sin(i*2*Math.PI/n)*ry]);
 ellipsoid(m,v(0,1.205,.335),v(.155,.085,.10),'#dadee3',12,8);
 for(const s of [-1,1]){
 poly([[s*.285,1.36,-.01,.150,.10],[s*.295,1.50,-.01,.140,.085],[s*.298,1.62,-.01,.112,.066],[s*.290,1.72,-.01,.070,.044],[s*.283,1.775,-.01,.026,.02]],FUR,8);
 const ear=[[-.052,1.50],[.052,1.50],[.055,1.60],[.022,1.69],[-.022,1.69],[-.055,1.60]].map(([x,y])=>v(s*.293+x,y,y<1.55?.094:y<1.65?.070:.050));
 face(m,s>0?ear:ear,'#e58583','solid',false);m.at(-1).cull=false;m.at(-1).doubleSided=true;
 // 눈, 하이라이트, 눈썹, 볼터치
 const ex=s*.172,ey=1.285,ez=surf(ex,ey);ellipsoid(m,v(ex,ey,ez-.002),v(.040,.046,.026),'#202228',10,8);ellipsoid(m,v(ex+.013,ey+.017,ez+.020),v(.011,.011,.008),'#ffffff',6,4);
 const brow=[-.032,-.012,.012,.032].map((d,i)=>v(ex+s*.008+d,1.395+(i===1||i===2?.018:0),surf(ex+d,1.395)+.010));for(let i=0;i<3;i++)tube(m,brow[i],brow[i+1],.010,.010,DARK,6);
 decal(oval(s*.310,1.215,.058,.040),s*.310,1.215,'#ee8f82',.012);
 // 다리와 짧은 팔
 const step=s*swing*.13,lift=Math.max(0,s*swing)*.035;
 poly([[s*.215,lift,.03+step,.110,.125],[s*.215,.03+lift,.03+step,.135,.155],[s*.220,.12+lift*.6,.015+step*.8,.170,.180],[s*.225,.24,step*.4,.200,.225],[s*.205,.36,0,.200,.25]],FUR,10);
 const arm=-s*swing*.12;
 poly([[s*.590,.415,.03+arm,.055,.06],[s*.600,.45,.03+arm,.110,.115],[s*.592,.54,.02+arm*.8,.138,.135],[s*.550,.66,.01+arm*.5,.138,.135],[s*.480,.77,arm*.2,.125,.13],[s*.390,.865,0,.08,.10]],FUR,9);
 // 목끈
 const sx=s*.18,top=surf(sx,.87)+.030,bot=surf(sx,.62)+.030;tube(m,v(sx,.88,top),v(sx,.63,bot),.012,.012,DARK,6);ellipsoid(m,v(sx,.605,bot+.004),v(.036,.036,.034),DARK,8,6);
 }
 // 머리털, 코, 입, 꼬리
 for(const [x,h,lean] of [[-.085,.075,-.012],[-.02,.115,-.025],[.055,.060,.03]])poly([[x,1.535,.03,.05,.05],[x+lean*.4,1.58+h*.35,.03,.034,.03],[x+lean,1.58+h,.03,.004,.004]],FUR,5);
 ellipsoid(m,v(0,1.247,.424),v(.046,.029,.030),'#34302f',8,6);
 decal([[-.105,1.178],[-.052,1.166],[0,1.190],[.052,1.166],[.105,1.178],[.072,1.143],[.028,1.130],[-.028,1.130],[-.072,1.143]],0,1.158,'#30201f',.014);
 decal([[-.035,1.146],[0,1.153],[.035,1.146],[.018,1.134],[-.018,1.134]],0,1.144,'#d9746c',.018);
 poly([[0,.40,-.36,.07,.07],[.02,.46,-.45,.12,.11],[.03,.56,-.48,.13,.12],[.02,.65,-.45,.09,.08],[0,.70,-.41,.02,.02]],FUR,8);
 // 목줄: 검은 띠 위에 칸이 나뉜 파란 띠, 버클, 메달
 const band=(y0,y1,rx,rz,col,skip)=>{const n=36,p=(i,y)=>{const a=i*2*Math.PI/n+Math.PI/2;return v(Math.cos(a)*rx,y,Math.sin(a)*rz)};for(let i=0;i<n;i++){if(skip?.(i))continue;face(m,[p(i,y0),p(i,y1),p(i+1,y1),p(i+1,y0)],col)}
 for(let i=0;i<n;i++){if(skip)break;face(m,[p(i,y1),v(p(i,y1)[0]*.93,y1,p(i,y1)[2]*.93),v(p(i+1,y1)[0]*.93,y1,p(i+1,y1)[2]*.93),p(i+1,y1)],col);m.at(-1).cull=false;m.at(-1).doubleSided=true}};
 band(.855,.940,.500,.402,DARK);band(.870,.925,.506,.408,collar,i=>i%6===5&&i!==35);
 const z=.408;box(m,0,.898,z+.008,.150,.094,.036,'#aeb4ba');box(m,0,.898,z+.026,.096,.044,.010,'#26282d');box(m,0,.838,z+.012,.020,.05,.014,'#b9bec3');
 const my=.735,mz=surf(0,my)+.034;tube(m,v(0,my,mz-.022),v(0,my,mz+.006),.106,.106,'#dfa23c',20);tube(m,v(0,my,mz+.004),v(0,my,mz+.014),.094,.094,'#d6482f',20);
 for(const [rad,col,dz] of [[.106,'#e3a840',.0065],[.092,'#d6482f',.0145]]){face(m,Array.from({length:20},(_,i)=>v(Math.cos(i*Math.PI/10)*rad,my+Math.sin(i*Math.PI/10)*rad,mz+dz)),col);m.at(-1).cull=false}
 for(const d of [-.027,.027]){box(m,d,my,mz+.017,.009,.120,.006,'#f0b445');box(m,0,my+d,mz+.017,.140,.009,.006,'#f0b445')}
 if(bob)for(const o of m)o.pts=o.pts.map(q=>q[1]>.3?v(q[0],q[1]+bob,q[2]):q);
 return m}
 const place=(mesh,x,z,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),r=q=>v(q[0]*c+q[2]*s,q[1],q[2]*c-q[0]*s);return mesh.map(o=>({...o,pts:o.pts.map(q=>add(r(q),v(x,0,z))),normal:r(o.normal),vertexNormals:o.vertexNormals?.map(r)}))};
 const dogStill=dog(),dogFriend=dog(null,'#3fae7d');
 function subjects(p,t,k){const walking=['tracking','leading','shutter'].includes(k),yaw=k==='tracking'||k==='shutter'?1.25:p.yaw||0;
 let m=walking?dog(t*Math.PI*6):dogStill;if(walking||p.ax||p.az||yaw)m=place(m,p.ax,p.az,yaw);
 if(p.second)m=[...m,...place(dogFriend,p.second[0],p.second[1],p.secondYaw||0)];return m}
 function cameraBasis(p){let f=norm(sub(p.target,p.e)),r=norm(cross(f,v(0,1,0)));if(Math.hypot(...r)<.001)r=v(1,0,0);let u=norm(cross(r,f)),roll=p.roll||0;return {f,r:add(mul(r,Math.cos(roll)),mul(u,Math.sin(roll))),u:add(mul(u,Math.cos(roll)),mul(r,-Math.sin(roll)))}}
 function path(ctx,points,fill,stroke=null,width=1){if(points.length<2)return;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function clip(pts){let result=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],ai=a[2]>.12,bi=b[2]>.12;if(ai)result.push(a);if(ai!==bi){let t=(.12-a[2])/(b[2]-a[2]);result.push(a.map((x,j)=>x+(b[j]-x)*t))}}return result}
 function background(ctx,w,h,c1,c2){const dpr=ctx.canvas.gbsScale||1;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.globalCompositeOperation='source-over';let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
 // CPU renderer: complete depth buffer, perspective-correct interpolated
 // smooth vertex illumination; works on computers where WebGL is disabled.
 const buffers=new Map(),rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 function raster(ctx,w,h,p,t,k,aperture,isLens,lighting){
 const {f,r,u}=cameraBasis(p),sensor=p.sensorWidth||36,aspect=p.aspect||16/9,frameW=Math.min(w,h*aspect),frameH=Math.min(h,w/aspect),s=frameW*p.f/sensor,viewer=p.e,mesh=[...set,...subjects(p,t,k)];
 const opt=lighting||{},temp=opt.temp??5500,angle=(opt.angle??-35)*Math.PI/180;
 const elev=(opt.lightHeight??40)*Math.PI/180;
 const keyDir=norm(v(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev))),fillDir=norm(v(.65,.35,.75)),rimDir=norm(v(.45,.65,-.9)),ambient=lighting?(.17+(opt.fill??50)/100*.24):.42;
 const keyPow=lighting?(opt.key??110)/120*.80:.72,fillPow=lighting?(opt.fill??50)/100*.40:.22,rimPow=lighting?(opt.back??30)/100*.58:.24,soft=lighting?(opt.softness??60)/100:.65;
 const warm=temp<5600?clamp((5600-temp)/3600,0,1):0,cool=temp>5600?clamp((temp-5600)/3400,0,1):0,
 kc=opt.neon?[1,.35,.62]:[1+.09*warm-.16*cool,1-.09*warm,1-.28*warm+.12*cool],fc=opt.neon?[.27,.64,1]:[.84,.93,1.09];
 const keyFn=n=>clamp((dot(n,keyDir)+soft*.32)/(1+soft*.32),0,1),shade=(base,N,q,kind)=>{
 if(kind==='shadow')return base;let n=N,view=norm(sub(viewer,q)),kd=keyFn(n)*keyPow,fd=Math.max(0,dot(n,fillDir))*fillPow,rd=Math.max(0,dot(n,rimDir))*rimPow,
 spec=Math.pow(Math.max(0,dot(n,norm(add(keyDir,view)))),24)*.075*keyPow,ao=kind==='solid'?(.90+.10*clamp(q[1],0,1)):1;
 let ambientAdjusted=kind==='wall'&&opt.silhouette?.80:ambient;
 if(kind==='floor'){const shadows=[[p.ax,p.az,.45,1.0],[-2.85,-3.3,.65,.7],[3.45,-3.45,.70,.68],[-3.05,1.55,.48,.48],[3.05,1.05,.45,.35]];if(p.second)shadows.push([p.second[0],p.second[1],.43,1]);let occ=1;for(let [x,z,r,a] of shadows){let xx=q[0]-x-keyDir[0]*-.38,zz=q[2]-z-keyDir[2]*-.38;occ=Math.min(occ,1-.34*a*Math.exp(-(xx*xx+zz*zz)/(r*r)))}ambientAdjusted*=occ;kd*=occ;fd*=occ}
 if(kind==='wall'){let wash=Math.exp(-((q[0]+1.3)**2)/18-(q[1]-2.8)**2/16);ambientAdjusted+=.09*wash}
 return base.map((b,i)=>clamp(b*(ambientAdjusted+kd*kc[i]+fd*fc[i]+rd*(i===2?1.13:1))*ao+spec*255,0,255))};
 let state=buffers.get(w+'x'+h);if(!state){state={im:ctx.createImageData(w,h),depth:new Float32Array(w*h)};buffers.set(w+'x'+h,state)}
 let data=state.im.data,zbuf=state.depth;zbuf.fill(Infinity);let bg=lighting?[Math.round(100+keyPow*45),Math.round(105+keyPow*42),Math.round(118+keyPow*38)]:[199,198,193];
 for(let y=0;y<h;y++){let shade=.92+.08*(1-y/h);for(let x=0;x<w;x++){let i=(y*w+x)*4;data[i]=bg[0]*shade;data[i+1]=bg[1]*shade;data[i+2]=bg[2]*shade;data[i+3]=255}}
 const tr=(q,color)=>{const d=sub(q,viewer);return [dot(d,r),dot(d,u),dot(d,f),...color]},
 project=q=>[w/2+s*q[0]/q[2],h/2-s*q[1]/q[2],1/q[2],q[3]/q[2],q[4]/q[2],q[5]/q[2]];
 function near(pts){let r=[];for(let i=0;i<pts.length;i++){let a=pts[i],b=pts[(i+1)%pts.length],ai=a[2]>.08,bi=b[2]>.08;if(ai)r.push(a);if(ai!==bi){let v=(.08-a[2])/(b[2]-a[2]);r.push(a.map((x,j)=>x+(b[j]-x)*v))}}return r}
 function triangle(A,B,C){let ax=A[0],ay=A[1],bx=B[0],by=B[1],cx=C[0],cy=C[1],det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<.00001)return;
 let minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxX=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),minY=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxY=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));
 const stepA=(by-cy)/det,stepB=(cy-ay)/det;for(let y=minY;y<=maxY;y++){let a=((by-cy)*(minX+.5-cx)+(cx-bx)*(y+.5-cy))/det,b=((cy-ay)*(minX+.5-cx)+(ax-cx)*(y+.5-cy))/det;
 for(let x=minX;x<=maxX;x++,a+=stepA,b+=stepB){let c=1-a-b;if(a<-.0001||b<-.0001||c<-.0001)continue;let inv=a*A[2]+b*B[2]+c*C[2],d=1/inv,idx=y*w+x;if(d>=zbuf[idx])continue;zbuf[idx]=d;let i=idx*4;
 data[i]=(a*A[3]+b*B[3]+c*C[3])*d;data[i+1]=(a*A[4]+b*B[4]+c*C[4])*d;data[i+2]=(a*A[5]+b*B[5]+c*C[5])*d;}}
 }
 const shadedCache=new WeakMap();
 for(let o of mesh){if(o.kind==='shadow'||o.cull&&dot(o.normal,sub(viewer,o.pts[0]))<0)continue;let base=rgb(o.base),flip=o.doubleSided&&dot(o.normal,sub(viewer,o.pts[0]))<0?-1:1,pts=near(o.pts.map((q,j)=>{const cached=o.sharedVertices&&shadedCache.get(q);if(cached&&cached.flip===flip)return cached.value;const value=tr(q,shade(o.vertexColors?.[j]??base,(flip===1?(o.vertexNormals?.[j]??o.normal):mul(o.vertexNormals?.[j]??o.normal,-1)),q,o.kind));if(o.sharedVertices)shadedCache.set(q,{flip,value});return value;})).map(project);for(let i=1;i<pts.length-1;i++)triangle(pts[0],pts[i],pts[i+1])}
 // Depth dependent blur: approximate the optical focus plane rather than an arbitrary overlay.
 if(isLens){let src=new Uint8ClampedArray(data);const ap=aperture||4;for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){let j=y*w+x,z=zbuf[j];if(!isFinite(z))continue;let radius=clamp(Math.round(Math.abs(1/z-1/(p.focus||3))*p.f*p.f/(ap*410)),0,3);if(!radius)continue;let i=j*4;for(let c=0;c<3;c++)data[i+c]=(src[i+c]*2+src[((y-radius)*w+x)*4+c]+src[((y+radius)*w+x)*4+c]+src[(y*w+x-radius)*4+c]+src[(y*w+x+radius)*4+c])/6}}
 ctx.putImageData(state.im,0,0);if(frameW<w-1||frameH<h-1){ctx.fillStyle='#101317';ctx.fillRect(0,0,(w-frameW)/2,h);ctx.fillRect((w+frameW)/2,0,(w-frameW)/2,h);ctx.fillRect(0,0,w,(h-frameH)/2);ctx.fillRect(0,(h+frameH)/2,w,(h-frameH)/2)}
 let g=ctx.createRadialGradient(w*.49,h*.46,h*.12,w*.5,h*.5,w*.70);g.addColorStop(0,'transparent');g.addColorStop(1,'#18223135');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 }
 function camera(ctx,w,h,p,t,k,aperture=4,isLens=false,lighting=null){
 try{raster(ctx,w,h,p,t,k,aperture,isLens,lighting)}catch(error){background(ctx,w,h,'#c7c1b5','#a0a69e');throw error}
 }
 function observer(ctx,w,h,p,t,params,top=false,k='',lighting=null){background(ctx,w,h,'#232427','#19191c');
 const track=Array.from({length:65},(_,i)=>params(i/64)),maxZ=Math.max(6,...track.map(q=>q.e[2])),maxX=Math.max(3,...track.map(q=>Math.abs(q.e[0]))),maxY=Math.max(2,...track.map(q=>q.e[1]));
 const center=v(0,.9,(maxZ-3)/2),forward=top?v(0,-1,0):norm(v(-.79,-.67,-.99)),right=top?v(1,0,0):norm(cross(forward,v(0,1,0))),up=top?v(0,0,-1):norm(cross(right,forward));
 const qProject=q=>{let d=sub(q,center);return [dot(d,right),-dot(d,up)]};
 let bounds=[v(-2.6,0,-3),v(3.2,0,-3),v(-Math.min(maxX,2.5),0,maxZ),v(Math.min(maxX,2.5),maxY,maxZ),v(0,maxY,maxZ),...track.map(q=>q.e)].map(qProject);
 let minX=Math.min(...bounds.map(q=>q[0])),hiX=Math.max(...bounds.map(q=>q[0])),minY=Math.min(...bounds.map(q=>q[1])),hiY=Math.max(...bounds.map(q=>q[1]));
 let scale=Math.min((w-Math.min(104,w*.12))/(hiX-minX||1),(h-Math.min(86,h*.2))/(hiY-minY||1)),proj=q=>{let [x,y]=qProject(q);return [w/2+(x-(minX+hiX)/2)*scale,h/2+(y-(minY+hiY)/2)*scale]};
 const ground=proj(v(p.ax,0,p.az));
 for(let i=-6;i<=6;i++){let a=proj(v(i,0,-6)),b=proj(v(i,0,maxZ+2));line(a,b,'#3d3e43',.9)}
 for(let i=-6;i<=Math.ceil(maxZ+2);i++){line(proj(v(-6,0,i)),proj(v(6,0,i)),'#3d3e43',.9)}
 function line(a,b,c,width=1,dash=[]){ctx.save();ctx.strokeStyle=c;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.restore()}
 const meshes=[...set.filter(o=>o.kind==='solid'&&!o.pts.every(q=>q[2]<-4.7)),...subjects(p,t,k)].filter(o=>!o.cull||dot(o.normal,forward)<.0001);
 for(let o of meshes.map(o=>({...o,z:o.pts.reduce((s,q)=>s+dot(q,forward),0)/o.pts.length})).sort((a,b)=>b.z-a.z))path(ctx,o.pts.map(proj),o.c,o.c,.45);
 const focal=cameraBasis(p),dist=Math.min(4,Math.max(1.4,Math.hypot(...sub(p.target,p.e))*.68)),half=dist*(p.sensorWidth||36)/2/p.f,halfY=half/(p.aspect||16/9),c=add(p.e,mul(focal.f,dist)),
 corners=[add(add(c,mul(focal.r,-half)),mul(focal.u,-halfY)),add(add(c,mul(focal.r,half)),mul(focal.u,-halfY)),add(add(c,mul(focal.r,half)),mul(focal.u,halfY)),add(add(c,mul(focal.r,-half)),mul(focal.u,halfY))];
 const cp=proj(p.e);for(let i=0;i<4;i++)path(ctx,[cp,proj(corners[i]),proj(corners[(i+1)%4])],'#81dadd11','#83d5ce98',1.1);
 path(ctx,corners.map(proj),'#7df3e20d','#85cfc9aa',1.4);
 line(cp,proj(p.target),'#80e3ce',1.5,[5,6]);
 // Travel path uses exactly the camera pose function, so an arc is curved.
 ctx.save();ctx.setLineDash([6,7]);ctx.lineWidth=2;ctx.strokeStyle='#ff9a75';ctx.beginPath();track.forEach((q,i)=>{const a=proj(q.e);i?ctx.lineTo(...a):ctx.moveTo(...a)});ctx.stroke();ctx.restore();
 const start=proj(track[0].e),end=proj(track.at(-1).e),travel=Math.max(...track.map(q=>Math.hypot(...sub(q.e,track[0].e))));
 if(travel>.12){for(let [pos,label] of [[start,'A'],[end,'B']]){ctx.beginPath();ctx.arc(...pos,6,0,Math.PI*2);ctx.fillStyle='#17282c';ctx.fill();ctx.strokeStyle='#ff9a75';ctx.lineWidth=2;ctx.stroke();caption(label,pos[0]+10,pos[1]-9,'#ff9a75')}}
 else {
 // When the camera stays fixed, mark the changing optical axis/field of view instead.
 for(let i of [0,64]){let q=track[i],b=cameraBasis(q),d=Math.min(3,Math.max(1.5,Math.hypot(...sub(q.target,q.e))*.65)),center=add(q.e,mul(b.f,d)),hw=d*(q.sensorWidth||36)/2/q.f,hh=hw/(q.aspect||16/9),poly=[add(add(center,mul(b.r,-hw)),mul(b.u,-hh)),add(add(center,mul(b.r,hw)),mul(b.u,-hh)),add(add(center,mul(b.r,hw)),mul(b.u,hh)),add(add(center,mul(b.r,-hw)),mul(b.u,hh))].map(proj);
 ctx.save();ctx.setLineDash([4,7]);path(ctx,poly,null,i===0?'#e7c48977':'#a2ecd080',1);line(proj(q.e),proj(center),i===0?'#e7c48977':'#a2ecd080',1,[4,7]);ctx.restore()}
 
 }
 if(!top)line(cp,proj(v(p.e[0],0,p.e[2])),'#d2e0db70',1,[3,4]);
 // Camera housing in the same pose, with lens and actual facing direction.
 let body=[];const basis=[focal.r,focal.u,focal.f],rear=add(p.e,mul(focal.f,-.15));box(body,...rear,.48,.39,.43,'#e5b76e','solid',basis);tube(body,add(p.e,mul(focal.f,.025)),add(p.e,mul(focal.f,.31)),.15,.13,'#e1ece5',10);box(body,p.e[0],p.e[1]+.25,p.e[2],.20,.07,.18,'#ebca83','solid',basis);
 for(let o of body.sort((a,b)=>b.pts.reduce((s,q)=>s+dot(q,forward),0)/b.pts.length-a.pts.reduce((s,q)=>s+dot(q,forward),0)/a.pts.length))path(ctx,o.pts.map(proj),o.c,'#17262a',.4);
 if(lighting){for(let [name,deg,power,col] of [['주광',lighting.angle,lighting.key,'#ffd698'],['보조광',55,lighting.fill,'#9fc7ef'],['역광',160,lighting.back,'#cad5ff']]){const a=deg*Math.PI/180,lp=v(Math.sin(a)*3,lighting.lightHeight/30+1,Math.cos(a)*3),xy=proj(lp);ctx.beginPath();ctx.arc(...xy,8,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();line(xy,proj(v(0,1.3,0)),col,1.3,[4,4]);caption(name+' '+power+'%',xy[0]+11,xy[1]-10,col)}}
 caption('카메라',cp[0]-18,cp[1]+30,'#ff9a75');caption('피사체',ground[0]-18,ground[1]+20,'#e8e6e2');
 function caption(s,x,y,color){ctx.font='600 12px Pretendard, "Malgun Gothic", system-ui, sans-serif';ctx.fillStyle='#1b1c1fe6';ctx.fillRect(x-4,y-12,ctx.measureText(s).width+8,18);ctx.fillStyle=color;ctx.fillText(s,x,y+1)}
 }
 function focusPeaking(ctx,w,h,p,aperture){let state=buffers.get(w+'x'+h);if(!state)return;let image=ctx.getImageData(0,0,w,h),data=image.data,src=new Uint8ClampedArray(data),sw=p.sensorWidth||36,f=p.f,coc=sw/1500,H=f*f/((aperture||4)*coc)+f,D=(p.focus||3)*1000,near=H*D/(H+D-f)/1000,far=H>D-f?H*D/(H-D+f)/1000:Infinity;
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let j=y*w+x,z=state.depth[j];if(z<near||z>far||!isFinite(z))continue;let i=j*4,edge=Math.abs(src[i]-src[i+4])+Math.abs(src[i]-src[i+w*4])+Math.abs(src[i+1]-src[i+5]);if(edge>55){data[i]=255;data[i+1]=187;data[i+2]=63}}ctx.putImageData(image,0,0)}
 return {camera,observer,focusPeaking};
})();
if(typeof module!=='undefined')module.exports=GBSPrevis;
