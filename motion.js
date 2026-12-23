'use strict';
// 모션그래픽 기법 확장, 묶음, 학습 코스, 따라 해 보기.
(()=>{const add=(id,rows)=>LABS.find(l=>l.id===id).terms.push(...rows);
add('motion',[
['hold','Hold Keyframe','홀드 / 스텝','중간 값을 만들지 않고 정해진 시점에 다음 상태로 바로 바뀝니다.','딱딱 끊기는 리듬과 기계적인 느낌을 줍니다.','숫자 전환, 픽셀 아트, 스톱모션 느낌의 그래픽.','Stepped hold-keyframe animation snapping between poses with no in-betweens.'],
['follow','Follow Through / Overlap','팔로 스루 / 오버랩','몸통이 멈춘 뒤에도 귀나 옷처럼 딸린 부분이 늦게 따라와 멈춥니다.','무게와 유연함이 느껴져 그림이 살아 있는 듯 보입니다.','캐릭터 동작, 깃발, 카드 위 글자가 조금 늦게 멈추는 연출.','Follow-through and overlapping action: attached parts lag behind the body and settle late.'],
['arc','Arc Motion','아크 / 곡선 이동','직선이 아니라 호를 그리며 이동합니다.','자연스럽고 부드러운 움직임을 만듭니다.','던지기, 점프, 아이콘이 장바구니로 들어가는 연출.','Object travels along a natural curved arc rather than a straight line.'],
['secondary','Secondary Action','보조 동작','주된 동작을 도와주는 작은 동작을 더합니다.','성격과 감정을 보태고 화면의 밀도를 높입니다.','점프하면서 눈을 감거나, 로고 등장에 맞춰 선이 퍼질 때.','A small secondary action supporting the main movement without competing with it.'],
['repeater','Repeater / Radial Burst','리피터 / 방사형 버스트','하나의 도형을 일정한 간격이나 각도로 복제해 함께 움직입니다.','적은 요소로 리듬감 있는 패턴과 강조를 만듭니다.','등장 순간의 폭죽, 강조선, 패턴 배경.','Radial burst of repeated strokes expanding outward from the center.'],
['loop','Seamless Loop','심리스 루프','마지막 상태가 처음과 이어져 끊김 없이 반복됩니다.','오래 보아도 부담 없는 지속적인 움직임을 만듭니다.','대기 화면, 배경 영상, 로딩, 이모티콘.','Seamless looping animation where the last frame matches the first.'],
['boil','Line Boil / Frame by Frame','라인 보일 / 손그림 떨림','같은 그림을 조금씩 다르게 여러 장 그려 번갈아 보여줍니다.','멈춘 그림에도 손으로 그린 온기와 생기가 생깁니다.','일러스트 영상, 뮤직비디오, 감성적인 브랜드 영상.','Hand-drawn line boil, the outline subtly redrawn at 8 frames per second.'],
['wiggle','Wiggle','위글 / 무작위 흔들림','위치나 각도를 불규칙하게 조금씩 흔듭니다.','떠 있거나 긴장된 듯한 생동감을 줍니다.','공중에 뜬 물체, 카메라 흔들림, 긴장된 글자.','Subtle organic random wiggle in position and rotation.'],
['rig','Character Rig / Parenting','캐릭터 리깅 / 부모 연결','관절마다 회전 중심을 정하고 부위를 연결해 일러스트를 인형처럼 움직입니다.','그림 한 장으로 다양한 동작을 만들 수 있습니다.','일러스트 캐릭터의 인사, 걷기, 설명 영상.','2D cut-out character animation with limbs rotating around their joints.'],
['iso','Isometric Build','아이소메트릭','원근 없이 일정한 각도로 입체를 표현하고 층층이 조립합니다.','복잡한 구조를 한눈에 정돈해 보여줍니다.','공장, 데이터센터, 서비스 구조 설명.','Isometric scene assembling block by block at a fixed 30-degree projection.'],
['chart','Data Animation','데이터 애니메이션','막대와 숫자가 실제 값에 맞춰 자라나며 정보를 보여줍니다.','수치의 차이와 변화를 빠르게 이해시킵니다.','실적 발표, 인포그래픽, 뉴스 그래픽.','Animated bar chart growing to exact values with counting numerals.']
]);
const terms=LABS.find(l=>l.id==='motion').terms,order=['linear','easein','easeout','easeinout','hold','anticipation','overshoot','bounce','squash','follow','arc','secondary','trimpath','morph','repeater','stagger','loop','wiggle','parallax','boil','rig','iso','chart'];
terms.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));
LABS.find(l=>l.id==='motion').sub='속도, 움직임의 원리, 도형, 일러스트 순서로 익히는 모션그래픽 기법입니다.';
const parallax=terms.find(t=>t[0]==='parallax');parallax[1]='Parallax / 2.5D';parallax[2]='패럴랙스 / 2.5D';
Object.assign(NOTES,{
hold:['style energy','부드러운 움직임과 섞이면 오류처럼 보입니다. 장면 전체의 규칙으로 정하세요.'],
follow:['emotion energy','모든 부분이 동시에 멈추면 딱딱합니다. 큰 부분이 먼저, 가벼운 부분이 나중에 멈추게 하세요.'],
arc:['calm energy','경로만 휘고 속도가 일정하면 어색합니다. 높은 곳에서는 느리게, 낮은 곳에서는 빠르게 만드세요.'],
secondary:['emotion focus','보조 동작이 주된 동작보다 눈에 띄면 메시지가 흐려집니다.'],
repeater:['energy style','복제 수가 많으면 지저분합니다. 선이 나타난 뒤 꼬리부터 지워지게 해야 깔끔합니다.'],
loop:['calm style','처음과 끝 프레임이 똑같으면 한 프레임이 두 번 보여 멈칫합니다. 마지막 한 장은 빼세요.'],
boil:['style emotion','너무 빠르면 떨림이 거슬립니다. 초당 8장 안팎에서 시작하고 서너 장을 돌려 쓰세요.'],
wiggle:['tension style','빈도와 폭을 함께 올리면 고장 난 듯 보입니다. 하나씩 조절하세요.'],
rig:['emotion focus','팔다리를 겹치는 부분까지 그려 레이어를 나눠야 회전할 때 틈이 생기지 않습니다.'],
iso:['focus scale','모든 물체가 같은 각도와 빛 방향을 따라야 합니다. 원근이 있는 사진과 섞지 마세요.'],
chart:['focus','축이 0에서 시작하지 않으면 차이가 과장됩니다. 다 자란 뒤 읽을 시간을 남기세요.']});
PAIRS.push(
['linear','hold','리니어는 중간을 고르게 채우고, 홀드는 중간 없이 바로 바뀝니다.'],
['follow','overshoot','오버슈트는 전체가 목표를 넘고, 팔로 스루는 딸린 부분만 늦게 멈춥니다.'],
['follow','stagger','팔로 스루는 연결된 부위의 지연, 스태거는 독립된 요소의 시차입니다.'],
['arc','easeinout','아크는 이동하는 경로, 이징은 그 위에서의 속도를 다룹니다.'],
['secondary','follow','보조 동작은 따로 연기한 동작이고, 팔로 스루는 관성으로 따라오는 결과입니다.'],
['repeater','stagger','리피터는 같은 도형의 복제, 스태거는 시작 시간의 차이입니다. 함께 쓰는 경우가 많습니다.'],
['trimpath','repeater','방사형 버스트는 트림 패스로 그린 선 하나를 리피터로 복제해 만듭니다.'],
['loop','boil','루프는 반복 방식, 라인 보일은 그림이 떨리는 질감입니다.'],
['boil','wiggle','라인 보일은 윤곽선을 다시 그리고, 위글은 물체 전체를 흔듭니다.'],
['boil','hold','둘 다 뚝뚝 끊기지만 라인 보일은 같은 자세를 유지합니다.'],
['rig','follow','리깅은 움직일 수 있게 만드는 준비, 팔로 스루는 움직임을 자연스럽게 하는 원리입니다.'],
['iso','parallax','아이소메트릭은 크기가 변하지 않고, 2.5D는 거리에 따라 다르게 움직입니다.'],
['chart','stagger','막대를 차례로 등장시키면 비교 순서를 안내할 수 있습니다.']);
})();
const GROUPS={motion:[['속도 조절',['linear','easein','easeout','easeinout','hold']],['움직임의 원리',['anticipation','overshoot','bounce','squash','follow','arc','secondary']],['도형과 반복',['trimpath','morph','repeater','stagger','loop','wiggle']],['일러스트와 정보',['parallax','boil','rig','iso','chart']]],
camera:[['제자리에서',['static','pan','tilt','whippan','roll']],['렌즈로',['zoom','zoomout','crashzoom','dollyzoom']],['카메라 이동',['dolly','dollyout','pushin','pullout','truck','pedestal']],['크게 돌거나 따라가기',['orbit','crane','spiral','tracking','leading','handheld']]],
framing:[['숏 크기',['ews','ws','ms','mcu','cu','ecu','cowboy','full','establish','two']],['앵글',['eye','low','high','bird','dutch','worm','ots','pov','topdown','ground']]],
lens:[['광학 원리',['wide','normal','tele','dof','rack','aperture','shutter']],['초점거리 비교',['lens14','lens24','lens35','lens50','lens85','lens135','lens200']]],
light:[['인물 조명 배치',['three','rembrandt','split','butterfly','looplight','rim']],['빛의 성질',['softlight','hardlight','backlight','silhouette','temperature']],['분위기',['highkey','lowkey','chiaroscuro','goldenhour','moonlight','neon','practical']]],
edit:[['컷',['cut','jumpcut','match','jcut','lcut']],['전환과 시간',['dissolve','fade','wipe','mask','slide','speed']]]};
for(const [id,groups] of Object.entries(GROUPS)){const lab=LABS.find(l=>l.id===id),order=groups.flatMap(g=>g[1]);lab.terms.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]))}
// 입문자가 먼저 익힐 기법
const BASIC=new Set('static pan tilt zoom dolly truck tracking handheld wide normal tele dof ws ms cu eye low high ots thirds center headroom ratio three highkey lowkey backlight softlight neutral warm cool cut dissolve fade jcut linear easein easeout easeinout overshoot stagger trimpath reveal lower blur grain matte whoosh ambience'.split(' '));
const COURSES=[
['카메라 움직임의 기본','제자리 회전, 이동, 줌이 어떻게 다른지 구분합니다.',['pan','tilt','dolly','zoom','truck','orbit']],
['인터뷰 한 편 찍기','구도와 조명, 소리 연결까지 한 번에 훑습니다.',['ms','cu','headroom','three','dof','jcut','lower']],
['긴장감 만들기','같은 피사체를 불안하게 보이게 하는 방법입니다.',['low','dutch','lowkey','pushin','dollyzoom','riser']],
['모션그래픽 첫걸음','속도 곡선에서 시작해 여러 요소를 움직입니다.',['linear','easeout','overshoot','anticipation','stagger','trimpath']],
['일러스트 움직이기','그림 한 장에 생기를 넣는 순서입니다.',['parallax','rig','follow','secondary','boil','loop']]];
// 설명 대신 바로 값을 바꿔 차이를 확인하는 과제
const TRY={
dolly:['강도를 끝까지 올리고 뒤쪽 고리와 강아지의 크기 변화를 비교하세요.',{amount:100}],zoom:['강도를 올려도 고리와 강아지의 크기 비율은 그대로인지 확인하세요.',{amount:30}],dollyzoom:['강도를 끝까지 올려 강아지는 그대로인데 배경만 변하는 것을 보세요.',{amount:100,duration:3}],truck:['카메라를 가까이 두면 앞뒤 물체가 엇갈리는 속도가 커집니다.',{distance:3.2,amount:80}],pan:['망원으로 바꾸면 같은 각도도 훨씬 빠르게 느껴집니다.',{focal:85,amount:35}],tilt:['낮은 위치에서 올려다보면 높이가 강조됩니다.',{height:.5,amount:70}],orbit:['범위를 넓혀 배경이 어떻게 바뀌는지 보세요.',{amount:100,duration:6}],pedestal:['방향을 반대로 바꿔 내려가는 느낌과 비교하세요.',{direction:'역방향',height:2.8}],crane:['끝에서 천천히 멈추게 하면 훨씬 여유롭습니다.',{easing:'Ease Out',duration:6}],handheld:['강도를 20%로 낮춰 과하지 않은 현장감을 찾으세요.',{amount:20}],tracking:['카메라를 가까이 두고 배경이 지나가는 속도를 보세요.',{distance:3.2,amount:100}],whippan:['1초 안에 끝내면 장면 전환에 쓸 수 있는 속도가 됩니다.',{duration:.8,amount:100}],pushin:['8초로 늘려 알아차리기 어려울 만큼 느리게 만들어 보세요.',{duration:8,amount:25}],spiral:['반지름을 줄이면 속도감이 커집니다.',{distance:3}],crashzoom:['강도를 끝까지 올려 얼굴에서 멈추게 하세요.',{amount:100,duration:2}],
dof:['F1.4로 열면 앞뒤 물체가 더 흐려집니다.',{aperture:1.4,focal:100}],aperture:['F16으로 조이면 배경까지 선명해집니다.',{aperture:16}],wide:['14mm로 가까이 가면 얼굴이 과장됩니다.',{focal:14,distance:1.9}],tele:['멀리서 200mm로 찍어 배경이 다가오는 느낌을 확인하세요.',{focal:135,distance:15}],
low:['더 낮추고 가까이 가면 위압감이 커집니다.',{height:.1,distance:2.8}],high:['높이를 6m로 올리면 인물보다 배치가 보입니다.',{height:6}],cu:['눈높이보다 낮추면 같은 클로즈업도 인상이 달라집니다.',{height:.5}],
rembrandt:['보조광을 0으로 내려 명암이 얼마나 강해지는지 보세요.',{fill:0}],three:['역광을 끄면 배경과의 분리가 약해집니다.',{back:0}],
easeout:['강도와 길이를 바꿔 급하게 멈추는 느낌과 비교하세요.',{duration:.8}],overshoot:['세부 강도를 100%로 올리면 가벼워지고, 15%면 단정해집니다.',{strength:100}],anticipation:['길이를 줄여 준비 동작이 재빠르게 느껴지는 지점을 찾으세요.',{duration:1}],stagger:['간격을 넓혀 순서가 뚜렷하게 읽히는지 보세요.',{strength:100}],follow:['세부 강도를 올리면 귀가 더 늦게 따라옵니다.',{strength:100}],repeater:['세부 강도를 올리면 선이 늘어납니다.',{strength:100}],boil:['강도를 낮춰 거슬리지 않는 떨림을 찾아보세요.',{amount:30}],wiggle:['흔들림을 크게 올려 긴장감이 과해지는 지점을 확인하세요.',{amount:100,strength:90}],rig:['세부 강도를 올리면 팔이 크게 움직입니다.',{strength:100}]};
GUIDE.push(
['Layer Separation','레이어 분리','움직일 부분마다 그림을 나누는 작업입니다. 팔, 눈, 배경처럼 따로 움직이는 요소는 각각의 레이어로 둡니다.','일러스트레이터에서는 하위 레이어가 아니라 최상위 레이어로 나눠야 애프터 이펙트에서 따로 불러오기 쉽습니다.'],
['Hidden Area','가려진 부분 그리기','앞 요소에 가려진 배경이나 관절 안쪽까지 미리 그려 두는 일입니다.','일러스트를 의뢰할 때 움직일 부분을 먼저 알려야 다시 그리는 일을 막을 수 있습니다.'],
['Keyframe / Graph Editor','키프레임 / 그래프 에디터','키프레임은 특정 시점의 값이고, 그래프 에디터는 그 사이의 속도 변화를 곡선으로 다듬는 화면입니다.','“부드럽게”보다 “빠르게 나와서 천천히 멈춤”처럼 말하면 전달이 정확합니다.'],
['Precomp','프리컴프','여러 레이어를 하나로 묶어 정리하거나 한꺼번에 효과를 적용하는 방식입니다.','반복해서 쓰는 요소를 묶어 두면 한 번만 고쳐도 모두 바뀝니다.'],
['Null / Parenting','널 / 부모 연결','보이지 않는 기준점에 여러 레이어를 연결해 함께 움직이게 합니다.','캐릭터는 손을 팔에, 팔을 몸통에 연결하는 순서로 묶습니다.'],
['Track Matte','트랙 매트','한 레이어의 투명도나 밝기를 이용해 다른 레이어가 보이는 영역을 정합니다.','글자 안에만 영상이 보이는 연출이 대표적입니다.'],
['Animating on Twos','투스','그림 한 장을 두 프레임씩 유지하는 방식입니다. 초당 24프레임이면 그림은 12장입니다.','손그림 느낌이 목적이라면 부드러운 60프레임보다 잘 맞습니다.'],
['Lottie / Alpha Video','로티 / 투명 영상','로티는 벡터 움직임을 데이터로 담는 파일 형식이고, 투명 영상은 배경 없이 다른 화면에 얹을 수 있는 영상입니다.','웹·앱용인지 편집용인지에 따라 납품 형식이 다릅니다. 시작 전에 정하세요.']);
