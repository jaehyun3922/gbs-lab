// 기획 중인 초안. 아직 화면이 없고 규칙은 바뀔 수 있다.
// 웨이퍼 로드의 규칙. 방장 브라우저에서만 돌고, 바뀐 상태와 일어난 일(events)을 모두에게 보낸다.
// 화면을 모르는 순수 계산이라 Node에서 그대로 시험할 수 있다.
export const ZONES=['웨이퍼 제조','산화','포토','식각','증착·이온 주입','금속 배선','EDS 검사','패키징'];
export const TITLES=['새내기','수습','엔지니어','선임','책임','전문가','장인','명장'];
// S 출발, K 열쇠, C 칩, G 미니게임, Q 퀴즈, L 인생, J 직행, X 불량, M 매점, E 중심의 문
export const MAP=('SCQLKG'+'CLQXKJ'+'LGMQCK'+'XLJQKG'+'CLQMXK'+'GLQJCK'+'LQXGMK'+'CLQGXK'+'E').split('');
export const GATE=48,CENTER=49,NEED=3,JUMP=8,PRICE=5,MAX=6,REFILL=2;
export const zone=i=>Math.min(7,Math.floor(i/6));
export const GAMES=['photo','eds','refresh','stack'];

const QUIZ=[
 [['웨이퍼의 주재료는 무엇일까요?','실리콘','구리','알루미늄'],['웨이퍼는 둥근 실리콘 기둥을 얇게 썰어 만듭니다. 이 기둥의 이름은?','잉곳','다이','마스크']],
 [['웨이퍼 표면에 산화막을 입히는 까닭은?','표면을 보호하고 전기를 막으려고','전기를 더 잘 흐르게 하려고','무게를 늘리려고']],
 [['포토 공정에서 회로 모양을 옮길 때 쓰는 것은?','빛','소리','자석'],['빛을 받으면 성질이 변해 회로 모양을 남기는 재료는?','감광액','냉각수','접착제']],
 [['식각 공정에서 하는 일은?','필요 없는 부분을 깎아 낸다','칩을 포장한다','웨이퍼를 자른다'],['플라즈마로 깎아 내는 방식은?','건식 식각','습식 식각','열산화']],
 [['이온을 주입하는 까닭은?','전기적 성질을 조절하려고','색을 바꾸려고','먼지를 털어 내려고'],['증착 공정은 무엇을 하는 일일까요?','얇은 막을 입힌다','칩을 검사한다','빛을 비춘다']],
 [['금속 배선의 역할은?','소자끼리 전기 신호를 이어 준다','칩을 식힌다','웨이퍼를 고정한다'],['반도체 배선에 널리 쓰는 금속은?','구리','나트륨','수은']],
 [['EDS 공정에서 하는 일은?','칩마다 전기 검사를 해 양품을 고른다','회로를 그린다','산화막을 입힌다'],['웨이퍼 한 장의 칩 가운데 정상 칩의 비율은?','수율','전압','클록']],
 [['HBM에서 쌓은 칩을 위아래로 잇는 전극은?','TSV','USB','LED'],['전원을 꺼도 내용이 남는 메모리는?','낸드 플래시','DRAM','SRAM']]];

// 인생 카드. go(도구)가 결과 문장을 돌려준다.
const LIFE=[
 {title:'첫 월급날',text:'통장에 칩이 들어왔습니다. 어떻게 할까요?',a:['저축한다','칩 +4',t=>{t.chips(4);return'차곡차곡 모았습니다.'}],b:['선배에게 한턱낸다','칩 −2, 열쇠 +1',t=>{t.chips(-2);t.keys(1);return'선배가 비밀 열쇠를 건넸습니다.'},p=>p.chips>=2]},
 {title:'야간 교대 제안',text:'오늘 밤 라인을 지켜 달라고 합니다.',a:['남아서 지킨다','칩 +7, 한 턴 쉬기',t=>{t.chips(7);t.rest();return'든든한 야식과 수당을 받았습니다.'}],b:['퇴근한다','2칸 전진',t=>{t.walk(2);return'푹 자고 발걸음이 가벼워졌습니다.'}]},
 {title:'새 장비 도입',text:'아무도 써 보지 않은 장비가 들어왔습니다.',a:['먼저 나선다','절반 확률로 5칸 전진, 아니면 3칸 뒤로',t=>{if(t.luck(.5)){t.walk(5);return'한 번에 성공했습니다!'}t.walk(-3);return'설정을 잘못 건드렸습니다.'}],b:['설명서를 읽는다','1칸 전진',t=>{t.walk(1);return'천천히, 하지만 확실하게.'}]},
 {title:'후배가 찾아왔다',text:'가장 뒤에 있는 동료가 도움을 청합니다.',a:['함께 푼다','나와 꼴찌 모두 열쇠 +1',t=>{t.keys(1);const q=t.last();if(q)t.keys(1,q);return q?`${q.name}와 함께 열쇠를 찾았습니다.`:'열쇠를 찾았습니다.'}],b:['내 일에 집중한다','칩 +4',t=>{t.chips(4);return'맡은 일을 끝냈습니다.'}]},
 {title:'특허 아이디어',text:'샤워하다가 번뜩였습니다.',a:['출원한다','칩 −4, 열쇠 +2',t=>{t.chips(-4);t.keys(2);return'특허가 등록되었습니다!'},p=>p.chips>=4],b:['메모만 해 둔다','칩 +2',t=>{t.chips(2);return'언젠가 쓸 날이 오겠지요.'}]},
 {title:'천장 레일이 비었다',text:'웨이퍼를 나르는 OHT를 얻어 탈 수 있습니다.',a:['얻어 탄다','칩 −3, 바로 앞사람 칸으로',t=>{t.chips(-3);const q=t.ahead();if(q){t.warp(q.pos);return`${q.name} 옆에 내렸습니다.`}t.walk(3);return'앞에 아무도 없어 3칸 더 갔습니다.'},p=>p.chips>=3],b:['걸어간다','칩 +2',t=>{t.chips(2);return'걷다가 칩을 주웠습니다.'}]},
 {title:'발령이 났다',text:'새 근무지를 고르세요.',a:['이천으로 간다','칩 +5',t=>{t.chips(5);return'이천 쌀밥이 맛있습니다.'}],b:['청주로 간다','다음 턴 주사위 2개',t=>{t.dbl();return'새 라인에서 속도가 붙습니다.'}]},
 {title:'새 식구가 생겼다',text:'하댕이를 똑 닮은 강아지가 집에 왔습니다.',a:['잔치를 연다','모두에게 축하 칩 2개씩 받기',t=>{t.gift(2);return'모두가 축하해 주었습니다.'}],b:['조용히 쉰다','다음 턴 주사위 2개',t=>{t.dbl();return'강아지와 산책하며 힘을 얻었습니다.'}]},
 {title:'성과급 고르기',text:'받는 방법을 정할 수 있습니다.',a:['한 번에 건다','절반 확률로 칩 +10, 아니면 0',t=>{if(t.luck(.5)){t.chips(10);return'대박입니다!'}return'이번에는 운이 없었습니다.'}],b:['나눠 받는다','칩 +5',t=>{t.chips(5);return'안정이 최고입니다.'}]},
 {title:'정전기가 튀었다',text:'접지를 깜빡했습니다. 장비가 멈췄습니다.',a:['수리비를 낸다','칩 −3',t=>{t.chips(-3);return'빠르게 고쳤습니다.'},p=>p.chips>=3],b:['직접 고친다','2칸 뒤로',t=>{t.walk(-2);return'시간이 걸렸지만 배운 게 많습니다.'}]}];

export function create(players,rnd){
 const s={seq:1,phase:'roll',turn:Math.floor(rnd()*players.length),round:1,floor:{},choice:null,mini:null,winner:'',games:Math.floor(rnd()*4),deck:[],asked:[],
  players:players.map(p=>({id:p.id,name:p.name,kind:p.kind,bot:!!p.bot,gone:false,pos:0,keys:0,chips:3,skip:0,dbl:false,wins:0,story:[]}))};
 return{s,events:[{t:'turn',who:s.players[s.turn].id}]}}
export const current=s=>s.players[s.turn];
const shuffle=(a,rnd)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

// 한 사람의 행동을 처리한다. 순서가 아니거나 맞지 않는 행동이면 null.
export function act(s,id,a,rnd){
 const ev=[],me=s.players.find(p=>p.id===id);if(!me||!a)return null;
 const chips=(p,n)=>{const old=p.chips;p.chips=Math.max(0,old+n);if(p.chips!==old)ev.push({t:'chips',who:p.id,d:p.chips-old,n:p.chips})},
  keys=(p,n)=>{const old=p.keys;p.keys=Math.max(0,old+n);if(p.keys!==old)ev.push({t:'keys',who:p.id,d:p.keys-old,n:p.keys})};
 const win=p=>{keys(p,-NEED);p.pos=CENTER;s.winner=p.id;s.phase='over';s.choice=s.mini=null;ev.push({t:'win',who:p.id})};
 const walk=(p,n)=>{const path=[],dir=Math.sign(n);let gained=[];for(let k=0;k<Math.abs(n);k++){const to=p.pos+dir;if(to<0||to>GATE)break;p.pos=to;path.push(to);
   if(MAP[to]==='K'&&!(s.floor[to]>s.round)){s.floor[to]=s.round+REFILL;ev.push({t:'move',who:p.id,path:path.splice(0)},{t:'pick',tile:to});keys(p,1)}}
  if(path.length)ev.push({t:'move',who:p.id,path});if(p.pos===GATE&&p.keys>=NEED)win(p)};
 const next=()=>{if(s.phase==='over')return;s.choice=s.mini=null;s.phase='roll';for(let i=0;i<50;i++){s.turn=(s.turn+1)%s.players.length;if(!s.turn)s.round++;const p=current(s);if(p.skip){p.skip--;ev.push({t:'rest',who:p.id});continue}break}
  ev.push({t:'turn',who:current(s).id})};
 const ask=c=>{s.phase='choice';s.choice={who:me.id,...c}};
 const say=(title,text,good=true)=>ev.push({t:'say',who:me.id,title,text,good});
 const land=()=>{if(s.phase==='over')return;const k=MAP[me.pos];
  if(k==='C'){chips(me,3);return next()}
  if(k==='G'){const g=GAMES[s.games++%GAMES.length];s.phase='mini';s.mini={game:g,seed:Math.floor(rnd()*1e9),scores:{}};for(const p of s.players)if(p.bot||p.gone)s.mini.scores[p.id]=Math.round(25+rnd()*45);ev.push({t:'mini',game:g});return}
  if(k==='Q'){const z=zone(me.pos);let list=QUIZ[z].map((_,i)=>i).filter(i=>!s.asked.includes(z+'-'+i));if(!list.length){s.asked=s.asked.filter(q=>!q.startsWith(z+'-'));list=QUIZ[z].map((_,i)=>i)}
   const i=list[Math.floor(rnd()*list.length)],q=QUIZ[z][i];s.asked.push(z+'-'+i);const order=shuffle([0,1,2],rnd);return ask({type:'quiz',title:`${ZONES[z]} 퀴즈`,text:q[0],key:[z,i,order],options:order.map(o=>({label:q[o+1],hint:''}))})}
  if(k==='L'){if(!s.deck.length)s.deck=shuffle(LIFE.map((_,i)=>i),rnd);const i=s.deck.pop(),c=LIFE[i];return ask({type:'life',title:c.title,text:c.text,key:i,options:[c.a,c.b].map(o=>({label:o[0],hint:o[1],off:o[3]?!o[3](me):false}))})}
  if(k==='J')return ask({type:'jump',title:'직행 레일',text:`열쇠를 쓰면 안쪽으로 ${JUMP}칸 건너뜁니다. 중심의 문에는 열쇠 ${NEED}개가 필요합니다.`,options:[{label:'타고 간다',hint:'열쇠 −1',off:me.keys<1},{label:'그냥 간다',hint:'칩 +2'}]});
  if(k==='X')return ask({type:'bad',title:'불량 발생',text:'이 칸에서 불량이 나왔습니다. 재작업이 필요합니다.',options:[{label:'부품을 교체한다',hint:'칩 −3',off:me.chips<3},{label:'되돌아가 다시 한다',hint:'3칸 뒤로'}]});
  if(k==='M')return shop('매점','무엇을 살까요?');
  next()};
 const shop=(title,text)=>ask({type:'shop',title,text,options:[{label:'열쇠 1개',hint:`칩 −${PRICE}`,off:me.chips<PRICE},{label:'다음 턴 주사위 2개',hint:'칩 −3',off:me.chips<3},{label:'사지 않는다',hint:''}]});

 if(s.phase==='mini'&&a.t==='score'){if(id in s.mini.scores)return null;s.mini.scores[id]=Math.max(0,Math.min(100,Math.round(+a.n)||0));settle();s.seq++;return ev}
 if(current(s)!==me)return null;
 if(s.phase==='roll'&&a.t==='roll'){
  const two=me.dbl;me.dbl=false;const n=Array.from({length:two?2:1},()=>1+Math.floor(rnd()*6)),sum=n.reduce((x,y)=>x+y);ev.push({t:'dice',who:id,n});
  if(me.pos===GATE){if(me.keys>=NEED)win(me);else{if(Math.max(...n)>=4){say('점검 통과','문 앞에서 열쇠를 하나 얻었습니다.');keys(me,1)}else{say('점검 실패','4 이상이 나와야 열쇠를 얻습니다. 대신 칩 2개를 받습니다.',false);chips(me,2)}
    if(me.keys>=NEED)win(me);else if(me.chips>=PRICE)shop('문 앞 매점',`문을 열려면 열쇠가 ${NEED-me.keys}개 더 필요합니다.`);else next()}}
  else{walk(me,sum);if(s.phase!=='over'){if(me.pos===GATE){say('열쇠가 모자랍니다',`중심의 문은 열쇠 ${NEED}개로 열립니다. 문 앞에서 4 이상을 굴리면 하나씩 얻습니다.`,false);next()}else land()}}
  s.seq++;return ev}
 if(s.phase==='choice'&&a.t==='pick'){
  const c=s.choice,i=a.i,o=c.options[i];if(!o||o.off)return null;s.choice=null;
  ev.push({t:'chose',who:id,label:o.label});
  if(c.type==='quiz'){const [z,q,order]=c.key;if(order[i]===0){say('정답!',QUIZ[z][q][1]);keys(me,1)}else say('아쉽습니다',`정답은 ‘${QUIZ[z][q][1]}’입니다.`,false)}
  else if(c.type==='life'){const L=LIFE[c.key],T={chips:n=>chips(me,n),keys:(n,p=me)=>keys(p,n),walk:n=>after.push(()=>walk(me,n)),warp:to=>after.push(()=>{me.pos=to;ev.push({t:'warp',who:id,to});if(to===GATE&&me.keys>=NEED)win(me)}),rest:()=>{me.skip=1},dbl:()=>{me.dbl=true},luck:p=>rnd()<p,
    last:()=>[...s.players].filter(p=>p!==me).sort((x,y)=>x.pos-y.pos)[0],ahead:()=>[...s.players].filter(p=>p.pos>me.pos).sort((x,y)=>x.pos-y.pos)[0],gift:n=>{for(const p of s.players)if(p!==me){const g=Math.min(n,p.chips);chips(p,-g);chips(me,g)}}},after=[];
   const text=(i?L.b:L.a)[2](T);say(L.title,text);me.story.push(`${L.title}: ${o.label}`);if(me.story.length>6)me.story.shift();for(const f of after)f()}
  else if(c.type==='jump'){if(i===0){keys(me,-1);me.pos=Math.min(GATE,me.pos+JUMP);ev.push({t:'warp',who:id,to:me.pos})}else chips(me,2)}
  else if(c.type==='bad'){if(i===0)chips(me,-3);else walk(me,-3)}
  else if(c.type==='shop'){if(i===0){chips(me,-PRICE);keys(me,1);if(me.pos===GATE&&me.keys>=NEED)win(me)}else if(i===1){chips(me,-3);me.dbl=true}}
  next();s.seq++;return ev}
 return null;
 function settle(){if(s.players.some(p=>!(p.id in s.mini.scores)))return;
  const rows=s.players.map(p=>({id:p.id,score:s.mini.scores[p.id]})).sort((x,y)=>y.score-x.score);for(const r of rows)r.place=1+rows.filter(q=>q.score>r.score).length;
  ev.push({t:'scores',game:s.mini.game,rows});for(const r of rows){const p=s.players.find(q=>q.id===r.id);if(!r.score)continue;if(r.place===1){p.wins++;keys(p,1);chips(p,2)}else chips(p,r.place===2?3:1)}next()}
}
// 연습 상대, 자리를 비운 사람, 시간이 넘은 사람 대신 고른다.
export function auto(s,rnd){const p=current(s);if(s.phase==='roll')return{t:'roll'};const c=s.choice,ok=c.options.map((o,i)=>o.off?-1:i).filter(i=>i>=0);let i=ok[Math.floor(rnd()*ok.length)];
 if(c.type==='quiz'&&rnd()<.45)i=c.key[2].indexOf(0);if(c.type==='jump')i=p.keys>=2&&!c.options[0].off?0:1;if(c.type==='bad')i=c.options[0].off?1:0;if(c.type==='shop')i=!c.options[0].off&&p.keys<NEED?0:2;return{t:'pick',i}}
export const ranking=s=>[...s.players].sort((a,b)=>b.pos-a.pos||(b.keys*PRICE+b.chips)-(a.keys*PRICE+a.chips));
// 참가자에게 보낼 때는 퀴즈의 정답 위치를 뺀다.
export const publicState=s=>s.choice?{...s,choice:{...s.choice,key:undefined}}:s;
