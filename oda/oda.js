// Oda bir kez, perde aralık tutulduğu sürece görünür; sonra yıkılır. Görülen saklanmaz, hatırlanan yalnız bu cihazda durur.
(()=>{
const {$,ekran,oku,yaz,az}=ET,SURE=20;
const VAR=['Hurma dallı tavan','Siyah kıl perde','El değirmeni','Asılı su kırbası','Ucu sökük hasır','Hurma kâsesi','Duvarda toprak kandil'],
 YOK=['Tahta sandık','Yanan kandil','Kırmızı kilim','Duvarda kılıç','Rahlede kitap'];
const HEP=[...VAR,...YOK],harf=i=>String.fromCharCode(97+i);
const SIRA=[3,8,0,10,5,7,2,11,4,9,6,1]; // düğmeler doğru/yanlış diye öbeklenmesin
const cv=$('c'),g=cv.getContext('2d');let W,H,im=null,ac=0,tut=false,gor=0,t0=0,evre='',parca=[],toz=[],yik=0;
const boyut=()=>{const D=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D};
const liste=(ul,d)=>{ul.replaceChildren(...d.map(([a,b])=>{const l=document.createElement('li');l.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;l.append(s)}return l}))};
const kapla=()=>ET.kapla(im,W,H);
function perde(t){ // kıl perde: ince dikey teller, açıldıkça sola toplanır
 const en=W*(1-ac*.93);g.fillStyle='#0c0a08';g.fillRect(0,0,en,H);const n=90;
 for(let i=0;i<n;i++){const u=i/n,x=u*en+(az?0:Math.sin(t*1.1+u*9)*W*.004),k=Math.sin(u*46+ac*6)*.5+.5;g.fillStyle=`rgba(${58+k*34},${48+k*28},${38+k*22},${.16+k*.3})`;g.fillRect(x,0,en/n*.72,H)}
 const f=g.createLinearGradient(en-W*.05,0,en+W*.05,0);f.addColorStop(0,'rgba(0,0,0,.7)');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(en-W*.05,0,W*.1,H)}
function yikil(){evre='yik';yik=0;const NX=17,NY=30;parca=[];const[x,y,w,h]=kapla();for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)parca.push({sx:i*im.width/NX,sy:j*im.height/NY,sw:im.width/NX,sh:im.height/NY,x:x+i*w/NX,y:y+j*h/NY,w:w/NX,h:h/NY,vx:0,vy:0,a:0,va:(Math.random()-.5)*.09,g:(1-j/NY)*.55+Math.random()*.6});
 toz=Array.from({length:80},()=>({k:Math.random(),x:Math.random()*W,y:H*(.55+Math.random()*.6),r:W*(.08+Math.random()*.34),v:.3+Math.random()}));$('hal').hidden=true;ET.titre([60,40,160]);gurle()}
function gurle(){try{const A=ET.ses(),s=ET.gurultu(),f=A.createBiquadFilter(),v=A.createGain(),t=A.currentTime;f.type='lowpass';f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(70,t+3);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.8,t+.5);v.gain.exponentialRampToValueAtTime(.001,t+3.6);s.connect(f).connect(v).connect(A.destination);s.start();s.stop(t+3.7)}catch(e){}}
function ciz(ms){const t=ms/1000,dt=Math.min(.05,t-t0);t0=t;if(!evre)return;
 g.fillStyle='#0b0906';g.fillRect(0,0,W,H);
 if(evre==='bak'){ac+=((tut?1:0)-ac)*(1-Math.exp(-dt*(tut?3.2:5)));g.drawImage(im,...kapla());ET.kenar(g,kapla(),W,H);perde(t);
  if(ac>.45){gor+=dt;$('cb').style.setProperty('--d',100-gor/SURE*100+'%')}
  const m=ac>.45?(gor>SURE-5?'Ameleler kapıda.':''):gor?'Perde kapandı. Basılı tutun.':'Perdeyi aralamak için basılı tutun';if($('hm').textContent!==m)$('hm').textContent=m;
  if(gor>=SURE)yikil()}
 else if(evre==='yik'){yik+=dt;for(const p of parca){if(yik>p.g){p.vy+=H*.0011;p.vx+=(Math.random()-.5)*W*.0003;p.y+=p.vy;p.x+=p.vx;p.a+=p.va}
   if(p.y<H*1.2){g.save();g.translate(p.x+p.w/2,p.y+p.h/2);g.rotate(p.a);g.drawImage(im,p.sx,p.sy,p.sw,p.sh,-p.w/2-1,-p.h/2-1,p.w+2,p.h+2);g.restore()}}
  const o=Math.min(1,yik/1.4)*Math.max(0,1-(yik-3)/2.4);for(const z of toz){z.y-=z.v*H*.0016;const r=g.createRadialGradient(z.x,z.y,0,z.x,z.y,z.r);r.addColorStop(0,`rgba(${120+z.k*70|0},${96+z.k*58|0},${70+z.k*42|0},${(.1+z.k*.16)*o})`);r.addColorStop(1,`rgba(${120+z.k*70|0},${96+z.k*58|0},${70+z.k*42|0},0)`);g.fillStyle=r;g.fillRect(z.x-z.r,z.y-z.r,z.r*2,z.r*2)}
  if(yik>5){evre='';im=null;parca=[];g.fillStyle='#0b0906';g.fillRect(0,0,W,H);ekran('boy');return}}
 requestAnimationFrame(ciz)}
$('ac').onclick=()=>{$('ac').disabled=true;ET.ses();const y=new Image();y.onload=()=>{im=y;yaz('et-oda',{bakti:1});ekran('');$('hal').hidden=false;evre='bak';t0=performance.now()/1000;ET.uyanik(true);requestAnimationFrame(ciz)};y.onerror=()=>{$('ac').disabled=false;$('ac').textContent='Açılmadı, bir daha deneyin'};y.src='img/oda.webp'};
cv.addEventListener('pointerdown',()=>tut=true);for(const o of['pointerup','pointercancel','blur'])addEventListener(o,()=>tut=false);
addEventListener('keydown',e=>{if(e.key===' '&&evre==='bak'){tut=true;e.preventDefault()}});addEventListener('keyup',e=>{if(e.key===' ')tut=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('resize',boyut);boyut();
let kul=0;for(let k=1;k<=6;k++){const b=document.createElement('button');b.textContent=k+' kulaç';b.onclick=()=>{kul=k;[...$('kulac').children].forEach(x=>x.disabled=true);b.setAttribute('aria-pressed','true');$('kc').textContent=(k===2?'Mahmud da öyle gördü. ':k>2?'Mahmud da gözünde büyütmüştü. ':'')+'“Bunca yıl gözünde büyüttüğü oda bir adamın iki kulacına sığıyordu.”';$('gec').hidden=false};$('kulac').append(b)}
const sec=new Set();$('gec').onclick=()=>ekran('sec');
SIRA.forEach(i=>{const b=document.createElement('button');b.textContent=HEP[i];b.setAttribute('aria-pressed','false');b.onclick=()=>{sec.has(i)?sec.delete(i):sec.add(i);b.setAttribute('aria-pressed',sec.has(i))};$('esya').append(b)});
const ad=l=>l.map(i=>HEP[i]).join(', ')||'Hiçbir şey';
function sonuc(k){const s=[...k.h].map(c=>c.charCodeAt(0)-97),v=VAR.map((_,i)=>i),d=[];
 d.push([ad(s.filter(i=>i<VAR.length)),'Sizinle kaldı']);const kay=v.filter(i=>!s.includes(i)),ek=s.filter(i=>i>=VAR.length);
 if(kay.length)d.push([ad(kay),'Odayla birlikte gitti']);if(ek.length)d.push([ad(ek),'Odada yoktu, siz koydunuz']);liste($('dok'),d);ekran('son');
 $('pay').onclick=()=>ET.paylas($('pay'),'Bir odayı size emanet ediyorum','Bir odayı yalnız bir kez gördüm, sonra yıkıldı. Hatırladığım kadarını size emanet ediyorum.',`${ET.KOK}/oda/#e=${k.h}.${k.k||2}`)}
$('bit').onclick=()=>{const k={bakti:1,h:[...sec].sort((a,b)=>a-b).map(harf).join(''),k:kul};yaz('et-oda',k);ET.uyanik(false);sonuc(k)};
const e=/^#e=([a-l]*)\.([1-6])$/.exec(location.hash),onc=oku('et-oda',null);
if(e){liste($('em'),[...new Set(e[1])].map(c=>[HEP[c.charCodeAt(0)-97]]).concat([[e[2]+' kulaç genişliğinde','Odanın boyu']]));ekran('emanet')}
else if(onc&&typeof onc.h==='string')sonuc(onc);
else if(onc){const p=document.createElement('p');p.textContent='Bu odayı gördünüz, artık yerinde yok.';$('boy').prepend(p);ekran('boy')}
})();
