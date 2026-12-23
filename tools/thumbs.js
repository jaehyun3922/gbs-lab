// 목록 그림을 미리 만들어 thumbs/에 저장한다. 화면 코드나 기법을 바꾼 뒤 다시 실행한다.
// 사용법: node tools/thumbs.js [기법ID,기법ID…]   (Playwright 필요, 인자가 없으면 전체)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const root=path.join(__dirname,'..'),out=path.join(root,'thumbs'),only=process.argv[2]?.split(','),WORKERS=4;
const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}let b=fs.readFileSync(f);
 // 그래픽카드가 없는 컴퓨터에서도 고품질 설정으로 그린다.
 if(f.endsWith('gpu.js'))b=String(b).replace(/soft=\/swiftshader[^;]*;/,'soft=false;');
 r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(b)});
(async()=>{if(!fs.existsSync(path.join(out,'version.js')))fs.writeFileSync(path.join(out,'version.js'),"const THUMB_V='0';\n");
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/index.html#page=saved',b=await chromium.launch();let list,done=0;
const work=async n=>{const p=await b.newPage({viewport:{width:900,height:600}});await p.goto(url);const ids=await p.evaluate(async()=>{playing=false;await document.fonts.ready;await Promise.all(['400','500','600','700','800','900'].map(w=>document.fonts.load(w+' 40px Pretendard','가나다 SUPEX')));return all.map(e=>e.term[0])});
 list||=ids.filter(x=>!only||only.includes(x));while(list.length){const id=list.shift(),data=await p.evaluate(id=>{const e=byId[id],big=document.createElement('canvas'),c=document.createElement('canvas');big.width=768;big.height=432;c.width=384;c.height=216;renderTermTo(big.getContext('2d'),768,432,e,stillT(e));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(big,0,0,384,216);return c.toDataURL('image/webp',.82)},id);fs.writeFileSync(path.join(out,id+'.webp'),Buffer.from(data.split(',')[1],'base64'));done++}await p.close();return ids};
const [ids]=await Promise.all(Array.from({length:only?1:WORKERS},(_,i)=>work(i)));await b.close();server.close();
for(const f of fs.readdirSync(out))if(f.endsWith('.webp')&&!ids.includes(f.slice(0,-5)))fs.unlinkSync(path.join(out,f));
const h=crypto.createHash('sha1');let size=0;for(const f of fs.readdirSync(out).filter(f=>f.endsWith('.webp')).sort()){const d=fs.readFileSync(path.join(out,f));h.update(f).update(d);size+=d.length}
fs.writeFileSync(path.join(out,'version.js'),"const THUMB_V='"+h.digest('hex').slice(0,8)+"';\n");console.log(done+'개 저장, 전체 '+(size/1048576).toFixed(1)+'MB');console.log('빠진 그림',ids.filter(x=>!fs.existsSync(path.join(out,x+'.webp'))))})();
