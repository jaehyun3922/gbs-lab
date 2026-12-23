import {Stage} from './scene.js';
import {Room,MAX,cleanCode,cleanName} from './net.js';
import {LEN,HBM,OUTAGES,WARN,laneX,makeTrack,newRacer,steer,step,botThink,standings,random} from './sim.js';
const $=id=>document.getElementById(id),show=(id,on)=>{$(id).hidden=!on};
const store={get:k=>{try{return localStorage.getItem('dram-'+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem('dram-'+k,v)}catch{}}};
let stage;try{stage=new Stage($('view'))}catch(e){console.error(e);$('error').textContent='3D 화면(WebGL)을 열지 못했습니다. 브라우저를 최신으로 올리거나 하드웨어 가속을 켜 주세요.';show('error',true);for(const b of document.querySelectorAll('#home button'))b.disabled=true;throw e}

let mode='home',room=null,people=[],me=null,myId='me',mine=null,others=new Map(),bots=[],track=null,cast=[],countdown=0,sendAt=0,seen=new Set(),toastEnd=0,clock=0,tableAt=0;
const kind=()=>document.querySelector('[name=kind]:checked').value;
$('name').value=store.get('name')||'';if(store.get('kind')==='cat')document.querySelector('[value=cat]').checked=true;
const invited=cleanCode(new URLSearchParams(location.search).get('room'));if(invited)$('code').value=invited;

// 소리: 짧은 음을 계산으로 만든다.
let audio=null,muted=store.get('mute')==='1';
const mute=()=>{$('mute').textContent=muted?'소리 켜기':'소리 끄기';$('mute').setAttribute('aria-pressed',muted)};mute();$('mute').onclick=()=>{muted=!muted;store.set('mute',muted?1:0);mute();$('mute').blur()};
function beep(f,len=.09,type='triangle',vol=.09,to=f){if(muted)return;try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)}catch{}}

function go(next){mode=next;for(const id of ['home','lobby','result'])show(id,id===next);show('hud',next==='race');document.body.classList.toggle('racing',next==='race');if(next==='home'||next==='lobby')lineup();if(next==='home')stage.eye=stage.at=null}
function lineup(){const list=mode==='home'?[{id:'cat',name:'하냥이',kind:'cat'},{id:'dog',name:'하댕이',kind:'dog'}]:people;stage.setRiders(list,mode==='home'?kind():myId);cast=list}
document.querySelectorAll('[name=kind]').forEach(r=>r.onchange=()=>{stage.setRiders([],'');lineup()});
function profile(){const p={name:cleanName($('name').value)||(kind()==='cat'?'하냥이':'하댕이'),kind:kind()};store.set('name',cleanName($('name').value));store.set('kind',p.kind);return p}
function fail(text){$('error').textContent=text;show('error',!!text)}
function busy(on,b){for(const x of document.querySelectorAll('#home button'))x.disabled=on;if(b){if(on){b.dataset.t=b.textContent;b.textContent='연결하는 중'}else b.textContent=b.dataset.t}}

const hooks=()=>{let r;const live=f=>(...a)=>{if(room===r||!room)f(...a)};r=new Room({
 roster:live((list,phase)=>{people=list;if(!r.me)return;myId=r.me;
  if(mode==='race'||mode==='result'){const ids=new Set(list.map(p=>p.id));cast=cast.filter(p=>ids.has(p.id)||others.get(p.id)?.s.done||p.id===myId);stage.setRiders(cast,myId);if(phase==='lobby'&&!r.host){go('lobby')}}
  if(mode==='lobby')lineup();lobbyText()}),
 state:live((id,s)=>{const o=others.get(id);if(o)o.s=s}),
 start:live(({seed,ids})=>{const list=ids.map(id=>people.find(p=>p.id===id)).filter(Boolean);if(ids.includes(r.me))begin(seed,list,r.me)}),
 lost:live(text=>{room=null;go('home');fail(text)})});return r};
function lobbyText(){if(!room)return;$('roomCode').textContent=room.code;$('count').textContent=`${people.length}/${MAX}명`;
 $('players').replaceChildren(...people.map(p=>{const li=document.createElement('li');li.textContent=p.name+(p.id==='p0'?' (방장)':'');li.className=p.id===myId?'me':'';return li}));
 show('start',room.host);$('start').disabled=people.length<2;$('wait').textContent=room.host?(people.length<2?'한 명 이상 들어오면 시작할 수 있습니다.':''):room.phase==='race'?'지금 경주 중입니다. 다음 판에 함께 달립니다.':'방장이 시작하면 바로 출발합니다.'}
const inviteUrl=()=>{const u=new URL(location.href);u.search='?room='+room.code;u.hash='';return u.href};
function qr(){const q=qrcode(0,'M');q.addData(inviteUrl());q.make();const n=q.getModuleCount(),c=$('qr'),k=4,x=c.getContext('2d');c.width=c.height=(n+4)*k;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#15231d';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))x.fillRect((j+2)*k,(i+2)*k,k,k)}
async function connect(button,run){fail('');me=profile();busy(true,button);const r=hooks();try{await run(r);room=r;myId=r.me;people=r.list();go('lobby');lobbyText();qr()}catch(e){r.close();room=null;fail(e.message)}finally{busy(false,button)}}
$('make').onclick=()=>connect($('make'),r=>r.create(me));
$('joinForm').onsubmit=e=>{e.preventDefault();const code=cleanCode($('code').value);if(code.length!==5)return fail('방 코드 5자리를 입력하세요.');connect($('join'),r=>r.join(code,me))};
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
$('start').onclick=()=>room?.start(seed());
$('leave').onclick=()=>{room?.close();room=null;go('home')};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(inviteUrl());$('copy').textContent='복사했습니다'}catch{prompt('이 주소를 복사하세요',inviteUrl())}setTimeout(()=>$('copy').textContent='초대 주소 복사',1800)};
function solo(){fail('');me=profile();begin(seed(),[{id:'me',...me},{id:'b1',name:'연습 하냥',kind:'cat',skill:.12},{id:'b2',name:'연습 하댕',kind:'dog',skill:.07},{id:'b3',name:'연습 삼색',kind:'cat',skill:.2}],'me')}
$('solo').onclick=solo;
$('again').onclick=()=>room?room.start(seed()):solo();
$('back').onclick=()=>{if(!room)return go('home');if(room.host)room.lobby();go('lobby');lobbyText()};

function begin(s,list,id){track=makeTrack(s);stage.setTrack(track);myId=id;cast=list.map((p,i)=>({...p,slot:i}));others=new Map();bots=[];seen=new Set();
 cast.forEach((p,i)=>{const r=newRacer(2+i%4);if(p.id===id)mine=r;else{others.set(p.id,{s:r,x:r.x,d:0});if(p.skill)bots.push({r,skill:p.skill,rnd:random(s+i),wait:0})}});
 stage.setRiders([],'');stage.setRiders(cast,id);stage.eye=stage.at=null;countdown=3.6;toastEnd=0;show('toast',false);go('race');document.activeElement?.blur()}
function toast(text,cls='',sec=2.2){$('toast').hidden=true;void $('toast').offsetWidth;$('toast').textContent=text;$('toast').className=cls;show('toast',true);toastEnd=clock+sec}
const once=(k,long,short)=>{const first=!seen.has(k);seen.add(k);return first?long:short};
function react(ev,had){for(const e of ev){
 if(e.startsWith('data')){stage.take(+e.slice(5));beep(620+(mine.carry%8)*70,.07)}
 else if(e==='ref'){beep(420,.16,'sine',.1,840);const t=once('ref','리프레시! 새어 나간 전하를 다시 채웠습니다','');if(t)toast(t)}
 else if(e==='nand'){beep(300,.25,'sine',.12,600);toast(once('nand',`${had}개 저장. 낸드는 전원이 꺼져도 기억합니다`,`${had}개 저장`),'safe',1.8)}
 else if(e==='bad'){beep(140,.2,'sawtooth',.08,70);toast('불량 셀에 부딪혔습니다','',1)}
 else if(e==='warn'){beep(880,.3,'square',.05);toast(`${WARN}초 뒤 정전! 파란 문에서 데이터를 저장하세요`,'alarm',3)}
 else if(e==='outage'){beep(220,.8,'sawtooth',.09,40);toast(`정전! 실었던 데이터 ${had}개가 사라졌습니다`,'alarm',2.6)}
 else if(e==='outage0'){beep(220,.8,'sawtooth',.06,40);toast('정전! 저장해 둔 데이터는 무사합니다','safe',2.4)}
 else if(e==='dead'){beep(180,.5,'sawtooth',.09,50);toast(had?`방전! 리프레시를 놓쳐 데이터 ${had}개를 잃었습니다`:'방전! 노란 문에서 전하를 채워야 합니다','alarm',2.4)}
 else if(e==='hbm'){beep(520,.4,'sine',.1,1040);toast('HBM 구간! 통로가 8개로 넓어졌습니다')}
 else if(e==='done'){beep(660,.5,'triangle',.12,1320)}}}
const finish=()=>{go('result');fillTable();facts()};
function everyone(){return cast.map(p=>({...(p.id===myId?mine:others.get(p.id)?.s),name:p.name,id:p.id})).filter(p=>p.d!==undefined)}
function fillTable(){const list=standings(everyone()),running=list.filter(p=>!p.done).length;
 $('resultTitle').textContent=running?'도착! 다른 사람을 기다리는 중':`${list[0].name} 우승`;
 $('table').replaceChildren(...list.map(p=>{const tr=document.createElement('tr');if(p.id===myId)tr.className='me';for(const v of [p.name,p.saved,p.lost,p.done?p.done.toFixed(1)+'초':Math.floor(p.d/LEN*100)+'%',p.done?p.score:'-']){const td=document.createElement('td');td.textContent=v;tr.append(td)}return tr}));
 const boss=!room||room.host;show('again',boss);$('back').textContent=room?'방으로':'처음으로';$('resultWait').textContent=boss?(running&&room?`아직 ${running}명이 달리고 있습니다. 지금 새 판을 시작하면 그 기록은 사라집니다.`:''):'방장이 다음 판을 시작하면 바로 이어집니다.'}
function facts(){const F=[[mine.out?`방전 ${mine.out}번`:`리프레시 ${mine.refs}번, 방전 없음`,'DRAM은 작은 축전기에 전하를 담아 0과 1을 기억합니다. 전하가 조금씩 새기 때문에 수십 밀리초 안에 모든 셀을 다시 채워야 합니다.'],
 [mine.lost?`잃은 데이터 ${mine.lost}개`:'잃은 데이터 없음','DRAM은 전원이 꺼지면 내용이 사라지고 낸드는 남습니다. 대신 낸드는 훨씬 느려서, 컴퓨터는 둘을 함께 씁니다.'],
 [`차선 변경 ${mine.switches}번`,'이미 열린 행을 이어서 읽으면 빠릅니다. 다른 행으로 옮기면 닫고 새로 여는 시간이 듭니다.'],
 ['8차선 HBM','HBM은 DRAM을 위로 쌓고 통로를 크게 늘린 메모리입니다. 흔한 메모리 모듈은 64비트, HBM3는 한 묶음에 1,024비트로 주고받습니다.']];
 $('facts').replaceChildren(...F.flatMap(([a,b])=>{const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;return[t,d]}))}

const move=dir=>{if(mode==='race'&&countdown<=.6&&steer(mine,dir))beep(260,.05,'sine',.05)};
addEventListener('keydown',e=>{if(mode!=='race'||e.repeat)return;const d={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[e.code];if(d){e.preventDefault();move(d)}});
$('view').addEventListener('pointerdown',e=>{if(e.button===0)move(e.clientX<innerWidth/2?-1:1)});
addEventListener('pagehide',()=>room?.close());

function hud(){const all=everyone(),ahead=all.filter(p=>p.id!==myId&&(p.done?(!mine.done||p.done<mine.done):!mine.done&&p.d>mine.d)).length;
 $('place').textContent=`${ahead+1}/${all.length}`;$('carry').textContent=mine.carry;$('saved').textContent=mine.saved;
 $('batBar').querySelector('em').style.transform=`scaleX(${mine.bat/100})`;$('batBar').classList.toggle('low',mine.bat<30);$('hitBar').querySelector('em').style.transform=`scaleX(${mine.hit/4})`;
 const box=$('dots');while(box.children.length<all.length)box.append(document.createElement('b'));while(box.children.length>all.length)box.lastChild.remove();all.forEach((p,i)=>{box.children[i].className=p.id===myId?'me':'';box.children[i].style.bottom=p.d/LEN*100+'%'})}

let last=performance.now();
function frame(now){requestAnimationFrame(frame);const real=Math.max(0,(now-last)/1000);last=now;clock+=real;
 const wideScreen=innerWidth>760||innerWidth>innerHeight;let dark=false;
 if(mode==='home'||mode==='lobby'){const n=cast.length;cast.forEach((p,i)=>{const row=Math.floor(i/4),inRow=Math.min(4,n-row*4),x=(i%4-(inRow-1)/2)*-2.5;stage.pose(p.id,x+(row?.6:0),-row*2.6,100,clock,{turn:Math.sin(clock*.7+i)*.12,noTag:mode==='home'})});
  const w=Math.min(4,Math.max(2,n))*1.35+.5;if(wideScreen){const z=4.6+w*.75;stage.view([w*.62,1.9,-z],[w*.62,1.15,0],w*1.5,z,.12)}else stage.view([0,2.4,-9-w*.5],[0,-1.9,0],w+.3,9+w*.5,.12)}
 else{
  let dt=Math.min(1.5,real);
  if(countdown>0){const a=Math.ceil(countdown-.6);countdown-=dt;const b=Math.ceil(countdown-.6);if(b!==a&&b>=0)beep(b?440:880,.18);$('big').textContent=b>0?b:'출발!';show('big',countdown>0);if(countdown>.6)dt=0}
  while(dt>0&&countdown<=.6){const h=Math.min(1/60,dt);dt-=h;if(!mine.done){const had=mine.carry,ev=step(mine,h,track);if(ev.length)react(ev,had)}
   for(const b of bots){b.wait+=h;if(b.wait>.12){b.wait=0;const m=botThink(b.r,track,b.skill,b.rnd);if(m)steer(b.r,m)}step(b.r,h,track)}}
  if(mine.done&&mode==='race'&&!mine.shown){mine.shown=1;const r=mine;setTimeout(()=>{if(mine===r&&mode==='race')finish()},1100)}
  if(room&&clock>sendAt){sendAt=clock+(mine.done?.5:1/15);room.send(mine)}
  const back=i=>i>=4?3:0,meP=cast.find(p=>p.id===myId);
  for(const p of cast){if(p.id===myId){stage.pose(p.id,mine.x,mine.d+(mine.done?6:0),mine.bat,clock,{stall:mine.stall>0,back:back(p.slot),noTag:true});continue}
   const o=others.get(p.id);if(!o)continue;if(p.skill){o.x=o.s.x;o.d=o.s.d}else{o.d+=(o.s.done?0:o.s.v)*Math.min(real,.1);const gap=o.s.d-o.d;o.d=Math.abs(gap)>25?o.s.d:o.d+gap*Math.min(1,real*8);o.x+=(o.s.x-o.x)*Math.min(1,real*14)}
   stage.pose(p.id,o.x,o.d+(o.s.done?6:0),o.s.bat,clock,{stall:o.s.stall>0,back:back(p.slot),noTag:o.d<mine.d-2.5})}
  dark=OUTAGES.some(t=>mine.t>=t&&mine.t<t+1.5)&&!mine.done;
  const wide=Math.max(0,Math.min(1,(mine.d-HBM+60)/60)),d=mine.d-back(meP?.slot||0),k=Math.min(1,real*9);
  stage.view([mine.x*.55,4.6+wide*1.6,-d+8.4+wide*2.4],[mine.x*.62,1.1,-d-9],6.6+wide*2,9+wide*2,1);
  stage.spin(clock,mine.d);if(mode==='race')hud();if(mode==='result'&&clock>tableAt){tableAt=clock+.5;fillTable()}}
 if(toastEnd&&clock>toastEnd){toastEnd=0;show('toast',false)}
 stage.draw(real,dark)}
go('home');requestAnimationFrame(frame);
