// 방 만들기와 참가. 방장이 가운데에 서고 나머지는 방장과만 연결된다(별 모양).
// 각자 자기 캐릭터를 계산해 위치를 보내고, 방장이 모아서 모두에게 돌려준다.
const PREFIX='gbslab-dram-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const MAX=8;
export const cleanCode=s=>String(s||'').toUpperCase().split('').filter(c=>ABC.includes(c)).join('').slice(0,5);
export const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,8);
const num=(x,a,b)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):a;
const STATE={x:[-12,12],d:[0,1500],v:[0,40],t:[0,3600],bat:[0,100],carry:[0,999],saved:[0,999],lost:[0,999],done:[0,3600],stall:[0,2]};
export const pack=p=>Object.fromEntries(Object.keys(STATE).map(k=>[k,Math.round(p[k]*100)/100]));
const cleanState=s=>Object.fromEntries(Object.entries(STATE).map(([k,[a,b]])=>[k,num(s?.[k],a,b)]));
const WHY={'peer-unavailable':'그 코드의 방을 찾지 못했습니다. 코드를 확인하거나 방장에게 방이 열려 있는지 물어보세요.',
 network:'중개 서버에 연결하지 못했습니다. 인터넷이 끊겼거나 사내망에서 막혔을 수 있습니다.',
 'browser-incompatible':'이 브라우저는 실시간 연결(WebRTC)을 지원하지 않습니다. 최신 Chrome, Edge, Safari로 열어 주세요.'};
WHY['server-error']=WHY['socket-error']=WHY['socket-closed']=WHY.network;
const SLOW='응답이 없어 연결을 멈췄습니다. 사내망에서 직접 연결(WebRTC)을 막는 경우가 많습니다. 휴대폰 데이터로 다시 해 보세요.';
const waited=(run)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Error(SLOW)),15000);run(v=>{clearTimeout(t);ok(v)},e=>{clearTimeout(t);no(e)})});
const why=e=>Error(WHY[e.type]||'연결에 실패했습니다. 잠시 뒤 다시 시도해 주세요.');

// on: roster(명단), state(id,상태), start(정보), lost(이유)
export class Room{
 constructor(on){this.on=on;this.players=new Map();this.links=new Map();this.phase='lobby';this.host=false;this.me='';this.code=''}
 open(id){const {config,...o}=window.RACE_NET||{};if(config)o.config=config;return this.peer=id?new Peer(id,o):new Peer(o)}
 async create(me){
  this.host=true;
  for(let tries=0;;tries++){
   this.code=Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>ABC[n%ABC.length]).join('');
   try{await waited((ok,no)=>{const p=this.open(PREFIX+this.code);p.on('open',ok);p.on('error',e=>no(e.type==='unavailable-id'?e:why(e)))});break}
   catch(e){this.peer.destroy();if(e.type!=='unavailable-id'||tries>3)throw e}
  }
  this.me='p0';this.players.set('p0',{id:'p0',name:me.name,kind:me.kind});let serial=1;
  // 중개 서버와 끊겨도 이미 이어진 사람끼리는 계속 달릴 수 있다. 새 참가를 위해 다시 붙는다.
  this.peer.on('disconnected',()=>{if(!this.closed)setTimeout(()=>{if(!this.closed&&!this.peer.destroyed)this.peer.reconnect()},2000)});
  this.peer.on('connection',c=>{let id='';
   c.on('data',m=>{if(!m||typeof m!=='object')return;
    if(m.k==='join'&&!id){
     if(this.players.size>=MAX){c.send({k:'full'});setTimeout(()=>c.close(),500);return}
     id='p'+serial++;this.links.set(id,c);this.players.set(id,{id,name:cleanName(m.name)||'손님',kind:m.kind==='cat'?'cat':'dog'});c.send({k:'you',id});this.roster()}
    else if(m.k==='s'&&id){const s=cleanState(m.s);this.on.state(id,s);this.cast({k:'s',id,s},id)}});
   const gone=()=>{if(id&&this.players.delete(id)){this.links.delete(id);this.roster()}};c.on('close',gone);c.on('error',gone);
   c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')gone()})});
  this.on.roster(this.list(),this.phase)}
 async join(code,me){
  this.code=code;
  await waited((ok,no)=>{const p=this.open();p.on('error',e=>no(why(e)));
   p.on('open',()=>{const c=this.link=p.connect(PREFIX+code,{reliable:true});let first=true;
    c.on('open',()=>c.send({k:'join',name:me.name,kind:me.kind}));
    c.on('data',m=>{if(!m||typeof m!=='object')return;
     if(m.k==='you'){this.me=String(m.id);first=false;ok()}
     else if(m.k==='full')no(Error(`방이 가득 찼습니다. 한 방에 ${MAX}명까지 들어갈 수 있습니다.`));
     else if(m.k==='r'&&Array.isArray(m.list)){this.phase=m.phase==='race'?'race':'lobby';this.players=new Map(m.list.slice(0,MAX).map(q=>[String(q.id),{id:String(q.id),name:cleanName(q.name)||'손님',kind:q.kind==='cat'?'cat':'dog'}]));this.on.roster(this.list(),this.phase)}
     else if(m.k==='s')this.on.state(String(m.id),cleanState(m.s));
     else if(m.k==='go'&&Array.isArray(m.ids))this.on.start({seed:m.seed>>>0,ids:m.ids.map(String).slice(0,MAX)})});
    const gone=()=>{if(!first&&!this.closed){this.close();this.on.lost('방장과 연결이 끊어져 방이 닫혔습니다.')}};c.on('close',gone);c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')gone()})})})}
 list(){return[...this.players.values()]}
 cast(m,skip){for(const [id,c] of this.links)if(id!==skip&&c.open)c.send(m)}
 roster(){this.on.roster(this.list(),this.phase);this.cast({k:'r',list:this.list(),phase:this.phase})}
 start(seed){this.phase='race';const ids=[...this.players.keys()];this.roster();this.cast({k:'go',seed,ids});this.on.start({seed,ids})}
 lobby(){this.phase='lobby';this.roster()}
 send(p){const s=pack(p);if(this.host)this.cast({k:'s',id:this.me,s});else if(this.link?.open)this.link.send({k:'s',s})}
 close(){this.closed=true;this.peer?.destroy()}
}
