'use strict';
// 화면 구성과 조작. 그리기는 app.js(엔진)에 있다.
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
const norm2=s=>s.toLowerCase().replace(/[\s·/\-–’']/g,'').replaceAll('돌리','달리');
const intentName=Object.fromEntries(INTENTS),intentsOf=id=>NOTES[id][0].split(' ');
const haystack=new Map(all.map(({lab,term})=>[term[0],norm2([...term.slice(1),lab.ko,NOTES[term[0]][1],...intentsOf(term[0]).map(i=>intentName[i])].join(' '))]));
const matches=(id,q)=>q.split(/\s+/).filter(Boolean).every(w=>haystack.get(id).includes(norm2(w)));
const MOVES={dolly:'앞뒤 이동',zoom:'화면 확대',dollyzoom:'이동 + 줌',truck:'좌우 이동',pan:'좌우 회전',tilt:'상하 회전',orbit:'둘레 이동',pedestal:'상하 이동',crane:'상승 + 후진',roll:'화면 회전',handheld:'손떨림',tracking:'나란히 따라감',whippan:'빠른 회전',static:'고정',dollyout:'뒤로 이동',zoomout:'화면 축소',pushin:'느린 전진',pullout:'느린 후진',crashzoom:'순간 확대',leading:'앞에서 따라감',spiral:'회전 + 상승',...MORE_MOVES};
const ICONS={home:'M4 11l8-7 8 7v9h-6v-6h-4v6H4z',explore:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',camera:'M3 7h12v10H3zM15 11l6-3v8l-6-3z',lens:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',framing:'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9h6v6H9z',compose:'M4 4h16v16H4zM9.3 4v16M14.6 4v16M4 9.3h16M4 14.6h16',light:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',color:'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18M12 8h7M12 12h9M12 16h7',edit:'M3 7h8v10H3zM13 7h8v10h-8zM12 3v18',sound:'M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4',motion:'M4 20C12 20 12 4 20 4M4 20h4M16 4h4',type:'M5 6V4h14v2M12 4v16M9 20h6',effects:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',saved:'M6 3h12v18l-6-5-6 5z'};
const SHORT={camera:'카메라',lens:'렌즈',framing:'숏·앵글',compose:'구도',light:'조명',color:'컬러',edit:'편집',sound:'사운드',motion:'모션',type:'타이포',effects:'효과'};
const RAIL=[['home','explore'],['camera','lens','framing','compose'],['light','color'],['edit','sound'],['motion','type','effects'],['saved']];
const PAGE_NAMES={home:'홈',explore:'탐색',saved:'저장'};
let filter={lab:'',intent:'',basic:0,list:false},course=null,layoutSplit=load('gbs-layout',false),shots=load('gbs-shotboard',[]);

/* ---------- 이동과 주소 ---------- */
function setHash(params,push=true){const h='#'+new URLSearchParams(params);if(location.hash===h)return;history[push?'pushState':'replaceState'](null,'',h)}
function route(){const q=new URLSearchParams(location.hash.slice(1)),e=byId[q.get('term')],lab=LABS.find(l=>l.id===q.get('lab'));
 if(e&&(!lab||e.lab===lab)){openTerm(e,{push:false,params:q});return}if(lab)return openTerm({lab,term:lab.terms[0]},{push:false});
 const p=q.get('page');openPage(['saved','explore'].includes(p)?p:'home',false)}
function leaveLab(){playing=false;stopSound();uploadMedia?.pause?.();hover=null}
function openPage(id,push=true){leaveLab();page=id;course=null;$('main').dataset.tone='light';$('lab').hidden=true;$('home').hidden=id!=='home';$('explore').hidden=!['explore','saved'].includes(id);
 $('title').textContent={home:'영상 제작 실험실',explore:'기법 탐색',saved:'저장한 기법'}[id];$('subtitle').textContent={home:'',explore:'그림 위에 마우스를 올리면 움직임이 재생됩니다',saved:'이 브라우저에 저장됩니다'}[id];
 document.title=$('title').textContent+' — gbs lab';if(push)setHash({page:id});renderNav();id==='home'?renderHome():renderExplore()}
function openTerm(e,{push=true,params=null}={}){leaveLab();const sameLab=page==='lab'&&current===e.lab;page='lab';current=e.lab;selected=e.term;values=defaults();applyPick();position=0;compare=null;split=.5;$('split').value=50;if(!spatialLab()||!uploadMedia)view='sim';
 if(params)readParams(params);if(push)setHash({lab:current.id,term:selected[0]});
 $('main').dataset.tone='dark';$('home').hidden=$('explore').hidden=true;$('lab').hidden=false;$('title').textContent=current.ko;$('subtitle').textContent=current.sub;document.title=selected[2]+' — gbs lab';
 renderNav();if(sameLab)markTech();else renderTechs();renderControls();renderLesson();updateView();sizeMap();if(isStill())draw();else switchPlay()}
const step=n=>{if(course){const i=course[2].indexOf(selected[0])+n;if(i>=0&&i<course[2].length){const keep=course;openTerm(byId[course[2][i]]);course=keep;renderLesson();return}if(n>0){notify('‘'+course[0]+'’ 코스를 마쳤습니다.');openPage('home')}return}const i=current.terms.indexOf(selected);openTerm({lab:current,term:current.terms[(i+n+current.terms.length)%current.terms.length]})};
function readParams(q){for(const k of keys[current.id]){if(!q.has(k))continue;const d=defs[k],x=q.get(k);if(Array.isArray(d[1])){const y={'강아지':'하댕이','고양이':'하냥이'}[x]||x;if(d[1].includes(y))values[k]=y}else if(d.length===2)values[k]=x.slice(0,28);else if(x!==''&&Number.isFinite(+x))values[k]=clamp(+x,d[1],d[2])}
 if(current.id==='framing')for(const [k,list] of [['comboAngle',ANGLES],['comboShot',SHOTS]]){const x=q.get(k);if(list.some(a=>a[0]===x)){values[k]=x;if(x==='dutch')values.comboRoll=18}}}
function shareLink(){const q=new URLSearchParams({lab:current.id,term:selected[0]});for(const k of keys[current.id])q.set(k,values[k]);for(const k of ['comboAngle','comboShot'])if(values[k])q.set(k,values[k]);return location.origin+location.pathname+'#'+q}

/* ---------- 왼쪽 메뉴 ---------- */
function renderNav(){$('nav').replaceChildren(...RAIL.map(group=>{const g=el('div','rail-group');for(const id of group){const lab=LABS.find(l=>l.id===id),b=el('button','rail-item');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICONS[id]+'"/></svg>';b.append(el('span','',SHORT[id]||PAGE_NAMES[id]));const on=lab?page==='lab'&&current===lab:page===id;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');b.title=lab?lab.ko:PAGE_NAMES[id];b.onclick=()=>{course=null;lab?openTerm({lab,term:lab.terms[0]}):openPage(id)};g.append(b)}return g}))}

/* ---------- 썸네일 ---------- */
// 미리 저장한 그림(thumbs/*.webp)을 불러온다. 파일이 없으면 그 자리에서 그린다.
const thumbs=new Map(),queue=[],thumbSrc=e=>'./thumbs/'+e.term[0]+'.webp?v='+THUMB_V;let pumping=false,hover=null;
const stillT=e=>({pan:.42,tilt:.4,whippan:.42,crane:.6,shutter:.45,fade:.3,smashcut:.62,flash:.55,filmburn:.4,shapetrans:.3,shapewipe:.35}[e.term[0]]??{camera:.8,edit:.5,motion:.55,type:.5,sound:1,effects:.6,lens:.25}[e.lab.id]??0);
function pump(){pumping=true;const start=performance.now();while(queue.length&&performance.now()-start<24){const [c,e]=queue.shift();if(c.isConnected)paint(c,e)}if(queue.length)setTimeout(pump,playing?90:8);else pumping=false}
const put=(c,t)=>c.getContext('2d').drawImage(t,0,0,c.width,c.height);
function loadThumb(c,e){const id=e.term[0],t=thumbs.get(id);if(t)return put(c,t);const im=new Image();im.src=thumbSrc(e);im.decode().then(()=>{thumbs.set(id,im);if(hover?.c!==c)put(c,im)},()=>{queue.push([c,e]);if(!pumping)pump()})}
function paint(c,e){let t=thumbs.get(e.term[0]);if(!t){t=el('canvas');t.width=384;t.height=216;renderTermTo(t.getContext('2d'),384,216,e,stillT(e));thumbs.set(e.term[0],t)}put(c,t)}
const seen=new IntersectionObserver(list=>{for(const i of list)if(i.isIntersecting){seen.unobserve(i.target);loadThumb(i.target,i.target.entry)}},{rootMargin:'200px'});
function thumb(e){const c=el('canvas');c.width=384;c.height=216;c.entry=e;c.setAttribute('aria-hidden','true');seen.observe(c);return c}
const moves=e=>['camera','edit','motion','type','sound'].includes(e.lab.id)&&e.term[0]!=='static'||['rack','shutter'].includes(e.term[0])||MOVING_FX.has(e.term[0]);
const compareMoves=()=>!!compare&&moves(compare);
let hoverLast=0;function hoverTick(ts){if(!hover||ts-hoverLast<40)return;hoverLast=ts;if(!moves(hover.e)||matchMedia('(prefers-reduced-motion:reduce)').matches&&page==='home')return;if(page==='home'){const r=hover.c.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return}if(!hover.start)hover.start=ts;const t=((ts-hover.start)/2600)%1.15;renderTermTo(hover.c.getContext('2d'),hover.w||384,hover.h||216,hover.e,Math.min(1,t))}
function preview(node,c,e){if(!moves(e))return;const on=()=>{hover={c,e}},off=()=>{if(hover?.c===c){hover=null;paint(c,e)}};node.addEventListener('pointerenter',on);node.addEventListener('pointerleave',off);node.addEventListener('focus',on);node.addEventListener('blur',off)}

/* ---------- 홈 ---------- */
const stars=id=>{const n=LEVEL[id]||0,s=el('span','stars','★'.repeat(n));if(n){s.title=LEVEL_NAME[n];s.setAttribute('role','img');s.setAttribute('aria-label',LEVEL_NAME[n])}return s};
const HM={d:2.6,h:1.25,f:35,marks:[['CU',1.5],['MS',2.58],['FULL',3.85],['WIDE',5.6]]},NS='http://www.w3.org/2000/svg';
const heroCam=()=>{const frame=20.25/HM.f*HM.d,ty=lerp(1.24,.93,clamp((frame-.8)/1.4,0,1));return {e:[0,HM.h,HM.d],target:[0,ty,0],roll:0,f:HM.f,ax:0,az:0,env:'day',cast:[{who:'dog',x:0,z:0,yaw:0}],focus:HM.d,sensorWidth:36,aspect:16/9}};
const setX=d=>820-d*112,setY=h=>196-h*50;let setCam,setCone,setLine,setText;
function svgEl(tag,attrs,text){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(text)n.textContent=text;return n}
function buildSet(){const s=$('heroSet');s.append(svgEl('line',{x1:0,x2:960,y1:196,y2:196,class:'floor'}));for(const h of [1,2,3])s.append(svgEl('line',{x1:44,x2:960,y1:setY(h),y2:setY(h),class:'level'}),svgEl('text',{x:8,y:setY(h)+5},h+'m'));
 for(const [name,d] of HM.marks)s.append(svgEl('rect',{x:setX(d)-22,y:193,width:44,height:6,class:'mark','data-d':d}),svgEl('text',{x:setX(d),y:219,'text-anchor':'middle'},name));
 setCone=svgEl('path',{class:'cone'});setLine=svgEl('line',{class:'post'});s.append(setCone,setLine,svgEl('path',{class:'pup',d:'M797 196v-22q-6-14-4-32l-9 8q-5-3 0-10l11-14q-3-22 2-34l4-17 9 11h16l9-11 4 17q5 12 2 34l11 14q5 7 0 10l-9-8q2 18-4 32v22h-14v-10h-14v10z'}),svgEl('rect',{x:793,y:128,width:54,height:7,class:'collar'}));
 setCam=svgEl('g',{tabindex:0,role:'slider','aria-label':'카메라 위치. 좌우 화살표는 거리, 위아래 화살표는 높이','aria-valuemin':1,'aria-valuemax':7,class:'cam'});setCam.append(svgEl('circle',{r:34,class:'hit'}),svgEl('rect',{x:-25,y:-13,width:36,height:26,rx:4}),svgEl('path',{d:'M11 -6l13 -7v26l-13 -7z'}),svgEl('circle',{cx:-15,cy:-20,r:8}),svgEl('circle',{cx:3,cy:-20,r:8}));setText=svgEl('text',{'text-anchor':'middle',class:'cam-text'});s.append(setCam,setText);
 let grab=null;const pt=e=>{const m=s.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [p.x,p.y]};
 s.addEventListener('pointerdown',e=>{const [x,y]=pt(e);if(!e.target.closest('.cam')){HM.d=clamp((820-x)/112,1,7);HM.h=clamp((196-y)/50,.06,3.6)}grab=[x-setX(HM.d),y-setY(HM.h)];s.setPointerCapture(e.pointerId);snap();heroDraw(true)});
 s.addEventListener('pointermove',e=>{if(!grab)return;const [x,y]=pt(e);HM.d=clamp((820-(x-grab[0]))/112,1,7);HM.h=clamp((196-(y-grab[1]))/50,.06,3.6);snap();heroDraw(true)});for(const n of ['pointerup','pointercancel'])s.addEventListener(n,()=>{if(grab){grab=null;heroDraw()}});
 setCam.addEventListener('keydown',e=>{const k=e.shiftKey?.5:.1,m={ArrowLeft:['d',k],ArrowRight:['d',-k],ArrowUp:['h',k],ArrowDown:['h',-k]}[e.key];if(!m)return;e.preventDefault();HM[m[0]]=clamp(HM[m[0]]+m[1],m[0]==='d'?1:.06,m[0]==='d'?7:3.6);heroDraw()})}
const snap=()=>{for(const [,d] of HM.marks)if(Math.abs(d-HM.d)<.13)HM.d=d};
const EN={eye:'Eye-level',low:'Low-angle',high:'High-angle',worm:'Worm’s-eye',ground:'Ground-level',bird:'Bird’s-eye',topdown:'Top-down',ecu:'extreme close-up',cu:'close-up',mcu:'medium close-up',ms:'medium shot',cowboy:'cowboy shot',full:'full shot',ws:'wide shot',ews:'extreme wide shot'};
let heroNow,heroPending=false;
function heroDraw(fast){if(heroPending)return;heroPending=true;requestAnimationFrame(()=>{heroPending=false;const p=heroCam(),v=$('heroView'),w=fast?tuning.w:1152,h=w*9/16;if(renderCanvas.width!==w||renderCanvas.height!==h){renderCanvas.width=w;renderCanvas.height=h}GBSPrevis.camera(renderCtx,w,h,p,0,'');const c=v.getContext('2d');if(v.width!==1152){v.width=1152;v.height=648}c.imageSmoothingQuality='high';c.drawImage(renderCanvas,0,0,1152,648);
 heroNow=judge(p);$('heroAngle').textContent=heroNow.angle[1];$('heroShot').textContent=heroNow.shot[1];$('heroFeel').textContent=byId[heroNow.angle[0]].term[4]+' '+byId[heroNow.shot[0]].term[4];$('heroPrompt').textContent=EN[heroNow.angle[0]]+' '+EN[heroNow.shot[0]]+' on a '+HM.f+'mm lens, camera '+fmt(HM.h)+' m high and '+fmt(HM.d)+' m from the subject.';
 const x=setX(HM.d),y=setY(HM.h),ang=Math.atan2(setY(p.target[1])-y,820-x),half=Math.atan(20.25/2/HM.f),L=(820-x)/Math.cos(ang)*1.06,q=a=>(x+Math.cos(ang+a)*L)+' '+(y+Math.sin(ang+a)*L);setCone.setAttribute('d','M'+x+' '+y+'L'+q(-half)+'L'+q(half)+'Z');setLine.setAttribute('x1',x);setLine.setAttribute('x2',x);setLine.setAttribute('y1',y);setLine.setAttribute('y2',196);setCam.setAttribute('transform','translate('+x+' '+y+') rotate('+ang*180/Math.PI+')');setCam.setAttribute('aria-valuenow',fmt(HM.d));setCam.setAttribute('aria-valuetext',$('heroAngle').textContent+' '+$('heroShot').textContent+', 거리 '+fmt(HM.d)+'m, 높이 '+fmt(HM.h)+'m');setText.setAttribute('x',clamp(x,70,760));setText.setAttribute('y',y<60?y+42:y-38);setText.textContent='거리 '+fmt(HM.d)+'m · 높이 '+fmt(HM.h)+'m';
 for(const m of $('heroSet').querySelectorAll('.mark'))m.classList.toggle('on',+m.dataset.d===HM.d)})}
$('heroOpen').onclick=()=>{const p=heroCam(),q=new URLSearchParams({focal:HM.f,distance:HM.d,height:HM.h,target:p.target[1],env:'야외 낮'}),useAngle=!['ws','ms','cu','mcu','ecu','full','cowboy','ews'].includes(heroNow.shot[0]);openTerm(byId[heroNow[useAngle?'angle':'shot'][0]],{params:q})};
$('heroCopy').onclick=()=>copyContent($('heroPrompt').textContent,'프롬프트를 복사했습니다.');
const isDone=id=>learned.includes(byId[id].lab.id+':'+id),LAB_FACE={camera:'orbit',lens:'rack',framing:'facing',compose:'lead',light:'neon',color:'cyber',edit:'whiptrans',motion:'logoreveal',type:'marquee',effects:'vhs',sound:'riser'};
function renderHome(){if(!setCam)buildSet();heroDraw();
 $('courses').replaceChildren(...COURSES.map(c=>{const n=c[2].filter(isDone).length,b=el('button','course'),strip=el('div','course-strip');for(const id of c[2].slice(0,3))strip.append(thumb(byId[id]));b.append(strip,el('b','',c[0]),el('p','',c[1]),el('small','',n?c[2].length+'개 중 '+n+'개 익힘':c[2].length+'개 기법'));b.onclick=()=>{const first=c[2].find(id=>!isDone(id))||c[2][0];openTerm(byId[first]);course=c;renderLesson()};return b}));
 const show=l=>{const e=byId[LAB_FACE[l.id]];hover={c:$('indexView'),e,w:768,h:432};$('indexCaption').textContent=l.ko+' 중 '+e.term[2];for(const b of $('labIndex').children)b.classList.toggle('on',b.dataset.id===l.id);if(!moves(e))renderTermTo($('indexView').getContext('2d'),768,432,e,0)};
 $('labIndex').replaceChildren(...LABS.map(l=>{const b=el('button','index-row');b.dataset.id=l.id;b.append(el('b','',l.ko),el('span','',l.terms.length));b.onclick=()=>openTerm({lab:l,term:l.terms[0]});b.onpointerenter=b.onfocus=()=>show(l);return b}));show(LABS[0])}

/* ---------- 탐색 ---------- */
function chip(label,on,fn){const b=el('button','chip',label);b.setAttribute('aria-pressed',on);b.onclick=fn;return b}
function renderExplore(){const set=o=>{Object.assign(filter,o);renderExplore()};
 $('labChips').replaceChildren(chip('전체',!filter.lab,()=>set({lab:''})),...LABS.map(l=>chip(l.ko,filter.lab===l.id,()=>set({lab:filter.lab===l.id?'':l.id}))));
 $('intentChips').replaceChildren(el('span','chip-label','느낌'),...INTENTS.map(([id,name])=>chip(name,filter.intent===id,()=>set({intent:filter.intent===id?'':id}))),el('span','chip-label gap','중요도'),...[[2,'★★ 필수 기본'],[1,'★ 자주 쓰는 것까지']].map(([n,s])=>chip(s,filter.basic===n,()=>set({basic:filter.basic===n?0:n}))));
 const list=all.filter(({lab,term})=>(!filter.lab||lab.id===filter.lab)&&(!filter.intent||intentsOf(term[0]).includes(filter.intent))&&(LEVEL[term[0]]||0)>=filter.basic&&(page!=='saved'||saved.includes(lab.id+':'+term[0]))).sort((a,b)=>(LEVEL[b.term[0]]||0)-(LEVEL[a.term[0]]||0));
 $('resultCount').textContent='기법 '+list.length+'개';$('gridView').setAttribute('aria-pressed',!filter.list);$('listView').setAttribute('aria-pressed',filter.list);$('grid').className=filter.list?'grid as-list':'grid';hover=null;
 $('grid').replaceChildren(...list.map(e=>{const {lab,term:t}=e,b=el('button','card'),c=thumb(e),pic=el('div','card-pic');pic.append(c);if(MOVES[t[0]])pic.append(el('span','badge',MOVES[t[0]]));const body=el('div','card-body'),h=el('b','',t[2]);h.append(stars(t[0]));body.append(h,el('small','',t[1]),el('p','',filter.list?t[3]:t[4]));if(!filter.lab)body.append(el('span','card-lab',SHORT[lab.id]));b.append(pic,body);b.onclick=()=>openTerm(e);preview(b,c,e);return b}));
 if(!list.length)$('grid').append(el('p','empty',page==='saved'&&!saved.length?'아직 저장한 기법이 없습니다. 기법 화면 오른쪽 위의 저장 버튼을 누르면 여기에 모입니다.':'조건에 맞는 기법이 없습니다. 분야나 느낌 선택을 풀어 보세요.'))}
$('gridView').onclick=()=>{filter.list=false;renderExplore()};$('listView').onclick=()=>{filter.list=true;renderExplore()};
/* ---------- 실습 ---------- */
function renderTechs(){const groups=(GROUPS[current.id]||[[null,current.terms.map(t=>t[0])]]).map(([name,ids])=>[name,ids.map(id=>byId[id].term)]);
 $('techList').replaceChildren(...groups.flatMap(([name,terms])=>[...(name?[name==='필수 기본'?el('h3','core',name):el('h3','',name)]:[]),...terms.map(term=>{const e={lab:current,term},b=el('button','tech'),c=thumb(e);b.dataset.id=term[0];const d=el('div');const nm=el('b','',term[2]);nm.append(stars(term[0]));d.append(nm,el('small','',MOVES[term[0]]||term[1]));b.append(c,d);b.onclick=()=>{course=null;openTerm(e)};return b})]));$('techList').scrollTop=0;markTech()}
function markTech(){for(const b of $('techList').querySelectorAll('.tech')){const on=b.dataset.id===selected[0];b.classList.toggle('active',on);on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');b.classList.toggle('done',learned.includes(current.id+':'+b.dataset.id));if(on)b.scrollIntoView({block:'nearest',inline:'nearest'})}}
const ANGLES=[['eye','아이 레벨'],['low','로우 앵글 (앙각)'],['high','하이 앵글 (부감)'],['dutch','더치 앵글'],['bird','버즈 아이'],['worm','웜즈 아이'],['ots','오버 더 숄더'],['pov','POV'],['topdown','톱 다운 (직부감)'],['ground','그라운드']];
const SHOTS=[['ecu','익스트림 클로즈업'],['cu','클로즈업'],['mcu','미디엄 클로즈업'],['ms','미디엄 숏'],['cowboy','카우보이'],['full','풀 숏'],['ws','와이드'],['ews','익스트림 와이드'],['establish','설정 숏'],['two','투 숏']];
function applyCombo(kind,key){const ref=presetDefaults[key];values[kind==='angle'?'comboAngle':'comboShot']=key;if(kind==='angle')values.comboRoll=key==='dutch'?18:0;if(ref){for(const k of kind==='angle'?['height','target']:['focal','distance'])if(ref[k]!=null)values[k]=ref[k];if(kind==='shot'&&!values.comboAngle)values.target=ref.target}renderControls();changed()}
/* 장소와 인물 고르기. 한번 고르면 다음 기법에도 이어지고, 두 인물이 필요한 기법은 제 배치를 지킨다. */
const picked={env:null,cast:null},ONE=['하댕이','하냥이'],NEEDS_CAST=new Set(['two','facing','ots','reverse','dirty','deep','axis','rack','deepfocus']);
function applyPick(){if(!spatialLab())return;if(picked.env)values.env=picked.env;if(picked.cast&&!NEEDS_CAST.has(selected[0])&&!FRONT_CAST.has(selected[0])&&(!SOLO_CAST.has(selected[0])||ONE.includes(picked.cast)))setCast(picked.cast)}
// 두 인물이 화면에 다 들어오도록 물러난다. 한 명으로 돌아오면 원래 거리로 되돌린다.
function setCast(c){values.cast=c;const base=defaults().distance;if(base==null)return;const need=['나란히','마주보기'].includes(c)?3.1:c==='앞뒤로'?2.7:0;values.distance=clamp(Math.max(base,need*values.focal/36),defs.distance[1],defs.distance[2])}
function renderPick(){const box=$('scenePick');box.hidden=!spatialLab()||view==='photo';if(box.hidden)return;box.replaceChildren(...['env','cast'].filter(k=>k==='env'||!FRONT_CAST.has(selected[0])).map(k=>{const l=el('label'),s=el('select');s.id='pick-'+k;l.append(el('span','',k==='cast'&&selected[0]==='pov'?'누구의 눈':defs[k][0]),s);for(const n of k==='cast'&&SOLO_CAST.has(selected[0])?ONE:defs[k][1])s.append(new Option(n,n));s.value=values[k];s.onchange=()=>{picked[k]=s.value;if(k==='cast')setCast(s.value);else values[k]=s.value;renderControls();changed();if(compare)setCompare(compare)};return l}))}
let settle;let redraw=0,lastRedraw=0;
// 슬라이더를 빠르게 끌어도 화면 갱신 한 번에 한 번만 그린다. 재생 중이면 재생 쪽에서 그린다.
function changed(){interacting=true;renderPrompt();redraw||=requestAnimationFrame(ts=>{redraw=0;if(page!=='lab'||playing&&spatialLab())return;if(spatialLab()&&ts-lastRedraw<200)tune((ts-lastRedraw)/1000);lastRedraw=ts;draw()});clearTimeout(settle);settle=setTimeout(()=>{interacting=false;draw()},160)}
const controlUI={};function renderControls(){const make=k=>{const d=defs[k],wrap=el('div','control'),lab=el('label','',d[0]),out=el('output');lab.htmlFor='control-'+k;lab.append(out);let input;
 if(Array.isArray(d[1])){input=el('select');for(const name of d[1]){const o=el('option','',k==='direction'?directionName(name):name);o.value=name;input.append(o)}}else{input=el('input');if(d.length===2){input.type='text';input.maxLength=28}else Object.assign(input,{type:'range',min:d[1],max:d[2],step:d[4]})}
 input.id='control-'+k;input.value=values[k];const show=()=>{out.textContent=typeof values[k]==='number'?Number(values[k].toFixed(2))+d[5]:'';if(input.type==='range')input.style.setProperty('--fill',(input.value-input.min)/(input.max-input.min)*100+'%')};show();
 controlUI[k]={input,show};input.oninput=()=>{const before=values[k];values[k]=input.type==='range'?+input.value:input.value;show();if(k==='autoFocus')renderControls();if(k==='focal'&&values.lock==='켬'){values.distance=clamp(values.distance*values.focal/before,defs.distance[1],defs.distance[2]);controlUI.distance.input.value=values.distance;controlUI.distance.show()}if(k==='ratio')$('promptRatio').value=values.ratio;changed()};wrap.append(lab,input);return wrap};
 const list=keys[current.id].filter(k=>!(k==='direction'&&['tracking','handheld','static','leading'].includes(selected[0]))&&!['env','cast'].includes(k)&&!(current.id==='edit'&&DRAW[selected[0]]&&(k==='mix'||k==='speed'))&&!(current.id==='sound'&&(k==='pitch'&&!GBSSound.SCENES[selected[0]].pitch||k==='duration'&&!GBSSound.SCENES[selected[0]].edit))&&!(k==='shutter'&&selected[0]!=='shutter')&&!(k==='focus'&&values.autoFocus==='피사체')&&!(k==='amount'&&selected[0]==='static')&&!(k==='duration'&&isStill())).map(make);
 if(current.id==='framing'){const combo=(label,kind,items)=>{const w=el('div','control'),l=el('label','',label),s=el('select');l.htmlFor=s.id='combo-'+kind;s.append(new Option('선택 안 함',''),...items.map(([v,n])=>new Option(n,v)));s.value=values[kind==='angle'?'comboAngle':'comboShot']||'';s.onchange=()=>applyCombo(kind,s.value);w.append(l,s);return w};list.unshift(shotIds.includes(selected[0])?combo('앵글 함께 적용','angle',ANGLES):combo('숏 크기 함께 적용','shot',SHOTS))}
 $('controls').replaceChildren(...list)}
function updateView(){const spatial=spatialLab(),still=isStill()&&!compareMoves(),own=!!uploadMedia;
 $('viewTitle').textContent=selected[2];$('stage').classList.toggle('flat',!spatial);$('viewSwitch').hidden=!own||!spatial;$('viewBtn').setAttribute('aria-pressed',view==='sim');$('mediaBtn').setAttribute('aria-pressed',view==='photo');$('uploadBtn').hidden=['motion','sound'].includes(current.id);
 $('focusToggle').hidden=current.id!=='lens';$('observerBtn').hidden=!spatial||!!compare||selected[0]==='shutter';$('observerBtn').textContent=observerTop?'비스듬히 보기':'위에서 보기';$('closeCompare').hidden=!compare;
 $('sideTitle').textContent=compare?'비교: '+compare.term[2]:spatial?(current.id==='light'?'조명 배치':selected[0]==='shutter'?'셔터 스피드 비교':'촬영 현장'):{motion:'속도 곡선',sound:GBSSound.SCENES[selected[0]]?.spec?'주파수 분포 비교':'소리 크기 변화',edit:'편집 타임라인',type:'등장 순서',color:'색 분포'}[current.id]||'원본';
 for(const id of ['play','time','timeText','loop','speed'])$(id).hidden=still;$('split').hidden=$('splitHint').hidden=!splitLab();renderPick();$('stillNote').hidden=!still||splitLab();
 const beside=!!compare||layoutSplit;$('work').classList.toggle('beside',beside);$('layoutBtn').setAttribute('aria-pressed',beside);$('layoutBtn').disabled=!!compare;
 map.style.cursor=spatial&&selected[0]!=='shutter'&&current.id!=='light'&&!compare?'grab':'default';map.title=map.style.cursor==='grab'?'끌어서 카메라 거리와 높이를 바꿀 수 있습니다':''}
function sizeMap(){const b=$('mapBox'),r=Math.min(2,window.devicePixelRatio||1);if(!b.clientWidth)return;MW=Math.max(120,b.clientWidth);MH=Math.max(90,b.clientHeight);const w=Math.round(MW*r),h=Math.round(MH*r);if(map.width!==w||map.height!==h){map.width=w;map.height=h}map.gbsScale=r}
new ResizeObserver(()=>{sizeMap();draw()}).observe($('mapBox'));

/* ---------- 설명 패널 ---------- */
function renderPrompt(){const spatial=spatialLab();$('promptRatio').disabled=!!values.ratio;if(values.ratio)$('promptRatio').value=values.ratio;const val=k=>$('prompt'+k).value,r=FramePrompt.generate({id:current.id,term:selected,v:values,start:spatial?cameraParams(0):null,end:spatial?cameraParams(1):null,form:{detail:val('Detail'),mode:val('Mode'),ratio:val('Ratio'),subject:val('Subject'),action:val('Action'),location:val('Location'),style:val('Style')}});$('promptText').textContent=r.text;$('promptSettings').textContent=r.summary}
for(const k of ['Detail','Mode','Ratio','Subject','Action','Location','Style'])$('prompt'+k).addEventListener('input',renderPrompt);
function renderLesson(){const t=selected,id=t[0];$('termTitle').textContent=t[2];$('termEn').replaceChildren(t[1],...(LEVEL[id]?[el('span','level','★'.repeat(LEVEL[id])+' '+LEVEL_NAME[LEVEL[id]])]:[]));$('definition').textContent=t[3];$('effectText').textContent=t[4];$('useText').textContent=t[5];$('cautionText').textContent=NOTES[id][1];
 $('related').replaceChildren(...PAIRS.filter(p=>p[0]===id||p[1]===id).map(p=>{const e=byId[p[0]===id?p[1]:p[0]],row=el('div','pair'),top=el('div'),go=el('button','link',e.term[2]);go.onclick=()=>openTerm(e);top.append(go);if(e.lab===current){const on=compare?.term===e.term,c=el('button','',on?'비교 중':'나란히 비교');c.setAttribute('aria-pressed',on);c.onclick=()=>setCompare(on?null:e);top.append(c)}row.append(top,el('p','',p[2]));return row}));
 const link=(label,url)=>{const a=el('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a},en=t[1].replace(/ \/ /g,' '),topic={sound:'sound design',motion:'motion graphics',type:'motion graphics',effects:'video effect',edit:'film editing',color:'color grading'}[current.id]||'cinematography';
 $('refs').replaceChildren(...(EYECANDY[id]?[link('Eyecandy 예시 모음','https://eyecannndy.com/technique/'+EYECANDY[id])]:[]),link('YouTube 예시 검색','https://www.youtube.com/results?search_query='+encodeURIComponent(en+' '+topic+' example')),link('YouTube 한국어 강의 검색','https://www.youtube.com/results?search_query='+encodeURIComponent(t[2]+' 영상 촬영 편집')));
 const isSaved=saved.includes(termKey()),done=learned.includes(termKey());$('saveTerm').textContent=isSaved?'저장됨':'저장';$('saveTerm').setAttribute('aria-pressed',isSaved);$('learnBtn').textContent=done?'익힘 '+learnedCount():'익혔어요 '+learnedCount();$('learnBtn').setAttribute('aria-pressed',done);$('panelInfo').scrollTop=0;const task=TRY[id];$('tryBox').hidden=!task;if(task)$('tryText').textContent=task[0];const at=course?course[2].indexOf(id):-1;$('prevTerm').disabled=at===0;$('nextTerm').textContent=course?(at===course[2].length-1?'마치기':'다음 '+(at+2)+'/'+course[2].length):'다음';renderPrompt()}
const learnedCount=()=>current.terms.filter(t=>learned.includes(current.id+':'+t[0])).length+'/'+current.terms.length;
const toggle=(list,key)=>list.includes(key)?list.filter(x=>x!==key):[...list,key];
function setCompare(e){compare=e;view='sim';position=0;playing=false;stopSound();renderLesson();updateView();sizeMap();if(isStill()&&!compareMoves())draw();else switchPlay()}
function tab(prompt){$('panelInfo').hidden=prompt;$('panelPrompt').hidden=!prompt;$('tabInfo').setAttribute('aria-selected',!prompt);$('tabPrompt').setAttribute('aria-selected',prompt)}tab(false);
$('tabInfo').onclick=()=>tab(false);$('tabPrompt').onclick=()=>tab(true);$('closeCompare').onclick=()=>setCompare(null);
$('saveTerm').onclick=()=>{saved=toggle(saved,termKey());save('framelab-bookmarks',saved);renderLesson();notify(saved.includes(termKey())?'저장했습니다.':'저장을 해제했습니다.')};
$('learnBtn').onclick=()=>{learned=toggle(learned,termKey());save('framelab-learned',learned);renderLesson();markTech()};
$('prevTerm').onclick=()=>step(-1);$('nextTerm').onclick=()=>step(1);

/* ---------- 콘티 ---------- */
function renderBoard(){$('shotCount').textContent=shots.length;const store=()=>{if(!save('gbs-shotboard',shots))notify('브라우저 저장 공간이 부족해 저장하지 못했습니다.');};
 $('shotList').replaceChildren(...shots.map((shot,i)=>{const card=el('article','shot'),img=el('img');img.src=shot.thumb;img.alt=shot.title;const head=el('div','shot-head');head.append(el('b','',(i+1)+'. '+shot.title));const acts=el('div'),btn=(label,name,fn,off)=>{const b=el('button','',label);b.setAttribute('aria-label',(i+1)+'번 '+name);b.disabled=off;b.onclick=fn;acts.append(b)},swap=d=>()=>{[shots[i],shots[i+d]]=[shots[i+d],shots[i]];store();renderBoard()};btn('←','앞으로',swap(-1),!i);btn('→','뒤로',swap(1),i===shots.length-1);btn('삭제','삭제',()=>{shots.splice(i,1);store();renderBoard()});head.append(acts);
 const memo=el('textarea');memo.placeholder='대사, 동선, 자막 메모';memo.setAttribute('aria-label',(i+1)+'번 메모');memo.value=shot.memo||'';const printed=el('p','memo-print',shot.memo||'');memo.oninput=()=>{shot.memo=memo.value;printed.textContent=memo.value;store()};card.append(img,head,el('small','',shot.info||''),memo,printed);return card}));
 if(!shots.length)$('shotList').append(el('p','empty','아직 담은 화면이 없습니다. 실습 화면에서 콘티에 담기를 누르면 여기에 순서대로 쌓입니다.'));for(const id of ['copyBoard','printBoard','clearBoard'])$(id).disabled=!shots.length}
function capture(){if(page!=='lab')return;if(shots.length>=24)return notify('콘티는 24장까지 담을 수 있습니다.');const keep=split;split=0;draw();const c=el('canvas');c.width=480;c.height=270;c.getContext('2d').drawImage(cv,0,0,480,270);split=keep;draw();shots.push({title:selected[2],thumb:c.toDataURL('image/jpeg',.78),info:$('monitorData').textContent,prompt:$('promptText').textContent,memo:''});const ok=save('gbs-shotboard',shots);renderBoard();notify(ok?'콘티 '+shots.length+'번에 담았습니다.':'담았지만 저장 공간이 부족해 새로 고치면 사라집니다.')}
$('boardBtn').onclick=()=>{renderBoard();$('boardDialog').showModal()};$('captureBtn').onclick=capture;$('printBoard').onclick=()=>window.print();
$('copyBoard').onclick=()=>copyContent(shots.map((s,i)=>'SHOT '+(i+1)+' · '+s.title+(s.memo?'\n'+s.memo:'')+'\n'+s.prompt).join('\n\n'),'모든 프롬프트를 복사했습니다.');
$('clearBoard').onclick=()=>{if(confirm('콘티 '+shots.length+'장을 모두 지울까요? 되돌릴 수 없습니다.')){shots=[];save('gbs-shotboard',shots);renderBoard()}};

/* ---------- 검색 ---------- */
function search(){const q=$('searchInput').value.trim(),name=t=>norm2(t[1]+t[2]),n=norm2(q);const found=all.filter(e=>!q||matches(e.term[0],q)).sort((a,b)=>name(b.term).includes(n)-name(a.term).includes(n)||(LEVEL[b.term[0]]||0)-(LEVEL[a.term[0]]||0)),rows=found.map(e=>{const b=el('button','result');const nm=el('b','',e.term[2]);nm.append(stars(e.term[0]));b.append(nm,el('span','',e.term[1]),el('small','',SHORT[e.lab.id]),el('p','',e.term[3]));b.onclick=()=>{$('searchDialog').close();openTerm(e)};return b});
 $('searchResults').replaceChildren(...(rows.length?rows:[el('p','empty','찾는 용어가 없습니다. 영어 이름이나 더 짧은 단어로 검색해 보세요.')]))}
function openSearch(){if(!$('searchDialog').open){$('searchDialog').showModal();$('searchInput').select();search()}}
$('searchBtn').onclick=openSearch;$('searchInput').oninput=search;
$('searchDialog').addEventListener('keydown',e=>{const items=[...$('searchResults').querySelectorAll('.result')],i=items.indexOf(document.activeElement);if(e.key==='Enter'&&document.activeElement===$('searchInput')&&!e.isComposing){e.preventDefault();items[0]?.click()}else if(e.key==='ArrowDown'){e.preventDefault();items[Math.min(items.length-1,i+1)]?.focus()}else if(e.key==='ArrowUp'){e.preventDefault();i<=0?$('searchInput').focus():items[i-1].focus()}});

/* ---------- 버튼과 단축키 ---------- */
for(const d of document.querySelectorAll('dialog')){d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()})}
// 그래픽카드를 쓰는지 보여 준다. 쓰지 못하면 CPU가 대신 그려 느리므로 켜는 방법을 안내한다.
function showGpu(){const on=GBSPrevis.gpu,box=$('gpuInfo'),name=(GBSGpu.name||'').replace(/^ANGLE \((.*)\)$/,'$1');box.replaceChildren(el('b','',on?'그래픽 가속 사용 중':'그래픽 가속이 꺼져 있습니다'),el('p','',on?'그리는 장치: '+(name||'이름 확인 불가')+' · 재생 화질 '+(4-level)+'/4단계. 느린 PC에서는 화질을 자동으로 낮춥니다.':'이 브라우저는 지금 그래픽카드 대신 CPU로 화면을 그려서 재생이 느립니다. Chrome이나 Edge의 설정 > 시스템에서 ‘가능한 경우 그래픽 가속 사용’을 켜고 브라우저를 다시 시작하세요. 원격 접속이나 가상 PC에서는 켜도 느릴 수 있습니다.'))}
$('slowBtn').hidden=GBSPrevis.gpu;$('slowBtn').onclick=$('helpBtn').onclick=()=>{showGpu();$('helpDialog').showModal()};document.querySelector('.logo').onclick=e=>{e.preventDefault();openPage('home')};
if(/Mac/.test(navigator.platform))$('searchKey').textContent='⌘ K';
for(const [id,key] of [['gridToggle','grid'],['focusToggle','focus'],['magToggle','mag']])$(id).onclick=()=>{guides[key]=!guides[key];$(id).setAttribute('aria-pressed',guides[key]);draw()};
$('layoutBtn').onclick=()=>{layoutSplit=!layoutSplit;save('gbs-layout',layoutSplit);updateView()};
$('speed').onchange=()=>{speed=+$('speed').value};$('tryBtn').onclick=()=>{Object.assign(values,defaults(),TRY[selected[0]][1]);renderPick();renderControls();changed();if(!isStill()){position=0;if(!playing)switchPlay()}};
$('observerBtn').onclick=()=>{observerTop=!observerTop;updateView();draw()};
$('play').onclick=switchPlay;$('time').oninput=()=>{position=$('time').value/1000;playing=false;stopSound();if(uploadMedia?.tagName==='VIDEO'){uploadMedia.pause();if(isFinite(uploadMedia.duration))uploadMedia.currentTime=position*uploadMedia.duration}draw()};
$('loop').onclick=()=>{looping=!looping;$('loop').setAttribute('aria-pressed',looping);if(uploadMedia?.tagName==='VIDEO')uploadMedia.loop=looping};
$('split').oninput=()=>{split=$('split').value/100;draw()};
$('resetAll').onclick=()=>{picked.env=picked.cast=null;values=defaults();position=0;renderControls();renderPick();renderPrompt();draw()};$('shareBtn').onclick=()=>copyContent(shareLink(),'현재 설정이 담긴 링크를 복사했습니다.');$('copyPrompt').onclick=()=>copyContent($('promptText').textContent,'프롬프트를 복사했습니다.');
$('viewBtn').onclick=()=>{view='sim';updateView();draw()};$('mediaBtn').onclick=()=>{view='photo';updateView();draw()};
$('fullBtn').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else $('stage').requestFullscreen?.().catch(()=>notify('이 브라우저는 전체 화면을 지원하지 않습니다.'))};
$('uploadBtn').onclick=()=>$('upload').click();
$('upload').onchange=()=>{const file=$('upload').files?.[0];$('upload').value='';if(!file)return;const url=URL.createObjectURL(file),ready=m=>{if(uploadUrl)URL.revokeObjectURL(uploadUrl);uploadMedia?.pause?.();uploadUrl=url;uploadMedia=m;compare=null;if(spatialLab())view='photo';playing=false;renderControls();renderLesson();updateView();draw();notify('파일을 열었습니다. 외부로 전송되지 않습니다.')},fail=()=>{URL.revokeObjectURL(url);notify('열 수 없는 파일 형식입니다. MP4, WebM, JPG, PNG를 사용해 보세요.')};
 if(file.type.startsWith('video/')){const v=el('video');Object.assign(v,{muted:true,loop:looping,playsInline:true,src:url,onloadeddata:()=>{v.onloadeddata=null;ready(v)},onerror:fail})}else{const im=new Image();im.onload=()=>ready(im);im.onerror=fail;im.src=url}};
// 관측 화면에서 끌어 카메라 거리와 높이를 바꾼다.
let drag=null;map.addEventListener('pointerdown',e=>{if(!spatialLab()||selected[0]==='shutter'||current.id==='light'||compare)return;playing=false;drag={x:e.clientX,y:e.clientY,d:values.distance,h:values.height};map.setPointerCapture(e.pointerId)});
map.addEventListener('pointermove',e=>{if(!drag)return;values.distance=clamp(drag.d+(drag.x-e.clientX)*.02,defs.distance[1],defs.distance[2]);values.height=clamp(drag.h-(e.clientY-drag.y)*.016,defs.height[1],defs.height[2]);renderControls();changed()});for(const n of ['pointerup','pointercancel'])map.addEventListener(n,()=>drag=null);
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();return}if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
 const a=document.activeElement,typing=['INPUT','SELECT','TEXTAREA'].includes(a.tagName),inList=a.closest?.('#techList');if(typing&&!(a.id==='time'&&e.code==='Space'))return;if(e.key==='/'){e.preventDefault();openSearch();return}if(page!=='lab')return;
 if(e.code==='Space'){if(a.tagName==='BUTTON'&&!inList)return;e.preventDefault();switchPlay()}
 else if(e.key==='ArrowUp'||e.key==='ArrowDown'){if(a.closest?.('.lesson'))return;e.preventDefault();step(e.key==='ArrowUp'?-1:1)}
 else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&!isStill()){e.preventDefault();playing=false;stopSound();position=clamp(position+(e.key==='ArrowLeft'?-1:1)/((values.duration??4)*12),0,1);draw()}
 else if(e.code==='KeyG')$('gridToggle').click();else if(e.code==='KeyF')$('fullBtn').click();else if(e.code==='KeyC')capture()});
window.addEventListener('popstate',route);
document.querySelector('.brand').innerHTML='<circle cx="647" cy="317" r="32.5" fill="#fff"/>'+LOGO.map(([d,c,p])=>{const k=c===INK2?'#fff':c===COL.n?'#3f6fd0':c;return '<path d="'+d+'" fill="none" stroke="'+k+'" stroke-width="55.5" stroke-linecap="butt"/>'+(p?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="27.75" fill="'+k+'" stroke="none"/>':'')}).join('');
renderBoard();route();requestAnimationFrame(loop);
// 한가할 때 장소와 그리기 프로그램을 미리 준비해 처음 여는 순간의 멈춤을 줄인다.
if(window.requestIdleCallback)addEventListener('load',()=>{const c=el('canvas');c.width=480;c.height=270;const g=c.getContext('2d'),places=['day','indoorSide','studio','night'],next=()=>{const env=places.shift();if(!env)return;if(!playing&&!interacting)GBSPrevis.camera(g,480,270,{e:[0,1.35,5],target:[0,1.1,0],f:50,ax:0,az:0,roll:0,sensorWidth:36,aspect:16/9,focus:4.6,taps:20,env},0,'',2,true);requestIdleCallback(next)};setTimeout(()=>requestIdleCallback(next),1200)});
