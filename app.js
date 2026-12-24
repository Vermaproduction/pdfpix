
const $=s=>document.querySelector(s);
const kb=b=>(b/1024).toFixed(1)+' KB';
const say=(id,t,c)=>{const e=$(id);e.textContent=t;e.className='msg '+(c||'')};
const readImg=f=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Could not open this image'));i.src=URL.createObjectURL(f)});
const blobOf=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';return c};
const save=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove()};
const base=f=>f.name.replace(/\.[^.]+$/,'');

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-selected',x===b));
['c','r','p','s'].forEach(k=>$('#t-'+k).hidden=k!==b.dataset.t)});

function chips(box,vals,fmt,cur,fn){const el=$(box);el.innerHTML='';vals.forEach(v=>{const b=document.createElement('button');b.textContent=fmt(v);b.onclick=()=>{[...el.children].forEach(x=>x.classList.remove('on'));b.classList.add('on');fn(v)};if(v===cur)b.classList.add('on');el.appendChild(b)})}

async function shrink(src,kbT){
const t=kbT*1024;let best=null;
for(let s=1;s>0.03;s*=0.88){
const c=cvs(src.width*s,src.height*s);c.getContext('2d').drawImage(src,0,0,c.width,c.height);
let b=await blobOf(c,.92),ok=b.size<=t?b:null;
if(!ok){let lo=.3,hi=.92;for(let i=0;i<7;i++){const m=(lo+hi)/2;const x=await blobOf(c,m);if(x.size<=t){ok=x;lo=m}else hi=m}}
if(ok)return ok;
best=await blobOf(c,.3)}
return best}

let cImg=null,cName='photo',cOut=null;
chips('#cchips',[5,10,20,50,100,200],v=>v+' KB',50,v=>$('#ck').value=v);
$('#cf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{cImg=await readImg(f);cName=base(f);$('#ci').textContent='Original: '+kb(f.size)+', '+cImg.width+' x '+cImg.height+' px';say('#cm','')}catch(x){say('#cm',x.message,'err')}};
$('#cgo').onclick=async()=>{
if(!cImg)return say('#cm','Choose a photo first.','err');
const v=+$('#ck').value;if(!v||v<2)return say('#cm','Enter a size of 2 KB or more.','err');
say('#cm','Working...');
const b=await shrink(cImg,v);cOut=b;
$('#cp').src=URL.createObjectURL(b);$('#cp').hidden=false;$('#cd').hidden=false;
say('#cm',b.size<=v*1024?'Done: '+kb(b.size):'Smallest possible is '+kb(b.size)+'. Try a larger target.',b.size<=v*1024?'ok':'err')};
$('#cd').onclick=()=>save(cOut,cName+'-'+Math.round(cOut.size/1024)+'kb.jpg');

const P=[['Passport 35 x 45 mm',413,531],['Passport 2 x 2 inch',600,600],['Square 1:1',1080,1080],['Instagram post 4:5',1080,1350],['Reel or Story 9:16',1080,1920],['Landscape 16:9',1920,1080],['Photo 3:4',900,1200],['Custom size',0,0]];
P.forEach((p,i)=>{const o=document.createElement('option');o.value=i;o.textContent=p[1]?p[0]+' ('+p[1]+' x '+p[2]+')':p[0];$('#rs').appendChild(o)});
$('#rs').onchange=()=>{const p=P[$('#rs').value];if(p[1]){$('#rw').value=p[1];$('#rh').value=p[2]}};
['#rw','#rh'].forEach(s=>$(s).oninput=()=>$('#rs').value=P.length-1);
let rImg=null,rName='photo',rOut=null,rx=1;
chips('#rx',[1,2,3,4],v=>v+'x',1,v=>rx=v);
$('#rf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{rImg=await readImg(f);rName=base(f);say('#rm2','Photo: '+rImg.width+' x '+rImg.height+' px')}catch(x){say('#rm2',x.message,'err')}};
$('#rgo').onclick=async()=>{
if(!rImg)return say('#rm2','Choose a photo first.','err');
const w0=+$('#rw').value,h0=+$('#rh').value;if(!w0||!h0)return say('#rm2','Enter width and height.','err');
let W=w0*rx,H=h0*rx;const k0=Math.min(1,7000/Math.max(W,H));W*=k0;H*=k0;
say('#rm2','Working...');
const c=cvs(W,H),x=c.getContext('2d'),m=$('#rm').value,iw=rImg.width,ih=rImg.height;
if(m==='stretch')x.drawImage(rImg,0,0,W,H);
else{const k=m==='crop'?Math.max(W/iw,H/ih):Math.min(W/iw,H/ih);const w=iw*k,h=ih*k;x.drawImage(rImg,(W-w)/2,(H-h)/2,w,h)}
const kk=+$('#rk').value;
rOut=kk>=2?await shrink(c,kk):await blobOf(c,.92);
$('#rp').src=URL.createObjectURL(rOut);$('#rp').hidden=false;$('#rd').hidden=false;
const ok=!kk||rOut.size<=kk*1024;
say('#rm2',(ok?'Done: ':'Smallest possible: ')+Math.round(W)+' x '+Math.round(H)+' px, '+kb(rOut.size),ok?'ok':'err')};
$('#rd').onclick=()=>save(rOut,rName+'-resized.jpg');

$('#pgo').onclick=async()=>{
const fs=[...$('#pf').files];if(!fs.length)return say('#pm','Choose at least one photo.','err');
try{say('#pm','Making PDF...');
const d=await PDFLib.PDFDocument.create();
for(const f of fs){const im=await readImg(f);const c=cvs(im.width,im.height);c.getContext('2d').drawImage(im,0,0);
const e=await d.embedJpg(await(await blobOf(c,.9)).arrayBuffer());
const pg=d.addPage([595,842]);const k=Math.min(555/e.width,802/e.height);
pg.drawImage(e,{x:(595-e.width*k)/2,y:(842-e.height*k)/2,width:e.width*k,height:e.height*k})}
save(new Blob([await d.save()],{type:'application/pdf'}),'photos.pdf');
say('#pm','PDF ready with '+fs.length+' page(s).','ok')}catch(x){say('#pm','Could not make the PDF. Try smaller photos.','err')}};

let sBytes=null,sName='document',sSig=null,sAsp=.4,pgR=842/595;
let sKind='',sImg=null,sDoc=null,sLib=null,sN=0,sCur=1,sTask=null,sRW=0,sTok=0,sUp=0;
const S={x:60,y:85,w:25};
const PJ='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let pjP=null;
const loadPdfjs=()=>pjP||(pjP=new Promise((ok,no)=>{const s=document.createElement('script');s.src=PJ+'pdf.min.js';
s.onload=()=>{const L=window.pdfjsLib;if(!L){pjP=null;return no(new Error('pdf.js'))}L.GlobalWorkerOptions.workerSrc=PJ+'pdf.worker.min.js';ok(L)};
s.onerror=()=>{pjP=null;s.remove();no(new Error('pdf.js'))};document.head.appendChild(s)}));
const pe=t=>{const e=$('#pge');e.textContent=t||'';e.hidden=!t};
const rot=p=>((p.getRotation().angle%360)+360)%360;

const pad=$('#pad'),px=pad.getContext('2d');let dr=false;
px.lineWidth=5;px.lineCap='round';px.lineJoin='round';px.strokeStyle='#111';
const pp=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height]};
function trimPad(){const w=pad.width,h=pad.height,d=px.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
if(x1<0)return null;const m=6;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(w-1,x1+m);y1=Math.min(h-1,y1+m);
const c=document.createElement('canvas');c.width=x1-x0+1;c.height=y1-y0+1;c.getContext('2d').drawImage(pad,x0,y0,c.width,c.height,0,0,c.width,c.height);return c.toDataURL('image/png')}
function setSig(u){sSig=u;$('#pgs').src=u;upd()}
$('#pgs').onload=()=>{const i=$('#pgs');sAsp=i.naturalHeight/i.naturalWidth||.4;upd()};
pad.onpointerdown=e=>{dr=true;pad.setPointerCapture(e.pointerId);const[x,y]=pp(e);px.beginPath();px.moveTo(x,y);px.lineTo(x+.1,y+.1);px.stroke()};
pad.onpointermove=e=>{if(!dr)return;const[x,y]=pp(e);px.lineTo(x,y);px.stroke()};
pad.onpointerup=pad.onpointercancel=()=>{if(!dr)return;dr=false;const u=trimPad();if(u)setSig(u)};
$('#sclr').onclick=()=>{px.clearRect(0,0,pad.width,pad.height);sSig=null;upd()};
$('#suse').onclick=()=>{const u=trimPad();if(!u)return say('#sm','Draw your signature first.','err');setSig(u);say('#sm','Drawing selected.','ok')};
$('#si').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const i=await readImg(f);const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);setSig(c.toDataURL('image/png'));say('#sm','Signature photo selected.','ok')}catch(x){say('#sm',x.message,'err')}};
chips('#spos',[['Bottom right',60,85],['Bottom left',8,85],['Bottom center',34,85],['Top right',60,5]],v=>v[0],null,v=>{S.x=v[1];S.y=v[2];upd()});

function upd(){const box=$('#sbox'),stg=$('#pg');
S.w=Math.min(Math.max(S.w,4),100,100*pgR/sAsp);const h=S.w*sAsp/pgR;
S.x=Math.min(Math.max(S.x,0),100-S.w);S.y=Math.min(Math.max(S.y,0),100-h);
$('#sx').value=S.x;$('#sy').value=S.y;$('#sw').value=S.w;
stg.classList.toggle('has',!!sSig);
if(!sSig){box.hidden=true;return}
box.hidden=false;box.style.left=S.x+'%';box.style.top=S.y+'%';box.style.width=S.w+'%'}
$('#sx').oninput=e=>{S.x=+e.target.value;upd()};
$('#sy').oninput=e=>{S.y=+e.target.value;upd()};
$('#sw').oninput=e=>{S.w=+e.target.value;upd()};

function lay(){const pg=$('#pg'),aw=$('#pgw').clientWidth;if(!aw)return;
const w=Math.max(160,Math.min(aw,innerHeight*.78/pgR));
pg.style.width=w+'px';pg.style.height=w*pgR+'px';upd();
clearTimeout(lay.t);lay.t=setTimeout(()=>{if(sKind&&Math.abs(w-sRW)>2)draw()},160)}
new ResizeObserver(lay).observe($('#pgw'));
addEventListener('resize',lay);

async function draw(){const pg=$('#pg'),c=$('#pgc'),w=parseFloat(pg.style.width)||pg.clientWidth;if(!w||!$('#pgw').clientWidth)return;
const dpr=Math.min(devicePixelRatio||1,2.5);
if(sKind==='img'&&sImg){c.width=Math.round(w*dpr);c.height=Math.round(w*pgR*dpr);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(sImg,0,0,c.width,c.height);sRW=w;c.hidden=false;pe('');return}
if(sKind!=='pdf'||!sDoc)return;
const n=sCur,doc=sDoc;
try{const p=await doc.getPage(n);if(n!==sCur||doc!==sDoc)return;
const v0=p.getViewport({scale:1}),v=p.getViewport({scale:w*dpr/v0.width});
if(sTask){sTask.cancel();sTask=null}
const off=document.createElement('canvas');off.width=Math.round(v.width);off.height=Math.round(v.height);
const t=p.render({canvasContext:off.getContext('2d'),viewport:v});sTask=t;await t.promise;
if(sTask!==t)return;sTask=null;
c.width=off.width;c.height=off.height;c.getContext('2d').drawImage(off,0,0);sRW=w;c.hidden=false;pe('')}
catch(x){if(x&&x.name==='RenderingCancelledException')return;c.hidden=true;pe('Preview not available for this page, but you can still place and sign.')}}

async function goPage(n){if(!sN)return;n=Math.min(Math.max(Math.round(n)||1,1),sN);sCur=n;
if(+$('#sn').value!==n)$('#sn').value=n;
$('#spl').textContent='Page '+n+' of '+sN;$('#sprev').disabled=n<=1;$('#snext').disabled=n>=sN;
if(sKind==='pdf'){try{if(sDoc){const v=(await sDoc.getPage(n)).getViewport({scale:1});if(n!==sCur)return;pgR=v.height/v.width}
else if(sLib){const p=sLib.getPage(n-1),b=p.getCropBox();pgR=rot(p)%180?b.width/b.height:b.height/b.width}}catch(x){}}
lay();draw()}
$('#sn').oninput=()=>{const v=+$('#sn').value;if(v>=1&&v<=sN)goPage(v)};
$('#sn').onchange=()=>goPage(+$('#sn').value);
$('#sprev').onclick=()=>goPage(sCur-1);
$('#snext').onclick=()=>goPage(sCur+1);

$('#sf').onchange=async e=>{const f=e.target.files[0];if(!f)return;const tok=++sTok;
const isImg=/^image\//.test(f.type)||(!f.type&&/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name));
sName=base(f);sBytes=null;sDoc=null;sLib=null;sImg=null;sKind='';sN=0;sCur=1;
if(sTask){sTask.cancel();sTask=null}
$('#pgnav').hidden=true;$('#pgc').hidden=true;pe('Loading preview...');
try{
if(isImg){const im=await readImg(f);const k0=Math.min(1,4000/Math.max(im.width,im.height));
const c=cvs(im.width*k0,im.height*k0);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
const k=842/Math.max(im.width,im.height),W=im.width*k,H=im.height*k;
const d=await PDFLib.PDFDocument.create();const j=await d.embedJpg(await(await blobOf(c,.92)).arrayBuffer());
d.addPage([W,H]).drawImage(j,{x:0,y:0,width:W,height:H});
const out=await d.save();if(tok!==sTok)return;
sBytes=out;sImg=c;sKind='img';sN=1;pgR=H/W;$('#sn').max=1;
say('#sm','Image ready. Place your signature on it.','ok');goPage(1);return}
const buf=await f.arrayBuffer();const lib=await PDFLib.PDFDocument.load(buf);if(tok!==sTok)return;
sBytes=buf;sLib=lib;sKind='pdf';sN=lib.getPageCount();$('#sn').max=sN;$('#pgnav').hidden=sN<2;
say('#sm',sN+' page(s) found.');goPage(1);
try{const L=await loadPdfjs();const doc=await L.getDocument({data:new Uint8Array(buf.slice(0))}).promise;if(tok!==sTok)return;sDoc=doc;goPage(sCur)}
catch(x){if(tok===sTok){$('#pgc').hidden=true;pe('Preview could not load, but you can still place and sign.')}}
}catch(x){if(tok!==sTok)return;sBytes=null;sKind='';sN=0;$('#pgnav').hidden=true;pe('Choose a PDF or image to see it here');
say('#sm',isImg?'Could not open this image.':'This PDF is locked or damaged. Unlock it first.','err')}};

const box=$('#sbox'),stg=$('#pg');let mv=null;
box.onpointerdown=e=>{if(e.button>0)return;e.preventDefault();box.focus({preventScroll:true});box.setPointerCapture(e.pointerId);const r=stg.getBoundingClientRect();
mv={id:e.pointerId,rz:e.target.id==='srz',x0:e.clientX,y0:e.clientY,sx:S.x,sy:S.y,sw:S.w,rw:r.width,rh:r.height};box.classList.add('dr')};
box.onpointermove=e=>{if(!mv||e.pointerId!==mv.id)return;const dx=e.clientX-mv.x0,dy=e.clientY-mv.y0;
if(mv.rz)S.w=mv.sw+(dx+dy/sAsp)/2/mv.rw*100;else{S.x=mv.sx+dx/mv.rw*100;S.y=mv.sy+dy/mv.rh*100}upd()};
box.onpointerup=box.onpointercancel=e=>{if(!mv||e.pointerId!==mv.id)return;mv=null;sUp=Date.now();box.classList.remove('dr')};
box.onkeydown=e=>{const st=e.shiftKey?5:1,k=e.key;
if(k==='ArrowLeft')S.x-=st;else if(k==='ArrowRight')S.x+=st;else if(k==='ArrowUp')S.y-=st;else if(k==='ArrowDown')S.y+=st;
else if(k==='+'||k==='=')S.w+=st;else if(k==='-'||k==='_')S.w-=st;else return;e.preventDefault();upd()};
stg.onclick=e=>{if(!sSig||box.contains(e.target)||Date.now()-sUp<300)return;const r=stg.getBoundingClientRect(),h=S.w*sAsp/pgR;
S.x=(e.clientX-r.left)/r.width*100-S.w/2;S.y=(e.clientY-r.top)/r.height*100-h/2;upd()};

$('#sgo').onclick=async()=>{
if(!sBytes)return say('#sm','Choose a PDF or image first.','err');
if(!sSig)return say('#sm','Draw a signature and tap Use drawing, or upload one.','err');
try{const d=await PDFLib.PDFDocument.load(sBytes);const n=Math.min(Math.max(sCur,1),d.getPageCount());
const pg=d.getPage(n-1),b=pg.getCropBox(),W=b.width,H=b.height,r=rot(pg);
const png=await d.embedPng(sSig);const VW=r%180?H:W,VH=r%180?W:H;
const fx=S.x/100,fy=S.y/100,fw=S.w/100,fh=fw*VW*(png.height/png.width)/VH;let o;
if(r===90)o={x:b.x+(fy+fh)*W,y:b.y+fx*H,width:fw*H,height:fh*W,rotate:PDFLib.degrees(90)};
else if(r===180)o={x:b.x+(1-fx)*W,y:b.y+(fy+fh)*H,width:fw*W,height:fh*H,rotate:PDFLib.degrees(180)};
else if(r===270)o={x:b.x+(1-fy-fh)*W,y:b.y+(1-fx)*H,width:fw*H,height:fh*W,rotate:PDFLib.degrees(270)};
else o={x:b.x+fx*W,y:b.y+(1-fy-fh)*H,width:fw*W,height:fh*H};
pg.drawImage(png,o);
save(new Blob([await d.save()],{type:'application/pdf'}),sName+'-signed.pdf');
say('#sm','Signed PDF downloaded (signature on page '+n+').','ok')}catch(x){say('#sm','Could not sign this PDF.','err')}};
upd();

const requestedTool = new URLSearchParams(location.search).get('tool');
if (requestedTool && ['c','r','p','s'].includes(requestedTool)) {
 const target = document.querySelector('nav button[data-t="'+requestedTool+'"]');
 if (target) target.click();
}
let deferredInstallPrompt = null;
const installButton = document.getElementById('installApp');
const installHint = document.getElementById('installHint');
window.addEventListener('beforeinstallprompt', (event) => {
 event.preventDefault(); deferredInstallPrompt = event;
 if (installButton) installButton.hidden = false;
});
if (installButton) installButton.addEventListener('click', async () => {
 if (!deferredInstallPrompt) {
  if (installHint) installHint.textContent = 'Use your browser menu and choose Install app or Add to Home screen.';
  return;
 }
 deferredInstallPrompt.prompt(); await deferredInstallPrompt.userChoice;
 deferredInstallPrompt = null; installButton.hidden = true;
});
window.addEventListener('appinstalled', () => {
 if (installButton) installButton.hidden = true;
 if (installHint) installHint.textContent = 'PDFPix is installed.';
});
if ('serviceWorker' in navigator && location.protocol === 'https:') {
 window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

