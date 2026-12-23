'use strict';
// 중요도: 2 = 필수 기본(★★), 1 = 자주 씀(★). 필수는 목록 맨 앞에 모으고 나머지는 자주 쓰는 순서로 둔다.
const CORE={camera:['static','pan','tilt','zoom','dolly','truck','tracking','handheld'],lens:['wide','normal','tele','aperture','dof','shutter'],framing:['ws','full','ms','cu','eye','high','low','ots'],compose:['thirds','center','headroom'],light:['three','softlight','hardlight','backlight','temperature'],color:['neutral','cinematic','warm','cool'],edit:['cut','matchaction','shotreverse','cutaway','jcut','lcut','dissolve','fade'],motion:['easeinout','easeout','overshoot','stagger','trimpath','shapepop','maskreveal','extrude'],type:['reveal','lower','maskup','typewriter'],effects:['blur','grain','chromakey','matte'],sound:['dialogue','bgm','ambience','foley','whoosh','impact','ducking','loudness']};
const LEVEL={};for(const id of BASIC)LEVEL[id]=1;
for(const id of 'orbit crane gimbal followshot dronie slowzoom pushin rack bokeh lens24 lens35 lens50 lens85 mcu ecu insert topdown two pov establish reverse ratio negative lead rembrandt rim goldenhour mono teal jumpcut match montage beatcut crosscut sequence speed hook pip easein morph loop parallax logoreveal callout uicards turntable stack3d explode flowline radialwipe chart kinetic charstagger highlight karaoke counter glitch vignette bloom riser narration roomtone uisound silence soundbridge diegetic micdistance clipping eq lowcut compressor denoise crossfade reverb'.split(' '))LEVEL[id]=1;
for(const lab of LABS){const core=CORE[lab.id],rest=GROUPS[lab.id]||[['더 알아보기',lab.terms.map(t=>t[0])]];for(const id of core)LEVEL[id]=2;
GROUPS[lab.id]=[['필수 기본',core],...rest.map(([n,ids])=>[n,ids.filter(id=>!core.includes(id)).sort((a,b)=>(LEVEL[b]||0)-(LEVEL[a]||0))]).filter(g=>g[1].length)];
const order=GROUPS[lab.id].flatMap(g=>g[1]);lab.terms.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]))}
const LEVEL_NAME=['','자주 씀','필수 기본'];
COURSES.unshift(['처음이라면 여기부터','숏, 앵글, 무빙, 컷까지 가장 많이 쓰는 열 가지입니다.',['ws','ms','cu','eye','high','low','pan','dolly','cut','jcut']]);
{const T=Object.fromEntries(LABS.flatMap(l=>l.terms.map(t=>[t[0],t]))),set=(id,o)=>{for(const [i,x] of Object.entries(o))T[id][i]=x};
set('high',{2:'하이 앵글 (부감)',3:'피사체보다 높은 카메라에서 아래로 내려다봅니다. 현장에서는 부감이라고도 부릅니다.'});
set('low',{2:'로우 앵글 (앙각)',3:'피사체보다 낮은 카메라에서 위로 올려다봅니다. 현장에서는 앙각이라고도 부릅니다.'});
set('topdown',{2:'톱 다운 (직부감)',3:'피사체 바로 위에서 수직으로 내려다봅니다. 부감 가운데 가장 가파른 각도라 직부감이라고 부릅니다.'});
set('pov',{3:'인물의 눈으로 보는 화면입니다. 예시는 맞은편에서 나를 찍고 있는 상대를 바라보는 시점입니다.',6:'First-person POV shot, looking through the character’s eyes at another character who is filming them with a camera on a tripod, own paws visible at the bottom of frame.'});
set('shutter',{3:'한 장을 찍는 동안 센서가 빛을 받는 시간입니다. 1/50초처럼 적고, 숫자가 클수록 짧아서 움직임이 또렷합니다. 시네마 카메라는 같은 값을 셔터 각도로 표시하기도 합니다.',6:'Lateral subject movement with natural motion blur, 1/50 second shutter speed.'});
NOTES.shutter[1]='기준은 초당 프레임 수의 두 배입니다. 24p는 1/50초, 30p는 1/60초에서 시작하세요. 셔터를 바꾸면 밝기도 변하므로 조리개나 ND 필터로 맞춥니다. 60Hz 조명에서 깜빡이면 1/60초나 1/120초로 바꿔 보세요.';
TRY.shutter=['1/1000초로 바꿔 팔과 다리가 얼마나 또렷해지는지 비교하세요.',{shutter:'1/1000'}];TRY.pov=['인물을 하냥이로 바꾸면 하냥이의 눈으로 하댕이를 봅니다.',{cast:'하냥이'}]}
PAIRS.push(['high','low','부감은 내려다봐 작고 약하게, 앙각은 올려다봐 크고 강하게 보입니다.'],['pov','ots','시점 숏에는 보는 사람의 몸이 거의 없고, 오버 더 숄더는 어깨 뒤에서 봅니다.']);
