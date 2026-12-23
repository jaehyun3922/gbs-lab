'use strict';
// Local, deterministic prompt construction; camera endpoints come from the
// same projection settings as the simulator. No model/API requests.
const FramePrompt = (() => {
 const n = (x,d=1) => Number(Number(x).toFixed(d)).toString();
 const change=(a,b,unit='')=>Math.abs(a-b)<.005?n(a)+unit:n(a)+unit+' to '+n(b)+unit;
 const intensity=a=>a===0?'no':a<30?'subtle':a<70?'moderate':'strong';
 const styles={
 natural:'Natural cinematic realism, believable skin and texture, realistic shadows.',
 indie:'A24 indie film still, natural cinematic color grading, soft muted palette, low saturation, atmospheric lighting, subtle film grain, shot on 35mm film, realistic shadows. Preserve the specified lens focal length.',
 documentary:'Observational documentary feel, authentic texture, restrained natural lighting.',
 commercial:'Polished brand-film lighting, clean composition and controlled highlights.',
 noir:'Moody noir-inspired shadows and directional light.'
 };
 const range=(a,b)=>change(a,b,' m');
 const angle=(a,b)=>change(a*180/Math.PI,b*180/Math.PI,'°');
 function generate({id,term,v,start,end,form={}}){
 const k=term[0], name=term[1], ratio=v.ratio||form.ratio||'16:9', duration=v.duration??4;
 const subject=form.subject?.trim(), action=form.action?.trim(), location=form.location?.trim();
 const short=form.detail!=='full', i2v=form.mode==='i2v', rev=v.direction==='역방향', a=v.amount??65;
 const prompt=[], summary=[];
 prompt.push(i2v?'Animate the supplied reference image as the first frame, preserving the original identity, wardrobe and scene layout.':'Create a '+n(duration)+'-second video.');
 if(i2v)prompt.push('Duration: '+n(duration)+' seconds.');
 prompt.push('Aspect ratio: '+ratio+'.');
 if(subject)prompt.push('Subject: '+subject+'.');
 if(action)prompt.push('Action: '+action+'.');
 const place={'스튜디오':'a clean photo studio with a seamless grey backdrop','실내':'a warm wood-panelled cafe interior with pendant lights and depth behind the subject','야외 낮':'a paved city street lined with trees in daylight','야외 밤':'a city street at night with warm string lights in the background'}[v.env]||'';
 const blocking=['pov','revealshot','slider','through'].includes(k)?'':{'나란히':'Two characters stand side by side facing the camera.','마주보기':'Two characters stand facing each other in profile.','앞뒤로':'One character stands in the foreground and a second stands several steps behind.','어깨 너머':'Two characters face each other; the nearer one is seen from behind at the edge of frame.'}[v.cast]||'';
 if(location||(!i2v&&place))prompt.push('Setting: '+(location||place)+'.');
 if(!i2v&&blocking)prompt.push(blocking);
 if(i2v&&!action)prompt.push('Use restrained, plausible subject motion.');
 if(!i2v&&!subject&&!action&&!location&&!blocking)prompt.push(form.cast==='제품'?'Show a single product in a refined studio environment.':place?'Show a single subject.':'Show a subject in a coherent environment.');
 if(['camera','lens','framing'].includes(id)&&start&&end){
 const s=start,e=end;
 const f=change(s.f,e.f,' mm'), distance=range(Math.hypot(s.e[0]-s.ax,s.e[2]-s.az),Math.hypot(e.e[0]-e.ax,e.e[2]-e.az));
 const h=range(s.e[1],e.e[1]);
 if(!short)prompt.push((v.sensor||'Full Frame')+' sensor; lens focal length: '+f+'; horizontal subject distance: '+distance+'; camera height: '+h+'.');
 summary.push('렌즈 '+f,'수평 거리 '+distance,'높이 '+h);
 if(id==='camera'){
 const dir={
 crashzoom:rev?'Crash zoom out abruptly from a fixed position, then hold.':'Crash zoom in abruptly toward the subject from a fixed position, then hold.',
 leading:'Move the camera backward in front of the subject as they walk forward, keeping a constant distance.',
 spiral:rev?'Spiral down around the subject toward the left, keeping it centered.':'Spiral up around the subject toward the right, keeping it centered as the surroundings are revealed.',
 static:'Lock the camera on a stable support; no camera motion.',
 dollyout:rev?'Dolly toward the subject, tightening framing.':'Dolly backward, revealing the scene with parallax.',
 pushin:rev?'Gently pull away from the subject.':'Gently push toward the subject, gradually increasing emphasis.',
 pullout:rev?'Gently push toward the subject.':'Gently pull away, revealing the context.',
 zoomout:rev?'Optically zoom in from a fixed position.':'Optically zoom out from a fixed position.',
 dolly:rev?'Dolly backward away from the subject, ending with wider framing.':'Dolly forward toward the subject, ending with tighter framing.',
 zoom:rev?'Optically zoom out to wider framing without translating the camera.':'Optically zoom in to tighter framing without translating the camera.',
 dollyzoom:rev?'Dolly backward while increasing focal length, maintaining nearly constant subject size as the background perspective changes.':'Dolly forward while decreasing focal length, maintaining nearly constant subject size as the background perspective changes.',
 truck:rev?'Truck to the left along a straight lateral path.':'Truck to the right along a straight lateral path.',
 pan:rev?'Pan right from a fixed camera position.':'Pan left from a fixed camera position.',
 whippan:rev?'Whip pan right with directional motion blur.':'Whip pan left with directional motion blur.',
 tilt:rev?'Tilt downward from a fixed camera position.':'Tilt upward from a fixed camera position.',
 orbit:rev?'Arc toward the left around the subject, keeping the camera aimed inward.':'Arc toward the right around the subject, keeping the camera aimed inward.',
 pedestal:rev?'Lower camera vertically while maintaining its orientation.':'Raise camera vertically while maintaining its orientation.',
 crane:rev?'Descend and travel inward toward the subject.':'Rise and travel backward, revealing the surrounding space.',
 roll:rev?'Roll the camera counterclockwise about its optical axis.':'Roll the camera clockwise about its optical axis.',
 handheld:'Introduce restrained natural handheld translation and rotational sway.',
 tracking:'Track alongside the moving subject at matched speed, maintaining relative framing.'
 };
 const sameZoom=['zoom','zoomout'].includes(k)&&Math.abs(s.f-e.f)<.005;
 prompt.push(a===0||sameZoom?'Keep the camera and framing still.':(dir[k]||(rev?'Play this move in reverse. ':'')+term[6]));
 if(short&&a>0&&!sameZoom&&!['static','handheld','crashzoom'].includes(k))prompt.push({'일정':'Constant, steady speed.','Ease In':'Start slowly and accelerate.','Ease Out':'Decelerate gently to a stop.','Ease In-Out':'Ease smoothly in and out.'}[v.easing]||'');
 if(!short&&a>0&&!sameZoom&&k!=='static'){
 if(k==='pan'||k==='whippan')prompt.push('Horizontal rotation: '+n((k==='pan'?62:100)*a/100)+' degrees.');
 if(k==='tilt')prompt.push('Vertical rotation: '+n(42*a/100)+' degrees.');
 if(k==='orbit')prompt.push('Arc extent: '+n(75*a/100)+' degrees.');
 if(k==='roll')prompt.push('Camera roll: '+angle(s.roll,e.roll)+'.');
 if(k==='truck'||k==='tracking')prompt.push('Lateral travel: '+range(s.e[0],e.e[0])+'.');
 if(k==='handheld')prompt.push('Use '+intensity(a)+' handheld sway.');
 prompt.push('Execute the movement over '+n(duration)+' seconds with '+({'일정':'constant speed','Ease In':'gradual acceleration','Ease Out':'gradual deceleration','Ease In-Out':'smooth acceleration and deceleration'}[v.easing]||'continuous motion')+', beginning at the initial framing and reaching the final framing at the end.');
 }
 summary.push('이동 강도 '+a+'%'+((k==='tracking'||k==='handheld')?'':' · '+v.direction));
 }else if(id==='lens'){
 if(short&&!['rack','shutter'].includes(k))prompt.push(term[6]);
 if(!short)prompt.push('Aperture f/'+n(v.aperture)+', focus distance '+range(s.focus,e.focus)+(k==='shutter'?', shutter speed '+v.shutter+' second':'')+'.');
 if(k==='rack')prompt.push('Shift focus smoothly from the initial focus plane to the selected final focus plane without moving the camera.');
 else if(k==='shutter')prompt.push('Capture lateral subject movement with '+({'1/24':'pronounced','1/30':'pronounced','1/50':'natural','1/60':'natural'}[v.shutter]||'crisp, minimal')+' motion blur, '+v.shutter+' second shutter speed.');
 else if(!short)prompt.push('Maintain the selected lens and camera position; use the specified aperture and focus to determine depth of field.');
 summary.push('f/'+n(v.aperture),'초점 '+range(s.focus,e.focus),...(k==='shutter'?['셔터 '+v.shutter+'초']:[]));
 }else{
 if(short)prompt.push(term[6]+(v.comboAngle&&v.comboAngle!==k?' '+({eye:'Eye-level',low:'Low',high:'High',dutch:'Dutch tilt',bird:'Bird\u2019s-eye',worm:'Worm\u2019s-eye',ots:'Over-the-shoulder',pov:'First-person',topdown:'Straight top-down',ground:'Ground-level'}[v.comboAngle])+' camera angle.':'')+(v.comboShot&&v.comboShot!==k?' Shot size: '+({ecu:'extreme close-up',cu:'close-up',mcu:'medium close-up',ms:'medium shot',cowboy:'cowboy shot',full:'full shot',ws:'wide shot',ews:'extreme wide shot',establish:'establishing shot',two:'two shot'}[v.comboShot])+'.':''),'Locked camera.');
 else prompt.push('Lock the framing at the specified camera position and aim at a target height of '+n(v.target)+' m. Intended framing: '+name+(v.comboAngle?' with '+v.comboAngle+' camera angle':'')+(v.comboShot?' and '+v.comboShot+' shot size':'')+'; prioritize the specified camera settings if the shot name and framing differ.');
 }
 }else if(id==='compose'){
 if(short)prompt.push(term[6]);
 else prompt.push('Compose the shot with the subject '+(v.x<0?'left of center':v.x>0?'right of center':'centered horizontally')+' and '+(v.y<0?'above center':v.y>0?'below center':'centered vertically')+' (offset '+v.x+'% horizontal, '+v.y+'% vertical), with '+n(v.scale,2)+'x crop. Keep important content within the '+ratio+' frame. Do not render guide lines.');
 summary.push('위치 '+v.x+'%, '+v.y+'%','크롭 '+v.scale+'×');
 }else if(id==='light'){
 if(short)prompt.push(term[6]);
 else prompt.push('Lighting style: '+name+'. Key '+v.key+'%, fill '+v.fill+'%, back light '+v.back+'% relative intensity; key direction '+v.angle+' degrees; color temperature '+v.temp+' K; light elevation '+(v.lightHeight??40)+' degrees; '+(v.softness<30?'hard':v.softness>70?'soft':'moderately soft')+' light ('+v.softness+'% softness). Keep lighting consistent throughout.');
 summary.push('주광 '+v.key+'%','보조광 '+v.fill+'%','역광 '+v.back+'%',v.temp+' K','부드러움 '+v.softness+'%','광원 '+v.angle+'°');
 }else if(id==='color'){
 if(short)prompt.push(term[6]);
 else prompt.push('Color grade: exposure '+(v.exposure>0?'+':'')+n(v.exposure,2)+' EV, contrast '+v.contrast+'%, saturation '+v.saturation+'%, color temperature '+v.temp+' K, hue offset '+v.tint+' degrees, film grain '+v.grain+'%. Keep color stable across frames.');
 summary.push('노출 '+n(v.exposure,2)+' EV','대비 '+v.contrast+'%','채도 '+v.saturation+'%',v.temp+' K','색조 '+v.tint+'°','그레인 '+v.grain+'%');
 }else if(id==='edit'){
 const concept=typeof DRAW!=='undefined'&&!!DRAW[k];
 if(short||concept)prompt.push(term[6]);
 else prompt.push('Editing direction: '+name+'. Begin with a wider framing, then use the selected transition to a tighter '+n(1+v.mix/100*1.7,2)+'x framing of the same scene. Playback rate '+n(v.speed,2)+'x; transition timeline '+n(duration)+' seconds. Preserve spatial and visual continuity across the edit.');
 if(!concept)summary.push('프레이밍 차이 '+v.mix+'%','속도 '+v.speed+'×');
 }else if(id==='sound'){
 prompt.push('Audio: '+term[6]);
 if(!short)prompt.push('Audio settings: Relative volume '+v.volume+'%, reference pitch '+v.pitch+' Hz, duration '+n(duration)+' seconds.');
 summary.push('볼륨 '+v.volume+'%','음높이 '+v.pitch+' Hz');
 }else {
 if(short)prompt.push(term[6]);
 else prompt.push('Apply '+name+' at '+intensity(v.amount??0)+' intensity ('+(v.amount??0)+'%); detail/deformation strength '+(v.strength??0)+'%. '+(a===0?'Keep this effect disabled.':term[6]));
 if(id==='type')prompt.push('Display the exact text: "'+v.text+'". Keep it legible.');
 summary.push('강도 '+v.amount+'%','세부 '+v.strength+'%');
 }
 if(styles[form.style])prompt.push(styles[form.style]);
 if(id!=='edit'&&!short)prompt.push('Maintain temporal continuity, stable geometry, consistent identity and lighting; avoid unintended cuts, flicker and warping.');
 summary.push(ratio,n(duration)+'초');
 return {text:prompt.filter(Boolean).join(' '),summary:summary.join('  ·  ')};
 }
 return {generate};
})();
if(typeof module!=='undefined')module.exports=FramePrompt;
