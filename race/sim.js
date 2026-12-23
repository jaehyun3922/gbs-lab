// 경주 규칙. 화면이나 통신을 모르는 순수 계산이라 Node에서도 그대로 돌려 볼 수 있다.
export const LEN=1500,HBM=1080,LANE=3,GATE=150;
export const laneX=i=>(i-3.5)*LANE;                       // 차선 0~7. HBM 구간 전에는 가운데 2~5만 열린다.
export const laneRange=d=>d>=HBM?[0,7]:[2,5];
export const OUTAGES=[22,43],WARN=6;                      // 정전 시각(초)과 미리 알리는 시간
export const BONUS=[60,40,20,10];
export function random(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// 같은 씨앗이면 모두에게 같은 트랙이 나온다. 종류: data 데이터, bad 불량 셀, ref 리프레시, nand 저장소
export function makeTrack(seed){
 const r=random(seed),items=[],put=(k,l,d)=>items.push({k,l,d,id:items.length});
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 for(let g=0;g*GATE<LEN-60;g++){
  const base=g*GATE,wide=base+40>=HBM,lanes=()=>shuffle(wide?[0,1,2,3,4,5,6,7]:[2,3,4,5]);
  // 데이터 줄과 불량 셀. 막는 칸은 늘 전체 차선의 절반 이하라 지나갈 길이 남는다.
  for(const at of [32,62]){
   const L=lanes(),rows=wide?4:1,bad=wide?3:g<1?1:2;
   for(let i=0;i<rows;i++)for(let k=0;k<4;k++)put('data',L[i],base+at+k*4.5);
   for(let i=0;i<bad;i++)put('bad',L[rows+i],base+at+6+Math.floor(r()*3)*3);
  }
  const R=lanes();for(let i=0;i<(wide?4:2);i++)put('ref',R[i],base+100);
  if(base+132<LEN-20){const N=lanes();for(let i=0;i<(wide?2:1);i++)put('nand',N[i],base+132);
   for(let k=0;k<2;k++)put('data',N.at(-1),base+128+k*4.5)}
 }
 return items.sort((a,b)=>a.d-b.d);
}
export const newRacer=(lane=3)=>({lane,x:laneX(lane),d:0,v:0,t:0,bat:100,carry:0,saved:0,lost:0,hit:0,miss:0,slow:0,save:0,stall:0,out:0,next:0,done:0,refs:0,hits:0,switches:0});
export function steer(p,dir){
 if(p.done||p.stall>0)return false;const [a,b]=laneRange(p.d),n=Math.max(a,Math.min(b,p.lane+dir));if(n===p.lane)return false;
 p.lane=n;p.hit=0;p.miss=.35;p.switches++;return true}
// dt초만큼 진행하고 일어난 일을 배열로 돌려준다.
export function step(p,dt,track){
 const ev=[];if(p.done)return ev;
 const before=p.t,from=p.d;p.t+=dt;
 for(const k of ['miss','slow','save','stall'])p[k]=Math.max(0,p[k]-dt);
 for(const o of OUTAGES){if(before<o-WARN&&p.t>=o-WARN)ev.push('warn');if(before<o&&p.t>=o){p.lost+=p.carry;ev.push(p.carry?'outage':'outage0');p.carry=0}}
 p.hit=Math.min(4,p.hit+dt);
 let aim=20+p.hit*2;if(p.miss)aim=16;if(p.save)aim=13;if(p.slow)aim=8;if(p.stall)aim=0;
 p.v+=(aim-p.v)*Math.min(1,dt*(aim<p.v?7:3));p.d+=p.v*dt;
 const gx=laneX(p.lane)-p.x,mx=15*dt;p.x+=Math.max(-mx,Math.min(mx,gx));
 if(!p.stall){p.bat-=dt*10.5;if(p.bat<=0){p.lost+=p.carry;p.carry=0;p.bat=45;p.stall=1.4;p.hit=0;p.out++;ev.push('dead')}}
 while(p.next<track.length&&track[p.next].d<=p.d){const q=track[p.next++];if(q.d<=from||Math.abs(laneX(q.l)-p.x)>1.35)continue;
  if(q.k==='data'){p.carry++;ev.push('data:'+q.id)}
  else if(q.k==='bad'){p.slow=.8;p.hit=0;p.hits++;ev.push('bad')}
  else if(q.k==='ref'){p.bat=100;p.refs++;ev.push('ref')}
  else{p.save=.6;if(p.carry){p.saved+=p.carry;p.carry=0;ev.push('nand')}else ev.push('nand0')}}
 if(from<HBM&&p.d>=HBM)ev.push('hbm');
 if(p.d>=LEN){p.d=LEN;p.done=p.t;p.saved+=p.carry;p.carry=0;ev.push('done')}
 return ev}
// 연습 상대. 앞을 조금 내다보고 한 칸씩 옮긴다. skill이 낮을수록 자주 늦게 판단한다.
export function botThink(p,track,skill,rnd){
 if(p.done||rnd()>skill)return 0;const [a,b]=laneRange(p.d),gain=[];
 const danger=OUTAGES.some(o=>p.t>o-WARN-3&&p.t<o);
 for(let l=a;l<=b;l++){let s=-Math.abs(l-p.lane)*.9+(l===p.lane?.5:0);
  for(let i=p.next;i<track.length&&track[i].d<p.d+42;i++){const q=track[i],away=q.d-p.d;if(q.l!==l||away<Math.abs(l-p.lane)*5)continue;
   s+=q.k==='data'?1:q.k==='bad'?-4:q.k==='ref'?(100-p.bat)/14:p.carry*(danger?1.2:.25)}
  gain.push([s,l])}
 const best=gain.sort((x,y)=>y[0]-x[0])[0][1];return Math.sign(best-p.lane)}
// 순위. 먼저 들어온 순서대로 보너스를 주고, 저장에 성공한 데이터 한 개를 10점으로 친다.
export function standings(list){
 const order=[...list].filter(p=>p.done).sort((a,b)=>a.done-b.done);
 return list.map(p=>{const i=order.indexOf(p);return{...p,place:i+1,score:p.saved*10+(i<0?0:BONUS[i]??5)}}).sort((a,b)=>(!!b.done-!!a.done)||b.score-a.score||a.done-b.done)}
