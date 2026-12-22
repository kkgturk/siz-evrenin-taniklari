// Aynı tohum aynı kervanı kurar: biri sessiz gölgeleri görür, öteki karanlıkta sesleri duyar. Bağlantı tohumu ve cevapları taşır, sunucu yok.
(()=>{
const {$,ekran}=ET,cv=$('c'),g=cv.getContext('2d'),SURE=40;
let W,H,t0=0,T=0,evre='',duyu='',V=null,tohum=0,R=null,cev=[],es=null,olay=[],ruz=null;
const boyut=()=>{const D=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D};
const rast=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function kervan(s){const r=rast(s);r();const n=4+Math.floor(r()*4),v={n,bos:1+Math.floor(r()*n),can:r()<.5?1:n,at:r()<.5?'ayni':'karsi',dur:r()<.5};v.durT=12+r()*8;v.atT=v.at==='ayni'?20+r()*5:7+r()*12;return v}
// kervanın aldığı yol: duraklama varsa üç buçuk saniye durur
const yol=t=>V.dur&&t>V.durT?Math.max(V.durT,t-3.5):t;
const ARA=.52,HIZ=()=>(1.35+ARA*(V.n-1))/(SURE-7); // ekran genişliği/sn
const yer=(i,t)=>1.2+ARA*i-HIZ()*yol(t),atYer=t=>{const u=(t-V.atT)/5.2;return u<0||u>1?null:V.at==='ayni'?1.25-1.5*u:-.25+1.5*u};
const yurur=t=>!(V.dur&&t>V.durT&&t<V.durT+3.5);
function ciz(ms){const t=ms/1000,dt=Math.min(.05,t-t0);t0=t;if(evre!=='gec')return;T+=dt;
 g.fillStyle='#000';g.fillRect(0,0,W,H);
 if(duyu==='g'){const u=H*.6,f=g.createLinearGradient(0,0,0,u);f.addColorStop(0,'#26324a');f.addColorStop(.55,'#8c7a72');f.addColorStop(.86,'#dd9a5c');f.addColorStop(1,'#f3c987');g.fillStyle=f;g.fillRect(0,0,W,u+2);
  const z=g.createLinearGradient(0,u,0,H);z.addColorStop(0,'#1a130d');z.addColorStop(1,'#050302');g.fillStyle=z;g.fillRect(0,u,W,H-u);
  const B=Math.min(W*.5,H*.34),koy=(s,x,ayna,b,faz)=>{const h=b,w=h*s.w/s.h,y=u+B*.05+(yurur(T)||faz==='at'?Math.abs(Math.sin(T*(faz==='at'?9:3.1)+(faz==='at'?0:faz)))*B*(faz==='at'?.045:.014):0),e=yurur(T)||faz==='at'?Math.sin(T*(faz==='at'?9:3.1)+(faz==='at'?0:faz))*.018:0;g.save();g.translate(x*W,y);g.rotate(e);if(ayna)g.scale(-1,1);g.drawImage(R.im,s.x,s.y,s.w,s.h,-w/2,-h,w,h);g.restore()};
  for(let i=0;i<V.n;i++){const x=yer(i,T);if(x>-.5&&x<1.5)koy(i+1===V.bos?R.bos:R.yuk,x,false,B*(i+1===V.bos?.93:1),i*1.7)}
  const a=atYer(T);if(a!==null)koy(R.at,a,V.at==='karsi',B*.86,'at')}
 else{ // yalnız ses: ekran karanlık, bir soluk nokta
  g.fillStyle=`rgba(200,170,110,${.12+.08*Math.sin(T*1.3)})`;g.beginPath();g.arc(W/2,H/2,W*.008+2,0,7);g.fill();sesler()}
 if(T>=SURE){kapat();sor(0);return}requestAnimationFrame(ciz)}
// --- sesler
function tik(f,d,v,pn,tip='lowpass',q=.7){const A=ET.ses(),t=A.currentTime,s=ET.gurultu(),b=A.createBiquadFilter(),e=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():A.createGain();if(p.pan)p.pan.value=Math.max(-1,Math.min(1,pn));b.type=tip;b.frequency.value=f;b.Q.value=q;e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.0006,t+d);s.connect(b).connect(e).connect(p).connect(A.destination);s.start(t);s.stop(t+d+.02)}
function ton(f0,f1,d,v,pn,tip='sine'){const A=ET.ses(),t=A.currentTime,o=A.createOscillator(),l=A.createBiquadFilter(),e=A.createGain(),p=A.createStereoPanner?A.createStereoPanner():A.createGain();if(p.pan)p.pan.value=Math.max(-1,Math.min(1,pn));o.type=tip;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+d);l.type='lowpass';l.frequency.value=tip==='sawtooth'?620:9000;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.015+(tip==='sawtooth'?.12:0));e.gain.exponentialRampToValueAtTime(.0006,t+d);o.connect(l).connect(e).connect(p).connect(A.destination);o.start(t);o.stop(t+d+.02)}
function sesler(){for(let i=0;i<V.n;i++){const x=yer(i,T),uz=Math.abs(x-.5),y=Math.exp(-uz*uz*7),pn=(x-.5)*1.7,o=olay[i];
  if(yurur(T)&&T>o.ad&&uz<1.1){o.ad=T+.5+.03*(i%3);tik(170,.16,.75*y,pn);if(o.s++%2)tik(1500,.05,.05*y,pn,'bandpass',2);if(V.can===i+1)for(const[m,v]of[[1,.2],[2.42,.09],[3.9,.05]])ton(820*m,815*m,.75/m,v*Math.exp(-uz*uz*2),pn)}
  if(!o.h&&x<.5){o.h=1;ton(112-i*3,74,1,.42,0,'sawtooth')}}
 const a=atYer(T);if(a!==null&&T>olay.at){olay.k=(olay.k||0)+1;olay.at=T+(olay.k%3?.11:.24);const uz=Math.abs(a-.5);tik(420,.07,1.1*Math.exp(-uz*uz*3),(a-.5)*1.9,'bandpass',1.4)}}
function ruzgar(){const A=ET.ses(),n=ET.gurultu(),f=A.createBiquadFilter(),v=A.createGain();f.type='bandpass';f.frequency.value=420;f.Q.value=.5;v.gain.value=.03;n.connect(f).connect(v).connect(A.destination);n.start();ruz=n}
function kapat(){evre='';ET.uyanik(false);$('hal').hidden=true;if(ruz){try{ruz.stop()}catch(e){}ruz=null}g.clearRect(0,0,W,H)}
async function basla(d){duyu=d;if(d==='g'&&!R){try{const im=await ET.resim('img/golgeler.webp'),j=await(await fetch('img/golgeler.json')).json();R={im,...j}}catch(e){return}}
 V=kervan(tohum);T=0;cev=[];olay=Array.from({length:V.n},()=>({ad:0,s:0,h:0}));olay.at=0;evre='gec';ekran('');$('hal').hidden=false;$('hm').textContent=d==='g'?'':'Gözünüzü kapatın.';if(d==='k')ruzgar();ET.uyanik(true);t0=performance.now()/1000;requestAnimationFrame(ciz)}
$('goz').onclick=()=>basla('g');$('kulak').onclick=()=>{ET.ses();basla('k')};
// --- sorular; o duyunun bilemeyeceği soruda doğru cevap "Bilmiyorum"
const BM='Bilmiyorum';
const SORU=[
 {s:'Kaç deve geçti?',c:()=>['4','5','6','7'],d:v=>String(v.n)},
 {s:'Atlı hangi yöne gidiyordu?',c:()=>['Kervanla aynı yöne','Kervanın tersine'],d:v=>v.at==='ayni'?'Kervanla aynı yöne':'Kervanın tersine'},
 {s:'Kervan yolda durakladı mı?',c:()=>['Evet','Hayır'],d:v=>v.dur?'Evet':'Hayır'},
 {s:'Kaçıncı deve yüksüzdü?',c:v=>Array.from({length:v.n},(_,i)=>i+1+'.'),d:v=>v.bos+'.',yal:'g'},
 {s:'Çan hangi devedeydi?',c:()=>['En öndekinde','En arkadakinde'],d:v=>v.can===1?'En öndekinde':'En arkadakinde',yal:'k'}];
function sor(i){if(i>=SORU.length)return bitir();const q=SORU[i];$('sn').textContent=`${i+1} / ${SORU.length} · ${duyu==='g'?'Gözün':'Kulağın'} tanıklığı`;$('sm').textContent=q.s;
 $('sc').replaceChildren(...[...q.c(V),BM].map((c,j,h)=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>{cev[i]=j===h.length-1?9:j;sor(i+1)};return b}));ekran('soru')}
const soz=(q,k)=>k===9?BM:q.c(V)[k]||BM,dogru=(q,k,d)=>{const s=soz(q,k);return q.yal&&q.yal!==d?s===BM:s===q.d(V)};
function bitir(){const ad={g:'Göz',k:'Kulak'},bil=SORU.filter((q,i)=>dogru(q,cev[i],duyu)).length;$('ss').textContent=es?'İki tanık, bir kervan':`Beş sorunun ${bil} tanesinde sözünüz tutar`;
 const satir=(q,k,d)=>{const yok=q.yal&&q.yal!==d,t=soz(q,k);return`${ad[d]}: ${t}`+(dogru(q,k,d)?(yok?', dürüst cevap':', doğru'):yok?', oysa bilemezdi':t===BM?'':', yanlış')};
 $('sl').replaceChildren(...SORU.map((q,i)=>{const l=document.createElement('li');l.textContent=`${q.s} ${q.d(V)}`;for(const x of[satir(q,cev[i],duyu),es&&satir(q,es.c[i],es.d)])if(x){const m=document.createElement('small');m.textContent=x;l.append(m)}return l}));
 const uy=SORU.some((q,i)=>q.yal&&q.yal!==duyu&&cev[i]!==9);
 $('sp').textContent=(uy?'Bir soruda tanığı olmadığınız şeyi söylediniz. ':'')+'“Sahabe hazretleri doğmadığı günü anlatmadı. Senin ilk dersin bu olsun.” (s. 231)';
 $('pay').textContent=es?'Başka bir çifte gönder':duyu==='g'?'Aynı kervanı birine dinlet':'Aynı kervanı birine göster';
 $('pay').onclick=()=>ET.paylas($('pay'),'Göz mü, kulak mı?',duyu==='g'?'Bir kervan geçti, ben gördüm. Sen yalnız duyacaksın. Bakalım kim daha iyi tanık.':'Bir kervan geçti, ben duydum. Sen yalnız göreceksin. Bakalım kim daha iyi tanık.',`${ET.KOK}/goz-kulak/#k=${tohum}.${duyu}.${cev.join('')}`);ekran('son')}
$('yine').onclick=()=>{es=null;tohum=1+Math.floor(Math.random()*99998);if(location.hash)history.replaceState(null,'',location.pathname);$('goz').hidden=$('kulak').hidden=false;ekran('giris')};
const m=/^#k=(\d{1,5})\.([gk])\.([0-9]{5})$/.exec(location.hash);
if(m){tohum=+m[1];es={d:m[2],c:[...m[3]].map(Number)};$('gp').textContent=m[2]==='g'?'Biri size bir kervan emanet etti. O yalnız gördü; siz yalnız duyacaksınız. Sonra iki tanığın sözünü yan yana koyacağız.':'Biri size bir kervan emanet etti. O yalnız duydu; siz yalnız göreceksiniz. Sonra iki tanığın sözünü yan yana koyacağız.';$(m[2]==='g'?'goz':'kulak').hidden=true}
else tohum=1+Math.floor(Math.random()*99998);
document.addEventListener('visibilitychange',()=>{t0=performance.now()/1000});addEventListener('resize',boyut);boyut();
})();
