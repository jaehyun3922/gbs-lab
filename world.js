'use strict';
// 3D 장면 재료: 캐릭터, 로고, 세 장소의 메시. 단위는 미터, 앞쪽은 +z.
const GBSWorld=(()=>{
 const v=(x,y,z)=>[x,y,z],add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),
 dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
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
 function torus(out,center,major,minor,col,seg=32,rings=12){let pos=(a,b)=>add(center,v((major+minor*Math.cos(b))*Math.cos(a),(major+minor*Math.cos(b))*Math.sin(a),minor*Math.sin(b))),normal=(a,b)=>v(Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b));for(let j=0;j<seg;j++){let a=j*2*Math.PI/seg,c=(j+1)*2*Math.PI/seg;for(let i=0;i<rings;i++){let b=i*2*Math.PI/rings,d=(i+1)*2*Math.PI/rings;let uv=[[a,b],[c,b],[c,d],[a,d]],pts=uv.map(([x,y])=>pos(x,y));face(out,pts,col,'solid',true,uv.map(([x,y])=>normal(x,y)))}}}
 function studio(){const m=[];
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
 // 뒤쪽 패널 위에 붙인 새틴 아크릴 로고
 tag(m,0,o=>({far:o.kind==='wall'||o.kind==='floor',mat:o.kind==='wall'?[1,.02,0,0]:o.kind==='floor'?[1,.05,0,0]:[1,.10,0,0]}));
 logo(m,v(0,2.80,-5.80),v(1,0,0),v(0,1,0),1.75,.09,[0,.35,0,0]);
 part(m,[0,.15,0,0],()=>word(m,'SK hynix',.42,.08,'#38322f',v(4.35,3.1,-5.74)),true);
 return m}
 // 수평 단면을 쌓고 면마다 밝기를 조금씩 달리해 로우폴리 질감을 만든다. col은 색 또는 (중심점)=>색.
 function lowpoly(m,rings,col,seg=12,vary=.035){
 const pts=rings.map(([x,y,z,rx,rz],j)=>Array.from({length:seg},(_,i)=>{const a=(i+(j%2?.5:0))*Math.PI*2/seg;return v(x+Math.cos(a)*rx,y,z+Math.sin(a)*rz)})),pick=q=>typeof col==='function'?col(q):col;
 // col.cuts가 있으면 무늬 경계선에서 삼각형을 잘라 경계를 매끈하게 만든다.
 const cut=(poly,g)=>[1,-1].map(sg=>{const o=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],a=g(p)*sg,b=g(q)*sg;if(a>=0)o.push(p);if(a>=0!==b>=0){const t=a/(a-b);o.push(p.map((x,k)=>x+(q[k]-x)*t))}});return o}).filter(o=>o.length>2);
 const tri=(a,b,c,n)=>{let list=[[a,b,c]];for(const g of col.cuts||[])list=list.flatMap(p=>cut(p,g));const nn=norm(cross(sub(b,a),sub(c,a)));for(const p of list){const mid=mul(p.reduce(add),1/p.length),from=m.length;face(m,p,tint(pick(mid),1+((n*37%11)/10-.5)*2*vary));m[from].normal=nn}};
 for(let j=0;j<pts.length-1;j++)for(let i=0;i<seg;i++){const k=(i+1)%seg,A=pts[j],B=pts[j+1],n=i*5+j*13;
 if(j%2){tri(A[i],B[i],B[k],n);tri(A[i],B[k],A[k],n+3)}else{tri(A[i],B[i],A[k],n);tri(A[k],B[i],B[k],n+3)}}
 face(m,pts[0],pick(pts[0][0]));face(m,[...pts.at(-1)].reverse(),pick(pts.at(-1)[0]))}
 const loose=(m,n=1)=>{for(let i=m.length-n;i<m.length;i++){m[i].cull=false;m[i].doubleSided=true}};
 // 흰 하댕이 캐릭터: 면이 보이는 폴리곤 메시. 앞쪽은 +z, 바닥은 y=0, 키 약 1.78m.
 const FUR='#d3d8de',DARK='#24262b';
 function dog(walkPhase=null,collar='#3d8bdb'){
 const m=[],swing=walkPhase===null?0:Math.sin(walkPhase),bob=walkPhase===null?0:Math.abs(Math.cos(walkPhase))*.025;
 const poly=(r,c,s,q)=>lowpoly(m,r,c,s,q);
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
 const brow=[-.034,-.024,-.012,0,.012,.024,.034].map(d=>v(ex+s*.008+d,1.395+.020*(1-(d/.034)**2),surf(ex+d,1.395)+.010));for(let i=0;i<6;i++){tube(m,brow[i],brow[i+1],.010,.010,DARK,8);if(i<5)m.pop()}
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

 // 삼색 하냥이 캐릭터. 얼굴의 주황 무늬, 회색 목 고리, 주황 벨트와 네모 버클, 팔다리 줄무늬가 특징.
 const CAT='#dcdcda',ORANGE='#e08528',BROWN='#4a322c',GREY='#9fa1a3';
 function cat(walkPhase=null){
 const m=[],swing=walkPhase===null?0:Math.sin(walkPhase),bob=walkPhase===null?0:Math.abs(Math.cos(walkPhase))*.025;
 const edge=[[1.02,-.75],[1.10,-.62],[1.18,-.52],[1.23,-.35],[1.31,-.19],[1.40,-.06],[1.50,.02],[1.64,.05]],bound=y=>{if(y<=edge[0][0])return -.75;for(let i=1;i<edge.length;i++)if(y<=edge[i][0]){const [a,b]=[edge[i-1],edge[i]];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return .05};
 const orange=q=>bound(q[1])-q[0],brown=q=>q[1]+.57*q[0]-1.675,coat=q=>orange(q)>0?ORANGE:brown(q)>0&&q[0]>0?BROWN:CAT;coat.cuts=[orange,brown];
 const body=[[.27,.36,.30],[.33,.45,.37],[.44,.495,.41],[.56,.50,.41],[.68,.49,.40],[.79,.465,.38],[.88,.455,.37],[.95,.485,.39],[1.02,.50,.40],[1.08,.508,.405],[1.14,.51,.405],[1.20,.508,.405],[1.26,.50,.40],[1.32,.488,.39],[1.38,.468,.375],[1.44,.438,.355],[1.50,.395,.32],[1.555,.33,.27],[1.60,.24,.20],[1.625,.11,.10]];
 lowpoly(m,body.map(([y,x,z])=>[0,y,0,x,z]),coat,30,.025);
 const surf=(x,y)=>{const j=Math.max(0,body.findIndex(q=>q[0]>=y)-1),a=body[j],b=body[j+1],q=(y-a[0])/(b[0]-a[0]),rx=a[1]+(b[1]-a[1])*q,rz=a[2]+(b[2]-a[2])*q;return rz*Math.sqrt(Math.max(0,1-(x/rx)**2))};
 const stroke=(pts,r,c)=>{const S=[];for(let i=0;i<pts.length-1;i++){const [a,b,e,d]=[pts[i-1]||pts[i],pts[i],pts[i+1],pts[i+2]||pts[i+1]];for(let k=0;k<4;k++){const t=k/4;S.push([0,1].map(j=>.5*(2*b[j]+(e[j]-a[j])*t+(2*a[j]-5*b[j]+4*e[j]-d[j])*t*t+(3*b[j]-a[j]-3*e[j]+d[j])*t*t*t)))}}S.push(pts.at(-1));
 const P=S.map(([x,y])=>v(x,y,surf(x,y)+r*.7));for(const p of [P[0],P.at(-1)])ellipsoid(m,p,v(r,r,r),c,6,4);for(let i=0;i<P.length-1;i++){tube(m,P[i],P[i+1],r,r,c,8);m.pop()}};
 const hoop=(y,rx,rz,r,c)=>{const n=36,k=8,p=(i,j)=>{const a=i*2*Math.PI/n,b=j*2*Math.PI/k;return v(Math.cos(a)*(rx+Math.cos(b)*r),y+Math.sin(b)*r,Math.sin(a)*(rz+Math.cos(b)*r))};for(let i=0;i<n;i++)for(let j=0;j<k;j++)face(m,[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],c)};
 const striped=(ys,base=CAT)=>q=>ys.some(([a,b])=>q[1]>a&&q[1]<b)?GREY:base;
 for(const s of [-1,1]){
 const fur=s<0?ORANGE:BROWN;
 lowpoly(m,[[s*.285,1.40,-.01,.165,.11],[s*.305,1.52,-.01,.150,.09],[s*.322,1.62,-.01,.118,.07],[s*.332,1.71,-.01,.075,.046],[s*.334,1.775,-.01,.024,.02]],fur,9);
 face(m,[[-.055,1.53],[.050,1.53],[.052,1.61],[.026,1.69],[-.014,1.69],[-.050,1.61]].map(([x,y])=>v(s*(.318+x*.95),y,y<1.56?.098:y<1.65?.074:.052)),'#c98a88','solid',false);loose(m);
 stroke([[-.062,-.012],[-.034,.012],[0,.020],[.034,.012],[.062,-.012]].map(([x,y])=>[s*.185+x,1.305+y]),.0105,'#2b2523');
 stroke([[s*.355,1.268],[s*.400,1.258],[s*.440,1.252]].map(([x,y],i)=>[x,y+(2-i)*-.002+i*.008]),.009,'#2b2523');stroke([[s*.355,1.196],[s*.400,1.194],[s*.440,1.190]],.009,'#2b2523');
 const step=s*swing*.13,lift=Math.max(0,s*swing)*.035;
 lowpoly(m,[[s*.215,lift,.03+step,.135,.150],[s*.218,.035+lift,.03+step,.170,.185],[s*.224,.09+lift*.7,.018+step*.9,.195,.208],[s*.228,.135+lift*.5,.012+step*.8,.205,.220],[s*.230,.20,step*.5,.215,.24],[s*.226,.25,step*.4,.215,.25],[s*.21,.34,0,.20,.26]],striped([[.095,.138],[.20,.255]]),14,.025);
 const arm=-s*swing*.12;
 lowpoly(m,[[s*.625,.43,.03+arm,.055,.06],[s*.635,.465,.03+arm,.105,.11],[s*.628,.54,.02+arm*.8,.130,.13],[s*.605,.61,.015+arm*.65,.137,.135],[s*.578,.665,.01+arm*.5,.137,.135],[s*.540,.73,.005+arm*.35,.132,.13],[s*.480,.80,arm*.2,.115,.12],[s*.400,.87,0,.075,.09]],striped([[.61,.662]]),12,.025);
 }
 // 코와 입
 const nose=[[-.034,1.292],[.034,1.292],[.018,1.268],[0,1.258],[-.018,1.268]].map(([x,y])=>v(x,y,surf(x,y)+.020));face(m,nose,'#e79a95','solid',false);loose(m);ellipsoid(m,v(0,1.279,surf(0,1.279)+.004),v(.032,.017,.018),'#e79a95',10,6);
 stroke([[-.088,1.236],[-.066,1.219],[-.040,1.216],[-.016,1.228],[0,1.250],[.016,1.228],[.040,1.216],[.066,1.219],[.088,1.236]],.0095,'#2b2523');
 // 목 고리, 벨트, 버클, 꼬리
 hoop(.905,.468,.382,.034,GREY);
 const band=(y0,y1,rx,rz,c)=>{const n=40,p=(i,y,k=1)=>{const a=i*2*Math.PI/n;return v(Math.cos(a)*rx*k,y,Math.sin(a)*rz*k)};for(let i=0;i<n;i++){face(m,[p(i,y0),p(i,y1),p(i+1,y1),p(i+1,y0)],c);face(m,[p(i,y1),p(i,y1,.94),p(i+1,y1,.94),p(i+1,y1)],c);loose(m);face(m,[p(i,y0),p(i,y0,.94),p(i+1,y0,.94),p(i+1,y0)],c);loose(m)}};
 band(.415,.545,.522,.434,'#d9562f');
 const z=.442;for(const x of [-.075,.095])box(m,x,.48,z-.002,.095,.255,.022,'#ee9a2e');box(m,0,.48,z+.010,.310,.180,.040,'#a4a8aa');box(m,-.028,.48,z+.032,.135,.088,.012,'#303236');box(m,.075,.48,z+.032,.066,.088,.012,'#f0a033');
 lowpoly(m,[[0,.36,-.38,.06,.06],[.03,.42,-.47,.075,.075],[.08,.52,-.53,.075,.075],[.13,.64,-.55,.07,.07],[.17,.74,-.53,.055,.055],[.18,.80,-.51,.02,.02]],striped([[.47,.57]],CAT),9);
 if(bob)for(const o of m)o.pts=o.pts.map(q=>q[1]>.3?v(q[0],q[1]+bob,q[2]):q);
 return m}

 // 면 묶음에 재질과 배치 정보를 붙인다. mat=[무늬, 반사, 발광, 한쪽 면만]. far는 촬영 현장 보기에서 숨기는 벽·건물.
 const tag=(m,from,o)=>{for(let i=from;i<m.length;i++)Object.assign(m[i],typeof o==='function'?o(m[i]):o)};
 // gbs 로고를 두께가 있는 입체 간판으로 만든다. 원본 도형의 좌표(픽셀)를 그대로 쓴다.
 const INK='#38322f';
 function logo(out,at,right,up,width,depth,mat,colorOf=c=>c){
 const normal=norm(cross(right,up)),k=width/677,P=(x,y,z)=>add(add(add(at,mul(right,(x-952.5)*k)),mul(up,(476-y)*k)),mul(normal,z)),from=out.length;let layer=0;
 const strip=(pairs,c)=>{const col=colorOf(c),z=depth+layer*width*.0009,z0=-(layer++)*width*.0009,q=(p,h)=>P(p[0],p[1],h),raw=(pts)=>{face(out,pts,col);loose(out);out.at(-1).c=col};
 for(let i=0;i<pairs.length-1;i++){const [a,b]=pairs[i],[c1,d]=pairs[i+1];raw([q(a,z),q(b,z),q(d,z),q(c1,z)]);raw([q(a,0),q(a,z),q(c1,z),q(c1,0)]);raw([q(b,0),q(b,z),q(d,z),q(d,0)]);raw([q(a,z0),q(b,z0),q(d,z0),q(c1,z0)])}
 for(const [a,b] of [pairs[0],pairs.at(-1)])raw([q(a,0),q(b,0),q(b,z),q(a,z)])};
 const arc=(cx,cy,a0,a1,ro=125.5,ri=70)=>{const n=Math.max(4,Math.ceil(Math.abs(a1-a0)/7.5));return Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180,c=Math.cos(a),s=-Math.sin(a);return [[cx+c*ro,cy+s*ro],[cx+c*ri,cy+s*ri]]})},
 dot2=(x,y,r)=>Array.from({length:13},(_,i)=>{const a=i*Math.PI/12,c=Math.cos(a)*r,s=Math.sin(a)*r;return [[x-c,y-s],[x-c,y+s]]}),cap=(x,y,r,up2)=>Array.from({length:9},(_,i)=>{const a=i*Math.PI/8,c=Math.cos(a)*r,s=Math.sin(a)*r;return [[x-c,y+(up2?-s:s)],[x-c,y]]});
 const y0=444.5,g=774.5,b=970,s=1165.5;
 strip(dot2(647,317,32.5),INK);strip(arc(g,y0,180,360),INK);strip(arc(g,572,180,360),INK);
 strip([[[844,254],[900,254]],[[844,444],[900,444]]],INK);strip(arc(b,y0,180,0),INK);
 strip([[[1107,483],[1083,539]],[[1203,483],[1203,539]],...arc(1203,572,82,0,88.5,33)],INK);strip(arc(s,572,0,-180),INK);
 strip(arc(g,y0,180,90),'#efb21e');strip(arc(g,y0,90,0),'#0b3682');strip(arc(b,y0,270,360),'#20a67f');strip([...cap(872,445,27.8,true)],'#1ab8d0');strip(arc(b,y0,180,270),'#1ab8d0');
 strip(arc(s,y0,90,0),'#96318c');strip([...cap(1067.5,444,27.8,false)],'#da2f80');strip(arc(s,y0,180,90),'#da2f80');
 tag(out,from,{mat})}
 // 넓은 면을 잘게 나눈 판. u×v 방향이 앞면.
 function sheet(out,o,u,w,nu,nv,c,mat,far=true,kind='wall'){const from=out.length;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const p=(a,b)=>add(o,add(mul(u,a/nu),mul(w,b/nv)));face(out,[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],c,kind,true);out.at(-1).cull=true}tag(out,from,{mat,far})}
 const M={plain:[0,.04,0,0],stone:[1,.05,0,0],wood:[2,.08,0,0],paving:[3,.05,0,0],facade:[4,.10,0,0],leaf:[5,.02,0,0],metal:[0,.35,0,0],glow:[0,0,1,0]};
 const part=(m,mat,fn,far=false)=>{const from=m.length;fn();tag(m,from,{mat,far})};
 function leafBall(m,x,y,z,r,c){lowpoly(m,[[x,y-r*.8,z,r*.45,r*.45],[x,y-r*.45,z,r*.88,r*.88],[x+.05,y,z,r,r],[x,y+r*.45,z+.03,r*.86,r*.86],[x,y+r*.85,z,r*.42,r*.42]],c,9,.10)}
 function screen(){const m=[];sheet(m,v(-9,0,8),v(18,0,0),v(0,0,-12),4,4,'#2fb552',M.plain,true,'floor');sheet(m,v(-9,0,-4),v(18,0,0),v(0,9,0),4,4,'#2fb552',M.plain);return m}
 function outdoor(){const m=[];
 sheet(m,v(-9,0,30),v(18,0,0),v(0,0,-94),6,30,'#b9b4aa',M.paving,true,'floor');
 // 시선을 안쪽으로 모으는 밝은 보도 띠
 for(const x of [-2.35,2.05])sheet(m,v(x,.006,30),v(.30,0,0),v(0,0,-94),1,30,'#e4dccb',M.stone,true,'floor');
 const L=[['#c9b29a',9.5],['#8f9aa3',14],['#b5735a',10.5],['#d3cbbd',16.5],['#7d8a86',12],['#c0a184',18],['#9aa4b1',13],['#b98a70',20],['#a9adb0',15],['#c7bba8',22]],R=[['#d6cfc2',12.5],['#a5664f',9],['#8a96a0',16],['#cbb8a0',11],['#93887c',18.5],['#d0c6b6',13],['#7f8f96',21],['#c4a78c',14.5],['#b3b6b8',19],['#a87d68',16]];
 for(const [list,x,dir] of [[L,-8.2,1],[R,8.2,-1]])list.forEach(([c,h],i)=>{const z=30-i*9.4,back=v(x-dir*(i%3)*.5,0,z);
 if(dir>0)sheet(m,back,v(0,0,-9.4),v(0,h,0),3,4,c,M.facade);else sheet(m,add(back,v(0,0,-9.4)),v(0,0,9.4),v(0,h,0),3,4,c,M.facade);
 const step=dir*1.4;sheet(m,dir>0?v(back[0]-step,0,z-9.4):v(back[0],0,z-9.4),v(Math.abs(step),0,0),v(0,h,0),1,3,c,M.stone)});
 for(const [x,w,h,z,c] of [[-13,8,26,-62,'#8b97a6'],[-5,5,17,-61,'#c3ad97'],[0,6,30,-66,'#9ba7b5'],[6,8,21,-62,'#b9aea0']])sheet(m,v(x,0,z),v(w,0,0),v(0,h,0),2,4,c,M.facade);
 sheet(m,v(14,0,30),v(-28,0,0),v(0,16,0),4,3,'#a9a39a',M.facade);
 for(const [x,z,r] of [[-5.4,-4.5,1.15],[5.3,-7.5,1.25],[-5.5,-13,1.3],[5.4,-17,1.3],[-5.4,-23,1.4],[5.5,-29,1.5],[-5.5,-36,1.5],[5.6,3.4,1.1],[-5.6,5.6,1.2]]){const far=z<-9;part(m,M.wood,()=>tube(m,v(x,0,z),v(x+.04,2.4,z),.11,.08,'#6b5140',7),far);part(m,M.leaf,()=>{leafBall(m,x,3.1,z,r,'#6f9a58');leafBall(m,x+.5,2.75,z+.4,r*.62,'#82ab62');leafBall(m,x-.45,3.65,z-.2,r*.66,'#5f8c50')},far);part(m,M.stone,()=>box(m,x,.16,z,1.1,.32,1.1,'#8b8f90'),far)}
 for(const [x,z] of [[-3.7,-8.5],[3.7,-12],[-3.7,-19],[3.7,-25],[-3.7,-32],[3.7,-40],[3.7,-2.6]]){const far=z<-9;part(m,M.metal,()=>{tube(m,v(x,0,z),v(x,3.3,z),.055,.04,'#3b4147',8);box(m,x,.10,z,.26,.20,.26,'#3b4147')},far);part(m,[0,0,1.25,0],()=>ellipsoid(m,v(x,3.45,z),v(.19,.19,.19),'#ffd9a0',12,8),far)}
 // 길을 가로지르는 줄조명: 초점이 나가면 둥근 보케가 된다
 for(const [z,h] of [[-5.5,3.7],[-9.5,3.8],[-14,3.9],[-19,4],[-25,4.1],[-32,4.2]]){let last=null;for(let i=0;i<=16;i++){const q=i/16,x=-5.4+10.8*q,y=h-1.15*4*q*(1-q),p=v(x,y+.10,z);if(last)part(m,M.plain,()=>tube(m,last,p,.008,.008,'#2b2d30',3),true);last=p;if(i%16)part(m,[0,0,1.35,0],()=>ellipsoid(m,v(x,y,z),v(.075,.09,.075),['#ffcf87','#ffe0ac','#ffc06f'][i%3],8,6),true)}}
 // 노점, 벤치, 화분
 part(m,M.wood,()=>{box(m,4.35,.55,-4.6,1.7,1.1,1.0,'#a9764f');box(m,4.35,1.13,-4.6,1.9,.06,1.15,'#d9c3a0');for(const x of [3.5,5.2])box(m,x,1.6,-5.05,.06,1.0,.06,'#7d5a3f')});
 part(m,M.plain,()=>{for(let i=0;i<6;i++)box(m,3.55+i*.32,2.18,-4.55,.32,.05,1.5,i%2?'#f1ece2':'#d9562f')});
 part(m,[0,.05,.8,0],()=>{for(const [x,c] of [[3.9,'#f4b04a'],[4.35,'#e9e2d2'],[4.8,'#e07a55']])ellipsoid(m,v(x,1.28,-4.45),v(.13,.13,.13),c,10,7)});
 part(m,M.wood,()=>{for(let i=0;i<4;i++)box(m,-3.9+i*.13,.46,1.0,.10,.05,1.7,'#9c6d49')});part(m,M.metal,()=>{for(const z of [.35,1.65])box(m,-3.7,.23,z,.45,.44,.06,'#3b4147')});
 // 콘크리트 받침 위에 세운 도장 철제 로고 조형물
 part(m,M.stone,()=>{box(m,-3.35,.20,-4.6,2.75,.40,.80,'#a7a59f');box(m,-3.35,.43,-4.6,2.60,.06,.68,'#8d8b86')});
 part(m,[0,.1,0,0],()=>word(m,'SKMS',.40,.05,'#f4ead6',v(4.35,.34,-4.08)));
 logo(m,v(-3.35,1.27,-4.75),norm(v(1,0,-.16)),v(0,1,0),2.40,.26,[6,.42,0,0]);
 return m}
 function indoor(sign=0){const m=[],H=4.3,z0=22,z1=-13.5,D=z0-z1;
 sheet(m,v(-6,0,z0),v(12,0,0),v(0,0,-D),5,14,'#b58a62',M.wood,true,'floor');
 sheet(m,v(-6,H,z1),v(12,0,0),v(0,0,D),4,10,'#ded8cd',M.stone);sheet(m,v(-6,0,z0),v(0,0,-D),v(0,H,0),14,2,'#d9cfbf',M.stone);sheet(m,v(6,0,z1),v(0,0,D),v(0,H,0),14,2,'#cfc3b1',M.stone);
 sheet(m,v(-6,0,z1),v(12,0,0),v(0,H,0),5,3,'#8a6547',M.wood);
 // 뒷벽 세로 루버와 뒤에서 빛나는 로고
 part(m,M.wood,()=>{for(let x=-5.8;x<5.9;x+=.42)box(m,x,H/2,z1+.09,.17,H,.13,'#a0764f')},true);
 part(m,[0,0,.60,0],()=>box(m,sign,2.45,z1+.19,3.9,2.65,.05,'#f6e2c0'),true);
 {const n=m.length;logo(m,v(sign,2.45,z1+.26),v(1,0,0),v(0,1,0),3.2,.14,[2,.12,0,0]);tag(m,n,{far:true})}
 part(m,[0,.15,0,0],()=>word(m,'SUPEX',.62,.12,'#f3e6cd',v(-3.75,2.2,z1+.28)),true);
 // 왼쪽 창: 밝은 유리와 창틀
 for(let z=-11;z<18;z+=3.6){part(m,[7,0,1.0,0],()=>{const f=m.length;face(m,[v(-5.96,.7,z+1.3),v(-5.96,.7,z-1.3),v(-5.96,3.5,z-1.3),v(-5.96,3.5,z+1.3)],'#dcebf5','wall',true);m[f].cull=true},true);part(m,M.wood,()=>{for(const q of [-1.33,0,1.33])box(m,-5.92,2.1,z+q,.10,2.9,.07,'#59422f');for(const y of [.68,2.5,3.52])box(m,-5.92,y,z,.12,.07,2.7,'#59422f')},true)}
 // 오른쪽 선반: 책과 화분
 const hues=['#c1583a','#e0b04a','#42688c','#5d8a68','#d9d0be','#8a4f5f','#33424e'];
 for(let z=-11.5;z<16;z+=4.6)for(const y of [1.15,1.95,2.75]){part(m,M.wood,()=>box(m,5.72,y,z,.46,.06,3.2,'#6f5038'),true);part(m,M.plain,()=>{for(let i=0;i<11;i++){const n=Math.abs(Math.sin(z*3.1+y*7.7+i*2.3));if(n<.22)continue;box(m,5.74,y+.05+.16+n*.09,z-1.4+i*.26,.28,.30+n*.18,.07+n*.09,hues[Math.floor(n*97)%7])}},true)}
 // 줄지어 멀어지는 펜던트 조명
 for(const x of [-2.3,2.3])for(const z of [-2.6,-5.4,-8.2,-11]){part(m,M.metal,()=>{tube(m,v(x,H,z),v(x,2.98,z),.012,.012,'#2c2a28',4);tube(m,v(x,2.72,z),v(x,3.0,z),.26,.07,'#2f3b40',14)},z<-7);part(m,[0,0,1.5,0],()=>ellipsoid(m,v(x,2.70,z),v(.115,.115,.115),'#ffdca0',10,8),z<-7)}
 const table=(x,z,c,far)=>{part(m,M.wood,()=>{tube(m,v(x,.72,z),v(x,.77,z),.52,.52,c,20);for(const [a,b] of [[-.82,.1],[.80,-.15]])tube(m,v(x+a,.42,z+b),v(x+a,.47,z+b),.21,.21,'#c99868',14)},far);part(m,M.metal,()=>{tube(m,v(x,0,z),v(x,.72,z),.045,.045,'#33373a',8);tube(m,v(x,0,z),v(x,.03,z),.30,.28,'#33373a',14);for(const [a,b] of [[-.82,.1],[.80,-.15]])tube(m,v(x+a,0,z+b),v(x+a,.42,z+b),.16,.03,'#33373a',8)},far);part(m,M.metal,()=>{tube(m,v(x+.12,.77,z+.1),v(x+.12,.87,z+.1),.045,.055,'#e9e4da',10);tube(m,v(x-.18,.77,z-.08),v(x-.18,.95,z-.08),.05,.03,'#4f7f78',9)},far)};
 table(-3.1,-2.7,'#8d6343');table(3.2,-4.4,'#a87a52');table(-3.2,-6.6,'#8d6343');table(3.1,-8.6,'#a87a52',true);table(-3.4,2.3,'#a87a52');
 for(const [x,z,r] of [[4.9,-1.6,.62],[-5.0,-4.8,.58],[4.9,-11.5,.7],[-4.9,-11.8,.7],[4.9,4.2,.6]]){part(m,M.stone,()=>tube(m,v(x,0,z),v(x,.55,z),.22,.30,'#c7bfb1',12),z<-7);part(m,M.leaf,()=>{leafBall(m,x,1.15,z,r,'#5f8f5c');leafBall(m,x+.2,1.6,z+.1,r*.62,'#79a566')},z<-7)}
 return m}
 // 직선 획으로 짠 입체 글자. 가로 가운데와 바닥이 원점이다.
 const STROKE={S:[4,[4,6,0,6],[0,6,0,3],[0,3,4,3],[4,3,4,0],[4,0,0,0]],U:[4,[0,6,0,0],[0,0,4,0],[4,0,4,6]],P:[4,[0,0,0,6],[0,6,4,6],[4,6,4,2.8],[4,2.8,0,2.8]],E:[3.6,[0,0,0,6],[0,6,3.6,6],[0,3,3.1,3],[0,0,3.6,0]],X:[4,[0,0,4,6],[0,6,4,0]],K:[4,[0,0,0,6],[0,2.4,4,6],[1.3,3.5,4,0]],M:[5,[0,0,0,6],[5,0,5,6],[0,6,2.5,2.4],[2.5,2.4,5,6]],h:[3,[0,0,0,6],[0,3.7,3,3.7],[3,3.7,3,0]],y:[3,[0,3.7,1.5,.4],[3,3.7,.7,-1.6]],n:[3,[0,0,0,3.7],[0,3.7,3,3.7],[3,3.7,3,0]],i:[0,[0,0,0,3.7],[0,5.8,0,5.95]],x:[3,[0,0,3,3.7],[0,3.7,3,0]],' ':[1]};
 function word(m,s,height,depth,c,at=v(0,0,0)){const T=1.15,k=height/(6+T),L=[...s].map(q=>STROKE[q]||STROKE[' ']),W=L.reduce((x,q)=>x+q[0]+T+.75,0)-.75;let x=-W/2+T/2;for(const [w,...seg] of L){for(const [a,b,e,f] of seg){const n=Math.hypot(e-a,f-b)||1,r=v((e-a)/n,(f-b)/n,0),u=v(-r[1],r[0],0);box(m,at[0]+(x+(a+e)/2)*k,at[1]+((b+f)/2+T/2)*k,at[2],(n+T)*k,T*k,depth,c,'solid',[r,u,v(0,0,1)])}x+=w+T+.75}}
 const SKY={
 green:{name:'크로마키',amb:[.62,.62,.62],key:[1,1,1],keyPow:.34,dir:norm(v(-.4,.7,.7)),fill:.16,rim:.1,sky:['#2fb552','#2fb552'],fog:['#2fb552',0],glow:1},
 studio:{name:'스튜디오',amb:[.42,.42,.42],key:[1,1,1],keyPow:.72,dir:norm(v(-.60,.72,.62)),fill:.22,rim:.24,sky:['#c9c8c4','#bdbcb8'],fog:['#c7c6c1',0],glow:1},
 indoor:{name:'실내',amb:[.54,.51,.47],key:[1,.97,.90],keyPow:.70,dir:norm(v(-.82,.60,.38)),fill:.20,rim:.22,sky:['#cfc6b8','#b8ab99'],fog:['#cdbfa9',.004],glow:1.35},
 day:{name:'야외 낮',amb:[.44,.47,.52],key:[1.06,1,.88],keyPow:.74,dir:norm(v(-.50,.78,.50)),fill:.15,rim:.24,sky:['#7fb0e2','#e6eef3'],fog:['#d3dee8',.010],glow:1.05},
 night:{name:'야외 밤',amb:[.27,.28,.38],key:[1.10,.88,.64],keyPow:.88,dir:norm(v(-.55,.55,.70)),fill:.12,rim:.40,sky:['#0c1230','#3a3252'],fog:['#262747',.011],glow:2.3,night:true}};
 // 인물이 한 명이면 머리에 가리지 않도록 간판을 옆으로 옮긴다.
 const indoorSide=()=>indoor(3.3);SKY.indoorSide=SKY.indoor;
 SKY.stage={name:'3D 무대',amb:[.60,.59,.58],key:[1.04,1,.94],keyPow:.55,dir:norm(v(-.55,.80,.50)),fill:.16,rim:.16,sky:['#e9e2d6','#e9e2d6'],fog:['#e9e2d6',.075],glow:1};
 const backdrop=()=>{const m=[];sheet(m,v(-40,0,14),v(80,0,0),v(0,0,-70),16,16,'#e6dfd2',M.plain,true,'floor');return m};
 const makers={stage:backdrop,green:screen,studio,indoor,indoorSide,day:outdoor,night:outdoor},built=new Map(),env=id=>{const fn=makers[id]||studio;if(!built.has(fn))built.set(fn,fn());return built.get(fn)};
 // 걷는 동작은 한 바퀴를 16장으로 나눠 한 번만 만든다.
 const bodies=new Map(),props={
 // 삼각대에 올린 카메라. 렌즈가 +z를 본다.
 tripod(){const m=[];part(m,M.metal,()=>{for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.5;tube(m,v(Math.sin(a)*.34,0,Math.cos(a)*.34),v(0,.74,0),.018,.026,'#34373c',7)}tube(m,v(0,.70,0),v(0,.86,0),.04,.05,'#34373c',10);box(m,0,.99,-.04,.27,.21,.30,'#2b2d32');box(m,0,1.13,-.05,.07,.07,.24,'#3b3e44');box(m,.175,1.02,.0,.09,.13,.02,'#4a4d54');tube(m,v(0,.99,.10),v(0,.99,.29),.085,.095,'#1d1e22',18);tube(m,v(0,.99,.285),v(0,.99,.30),.099,.099,'#d9562f',18);tube(m,v(0,.99,.29),v(0,.99,.303),.074,.074,'#3d6fa8',18)});part(m,[0,0,1.2,0],()=>ellipsoid(m,v(.09,1.065,.115),v(.016,.016,.012),'#ff3b2f',8,6));return m},
 pawdog(){return paws(FUR,FUR)},pawcat(){return paws('#dcdcda',GREY)},
 logo3(){const m=[];logo(m,v(0,0,-.17),v(1,0,0),v(0,1,0),2.9,.34,[0,.30,0,0]);return m},
 disc(){const m=[];part(m,[0,.12,0,0],()=>{tube(m,v(0,0,0),v(0,.14,0),1.75,1.75,'#d8cfbf',48);tube(m,v(0,.14,0),v(0,.17,0),1.70,1.70,'#efe8da',48)});return m},
 sub(){const m=[];box(m,0,.05,0,2.9,.10,2.9,'#2f7a5c');part(m,M.metal,()=>{for(let i=0;i<14;i++)for(const s of [-1,1]){box(m,(i-6.5)*.2,.105,s*1.34,.09,.02,.13,'#e2b659');box(m,s*1.34,.105,(i-6.5)*.2,.13,.02,.09,'#e2b659')}});return m},
 die(){const m=[];part(m,[0,.20,0,0],()=>{box(m,0,.055,0,2.2,.10,2.2,'#4d6ea8');box(m,0,.108,0,2.02,.008,2.02,'#6f93cf');for(let i=-1;i<2;i++)box(m,i*.5,.114,0,.035,.006,1.9,'#a9c4ee')});return m},
 lid(){const m=[];part(m,[0,.35,0,0],()=>box(m,0,.09,0,2.4,.18,2.4,'#c9ccd1'));part(m,[0,.1,0,0],()=>{const n=m.length;word(m,'SUPEX',.42,.02,'#38322f');for(let i=n;i<m.length;i++){m[i].pts=m[i].pts.map(p=>v(p[0],.18+p[2],.21-p[1]));m[i].normal=v(m[i].normal[0],m[i].normal[2],-m[i].normal[1])}});return m},
 word([s,c,d]){const m=[];part(m,[0,.12,0,0],()=>word(m,s,1.4,.02+(+d||0)*.075,c));return m},
 cube([w,c]){const m=[];w=+w;box(m,0,w/2+.02,0,w,w,w,c);return m}},
 paws=(c,b)=>{const m=[];for(const s of [-1,1]){ellipsoid(m,v(s*.20,-.155,0),v(.052,.043,.10),c,14,10);tube(m,v(s*.215,-.18,.16),v(s*.203,-.16,.05),.050,.050,b,12)}return m},
 figure=(who,phase)=>{const [kind,...arg]=who.split(':');if(props[kind]){if(!bodies.has(who))bodies.set(who,props[kind](arg));return {id:who,mesh:bodies.get(who)}}const n=phase==null?-1:((Math.round(phase/(Math.PI*2)*16)%16)+16)%16,id=who+n;if(!bodies.has(id))bodies.set(id,(who==='cat'?cat:dog)(n<0?null:n*Math.PI/8));return {id,mesh:bodies.get(id)}};
 return {v,add,sub,mul,dot,cross,norm,clamp,box,tube,face,env,figure,logo,SKY};
})();
