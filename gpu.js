'use strict';
// WebGL2 렌더러. 장면을 한 번 그린 뒤 렌즈 공식으로 구한 착란원 크기만큼 흐리게 만든다.
// 쓸 수 없는 환경에서는 null을 돌려주고 previs.js의 CPU 렌더러가 대신한다.
const GBSGpu=(()=>{
 const {v,add,sub,mul,dot,cross,norm,env,figure,SKY}=GBSWorld,MAXW=1440,MAXH=810;let SH=1536,soft=false,name='';
 const canvas=document.createElement('canvas');let gl=null,R=null,T=null,dead=false;
 const VS=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec4 aM;
uniform mat4 uVP,uSM;uniform vec4 uAt;uniform vec3 uEye,uFwd;out vec3 vP,vN,vC,vL;out float vD,vSm;flat out vec4 vM;
void main(){float c=cos(uAt.z),s=sin(uAt.z);vec3 p=vec3(aP.x*c+aP.z*s+uAt.x,aP.y+uAt.w,aP.z*c-aP.x*s+uAt.y);vP=p;vN=vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s);vC=aC;vM=aM;
vec4 l=uSM*vec4(p,1.);vL=l.xyz*.5+.5;vD=dot(p-uEye,uFwd);gl_Position=uVP*vec4(p,1.);}`;
 const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vN,vC,vL;in float vD;flat in vec4 vM;out vec4 o;
uniform vec3 uEye,uFwd,uAmb,uKeyDir,uKeyCol,uFillCol,uFog;uniform float uFogD,uKey,uFill,uRim,uSoft,uGlow,uNight,uOrtho,uSil;uniform vec4 uFeet[3];uniform sampler2DShadow uShadow;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float line(float x,float w){float f=fwidth(x),d=abs(fract(x-.5)-.5);return (1.-smoothstep(w,w+f*1.5,d))*clamp(1.-f*2.5,0.,1.);}
float shadow(){if(any(lessThan(vL,vec3(.01)))||any(greaterThan(vL,vec3(.99))))return 1.;float s=0.,r=(.7+uSoft*3.2)/1536.;for(int i=0;i<TAPS;i++){float a=float(i)*2.4,q=sqrt((float(i)+.5)/float(TAPS));s+=texture(uShadow,vec3(vL.xy+vec2(cos(a),sin(a))*q*r,vL.z-.0016));}return s/float(TAPS);}
void main(){vec3 V=uOrtho>.5?-uFwd:normalize(uEye-vP),n=normalize(vN);float face=dot(n,V);if(vM.w>.5&&face<0.)discard;if(face<0.)n=-n;
vec3 b=vC;float t=vM.x,sp=vM.y,em=vM.z;vec2 uv=abs(n.y)>.6?vP.xz:vec2(abs(n.x)>abs(n.z)?vP.z:vP.x,vP.y);
if(t<.5){}else if(t<1.5){b*=.95+.10*ns(uv*3.1)*.6+.05*ns(uv*17.);}
else if(t<2.5){vec2 q=uv;float k=floor(q.x*5.);b*=.80+.26*h2(vec2(k,floor((q.y+h2(vec2(k,3.))*2.)/1.9)))+.10*(ns(vec2(q.x*46.,q.y*2.2))-.5);b*=1.-.34*line(q.x*5.,.035);}
else if(t<3.5){vec2 c=vec2(uv.x+floor(uv.y/.6)*.45,uv.y);b*=.90+.13*h2(floor(c/vec2(.9,.6)))+.07*ns(uv*9.);b*=1.-.22*max(line(c.x/.9,.018),line(uv.y/.6,.026));}
else if(t<4.5){vec2 c=vec2(uv.x/1.88,uv.y/3.05),i=floor(c),f=fract(c);bool shop=uv.y<3.05;vec2 lo=shop?vec2(.07,.12):vec2(.22,.24),hi=shop?vec2(.93,.86):vec2(.78,.82);
vec2 aa=fwidth(c);vec2 w=smoothstep(lo-aa,lo+aa,f)*(1.-smoothstep(hi-aa,hi+aa,f));float win=w.x*w.y,r=h2(i+floor(vP.x)*.37);
float bar=max(line(f.x+.0,.0),step(abs(f.x-.5),.012));vec3 day=mix(vec3(.30,.39,.47),vec3(.66,.76,.84),r*.7+.3*f.y),lit=mix(vec3(1.,.72,.40),vec3(1.,.90,.72),h2(i*1.7+4.));
float on=shop?1.:step(.52,r);b*=.94+.08*ns(uv*4.);b*=1.-.18*line(uv.y/3.05,.02);
if(uNight>.5){em=win*on*(shop?.50:.62)*(.5+.6*r);b=mix(b,mix(vec3(.07,.09,.16),lit,on),win);}else b=mix(b,day,win*(1.-.5*bar));sp+=win*.3;}
else if(t<5.5){b*=.82+.36*ns(vP.xz*5.+vP.y*4.);}
else if(t<6.5){b*=.95+.08*ns(vP.xy*22.);b*=1.-.16*smoothstep(.62,.80,ns(vP.xy*2.6+7.));}
else{b*=.86+.18*smoothstep(.6,3.2,vP.y)+.06*ns(uv*1.4);}
float oc=1.;if(n.y>.9&&vP.y<.06)for(int i=0;i<3;i++){vec2 d=vP.xz-uFeet[i].xy;oc=min(oc,1.-uFeet[i].z*exp(-dot(d,d)/.17));}
float sh=shadow(),kd=clamp((dot(n,uKeyDir)+uSoft*.32)/(1.+uSoft*.32),0.,1.)*uKey*mix(.10,1.,sh),fd=max(0.,dot(n,normalize(vec3(.65,.35,.75))))*uFill,rd=max(0.,dot(n,normalize(vec3(.45,.65,-.9))))*uRim;
vec3 H=normalize(uKeyDir+V);float s=pow(max(0.,dot(n,H)),t>5.5&&t<6.5||sp>.3?38.:24.)*(.075+sp)*uKey*sh,ao=vP.y<1.&&t<.5?.88+.12*clamp(vP.y,0.,1.):1.;
vec3 am=uAmb*(1.+.10*n.y);if(uSil>.5&&vM.w>.5||uSil>.5&&vP.z<-4.5)am=vec3(.95);
vec3 c=b*(am*oc+kd*oc*uKeyCol+fd*uFillCol+rd*vec3(1.,1.,1.13))*ao+s;c=mix(c,b*uGlow*max(em,.0001),clamp(em*1.4,0.,1.));
if(uOrtho>.5){o=vec4(min(c,1.),1.);return;}
c=mix(uFog,c,exp(-max(0.,vD-4.)*uFogD));o=vec4(c,max(vD,.01));}`;
 const FSQ=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,.99999,1.);}`;
 const SKYF=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform vec3 uTop,uLow,uR,uU,uFwd;uniform vec2 uTan;uniform float uNight;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 d=normalize(uFwd+uR*(uv.x*2.-1.)*uTan.x+uU*(uv.y*2.-1.)*uTan.y);vec3 c=mix(uLow,uTop,smoothstep(-.02,.62,d.y));
if(uNight>.5&&d.y>.05){vec2 g=vec2(atan(d.x,-d.z),asin(d.y))*70.;c+=step(.985,h(floor(g)))*smoothstep(.35,.0,length(fract(g)-.5))*.7;}o=vec4(c,150.);}`;
 // 착란원 지름(센서 위 mm) = f² / (N·(S−f)) · |d−S| / d
 const COC=`uniform float uK,uFocus,uMax;float coc(float d){return min(uMax,uK*abs(d-uFocus)/max(d,.05));}`;
 const BLUR=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uScale,uPx;uniform float uTaps;${COC}
vec3 L(vec3 c){return pow(max(c,0.),vec3(2.2));}
void main(){vec2 p=uv*uScale;vec4 c0=texture(uT,p);float r0=coc(c0.a),n=1.,cover=0.;vec3 acc=L(c0.rgb);int N=int(uTaps);float lod=clamp(log2(max(1.,uMax*3.4/sqrt(uTaps)))-.4,0.,4.);vec2 mg=uPx*exp2(lod);
for(int i=0;i<N;i++){float q=(float(i)+.5)/uTaps,R=sqrt(q)*uMax,a=float(i)*2.39996;vec2 s=clamp(p+vec2(cos(a),sin(a))*R*uPx,mg,uScale-mg);vec4 c=textureLod(uT,s,lod);float r=coc(c.a);if(c.a>c0.a)r=min(r,r0*2.);
float m=smoothstep(R-1.2,R+1.2,r);acc+=mix(acc/n,L(c.rgb),m);n+=1.;if(c.a<c0.a-.12)cover+=m;}
o=vec4(acc/n,clamp(cover/uTaps*3.5,0.,1.));}`;
 const OUT=`#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uT,uB;uniform vec2 uScale,uPx,uScaleB;uniform float uMode,uPeak,uGain;${COC}
void main(){vec4 c=textureLod(uT,uv*uScale,0.);if(uMode>2.5){o=vec4(c.rgb*uGain,uGain);return;}if(uMode>1.5){o=c;return;}
vec3 k=pow(max(c.rgb,0.),vec3(2.2));if(uMode>.5){vec4 b=texture(uB,uv*uScaleB);k=mix(k,b.rgb,max(smoothstep(.6,2.2,coc(c.a)),b.a));}
k=min(k,vec3(4.));k=k/(1.+max(vec3(0.),k-1.)*.6);vec3 g=pow(k,vec3(1./2.2));
if(uPeak>.5&&coc(c.a)<.75){vec3 x=texture(uT,uv*uScale+vec2(uPx.x,0.)).rgb-c.rgb,y=texture(uT,uv*uScale+vec2(0.,uPx.y)).rgb-c.rgb;if(dot(abs(x)+abs(y),vec3(1.))>.20)g=vec3(1.,.48,.16);}
o=vec4(g*uGain,uGain);}`;
 function program(vs,fs){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
 const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return {p,u}}
 function target(w,h,fmt=gl.RGBA16F,levels=1){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texStorage2D(gl.TEXTURE_2D,levels,fmt,w,h);for(const [k,x] of [[gl.TEXTURE_MIN_FILTER,levels>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);return {tex,f}}
 function init(){try{gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl||!gl.getExtension('EXT_color_buffer_float')){gl=null;return}
 const info=gl.getExtension('WEBGL_debug_renderer_info');name=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'';soft=/swiftshader|llvmpipe|basic render|software/i.test(name);if(soft)SH=640;
 R={scene:program(VS,FS.replaceAll('TAPS',soft?'4':'12')),cast:program(VS,'#version 300 es\nprecision highp float;flat in vec4 vM;void main(){if(vM.z>.5)discard;}'),sky:program(FSQ,SKYF),blur:program(FSQ,BLUR),out:program(FSQ,OUT),mesh:new Map(),empty:gl.createVertexArray()};
 R.sizes=new Map();R.samples=soft?0:Math.min(4,gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)[0]||0);
 use(480,270);
 R.shTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,R.shTex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SH,SH);for(const [k,x] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);
 R.sh=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,R.sh);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,R.shTex,0);gl.drawBuffers([gl.NONE]);dead=false}catch(e){console.warn('GPU 렌더러를 쓸 수 없어 CPU로 그립니다.',e.message);gl=null}}
 // 그릴 크기에 딱 맞는 버퍼를 쓴다. 작게 그릴 때 큰 버퍼 전체를 지우고 복사하지 않아 느린 PC에서 차이가 크다. 최근 크기 네 개만 남긴다.
 function use(w,h){const key=w+'x'+h;T=R.sizes.get(key);if(T)R.sizes.delete(key);else{T={w,h,full:target(w,h,gl.RGBA16F,Math.min(5,1+Math.floor(Math.log2(Math.max(w,h))))),half:target(Math.max(1,w>>1),Math.max(1,h>>1)),sum:null,msaa:gl.createFramebuffer(),bufs:[]};gl.bindFramebuffer(gl.FRAMEBUFFER,T.msaa);
 for(const [fmt,at] of [[gl.RGBA16F,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,R.samples,fmt,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,b);T.bufs.push(b)}
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('framebuffer')}
 R.sizes.set(key,T);if(R.sizes.size>4){const [k,o]=R.sizes.entries().next().value;R.sizes.delete(k);for(const x of [o.full,o.half,o.sum])if(x){gl.deleteTexture(x.tex);gl.deleteFramebuffer(x.f)}gl.deleteFramebuffer(o.msaa);o.bufs.forEach(b=>gl.deleteRenderbuffer(b))}
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true});canvas.addEventListener('webglcontextrestored',()=>init());
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 // 정점 배열: 가까운 물체를 앞에, 벽과 건물(far)을 뒤에 두어 한 버퍼로 나눠 그린다.
 function mesh(id,faces){if(R.mesh.has(id))return R.mesh.get(id);const near=faces.filter(o=>!o.far),far=faces.filter(o=>o.far),count=l=>l.reduce((s,o)=>s+(o.pts.length-2)*3,0),nNear=count(near),n=nNear+count(far),d=new Float32Array(n*13);let i=0;
 for(const o of [...near,...far]){const c=hex(o.base),m=o.mat||[0,.03,0,0],one=o.cull?1:0;for(let k=1;k<o.pts.length-1;k++)for(const j of [0,k,k+1]){d.set(o.pts[j],i);d.set(o.vertexNormals?.[j]||o.normal,i+3);d.set(c,i+6);d[i+9]=m[0];d[i+10]=m[1];d[i+11]=m[2];d[i+12]=one;i+=13}}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);for(const [l,s,at] of [[0,3,0],[1,3,12],[2,3,24],[3,4,36]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,52,at)}gl.bindVertexArray(null);const r={vao,near:nNear,all:n};R.mesh.set(id,r);return r}
 // 열 우선 4×4: 축 r,u,f와 크기 sx,sy로 정사영 또는 원근 행렬을 만든다.
 function persp(e,r,u,f,sx,sy){const n=.08,z=170,a=(z+n)/(z-n),b=-2*z*n/(z-n),R0=mul(r,sx),U=mul(u,sy);return new Float32Array([R0[0],U[0],f[0]*a,f[0],R0[1],U[1],f[1]*a,f[1],R0[2],U[2],f[2]*a,f[2],-dot(e,R0),-dot(e,U),-dot(e,f)*a+b,-dot(e,f)])}
 function ortho(c,r,u,f,sx,sy,depth,ox=0,oy=0){const R0=mul(r,sx),U=mul(u,sy),F=mul(f,1/depth);return new Float32Array([R0[0],U[0],F[0],0,R0[1],U[1],F[1],0,R0[2],U[2],F[2],0,-dot(c,R0)+ox,-dot(c,U)+oy,-dot(c,F),1])}
 const cast=p=>p.cast||[{who:'dog',x:p.ax||0,z:p.az||0,yaw:p.yaw||0}];
 function drawScene(pr,scene,people,nearOnly){gl.uniform4f(pr.u.uAt,0,0,0,0);const m=scene;gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,nearOnly?m.near:m.all);for(const q of people){const b=figure(q.who,q.phase),g=mesh(b.id,b.mesh);gl.uniform4f(pr.u.uAt,q.x,q.z,q.yaw||0,q.y||0);gl.bindVertexArray(g.vao);gl.drawArrays(gl.TRIANGLES,0,g.all)}}
 // 조명 실습의 값이 있으면 장소의 기본 빛 대신 쓴다.
 function light(sky,opt){if(!opt)return {dir:sky.dir,amb:sky.amb,key:sky.keyPow,kc:sky.key,fill:sky.fill,fc:[.84,.93,1.09],rim:sky.rim,soft:.65};const T=opt.temp??5500,a=(opt.angle??-35)*Math.PI/180,l=(opt.lightHeight??40)*Math.PI/180,warm=T<5600?Math.min(1,(5600-T)/3600):0,cool=T>5600?Math.min(1,(T-5600)/3400):0,base=.10+(opt.fill??50)/100*.27;
 return {dir:norm(v(Math.sin(a)*Math.cos(l),Math.sin(l),Math.cos(a)*Math.cos(l))),amb:sky.night?[base*.75,base*.8,base*1.1]:[base,base,base*1.02],key:(opt.key??110)/120*.86,kc:opt.neon?[1,.35,.62]:[1+.09*warm-.16*cool,1-.09*warm,1-.28*warm+.12*cool],fill:(opt.fill??50)/100*.40,fc:opt.neon?[.27,.64,1]:[.84,.93,1.09],rim:(opt.back??30)/100*.75,soft:(opt.softness??60)/100}}
 const quad=pr=>{gl.useProgram(pr.p);gl.bindVertexArray(R.empty)};
 function scenePass(p,o,w,h){const place=o.env||'studio',sky=SKY[place],L=light(sky,o.lighting),people=cast(p),scene=mesh(place==='night'?'day':place,env(place)),c=v(people[0]?.x??0,1,(people[0]?.z??0)-1),up=Math.abs(L.dir[1])>.95?v(0,0,1):v(0,1,0),lf=mul(L.dir,-1),lr=norm(cross(lf,up)),lu=cross(lr,lf),SM=ortho(c,lr,lu,lf,1/7.5,1/7.5,16);
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);const sk=JSON.stringify([place,L.dir,people]);if(R.shKey!==sk){R.shKey=sk;gl.bindFramebuffer(gl.FRAMEBUFFER,R.sh);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(R.cast.p);gl.uniformMatrix4fv(R.cast.u.uVP,false,SM);drawScene(R.cast,scene,people,true)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,T.msaa);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const top=hex(sky.sky[0]),low=hex(sky.sky[1]),fog=hex(sky.fog[0]);if(!o.ortho){quad(R.sky);const u=R.sky.u;gl.depthMask(false);gl.uniform3fv(u.uTop,top);gl.uniform3fv(u.uLow,low);gl.uniform3fv(u.uR,o.r);gl.uniform3fv(u.uU,o.u);gl.uniform3fv(u.uFwd,o.f);gl.uniform2f(u.uTan,1/o.sx,1/o.sy);gl.uniform1f(u.uNight,sky.night?1:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true)}
 const pr=R.scene,u=pr.u;gl.useProgram(pr.p);gl.uniformMatrix4fv(u.uVP,false,o.vp);gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform3fv(u.uEye,o.eye);gl.uniform3fv(u.uFwd,o.f);gl.uniform3fv(u.uAmb,o.ortho?[.46,.46,.48]:L.amb);gl.uniform3fv(u.uKeyDir,L.dir);gl.uniform3fv(u.uKeyCol,L.kc);gl.uniform3fv(u.uFillCol,L.fc);gl.uniform3fv(u.uFog,fog);gl.uniform1f(u.uFogD,sky.fog[1]);gl.uniform1f(u.uKey,o.ortho?.62:L.key);gl.uniform1f(u.uFill,L.fill);gl.uniform1f(u.uRim,L.rim);gl.uniform1f(u.uSoft,L.soft);gl.uniform1f(u.uGlow,sky.glow);gl.uniform1f(u.uNight,sky.night?1:0);gl.uniform1f(u.uOrtho,o.ortho?1:0);gl.uniform1f(u.uSil,o.lighting?.silhouette?1:0);
 const feet=new Float32Array(12);people.slice(0,3).forEach((q,i)=>feet.set([q.x,q.z,q.who==='dog'||q.who==='cat'?.42:0,0],i*4));gl.uniform4fv(u.uFeet,feet);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,R.shTex);gl.uniform1i(u.uShadow,0);drawScene(pr,scene,people,!!o.ortho);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.msaa);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.full.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST)}
 function compose(w,h,lens,mode,gain=1,peak=false,dst=null,src=T.full){const hw=w>>1,hh=h>>1;
 const set=(u,k)=>{gl.uniform1f(u.uK,lens?lens.k*k:0);gl.uniform1f(u.uFocus,lens?lens.focus:1);gl.uniform1f(u.uMax,lens?lens.max*k:.01)};
 if(mode===1){quad(R.blur);gl.bindFramebuffer(gl.FRAMEBUFFER,T.half.f);gl.viewport(0,0,hw,hh);gl.bindTexture(gl.TEXTURE_2D,src.tex);gl.generateMipmap(gl.TEXTURE_2D);const u=R.blur.u;gl.uniform1i(u.uT,0);gl.uniform2f(u.uScale,1,1);gl.uniform2f(u.uPx,2/w,2/h);gl.uniform1f(u.uTaps,lens.taps);set(u,.5);gl.drawArrays(gl.TRIANGLES,0,3)}
 quad(R.out);gl.bindFramebuffer(gl.FRAMEBUFFER,dst);gl.viewport(0,0,w,h);const u=R.out.u;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T.half.tex);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.tex);gl.uniform1i(u.uT,0);gl.uniform1i(u.uB,1);gl.uniform2f(u.uScale,1,1);gl.uniform2f(u.uScaleB,1,1);gl.uniform2f(u.uPx,1/w,1/h);gl.uniform1f(u.uMode,mode);gl.uniform1f(u.uGain,gain);gl.uniform1f(u.uPeak,peak?1:0);set(u,1);gl.drawArrays(gl.TRIANGLES,0,3)}
 // p.trail이 있으면 셔터가 열린 동안의 여러 순간을 평균해 모션 블러를 만든다.
 function camera(ctx,w,h,p,basis,lighting,aperture,isLens,peak,taps){if(!gl||dead)return false;const cw=Math.floor(Math.min(w,MAXW)),ch=Math.floor(Math.min(h,MAXH)),aspect=p.aspect||16/9,frameW=Math.min(cw,ch*aspect),sensor=p.sensorWidth||36,s=frameW*p.f/sensor;
 const S=Math.max(p.f*1.5,(p.focus||3)*1000),lens=isLens?{k:p.f*p.f/((aperture||4)*(S-p.f))/sensor*frameW/2,focus:S/1000,max:0,taps}:null;if(lens)lens.max=Math.min(frameW*.045,Math.max(.01,lens.k*Math.max(1,S/1000/.8-1)));
 const one=(q,gain,dst)=>{const b=basis(q),o={env:q.env||p.env,lighting,eye:q.e,...b,sx:frameW*q.f/sensor/(cw/2),sy:s*q.f/p.f/(ch/2)};o.vp=persp(q.e,b.r,b.u,b.f,o.sx,o.sy);scenePass(q,o,cw,ch);compose(cw,ch,lens,lens&&lens.max>.6?1:0,gain,peak,dst)};
 use(cw,ch);if(p.trail?.length>1){T.sum||=target(cw,ch);gl.bindFramebuffer(gl.FRAMEBUFFER,T.sum.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);for(const q of p.trail){const b=basis(q),o={env:p.env,lighting,eye:q.e,...b,sx:frameW*q.f/sensor/(cw/2),sy:frameW*q.f/sensor/(ch/2)};o.vp=persp(q.e,b.r,b.u,b.f,o.sx,o.sy);scenePass(q,o,cw,ch);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);compose(cw,ch,null,3,1/p.trail.length,false,T.sum.f);gl.disable(gl.BLEND)}
 compose(cw,ch,null,0,1,false,null,T.sum)}else one(p,1,null);
 ctx.drawImage(canvas,0,0,cw,ch,0,0,w,h);return true}
 // 촬영 현장 보기. 배경은 투명하게 남겨 2D 격자 위에 겹친다.
 // 인물과 장소가 그대로면 지난 그림을 다시 쓴다. 카메라 표시는 2D로 따로 그린다.
 const held=document.createElement('canvas');let heldKey='';
 function overview(ctx,w,h,p,view){if(!gl||dead)return false;const key=JSON.stringify([w,h,p.env,cast(p),view,ctx.canvas.gbsScale]);if(key===heldKey){ctx.drawImage(held,0,0,w,h);return true}const q=ctx.canvas.gbsScale||1,k=Math.min(1,MAXW/(w*q),MAXH/(h*q))*q,cw=Math.floor(w*k),ch=Math.floor(h*k),o={env:p.env,ortho:true,eye:view.center,f:view.forward,r:view.right,u:view.up,vp:ortho(view.center,view.right,view.up,view.forward,view.scale*2/w,view.scale*2/h,60,view.ox*2/w,view.oy*2/h)};
 use(cw,ch);scenePass(p,o,cw,ch);compose(cw,ch,null,2);held.width=cw;held.height=ch;held.getContext('2d').drawImage(canvas,0,0);heldKey=key;ctx.drawImage(held,0,0,w,h);return true}
 init();return {camera,overview,get name(){return name},get soft(){return soft},get ok(){return !!gl&&!dead},cast}
})();
