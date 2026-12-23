'use strict';
/* gbs lab 프리비즈: 같은 장면을 촬영 카메라와 현장 관찰자 두 시점에서 그린다.
   GPU(gpu.js)를 먼저 쓰고, 쓸 수 없으면 아래 CPU 래스터라이저로 그린다. */
const GBSPrevis=(()=>{
 const {v,add,sub,mul,dot,cross,norm,clamp,box,tube,env,figure}=GBSWorld;
 const place=(mesh,x,z,yaw,y=0)=>{const c=Math.cos(yaw),s=Math.sin(yaw),r=q=>v(q[0]*c+q[2]*s,q[1],q[2]*c-q[0]*s);return mesh.map(o=>({...o,pts:o.pts.map(q=>add(r(q),v(x,y,z))),normal:r(o.normal),vertexNormals:o.vertexNormals?.map(r)}))};
 // 화면 속 인물 목록: 누가, 어디에, 어느 쪽을 보고 서 있는지. phase가 있으면 걷는 중이다.
 const people=GBSGpu.cast,subjects=p=>people(p).flatMap(q=>{const {mesh}=figure(q.who,q.phase);return q.x||q.z||q.yaw||q.y?place(mesh,q.x,q.z,q.yaw||0,q.y):mesh});
 function cameraBasis(p){let f=norm(sub(p.target,p.e)),r=norm(cross(f,v(0,1,0)));if(Math.hypot(...r)<.001)r=v(1,0,0);let u=norm(cross(r,f)),roll=p.roll||0;return {f,r:add(mul(r,Math.cos(roll)),mul(u,Math.sin(roll))),u:add(mul(u,Math.cos(roll)),mul(r,-Math.sin(roll)))}}
 function path(ctx,points,fill,stroke=null,width=1){if(points.length<2)return;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function background(ctx,w,h,c1,c2){const dpr=ctx.canvas.gbsScale||1;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.filter='none';ctx.globalCompositeOperation='source-over';let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
 // CPU renderer: complete depth buffer, perspective-correct interpolated
 // smooth vertex illumination; works on computers where WebGL is disabled.
 const buffers=new Map(),rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 function raster(ctx,w,h,p,t,k,aperture,isLens,lighting){
 const {f,r,u}=cameraBasis(p),sensor=p.sensorWidth||36,aspect=p.aspect||16/9,frameW=Math.min(w,h*aspect),frameH=Math.min(h,w/aspect),s=frameW*p.f/sensor,viewer=p.e,mesh=[...env(p.env||'studio'),...subjects(p)];
 const opt=lighting||{},temp=opt.temp??5500,angle=(opt.angle??-35)*Math.PI/180;
 const elev=(opt.lightHeight??40)*Math.PI/180;
 const keyDir=norm(v(Math.sin(angle)*Math.cos(elev),Math.sin(elev),Math.cos(angle)*Math.cos(elev))),fillDir=norm(v(.65,.35,.75)),rimDir=norm(v(.45,.65,-.9)),ambient=lighting?(.17+(opt.fill??50)/100*.24):.42;
 const keyPow=lighting?(opt.key??110)/120*.80:.72,fillPow=lighting?(opt.fill??50)/100*.40:.22,rimPow=lighting?(opt.back??30)/100*.58:.24,soft=lighting?(opt.softness??60)/100:.65;
 const warm=temp<5600?clamp((5600-temp)/3600,0,1):0,cool=temp>5600?clamp((temp-5600)/3400,0,1):0,
 kc=opt.neon?[1,.35,.62]:[1+.09*warm-.16*cool,1-.09*warm,1-.28*warm+.12*cool],fc=opt.neon?[.27,.64,1]:[.84,.93,1.09];
 const keyFn=n=>clamp((dot(n,keyDir)+soft*.32)/(1+soft*.32),0,1),shade=(base,N,q,kind,em)=>{
 if(em)return base.map(b=>Math.min(255,b*1.1));let n=N,view=norm(sub(viewer,q)),kd=keyFn(n)*keyPow,fd=Math.max(0,dot(n,fillDir))*fillPow,rd=Math.max(0,dot(n,rimDir))*rimPow,
 spec=Math.pow(Math.max(0,dot(n,norm(add(keyDir,view)))),24)*.075*keyPow,ao=kind==='solid'?(.90+.10*clamp(q[1],0,1)):1;
 let ambientAdjusted=kind==='wall'&&opt.silhouette?.80:ambient;
 if(kind==='floor'){const shadows=people(p).map(q=>[q.x,q.z,.45,1]);let occ=1;for(let [x,z,r,a] of shadows){let xx=q[0]-x-keyDir[0]*-.38,zz=q[2]-z-keyDir[2]*-.38;occ=Math.min(occ,1-.34*a*Math.exp(-(xx*xx+zz*zz)/(r*r)))}ambientAdjusted*=occ;kd*=occ;fd*=occ}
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
 for(let o of mesh){if(o.kind==='shadow'||o.cull&&dot(o.normal,sub(viewer,o.pts[0]))<0)continue;let base=rgb(o.base),flip=o.doubleSided&&dot(o.normal,sub(viewer,o.pts[0]))<0?-1:1,pts=near(o.pts.map((q,j)=>{const cached=o.sharedVertices&&shadedCache.get(q);if(cached&&cached.flip===flip)return cached.value;const value=tr(q,shade(o.vertexColors?.[j]??base,(flip===1?(o.vertexNormals?.[j]??o.normal):mul(o.vertexNormals?.[j]??o.normal,-1)),q,o.kind,o.mat?.[2]>.5));if(o.sharedVertices)shadedCache.set(q,{flip,value});return value;})).map(project);for(let i=1;i<pts.length-1;i++)triangle(pts[0],pts[i],pts[i+1])}
 // Depth dependent blur: approximate the optical focus plane rather than an arbitrary overlay.
 if(isLens){const src=new Uint8ClampedArray(data),f0=p.f,S=Math.max(f0*1.5,(p.focus||3)*1000),K=f0*f0/((aperture||4)*(S-f0))/sensor*frameW/2,F=S/1000,lim=w*.03,N=20;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=y*w+x,z=Math.min(zbuf[j],150),rad=Math.min(lim,K*Math.abs(z-F)/z);if(rad<.8)continue;let R=0,G=0,B=0,n=0;for(let i=0;i<N;i++){const q=Math.sqrt((i+.5)/N)*rad,a=i*2.4,xx=clamp(Math.round(x+Math.cos(a)*q),0,w-1),yy=clamp(Math.round(y+Math.sin(a)*q),0,h-1),jj=yy*w+xx;if(zbuf[jj]<z-.3&&Math.abs(zbuf[jj]-F)<.6)continue;R+=src[jj*4];G+=src[jj*4+1];B+=src[jj*4+2];n++}if(n){data[j*4]=R/n;data[j*4+1]=G/n;data[j*4+2]=B/n}}}
 ctx.putImageData(state.im,0,0)}
 function camera(ctx,w,h,p,t,k,aperture=4,isLens=false,lighting=null){
 if(!GBSGpu.camera(ctx,w,h,p,cameraBasis,lighting,aperture,isLens,p.peak&&isLens,p.taps||90)){try{raster(ctx,w,h,p,t,k,aperture,isLens,lighting);if(p.env==='night'){ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='#8f8dbd';ctx.fillRect(0,0,w,h);ctx.restore()}}catch(error){background(ctx,w,h,'#c7c1b5','#a0a69e');throw error}if(p.peak&&isLens)focusPeaking(ctx,w,h,p,aperture)}
 const aspect=p.aspect||16/9,fw=Math.min(w,h*aspect),fh=Math.min(h,w/aspect);
 const g=ctx.createRadialGradient(w*.49,h*.46,h*.12,w*.5,h*.5,w*.70);g.addColorStop(0,'transparent');g.addColorStop(1,'#1018222c');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 if(fw<w-1||fh<h-1){ctx.fillStyle='#101317';ctx.fillRect(0,0,(w-fw)/2,h);ctx.fillRect((w+fw)/2,0,(w-fw)/2,h);ctx.fillRect(0,0,w,(h-fh)/2);ctx.fillRect(0,(h+fh)/2,w,(h-fh)/2)}
 }
 function observer(ctx,w,h,p,t,params,top=false,k='',lighting=null){background(ctx,w,h,'#232427','#19191c');
 const track=Array.from({length:65},(_,i)=>params(i/64)),maxZ=Math.max(6,...track.map(q=>q.e[2])),maxX=Math.max(3,...track.map(q=>Math.abs(q.e[0]))),maxY=Math.max(2,...track.map(q=>q.e[1]));
 const center=v(0,.9,(maxZ-3)/2),forward=top?v(0,-1,0):norm(v(-.79,-.67,-.99)),right=top?v(1,0,0):norm(cross(forward,v(0,1,0))),up=top?v(0,0,-1):norm(cross(right,forward));
 const qProject=q=>{let d=sub(q,center);return [dot(d,right),-dot(d,up)]};
 let bounds=[v(-2.6,0,-3),v(3.2,0,-3),v(-Math.min(maxX,2.5),0,maxZ),v(Math.min(maxX,2.5),maxY,maxZ),v(0,maxY,maxZ),...track.map(q=>q.e)].map(qProject);
 let minX=Math.min(...bounds.map(q=>q[0])),hiX=Math.max(...bounds.map(q=>q[0])),minY=Math.min(...bounds.map(q=>q[1])),hiY=Math.max(...bounds.map(q=>q[1]));
 let scale=Math.min((w-Math.min(104,w*.12))/(hiX-minX||1),(h-Math.min(86,h*.2))/(hiY-minY||1)),proj=q=>{let [x,y]=qProject(q);return [w/2+(x-(minX+hiX)/2)*scale,h/2+(y-(minY+hiY)/2)*scale]};
 
 for(let i=-6;i<=6;i++){let a=proj(v(i,0,-6)),b=proj(v(i,0,maxZ+2));line(a,b,'#3d3e43',.9)}
 for(let i=-6;i<=Math.ceil(maxZ+2);i++){line(proj(v(-6,0,i)),proj(v(6,0,i)),'#3d3e43',.9)}
 function line(a,b,c,width=1,dash=[]){ctx.save();ctx.strokeStyle=c;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.restore()}
 const mx=(minX+hiX)/2,my=(minY+hiY)/2;
 if(!GBSGpu.overview(ctx,w,h,p,{center,forward,right,up,scale,ox:-mx*scale,oy:my*scale})){const meshes=[...env(p.env||'studio').filter(o=>!o.far),...subjects(p)].filter(o=>!o.cull||dot(o.normal,forward)<.0001);
 for(let o of meshes.map(o=>({...o,z:o.pts.reduce((s,q)=>s+dot(q,forward),0)/o.pts.length})).sort((a,b)=>b.z-a.z))path(ctx,o.pts.map(proj),o.c,o.c,.45);}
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
 caption(p.eyeOf||'카메라',cp[0]-18,cp[1]+30,'#ff9a75');for(const q of people(p)){if(q.who!=='dog'&&q.who!=='cat')continue;const g=proj(v(q.x,0,q.z));caption(q.who==='cat'?'하냥이':'하댕이',g[0]-18,g[1]+20,'#e8e6e2')}
 function caption(s,x,y,color){ctx.font='600 12px Pretendard, "Malgun Gothic", system-ui, sans-serif';ctx.fillStyle='#1b1c1fe6';ctx.fillRect(x-4,y-12,ctx.measureText(s).width+8,18);ctx.fillStyle=color;ctx.fillText(s,x,y+1)}
 }
 function focusPeaking(ctx,w,h,p,aperture){let state=buffers.get(w+'x'+h);if(!state)return;let image=ctx.getImageData(0,0,w,h),data=image.data,src=new Uint8ClampedArray(data),sw=p.sensorWidth||36,f=p.f,coc=sw/1500,H=f*f/((aperture||4)*coc)+f,D=(p.focus||3)*1000,near=H*D/(H+D-f)/1000,far=H>D-f?H*D/(H-D+f)/1000:Infinity;
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let j=y*w+x,z=state.depth[j];if(z<near||z>far||!isFinite(z))continue;let i=j*4,edge=Math.abs(src[i]-src[i+4])+Math.abs(src[i]-src[i+w*4])+Math.abs(src[i+1]-src[i+5]);if(edge>55){data[i]=255;data[i+1]=187;data[i+2]=63}}ctx.putImageData(image,0,0)}
 return {camera,observer,get gpu(){return GBSGpu.ok&&!GBSGpu.soft}};
})();
if(typeof module!=='undefined')module.exports=GBSPrevis;
