const LABS=[
{id:'camera',name:'Camera Lab',ko:'카메라 무빙',icon:'◈',sub:'카메라 위치, 회전, 렌즈의 변화가 화면에 미치는 영향을 3D 공간에서 확인하세요.',terms:[
['dolly','Dolly In / Out','달리 인·아웃','카메라를 피사체 방향으로 실제 이동합니다. 초점거리는 일정하고, 앞뒤 물체의 상대 크기와 위치 관계가 달라집니다.','감정에 접근하거나 공간을 새롭게 공개합니다.','인터뷰 중 중요한 순간에 미묘하게 전진합니다.','Slow cinematic dolly in toward the subject, fixed focal length, natural perspective shift.'],
['zoom','Zoom In / Out','줌 인·아웃','카메라 위치를 고정하고 렌즈 초점거리만 바꿉니다. 같은 시점에서 화면이 확대·축소되므로 원근 관계는 유지됩니다.','특정 대상을 강조하거나 정보를 빠르게 좁힙니다.','발표 중 제품의 디테일을 강조할 때 사용합니다.','Slow optical zoom in with a locked camera position and stable perspective.'],
['dollyzoom','Dolly Zoom','달리 줌','카메라 이동과 반대 방향의 줌을 결합합니다. 인물 크기를 유지하면서 배경 원근 관계를 변화시킵니다.','불안, 충격, 공간의 왜곡을 표현합니다.','인물의 심리적 전환이나 반전 순간에 사용합니다.','Dolly in while zooming out, keeping the subject the same size as the background perspective shifts.'],
['truck','Truck','트럭 / 좌우 이동','카메라 자체가 좌우 평행 이동합니다. 가까운 물체가 먼 배경보다 빠르게 이동하는 시차가 나타납니다.','공간의 깊이, 역동성, 새로운 정보를 드러냅니다.','로비를 지나가는 구성원을 따라 이동하는 장면.','Smooth lateral truck movement, clear foreground and background parallax.'],
['pan','Pan','팬','카메라 위치를 고정한 채 수평 방향으로 회전합니다.','시선을 옆으로 옮기거나 넓은 공간을 소개합니다.','행사장 전체를 좌우로 훑습니다.','Smooth horizontal camera pan from a fixed position.'],
['tilt','Tilt','틸트','카메라 위치를 고정한 채 위아래로 회전합니다.','높이와 규모를 강조하거나 피사체를 점차 드러냅니다.','건물 하단에서 상층으로 시선을 이동합니다.','Slow upward tilt from the base of the subject.'],
['orbit','Orbit / Arc','오비트 / 아크','피사체를 중심으로 원호를 따라 카메라가 이동하며 시선이 피사체를 향합니다.','입체감, 몰입, 영웅적 분위기를 만듭니다.','새로운 제품이나 인물을 중심으로 둘러봅니다.','Smooth arc orbit around the subject while maintaining framing.'],
['pedestal','Pedestal','페데스털','카메라의 높이를 수직으로 이동합니다. 틸트와 달리 카메라 위치가 변합니다.','시선의 층위를 바꾸며 공간을 공개합니다.','책상 아래에서 위로 높이를 올리는 장면.','Vertical pedestal movement, camera orientation maintained.'],
['crane','Crane / Jib','크레인 / 지브','카메라가 높이와 거리를 함께 바꾸는 넓은 곡선 이동입니다.','현장 규모와 서사를 장엄하게 표현합니다.','행사장의 인물에서 전체 공간으로 올라갑니다.','Cinematic crane rise revealing the wider environment.'],
['roll','Roll / Dutch Angle','롤 / 더치 앵글','렌즈의 광축을 중심으로 카메라를 회전합니다. 더치 앵글은 기울어진 프레이밍을 말합니다.','불안정함이나 그래픽적 에너지를 줍니다.','실험적인 티저나 긴장 장면에 사용합니다.','Controlled camera roll creating a tilted horizon.'],
['handheld','Handheld','핸드헬드','손으로 촬영하는 듯한 미세한 회전과 위치 변화가 생깁니다.','현장감과 다큐멘터리의 생동감을 전달합니다.','스케치 영상에서 관찰자 시점을 표현합니다.','Subtle handheld camera motion, restrained natural jitter.'],
['tracking','Tracking Shot','트래킹 숏','움직이는 피사체를 따라 카메라가 이동합니다.','피사체의 여정을 강조합니다.','출근하는 구성원과 나란히 움직입니다.','Tracking shot following a walking subject with smooth motion.'],
['whippan','Whip Pan','휩 팬','매우 빠르게 수평 회전하는 팬입니다. 실제 촬영에서는 셔터에 따라 모션 블러가 달라집니다.','빠른 장면 전환 및 역동적 리듬을 만듭니다.','여러 사업장을 속도감 있게 연결합니다.','Fast horizontal whip pan with directional motion blur.']
]},
{id:'lens',name:'Lens Lab',ko:'렌즈·화각·심도',icon:'◎',sub:'초점거리와 조리개, 카메라 거리를 바꾸고 화각, 배경 압축, 초점의 차이를 이해하세요.',terms:[
['wide','Wide Angle','광각 렌즈','짧은 초점거리로 넓은 화각을 담습니다. 같은 프레이밍을 위해 가까이 접근하면 원근 차이가 강조됩니다.','공간을 넓게 보여줍니다.','생산 라인이나 사무실의 규모를 담습니다.','Wide-angle establishing shot with strong spatial depth.'],
['normal','Normal Lens','표준 렌즈','풀프레임 기준 약 50mm 전후의 자연스러운 화각을 주는 렌즈입니다.','시선과 가까운 자연스러움을 줍니다.','일상 인터뷰와 관찰 장면.','Natural perspective with a 50mm full-frame lens.'],
['tele','Telephoto','망원 렌즈','긴 초점거리와 좁은 화각을 사용합니다. 동일 프레이밍을 위해 거리를 늘리면 배경 압축이 강해 보입니다.','배경을 정돈하고 피사체를 분리합니다.','멀리 있는 인물이나 사물의 디테일.','Telephoto portrait, distant viewpoint, compressed-looking background.'],
['dof','Depth of Field','피사계 심도','초점 전후에서 허용할 수 있을 만큼 선명하게 보이는 거리 범위입니다. 조리개, 초점거리, 거리 등이 함께 영향을 줍니다.','중요한 피사체에 시선을 집중시킵니다.','인물 인터뷰에서 산만한 배경을 정리합니다.','Shallow depth of field with sharply focused subject.'],
['rack','Rack Focus','랙 포커스','한 컷 안에서 초점을 서로 다른 거리의 대상 사이로 옮깁니다.','관객의 주의를 다른 정보로 유도합니다.','전경의 장비에서 뒤쪽 엔지니어로 초점을 이동합니다.','Rack focus smoothly from foreground object to background.'],
['aperture','Aperture','조리개','조리개의 개방 정도를 F값으로 표현합니다. 같은 조건에서 낮은 F값은 더 많은 빛과 얕은 심도를 제공합니다.','배경 흐림과 밝기 조절에 활용합니다.','인터뷰 배경과 현장 기록의 선명도를 조정합니다.','Wide aperture with controlled exposure and shallow depth of field.'],
['shutter','Shutter Speed','셔터 스피드','프레임마다 노출되는 시간입니다. 노출 시간이 길면 움직임이 더 흐릿하게 기록됩니다.','부드러운 움직임이나 선명한 액션을 조절합니다.','빠른 공정 장비의 움직임을 촬영합니다.','Motion blur consistent with natural cinematic shutter speed.']
]},
{id:'framing',name:'Framing Lab',ko:'숏 사이즈·앵글',icon:'▣',sub:'동일한 피사체를 다양한 숏과 앵글로 담아 정보량과 감정의 차이를 비교하세요.',terms:[
['ews','Extreme Wide Shot','익스트림 와이드 숏','피사체보다 주변 환경의 규모를 크게 보여주는 원경입니다.','장소와 규모를 소개합니다.','사업장과 도시의 전경.','Extreme wide establishing shot showing the full environment.'],
['ws','Wide / Full Shot','와이드 / 풀 숏','인물의 전신과 주변 공간을 함께 담습니다.','자세와 행동, 공간 관계를 표현합니다.','현장 구성원의 활동.','Full-body wide shot with environmental context.'],
['ms','Medium Shot','미디엄 숏','일반적으로 허리 위를 중심으로 보여주는 숏입니다.','표정과 손동작을 함께 전달합니다.','인터뷰와 진행자 촬영.','Medium shot framed from the waist up.'],
['mcu','Medium Close-up','미디엄 클로즈업','보통 가슴 위를 담는 비교적 가까운 숏입니다.','인물에 집중하면서 자연스러운 맥락을 유지합니다.','CEO 인터뷰.','Medium close-up from the upper chest.'],
['cu','Close-up','클로즈업','얼굴이나 물체의 핵심 디테일을 크게 담습니다.','감정과 중요한 정보를 강조합니다.','구성원의 표정이나 손의 디테일.','Intimate close-up emphasizing facial expression.'],
['ecu','Extreme Close-up','익스트림 클로즈업','눈, 손끝처럼 피사체의 작은 부분을 매우 크게 보여줍니다.','긴장감이나 세부 정보에 집중합니다.','반도체 장비의 정밀한 부분.','Extreme close-up of a specific detail.'],
['low','Low Angle','로우 앵글','피사체보다 낮은 카메라에서 위를 향해 촬영합니다.','웅장함과 힘을 표현할 수 있습니다.','대규모 설비나 인물의 존재감.','Low-angle shot looking upward at the subject.'],
['high','High Angle','하이 앵글','피사체보다 높은 카메라에서 아래를 향해 촬영합니다.','공간 관계를 보여주거나 작게 느껴지게 합니다.','작업 공간을 위에서 관찰합니다.','High-angle shot looking down at the subject.'],
['eye','Eye Level','아이 레벨','카메라 높이를 피사체의 눈높이와 비슷하게 설정합니다.','자연스럽고 동등한 관점입니다.','인터뷰와 대화 장면.','Eye-level shot with a neutral perspective.'],
['bird','Bird’s-eye View','버즈 아이 뷰','높은 위치에서 거의 수직으로 내려다봅니다.','전체 배치와 패턴을 강조합니다.','대규모 행사의 좌석 구성이나 공간.','Overhead bird’s-eye view looking straight down.']
]},
{id:'compose',name:'Composition Lab',ko:'구도·화면비',icon:'▦',sub:'피사체 위치와 화면비를 바꿔 시선, 여백, 균형을 학습하세요.',terms:[
['thirds','Rule of Thirds','삼분할 구도','화면을 가로·세로 3등분해 교차점이나 선을 기준으로 배치합니다.','균형 있는 시선 흐름을 유도합니다.','인터뷰 인물을 한쪽에 놓고 자막 공간을 확보합니다.','Compose using the rule of thirds, natural negative space.'],
['center','Centered Composition','중앙 구도','핵심 피사체를 화면의 가운데에 배치합니다.','집중과 안정감을 만듭니다.','CEO 메시지나 타이틀 장면.','Centered composition with a strong visual focus.'],
['negative','Negative Space','네거티브 스페이스','피사체 주변의 의도적인 빈 공간입니다.','고립감, 여유, 텍스트 공간을 만듭니다.','브랜드 필름의 카피 삽입.','Generous intentional negative space for text.'],
['balance','Visual Balance','시각적 균형','화면 안 크기, 색, 명암 등 시각적 무게를 조절합니다.','시선이 한쪽으로 과도하게 치우치지 않게 합니다.','여러 피사체를 배치하는 장면.','Balanced visual weight across the composition.'],
['lead','Leading Lines','리딩 라인','선이나 형태의 방향을 활용해 시선을 특정 피사체로 이끕니다.','깊이와 집중을 강조합니다.','복도와 건축물 촬영.','Leading lines guiding attention toward the subject.'],
['ratio','Aspect Ratio','화면비','영상 프레임의 가로와 세로 비율입니다.','가로형과 세로형 등 전달 환경에 맞춥니다.','사내 방송 16:9와 숏폼 9:16을 비교합니다.','Compose for the target aspect ratio with safe framing.'],
['headroom','Headroom / Look Room','헤드룸 / 룩룸','인물 머리 위 공간과 시선 방향의 여유 공간을 뜻합니다.','편안한 화면과 자연스러운 시선 방향을 만듭니다.','인터뷰 인물 크롭을 조정합니다.','Maintain comfortable headroom and look room.']
]},
{id:'light',name:'Lighting Lab',ko:'조명·광원',icon:'☀',sub:'같은 3D 세트에서 광원의 방향, 밝기, 명암비와 색온도를 바꿔 보세요.',terms:[
['three','Three-point Lighting','3점 조명','주광, 보조광, 역광을 조합해 피사체의 형태와 배경 분리를 조절합니다.','정돈된 입체감과 자연스러움을 줍니다.','인터뷰 촬영의 기본 세팅.','Three-point lighting with balanced key, fill and rim lights.'],
['highkey','High-key Lighting','하이키 조명','전체 밝기가 높고 어두운 그림자 대비가 적은 조명 스타일입니다.','밝고 친근한 느낌을 줍니다.','교육 콘텐츠와 홍보 영상.','High-key lighting, soft shadows and bright tonal range.'],
['lowkey','Low-key Lighting','로우키 조명','어두운 영역과 명암 대비를 강조하는 스타일입니다.','긴장감과 깊이를 형성합니다.','브랜드 필름의 극적인 도입부.','Low-key lighting with deep shadows and controlled highlights.'],
['rembrandt','Rembrandt Lighting','렘브란트 조명','측면 상단의 광원으로 어두운 쪽 뺨에 작은 삼각형의 빛이 생기는 인물 조명입니다.','고전적 입체감과 무게를 줍니다.','진지한 인물 인터뷰.','Rembrandt-inspired side lighting with a triangular highlight on the cheek.'],
['split','Split Lighting','스플릿 조명','인물의 한쪽을 밝히고 반대쪽을 어둡게 만드는 조명입니다.','대조와 극적인 느낌을 강조합니다.','인터뷰의 테마에 맞춘 극적 표현.','Split lighting with strong side illumination.'],
['rim','Rim / Back Light','림 / 백라이트','피사체 뒤쪽에서 빛을 비춰 윤곽과 배경을 분리합니다.','인물과 배경을 시각적으로 나눕니다.','무대 및 브랜드 필름 인물 장면.','Subtle rim light defining the subject against the background.'],
['temperature','Color Temperature','색온도','광원의 색 성격을 켈빈(K)으로 나타냅니다. 낮은 색온도는 따뜻한 백색, 높은 색온도는 차가운 백색을 가집니다.','장면의 따뜻함과 차가움을 조절합니다.','광원과 카메라 화이트밸런스를 맞춥니다.','Controlled warm and cool lighting with intentional white balance.']
]},
{id:'color',name:'Color Lab',ko:'색감·컬러 그레이딩',icon:'◐',sub:'기본 장면이나 직접 연 사진·영상으로 컬러의 변화를 비교하세요.',terms:[
['neutral','Color Correction','컬러 커렉션','노출과 색 균형을 보정해 장면을 자연스럽고 일관되게 만듭니다.','기술적 균일성을 확보합니다.','여러 카메라의 영상 톤을 맞춥니다.','Natural color correction, balanced exposure and white balance.'],
['cinematic','Color Grading','컬러 그레이딩','색과 대비, 톤의 관계를 창의적으로 조절해 의도한 분위기를 만듭니다.','작품에 일관된 정서를 부여합니다.','브랜드 필름 전체 톤 설계.','Subtle cinematic color grade, controlled contrast and natural skin tones.'],
['teal','Teal & Orange','틸 앤 오렌지','청록 계열과 따뜻한 주황 계열의 대비를 사용하는 색 스타일입니다.','피사체와 배경의 색 대비를 높입니다.','현대적이고 극적인 룩.','Teal shadows and natural warm highlights, restrained cinematic look.'],
['bleach','Bleach Bypass','블리치 바이패스','필름 처리 방식에서 유래한 채도 감소 및 높은 대비의 룩입니다.','거칠고 건조한 분위기를 만듭니다.','강한 산업적 분위기의 콘텐츠.','Desaturated bleach-bypass-inspired grade with strong contrast.'],
['mono','Monochrome','모노크롬','단색의 명암 또는 흑백을 중심으로 구성합니다.','형태와 질감에 집중시킵니다.','회고, 기록, 감성적인 영상.','Black-and-white monochrome grade, expressive tonal contrast.'],
['warm','Warm Tone','웜 톤','노란색·주황색 계열의 색감을 강조합니다.','친근함과 온기를 줍니다.','사람 중심 캠페인.','Warm amber color palette, gentle highlights.'],
['cool','Cool Tone','쿨 톤','푸른색·청록색 계열의 색감을 강조합니다.','차분함과 기술적 인상을 줍니다.','기술·미래 콘셉트 영상.','Cool blue color palette, crisp technical mood.'],
['lowfi','Lo-fi / Film Look','로파이 / 필름 룩','현대적인 깨끗한 영상과 달리 입자, 색 바램 등 의도적인 질감을 사용합니다.','기억과 감성의 질감을 줍니다.','레트로 스타일 오프닝.','Analog-inspired film grain with soft contrast and subdued color.']
]},
{id:'edit',name:'Editing Lab',ko:'편집·전환',icon:'✂',sub:'두 프레이밍을 연결해 컷, 디졸브, 와이프, 마스크 전환을 직접 재생하세요.',terms:[
['cut','Cut','컷','한 숏에서 다른 숏으로 즉시 전환합니다.','명확한 리듬과 정보 전달.','인터뷰와 B-roll 연결.','Clean hard cut from a wide shot to a close-up.'],
['dissolve','Cross Dissolve','크로스 디졸브','앞 장면이 사라지면서 다음 장면이 겹쳐 점차 나타납니다.','시간 흐름과 부드러운 연결.','회고 영상의 장면 사이.','Slow cross dissolve between two shots.'],
['fade','Fade to Black','페이드 투 블랙','영상이 점점 검게 변한 뒤 다음 숏이 나타납니다.','장면의 종료와 장 구분.','챕터 전환이나 엔딩.','Fade to black before revealing the next scene.'],
['wipe','Wipe','와이프','경계가 이동하며 다음 장면을 드러냅니다.','그래픽적이고 명확한 전환.','정보 영상의 챕터 전환.','Smooth wipe transition revealing the next shot.'],
['mask','Mask Transition','마스크 트랜지션','마스크 경계를 애니메이션해 다음 장면을 드러냅니다.','형태나 사물을 활용한 연결.','로고 또는 원형 그래픽 전환.','Circular mask reveal transitioning to the next shot.'],
['slide','Slide Transition','슬라이드 전환','두 화면을 밀고 당기며 공간이 이어지는 듯 연결합니다.','정보 흐름과 방향성을 부여합니다.','모션그래픽 인포그래픽.','Horizontal slide transition with coordinated motion.'],
['match','Graphic Match Cut','그래픽 매치 컷','형태, 구도, 색 등이 비슷한 두 숏을 연결합니다. 예제는 달과 렌즈의 원형을 같은 위치·크기로 맞췄습니다.','서로 다른 대상이 연결되는 인상을 줍니다.','웨이퍼 원형에서 지구 원형으로 연결.','Graphic match cut aligned by shape and screen position.'],
['speed','Speed Ramping','스피드 램핑','한 숏 안에서 재생 속도를 점진적으로 변화시킵니다.','강조와 속도감, 리듬 변화.','행사 스케치의 하이라이트.','Smooth speed ramp from slow motion into fast motion.']
]},
{id:'motion',name:'Motion Lab',ko:'모션그래픽·애니메이션',icon:'◬',sub:'타이밍, 이징, 가속과 감속, 물리적인 움직임의 인상을 그래픽으로 실험하세요.',terms:[
['linear','Linear','리니어','시간에 따라 일정한 속도로 값이 변화합니다.','기계적이고 일정한 움직임.','진행률 표시 및 일정한 카메라 이동.','Linear animation with constant speed.'],
['easein','Ease In','이지 인','시작은 느리고 점차 가속합니다.','출발하는 힘과 기대감을 줍니다.','타이틀이 화면 밖으로 빠져나갈 때.','Ease-in animation accelerating from rest.'],
['easeout','Ease Out','이지 아웃','처음 빠르게 움직이고 끝에서 감속합니다.','자연스럽게 정착하는 느낌.','텍스트를 빠르게 보여주고 멈춥니다.','Ease-out animation decelerating smoothly into position.'],
['easeinout','Ease In-Out','이지 인아웃','시작과 끝이 부드럽고 중간에서 빠릅니다.','매끄러운 연결과 정돈된 느낌.','기업 인포그래픽의 오브제 전환.','Smooth ease-in-out motion with gentle acceleration and deceleration.'],
['overshoot','Overshoot','오버슈트','목표 위치를 지나쳤다가 다시 돌아옵니다.','탄성과 에너지를 표현합니다.','타이틀이 통통 튀며 정착.','Subtle overshoot followed by settling.'],
['bounce','Bounce','바운스','충돌이나 반동처럼 반복적으로 튕기며 감쇠합니다.','경쾌함과 물리적인 반동을 줍니다.','캐릭터와 패널 등장 효과.','Damped bounce animation with diminishing rebounds.'],
['anticipation','Anticipation','앤티시페이션','주 동작 전에 반대 방향의 작은 준비 동작을 넣습니다.','관객이 움직임을 예상하도록 돕습니다.','로고나 도형의 점프 전 준비 동작.','Anticipation followed by a decisive primary movement.'],
['squash','Squash & Stretch','스쿼시 앤 스트레치','움직임과 충돌에 맞춰 물체를 눌렀다 늘리며 부피감을 표현합니다.','탄력과 캐릭터성을 강화합니다.','공의 낙하와 튕김.','Squash and stretch with believable volume preservation.'],
['parallax','Parallax','패럴랙스','앞뒤 레이어가 서로 다른 비율로 이동해 깊이를 표현합니다.','2D 장면에서도 공간감을 줍니다.','종이 콜라주나 일러스트의 2.5D 움직임.','Layered parallax with foreground moving faster than background.']
]},
{id:'type',name:'Typography Lab',ko:'타이포그래피',icon:'Aa',sub:'영상 속 텍스트를 키네틱 타이포, 리빌, 트래킹 등으로 애니메이션하고 비교하세요.',terms:[
['reveal','Text Reveal','텍스트 리빌','마스크나 이동을 사용해 텍스트를 점진적으로 드러냅니다.','명확한 등장과 시선 집중.','행사 타이틀 등장.','Clean animated text reveal using a directional mask.'],
['kinetic','Kinetic Typography','키네틱 타이포그래피','글자를 움직임, 크기, 리듬으로 디자인해 의미와 감정을 전달합니다.','메시지의 에너지를 강화합니다.','행사 오프닝 및 브랜드 슬로건.','Kinetic typography synchronized to the visual rhythm.'],
['trackingtype','Tracking','트래킹 / 자간','글자 사이 간격을 전체적으로 조절합니다.','공간감, 긴장, 정돈된 느낌.','메인 타이틀의 자간 애니메이션.','Animate letter spacing from expanded to compact tracking.'],
['scramble','Text Scramble','텍스트 스크램블','일시적으로 임의 문자가 나타나다가 목표 단어로 정착합니다.','디지털·기술적 느낌을 줍니다.','테크 뉴스 오프닝.','Text scramble resolving into a clean final title.'],
['lower','Lower Third','로어 서드','화면 하단 영역에 이름, 직책 등 정보를 배치하는 그래픽입니다.','인물 정보를 자연스럽게 전달합니다.','인터뷰 이름과 소속 자막.','Clean lower-third name title with subtle entrance animation.']
]},
{id:'effects',name:'Effects Lab',ko:'시각효과·합성',icon:'✧',sub:'기본 장면이나 직접 연 영상에 합성과 후반 효과를 적용하고 강도를 조절하세요.',terms:[
['blur','Gaussian Blur','가우시안 블러','주변 픽셀을 가중 평균해 이미지를 부드럽게 흐리게 만듭니다.','부드러운 배경이나 빈 공간을 만듭니다.','자막 뒤 배경을 정돈합니다.','Subtle gaussian blur applied to background elements.'],
['bloom','Bloom','블룸','강한 밝기 주변에 퍼지는 빛을 재현하는 효과입니다.','몽환적인 빛과 부드러움을 줍니다.','브랜드 필름의 역광 및 하이라이트.','Restrained highlight bloom with soft glowing edges.'],
['vignette','Vignette','비네팅','화면 가장자리를 중심보다 어둡게 하거나 색을 바꾸는 효과입니다.','시선을 화면 중앙으로 유도합니다.','인물 인터뷰의 미묘한 집중.','Subtle vignette focusing attention toward the subject.'],
['glitch','Glitch','글리치','디지털 오류처럼 화면 일부를 어긋나거나 분리합니다.','불안정, 기술적 에너지를 표현합니다.','테크 오프닝의 짧은 포인트.','Brief controlled digital glitch with horizontal displacement.'],
['chroma','Chromatic Aberration','색수차 효과','색 채널 간 미세한 위치 어긋남을 표현합니다.','광학적 질감이나 디지털 왜곡을 줍니다.','실험적인 모션그래픽과 전환.','Subtle RGB channel separation along edges.'],
['grain','Film Grain','필름 그레인','필름의 입자감을 디지털로 재현합니다.','부드러운 아날로그 질감을 줍니다.','감성적인 회고 영상.','Fine analog film grain, restrained texture.'],
['matte','Mask / Matte','마스크 / 매트','형태나 밝기·알파 채널로 레이어의 가시 영역을 제어합니다.','여러 장면을 의도적으로 합성합니다.','원형으로 영상 일부를 드러냅니다.','Animate a soft circular matte revealing an underlying image.']
]},
{id:'sound',name:'Sound Lab',ko:'사운드 디자인',icon:'♫',sub:'합성한 교육용 음원을 직접 듣고 시각적 리듬과 소리의 역할을 비교하세요.',terms:[
['whoosh','Whoosh','후시 / 우시','공기를 가르는 느낌의 짧은 소리입니다.','움직임과 전환의 속도감을 강화합니다.','타이틀이나 컷 전환.','A short airy whoosh synchronized with the transition.'],
['riser','Riser','라이저','음고나 강도가 점차 증가하는 소리입니다.','다음 장면에 대한 기대감을 쌓습니다.','행사 오프닝의 로고 전.','A gradual rising sound leading to a reveal.'],
['impact','Impact','임팩트','짧고 강한 타격 또는 저음의 소리입니다.','핵심 메시지와 전환을 강조합니다.','타이틀의 등장 순간.','Deep restrained impact synchronized with the main title.'],
['stinger','Stinger','스팅어','짧은 음악 또는 음향 패턴으로 전환이나 구분을 표현합니다.','브랜드 인지와 챕터를 구분합니다.','뉴스 영상 코너의 전환.','A short clean sonic stinger for a section transition.'],
['ambience','Ambience','앰비언스','장소의 지속적인 배경 소리입니다.','공간의 현실감과 연속성을 형성합니다.','공장, 로비, 행사장 배경음.','Subtle ambient sound supporting the scene.']
]}
];
const GUIDE=[
['Pre-production','프리 프로덕션','촬영 전 준비 단계. 목적, 타깃, 메시지, 콘셉트, 예산, 일정, 로케이션과 제작 범위를 확정합니다.','기획 의도를 먼저 공유하고, 산출물과 검토 일정을 합의하세요.'],
['Treatment','트리트먼트','영상 전체의 콘셉트, 이야기 흐름, 톤, 연출 방향을 설명하는 제작 문서입니다.','스타일 프레임, 참고 영상, 핵심 메시지가 일관되는지 확인하세요.'],
['Storyboard','스토리보드 / 콘티','숏의 화면 구성과 장면 순서를 그림이나 이미지로 정리한 문서입니다.','숏 사이즈, 카메라 무빙, 타이틀 등 실제 연출 정보를 기입하세요.'],
['Style Frame','스타일 프레임','완성 영상의 미술, 타이포그래피, 색감과 구도를 보여주는 대표 정지 이미지입니다.','여러 스타일의 후보를 비교하고 전체 톤을 확정하세요.'],
['Animatic','애니매틱','콘티에 시간, 임시 움직임과 음향을 적용해 편집 리듬을 확인하는 영상입니다.','고비용 본 제작 전에 흐름과 러닝타임을 확인하세요.'],
['Previsualization','프리비즈','촬영 또는 CGI 이전에 공간, 화면, 카메라와 동선을 사전 시각화합니다.','복잡한 카메라 무빙과 전환의 구현 가능성을 검토하세요.'],
['B-roll','B-roll','메인 인터뷰나 이야기의 내용을 보완하는 보조 숏입니다.','인터뷰 내용에 대응하는 장소, 행동, 디테일을 미리 정리하세요.'],
['Rough Cut','러프 컷','본 편집 초기 단계로 주요 장면과 구조, 러닝타임을 확인합니다.','색이나 그래픽의 미완성 상태보다 구조와 메시지를 먼저 검토하세요.'],
['Fine Cut / Picture Lock','파인 컷 / 픽처 락','세부 편집을 정리하고 숏 순서와 타이밍을 확정하는 과정입니다.','후반 작업 전 변경 가능 범위와 승인자를 확정하세요.'],
['Master','마스터본','최종 승인된 영상으로 색보정, 사운드, 타이틀 등 합의된 요소가 모두 포함됩니다.','해상도, 코덱, 오디오 채널 및 자막 형식을 확인하세요.'],
['Clean Version','클린본','일반적으로 자막이나 그래픽 등의 일부 요소를 제거한 납품본입니다. 정확한 범위는 계약에 따라 다릅니다.','어떤 자막·타이틀·로고가 제거되는지 사전에 합의하세요.'],
['Assets / Project Files','에셋 / 프로젝트 파일','원본 소스, 그래픽 요소, 오디오 및 편집 프로젝트 등의 제작 자료입니다.','납품 범위와 라이선스, 재사용 권한을 계약에서 확인하세요.'],
['Codec / Container','코덱 / 컨테이너','코덱은 영상 압축 방식, 컨테이너는 영상과 오디오 등을 묶는 파일 형식입니다.','예: H.264 코덱을 MP4 컨테이너에 담을 수 있습니다.'],
['Frame Rate','프레임레이트','초당 표시되는 프레임 수입니다. 촬영과 재생 프레임레이트 차이로 슬로모션 등을 만들 수 있습니다.','촬영, 마스터, 방송 규격을 통일하세요.'],
['Resolution','해상도','프레임의 픽셀 가로·세로 크기입니다. 예: 1920×1080, 3840×2160.','최종 상영 장치와 배포 포맷 기준으로 정하세요.']
];

// Additional, independently authored practice cards following the full range
// of standard film techniques. Existing GBS LAB lessons remain available.
(()=>{
 const lab=id=>LABS.find(l=>l.id===id);
 const add=(id,rows)=>lab(id).terms.push(...rows);
 add('camera',[
 ['static','Static Shot','고정 숏','프레임과 카메라 위치를 유지하는 기본 숏.','인물의 몸짓이나 화면 내부 변화에 집중합니다.','인터뷰, 관찰 장면, 풍경.','Locked-off camera, stationary composition.'],
 ['dollyout','Dolly Out','달리 아웃','카메라가 실제 공간에서 피사체로부터 뒤로 이동합니다.','주변 환경과 관계를 드러냅니다.','인물에서 행사장 전경으로.','Physical dolly backward with widening composition.'],
 ['zoomout','Zoom Out','줌 아웃','이동 없이 렌즈의 초점거리를 줄입니다.','관찰 위치를 유지하면서 넓은 상황을 드러냅니다.','디테일에서 전체로.','Optical zoom out from a fixed camera.'],
 ['pushin','Push In','푸시 인','피사체를 향해 짧고 완만하게 전진합니다.','감정 또는 정보의 중요도를 강조합니다.','결심하는 표정, 제품 강조.','Slow subtle push in with gradual acceleration.'],
 ['pullout','Pull Out','풀 아웃','피사체를 두고 부드럽게 뒤로 멀어집니다.','여운과 공간의 맥락을 전달합니다.','엔딩, 인물의 고립.','Gentle pull back, final wide framing.']
 ]);
 add('framing',[
 ['dutch','Dutch Angle','더치 앵글','카메라의 광축을 중심으로 수평선을 기울인 상태로 촬영합니다.','불균형과 긴장감을 만듭니다.','불안하거나 역동적인 장면.','A deliberately tilted horizon.'],
 ['worm','Worm’s-eye View','웜즈 아이 뷰','지면에서 위를 향해 과감하게 올려다봅니다.','높이와 원근의 과장을 느끼게 합니다.','대형 건물과 인물의 위엄.','Extreme upward view from near ground level.'],
 ['ots','Over the Shoulder','오버 더 숄더','앞 인물의 어깨를 프레임 일부에 둔 채 상대방을 담습니다.','대화 상대의 관계와 공간을 유지합니다.','대화 장면 전환.','Frame the nearer shoulder in the foreground and the other speaker in focus.'],
 ['pov','Point of View','시점 숏 (POV)','인물의 눈높이와 시선 위치에서 장면을 보여줍니다.','관객이 인물의 관찰 경험을 공유합니다.','발견과 반응 장면.','First-person viewpoint facing the other subject.'],
 ['topdown','Top Down','톱 다운','카메라를 피사체 위에 수직으로 두고 아래를 봅니다.','동선과 배치를 평면적 패턴으로 읽습니다.','제품 정물, 회의장 배치.','Straight-down overhead framing.'],
 ['ground','Ground Level','그라운드 레벨','바닥 높이에서 수평에 가깝게 바라봅니다.','발걸음과 바닥 질감이 커집니다.','이동 동작, 현장 스케치.','Lens at floor height, looking horizontally.'],
 ['cowboy','Cowboy Shot','카우보이 숏','허벅지 중간부터 머리까지 담습니다.','자세와 손의 행동을 함께 보여줍니다.','진행자, 인물 소개.','Frame from mid-thigh to above the head.'],
 ['full','Full Shot','풀 숏','머리부터 발끝까지 인물 전체를 담습니다.','움직임과 자세를 분명히 전달합니다.','워크스루, 동작 설명.','Frame the subject head-to-toe.'],
 ['establish','Establishing Shot','설정 숏','행동 전 장소를 먼저 보여주는 넓은 화면.','장면의 위치와 규모를 알려줍니다.','사업장이나 행사장 소개.','Wide establishing frame with the surroundings clearly visible.'],
 ['two','Two Shot','투 숏','두 사람을 하나의 프레임 안에 담습니다.','인물 사이 거리와 관계가 읽힙니다.','대화, 공동 작업.','Frame two subjects together in a balanced composition.']
 ]);
 const lenses=[[14,'초광각','극적인 원근과 넓은 공간'],[24,'광각','환경과 인물의 관계'],[35,'준광각','공간감을 살린 일상적 화면'],[50,'표준','과장되지 않은 관찰'],[85,'인물용 망원','가까운 표정과 배경 분리'],[135,'망원','멀리 떨어진 피사체와 배경 관계'],[200,'장망원','좁은 시야와 먼 대상 집중']];
 add('lens',lenses.map(([mm,k,e])=>['lens'+mm,mm+'mm',mm+'mm · '+k,'초점거리 '+mm+'mm 렌즈를 동일 센서·거리 기준으로 비교합니다.',e+'를 느낄 수 있습니다.','렌즈의 화각이 장면에 주는 영향을 비교할 때.',mm+'mm focal length; use the selected sensor and camera distance.']));
 add('light',[
 ['butterfly','Butterfly Lighting','버터플라이 조명','정면 위에서 비추어 코 아래 작은 삼각형 그림자를 만듭니다.','정돈된 대칭과 또렷한 얼굴.','인물 소개, 패션 영상.','Elevated frontal key light with a balanced symmetrical shadow.'],
 ['looplight','Loop Lighting','루프 조명','정면에서 약간 옆으로 광원을 옮겨 코 옆에 짧은 그림자를 만듭니다.','입체적이면서 자연스러운 밝기.','인터뷰와 일반 인물 촬영.','Slightly elevated off-axis key light, soft loop-shaped nose shadow.'],
 ['softlight','Soft Lighting','소프트 조명','피사체에서 본 광원의 면적을 크게 합니다.','그림자 가장자리가 부드럽습니다.','인물 인터뷰, 제품 소개.','Large diffuse soft source, gentle shadow transitions.'],
 ['hardlight','Hard Lighting','하드 조명','작은 광원을 사용해 선명한 그림자를 만듭니다.','질감과 긴장감을 강조합니다.','산업 장면, 극적 연출.','A compact hard light source with crisp contrast.'],
 ['backlight','Backlighting','역광','주광원을 인물 뒤쪽에 두고 촬영합니다.','윤곽과 배경이 분리되거나 후광이 생깁니다.','도입부 인물 등장.','Strong backlight from behind the subject.'],
 ['silhouette','Silhouette','실루엣','배경을 밝히고 피사체 전면에 빛을 거의 주지 않습니다.','인물의 윤곽과 움직임에 집중합니다.','정체를 늦게 공개하는 장면.','Dark subject silhouette against a luminous background.'],
 ['chiaroscuro','Chiaroscuro','키아로스쿠로','밝은 영역과 깊은 어둠을 극적으로 대비합니다.','회화적인 명암과 서사적 긴장.','극적인 인물과 오브제.','Strong directional key with deep controlled shadows.'],
 ['goldenhour','Golden Hour','골든 아워','낮은 각도의 따뜻한 햇빛을 재현합니다.','온기와 긴 그림자로 여유를 전달합니다.','감성적인 엔딩, 자연 장면.','Low warm-angle sunlight with amber highlights.'],
 ['moonlight','Moonlight','달빛','차가운 약한 빛으로 야간의 분위기를 재현합니다.','고요하고 서늘한 느낌.','밤의 공간, 정적 장면.','Cool low-intensity moonlit ambience.'],
 ['neon','Neon Lighting','네온 조명','색을 가진 주광과 보조광을 조합합니다.','서로 다른 색이 인물과 공간을 나눕니다.','도시 야경, 뮤직비디오.','Contrasting magenta and cyan light sources.'],
 ['practical','Practical Lighting','프랙티컬 조명','프레임 안에 보이는 전등 따위가 빛의 이유가 됩니다.','자연스러운 공간 분위기.','실내 다큐멘터리, 일상 장면.','Warm motivated lighting from a visible practical lamp.']
 ]);
 add('camera',[
 ['crashzoom','Crash Zoom','크래시 줌','카메라는 그대로 두고 초점거리를 순식간에 바꿉니다. 스냅 줌이라고도 합니다.','놀람, 유머, 강한 강조를 만듭니다.','예능형 리액션, 제품 특징을 짧게 강조할 때.','Sudden crash zoom into the subject from a locked camera position, then hold.'],
 ['leading','Leading Shot','리딩 숏','앞으로 걸어오는 인물 앞에서 카메라가 같은 속도로 물러납니다.','표정과 이동을 함께 보여줘 인물에 동행하는 느낌을 줍니다.','진행자가 걸으며 말하는 장면, 현장 투어.','The camera moves backward in front of the subject as they walk forward, keeping a constant distance.'],
 ['spiral','Spiral / Helix','스파이럴','피사체 주위를 돌면서 동시에 높이를 올립니다.','한 대상에서 공간 전체로 시야를 확장합니다.','드론으로 찍는 건물·행사장 엔딩.','Rising spiral around the subject, keeping it centered as the surroundings are revealed.']
 ]);
 add('edit',[
 ['jumpcut','Jump Cut','점프 컷','비슷한 구도의 한 숏에서 중간 시간을 잘라 내 툭툭 끊기듯 연결합니다.','속도감을 높이고 시간의 압축을 드러냅니다.','인터뷰의 군더더기를 줄이거나 준비 과정을 빠르게 보여줄 때.','Jump cuts within the same framing, skipping forward in time.'],
 ['jcut','J-cut','J컷','다음 장면의 소리가 먼저 들리고 화면이 뒤따라 바뀝니다.','다음 장면을 궁금하게 하고 연결을 부드럽게 만듭니다.','다음 인터뷰이의 목소리를 먼저 들려줄 때.','J-cut: the next scene\'s audio begins before its picture appears.'],
 ['lcut','L-cut','L컷','화면은 다음 장면으로 바뀌었지만 이전 장면의 소리가 이어집니다.','말의 여운을 남기고 내용을 다른 화면으로 보충합니다.','인터뷰 음성 위에 현장 B-roll을 얹을 때.','L-cut: the previous scene\'s audio continues over the next picture.']
 ]);
 add('motion',[
 ['stagger','Stagger / Offset','스태거 / 시차 등장','여러 요소가 조금씩 시간 차를 두고 같은 움직임을 합니다.','순서와 리듬을 만들고 시선을 차례로 이끕니다.','목록, 아이콘, 조직도의 순차 등장.','Staggered entrance of multiple elements with a short offset between each.'],
 ['morph','Shape Morph','모핑','하나의 도형이 끊기지 않고 다른 도형으로 변합니다.','두 개념이 이어져 있다는 인상을 줍니다.','아이콘 전환, 로고 애니메이션.','Seamless shape morph from a square into a circle.'],
 ['trimpath','Trim Path / Line Draw','트림 패스 / 선 그리기','선의 보이는 구간을 조절해 선이 그려지는 듯 표현합니다.','과정과 연결, 흐름을 보여줍니다.','로고 드로잉, 경로와 그래프 표현.','Line-draw animation revealing the stroke progressively along its path.']
 ]);
 add('type',[
 ['typewriter','Typewriter','타자기 효과','글자가 한 자씩 입력되듯 나타납니다.','읽는 속도를 통제하고 다음 글자를 기다리게 합니다.','검색창 연출, 날짜와 장소 자막.','Typewriter text appearing one character at a time with a blinking cursor.']
 ]);
})();
