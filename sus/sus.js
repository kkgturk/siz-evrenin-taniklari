// "Siz susunca": cümleler toz taneleridir. Ortam sessizken toplanır, ses çıkınca dağılır.
// Mikrofon yalnız anlık ses düzeyi için okunur; kayıt yok, ağa giden bir şey yok.
(()=>{
const SOZ=[ // [cümle, künye, sahne]; boş cümle: romanda da kimsenin duymadığı söz
 ['Havada asılı kalan kireç tozu, sesin boşalttığı yere yavaş yavaş çöktü.','s. 66','Şam. Müezzin eski Roma burcunda elini kulağına götürdü, inşaatın gürültüsü kesildi.'],
 ['“Öyle demişim. Öyle görüyorum çünkü.”','Harezmî · s. 106','Avluya sessizlik çöktü. Herkes yaşlı adamın cevabını bekliyor.'],
 ['','s. 108','Yaşlı adam İbn Şihab’ın kulağına eğildi, bir şey söyledi. Kısa bir şey, bir cümle, belki iki.'],
 ['O susma, cümlelerin hepsinden uzun sürdü.','s. 122','Kervan kalkmak üzere. Bekir’in babası bir muhafızla, oğullarının bilmediği dilde konuşuyor.'],
 ['“Ben o günlerde doğmamıştım.”','Mahmud · s. 231','Medine. Bir talebe yaşlı Mahmud’a ilk vahyi sordu, halka sustu.']
];
const TOPLA=7,OKU=5.5; // sn: cümlenin toplanması, toplandıktan sonra durması
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
let yazi=null,W,H,D,P=[],tane,kip=null,basla=0,i=-1,dolu=0,bekle=0,sessizTop=0,enUzun=0,simdiki=0,sessiz=false,son=0;
function boyut(){D=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D;if(i>=0&&i<SOZ.length)hedefle(SOZ[i])}
function kur(){tane=Math.min(5200,Math.round(innerWidth*innerHeight/70));P=Array.from({length:tane},()=>({x:Math.random()*W,y:Math.random()*H,hx:0,hy:0,v:0,vx:0,vy:0,s:Math.random(),yazi:false}))}
function hedefle([s,k]){
 const t=document.createElement('canvas');t.width=W;t.height=H;const c=t.getContext('2d',{willReadFrequently:true});
 const en=Math.min(W*.86,900*D);let f=Math.min(W*.105,64*D),sat;
 for(;;){c.font=`500 ${f}px "Cormorant Garamond",Georgia,serif`;sat=[];let r='';for(const w of s.split(' ')){const y=r?r+' '+w:w;if(c.measureText(y).width>en&&r){sat.push(r);r=w}else r=y}sat.push(r);if(sat.length*f*1.2<H*.6&&sat.every(x=>c.measureText(x).width<=en))break;f*=.92}
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';
 const y0=H*.46-(sat.length-1)*f*.6;sat.forEach((x,n)=>c.fillText(x,W/2,y0+n*f*1.2));
 const d=c.getImageData(0,0,W,H).data,n=[];for(let y=0;y<H;y+=1)for(let x=y%2;x<W;x+=2)if(d[(y*W+x)*4+3]>120)n.push(x,y);
 // toz toplandıktan sonra harfler netleşsin diye aynı yazının temiz hâli
 if(!s){c.font=`italic 500 ${30*D}px "Cormorant Garamond",Georgia,serif`;c.fillText('Kimse duymadı.',W/2,H*.46)}
 yazi=t;c.globalCompositeOperation='source-in';c.fillStyle='#f2d9a6';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';c.fillStyle='#b3a382';c.font=`${Math.max(15*D,f*.3)}px "EB Garamond",Georgia,serif`;c.fillText(k,W/2,y0+sat.length*f*1.2+f*.25);
 const m=n.length/2;P.forEach((p,j)=>{p.yazi=m>0&&j<tane*.94;if(p.yazi){const q=Math.floor((j+p.s)/(tane*.94)*m)%m;p.hx=n[q*2];p.hy=n[q*2+1]}});
}
function siradaki(){i++;dolu=0;bekle=0;if(i>=SOZ.length)return bitir();hedefle(SOZ[i]);$('okunan').textContent='';$('on').textContent=SOZ[i][2]}
// --- sessizlik ölçümü
let an=null,buf,taban=0,ornek=[],akis=null,parmak=null,ses=0;
function duzey(){an.getFloatTimeDomainData(buf);let t=0;for(const v of buf)t+=v*v;return Math.sqrt(t/buf.length)}
async function mikrofon(){
 $('hata').textContent='';
 try{akis=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const A=new(window.AudioContext||window.webkitAudioContext)();await A.resume();an=A.createAnalyser();an.fftSize=1024;buf=new Float32Array(1024);A.createMediaStreamSource(akis).connect(an);mikrofon.A=A;yola('mik')}
 catch(e){$('hata').textContent='Mikrofon açılamadı. Parmağınızla da deneyebilirsiniz: ekrana dokunup kıpırdamadan durun.'}}
function sessizMi(t){
 if(kip==='mik'){const d=duzey();ses+=(d-ses)*(d>ses?.5:.12);
  if(t-basla<1.4){ornek.push(d);return false}
  if(!taban){ornek.sort((a,b)=>a-b);taban=Math.min(.03,ornek[Math.floor(ornek.length*.3)]||.002)}
  // Ortam ağır ağır değişirse (klima, sokak) taban da uyar; konuşma uymaz.
  taban+=(Math.min(ses,.03)-taban)*(ses<taban?.02:.0004);
  return ses<Math.max(.006,taban*2.4)}
 return !!parmak&&t-parmak.t>.35}
cv.addEventListener('pointerdown',e=>{if(kip!=='el')return;parmak={x:e.clientX,y:e.clientY,t:performance.now()/1000}});
addEventListener('pointermove',e=>{if(parmak&&Math.hypot(e.clientX-parmak.x,e.clientY-parmak.y)>9)parmak={x:e.clientX,y:e.clientY,t:performance.now()/1000}});
for(const o of['pointerup','pointercancel'])addEventListener(o,()=>parmak=null);cv.addEventListener('contextmenu',e=>e.preventDefault());
let kilit=null;
function yola(k){kip=k;basla=performance.now()/1000;taban=0;ornek=[];sessizTop=enUzun=simdiki=0;i=-1;$('giris').classList.add('git');$('son').hidden=true;$('hal').hidden=false;$('on').hidden=false;siradaki();try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(x=>kilit=x).catch(()=>{})}catch(e){}}
const sureYaz=s=>{s=Math.round(s);const d=Math.floor(s/60);return(d?d+' dakika ':'')+(s%60||!d?s%60+' saniye':'')};
function bitir(){kip=null;P.forEach(p=>p.yazi=false);$('hal').hidden=true;$('on').hidden=true;if(akis){akis.getTracks().forEach(t=>t.stop());akis=null;mikrofon.A&&mikrofon.A.close()}if(kilit){kilit.release().catch(()=>{});kilit=null}
 $('sure').textContent=`${sureYaz(sessizTop).trim()} sustunuz. En uzunu ${sureYaz(enUzun).trim()} sürdü.`;$('son').hidden=false}
function cizim(ms){
 const t=ms/1000,dt=Math.min(.05,t-son||0);son=t;
 if(kip){const s=sessizMi(t);
  if(s){sessizTop+=dt;simdiki+=dt;enUzun=Math.max(enUzun,simdiki);dolu=Math.min(1,dolu+dt/TOPLA)}
  else{if(sessiz&&dolu>.15)P.forEach(p=>{const a=Math.random()*6.3,h=(2+Math.random()*9)*D*dolu*(az?.2:1);p.vx+=Math.cos(a)*h;p.vy+=Math.sin(a)*h-2*D});simdiki=0;dolu=Math.max(0,dolu-dt*1.6);bekle=0}
  sessiz=s;
  if(dolu>=1){if(!bekle)$('okunan').textContent=SOZ[i][0]||'Kimse duymadı.';bekle+=dt;if(bekle>OKU)siradaki()}
  $('igne').style.setProperty('--d',dolu*100+'%');
  const m=kip==='mik'&&t-basla<1.4?'Ortamı dinliyorum…':s?(dolu>=1?'':SOZ[i]&&!SOZ[i][0]?'Bekleyin':'Söz toplanıyor'):kip==='mik'?'Bir ses var':'Ekrana dokunun, kıpırdamadan tutun';if($('halm').textContent!==m)$('halm').textContent=m}
 g.fillStyle='#0b0906';g.fillRect(0,0,W,H);
 const e=dolu*dolu*(3-2*dolu);
 for(let n=0;n<P.length;n++){const p=P[n];
  const ak=az?.15:1;p.vx+=(Math.sin(t*.4+p.s*40+p.y/H*5)*.03+.012)*D*ak;p.vy+=Math.cos(t*.33+p.s*60+p.x/W*5)*.026*D*ak;
  const esik=p.s*.72,c=p.yazi&&kip?Math.max(0,Math.min(1,(e-esik)/.28)):0;
  if(c){p.vx+=(p.hx-p.x)*.035*c;p.vy+=(p.hy-p.y)*.035*c;p.vx*=1-.2*c;p.vy*=1-.2*c}
  if(sessiz&&kip&&!c)p.vy+=.02*D*(.4+p.s);p.vx*=.965;p.vy*=.965;p.x+=p.vx;p.y+=p.vy;
  if(!c){if(p.x<-9)p.x=W+8;if(p.x>W+9)p.x=-8;if(p.y<-9)p.y=H+8;if(p.y>H+9)p.y=-8}
  const r=(c?.62+p.s*.35:.4+p.s*.75)*D;g.globalAlpha=c?.45+.55*c:.16+p.s*.34;g.fillStyle=p.s>.85?'#fff3d6':p.s>.4?'#e6c88f':'#b98d52';g.fillRect(p.x-r/2,p.y-r/2,r*1.5,r*1.5)}
 const net=kip&&yazi?Math.max(0,(dolu-.86)/.14):0;if(net){g.globalAlpha=net;g.drawImage(yazi,0,0)}
 g.globalAlpha=1;requestAnimationFrame(cizim)}
$('mik').onclick=mikrofon;$('el').onclick=()=>yola('el');
$('yine').onclick=()=>{$('son').hidden=true;$('giris').classList.remove('git')};
$('paylas').onclick=async()=>{const v={title:'Siz susunca',text:`${sureYaz(sessizTop).trim()} sustum. Şam’da inşaatın durduğu andan Medine’deki halkaya, romanın beş susuşu. Sayfa yalnız susunca açılıyor.`,url:'https://evrenintaniklari.com/sus/'};
 try{if(navigator.share)await navigator.share(v);else{await navigator.clipboard.writeText(v.text+' '+v.url);$('paylas').textContent='Kopyalandı'}}catch(e){}};
addEventListener('resize',boyut);
document.addEventListener('visibilitychange',()=>{if(document.hidden){simdiki=0;parmak=null}});
boyut();kur();(document.fonts?Promise.all(['','italic '].map(k=>document.fonts.load(k+'500 40px "Cormorant Garamond"','ışğ'))).catch(()=>{}):Promise.resolve()).then(()=>requestAnimationFrame(cizim));
})();
