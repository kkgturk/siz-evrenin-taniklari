// Yalancı fecir dikine durur ve söner, gerçek fecir ufka enine yayılır. Alttaki hesap kendi şehrinin güneşini cihazda bulur.
(()=>{
const {$,ekran}=ET,cv=$('c'),g=cv.getContext('2d'),UFUK=.408;
let W,H,im=null,t0=0,T=0,yurur=false,oldu=0,hatalar=0,P=null,yild=[];
const r=(a,b)=>a+Math.random()*(b-a),k01=x=>Math.max(0,Math.min(1,x)),yum=x=>{x=k01(x);return x*x*(3-2*x)};
const boyut=()=>{const D=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D;yild=Array.from({length:170},()=>[Math.random()*W,Math.pow(Math.random(),1.2),Math.random()]);if(!yurur)ciz(0)};
function ciz(t,p=P){if(!im){g.fillStyle='#0b0906';g.fillRect(0,0,W,H);return}
 const s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s,x=(W-w)/2,y=H>W?(H-h)/2:H*.62-h*UFUK,u=y+h*UFUK;
 const g2=p?k01((t-p.g)/52):0,gun=p?k01((t-p.g-46)/26):0,yal=p?yum((t-p.y)/5)*(1-yum((t-p.y-10)/5)):0;
 g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle='#02040a';g.fillRect(0,0,W,H);
 g.globalAlpha=.3+.7*yum(g2);g.drawImage(im,x,y,w,h);
 g.save();g.beginPath();g.rect(0,0,W,u);g.clip();
 g.globalAlpha=1;for(const[a,b,c]of yild){const o=(1-yum(g2*1.8))*(.25+c*.7)*(ET.az?1:.8+.2*Math.sin(t*2+c*60));if(o>.02){g.fillStyle=`rgba(225,232,255,${o})`;const z=(c>.9?2.4:1.4)*H/1700;g.fillRect(a,b*u*.97,z,z)}}
 g.globalCompositeOperation='lighter';
 if(yal){ // dikine: ufuktan yukarı daralan, hafif yatık soluk ışık
  g.globalAlpha=yal;g.drawImage(koni,W*.56-W*.55,0,W*1.1,u);g.globalAlpha=1}
 if(g2){const b=u*(.05+.95*Math.pow(g2,.8)),f=g.createLinearGradient(0,u,0,u-b),o=yum(g2*3.2);
  f.addColorStop(0,`rgba(${150+105*g2|0},${150+10*g2|0},${165-85*g2|0},${.62*o})`);f.addColorStop(.28,`rgba(${120+110*g2|0},${135+30*g2|0},${165-20*g2|0},${.36*o})`);f.addColorStop(1,'rgba(60,85,140,0)');g.fillStyle=f;g.fillRect(0,u-b,W,b)}
 const sy=u+H*.022-gun*H*.075,sx=W*.6,R=Math.min(W,H)*.032;
 if(g2>.55){const o=yum((g2-.55)/.45)*(.35+.65*gun),q=g.createRadialGradient(sx,sy,0,sx,sy,W*.75);q.addColorStop(0,`rgba(255,196,110,${.95*o})`);q.addColorStop(.12,`rgba(255,150,70,${.42*o})`);q.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=q;g.fillRect(0,0,W,u)}
 if(gun){g.globalCompositeOperation='source-over';g.fillStyle='#fffdf4';g.beginPath();g.arc(sx,sy,R,0,7);g.fill()}
 g.restore();
 // yer: gün ağardıkça aynı fotoğraf açılır, sonra ısınır
 g.save();g.beginPath();g.rect(0,u,W,H-u);g.clip();g.globalCompositeOperation='lighter';g.globalAlpha=yum(g2)*.55;g.drawImage(im,x,y,w,h);g.globalAlpha=gun*.9;g.drawImage(im,x,y,w,h);
 if(gun){const q=g.createLinearGradient(0,u,0,H);q.addColorStop(0,`rgba(255,150,70,${.2*gun})`);q.addColorStop(1,'rgba(255,140,60,0)');g.globalAlpha=1;g.fillStyle=q;g.fillRect(0,u,W,H-u)}g.restore();g.globalAlpha=1;g.globalCompositeOperation='source-over'}
// yalancı fecrin yumuşak konisi küçük bir tuvalde bir kez hesaplanır
const koni=(()=>{const c=document.createElement('canvas'),n=128;c.width=c.height=n;const k=c.getContext('2d'),d=k.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=1-y/(n-1),e=.17*(1-v)**1.25+.028,m=.5+v*.075,q=Math.exp(-(((x/n-m)/e)**2)*1.4)*Math.pow(1-v,1.15),i=(y*n+x)*4;d.data[i]=186;d.data[i+1]=196;d.data[i+2]=214;d.data[i+3]=(118+Math.random()*2)*q}k.putImageData(d,0,0);return c})();
const soyle=m=>{if($('hm').textContent!==m)$('hm').textContent=m};
let mesajT=0;
function kare(ms){const t=ms/1000,dt=Math.min(.1,t-t0);t0=t;if(!yurur)return;T+=dt;ciz(T);if(mesajT&&T>mesajT){mesajT=0;soyle(oldu?'Güneş doğmadan yola girilmez. İzleyin.':'')}
 if(!oldu&&T>P.g+50){oldu=-1;$('nobet').hidden=true;soyle('Fecir geçti. Kılavuz sizi beklemedi, kervanı durdurdu.')}
 if(T>P.g+76)return bitir();requestAnimationFrame(kare)}
let R=null;function ayak(){try{const A=ET.ses(),n=ET.gurultu(),f=A.createBiquadFilter(),v=A.createGain();f.type='bandpass';f.frequency.value=380;f.Q.value=.5;v.gain.value=.035;n.connect(f).connect(v).connect(A.destination);n.start();R=n}catch(e){}}
$('bekle').onclick=async()=>{const b=$('bekle');b.disabled=true;ayak();try{im=im||await ET.resim('img/havran.webp')}catch(e){b.disabled=false;return}const y=r(20,32);P={y,g:y+15+r(9,17)};T=0;oldu=0;hatalar=0;b.disabled=false;yurur=true;ekran('nobet');$('hal').hidden=false;soyle('Kervan yürüyor. Ufka bakın.');mesajT=6;ET.uyanik(true);t0=performance.now()/1000;requestAnimationFrame(kare)};
$('fecir').onclick=()=>{if(oldu)return;
 if(T>=P.g+2.5){oldu=T-P.g;$('nobet').hidden=true;soyle('Kervan durdu. Katarlar gevşedi, kimse bağırmadı.');mesajT=T+7;ET.titre(60)}
 else{hatalar++;mesajT=T+5;soyle(T>=P.y&&T<P.y+15?'“Yalancı fecirdi o, delil aldanmadı.” Kervan yürüyor.':'Ufukta bir şey yok. Kervan yürüyor.')}};
function bitir(){yurur=false;ET.uyanik(false);if(R){try{R.stop()}catch(e){}R=null}$('hal').hidden=true;$('sp').textContent=(oldu>0?(hatalar?`Kervanı ${hatalar} kez boşuna durdurmak istediniz, sonra gerçek fecri buldunuz.`:'Yalancı aydınlığa aldanmadınız.'):'Fecri kaçırdınız ama güneşi baştan sona gördünüz.')+' Bekir bunu hayatında ilk kez Havran’da yaptı.';ekran('son')}
$('yine').onclick=()=>ekran('giris');
document.addEventListener('visibilitychange',()=>{t0=performance.now()/1000});
// --- kendi göğünüz: güneşin yüksekliği (derece), dakikada bir taranır
const SEHIR={'İstanbul':[41.01,28.98],'Ankara':[39.93,32.86],'İzmir':[38.42,27.14],'Adana':[37,35.32],'Antalya':[36.9,30.7],'Balıkesir':[39.65,27.88],'Bursa':[40.19,29.06],'Denizli':[37.77,29.09],'Diyarbakır':[37.91,40.24],'Edirne':[41.68,26.56],'Erzurum':[39.9,41.27],'Eskişehir':[39.78,30.52],'Gaziantep':[37.07,37.38],'Hatay':[36.2,36.16],'Kars':[40.6,43.1],'Kayseri':[38.73,35.48],'Kocaeli':[40.77,29.94],'Konya':[37.87,32.48],'Malatya':[38.35,38.31],'Mardin':[37.31,40.74],'Mersin':[36.81,34.64],'Muğla':[37.22,28.36],'Sakarya':[40.77,30.4],'Samsun':[41.29,36.33],'Sivas':[39.75,37.02],'Şanlıurfa':[37.16,38.79],'Tekirdağ':[40.98,27.51],'Trabzon':[41,39.72],'Van':[38.5,43.38],'Berlin':[52.52,13.4],'Viyana':[48.21,16.37],'Şam':[33.51,36.31],'Medine':[24.47,39.61],'Mekke':[21.42,39.83]};
const rd=Math.PI/180;
function yuk(ms,[en,boy]){const n=ms/864e5+2440587.5-2451545,L=(280.46+.9856474*n)*rd,a=(357.528+.9856003*n)*rd,l=L+(1.915*Math.sin(a)+.02*Math.sin(2*a))*rd,e=(23.439-4e-7*n)*rd,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),d=Math.asin(Math.sin(e)*Math.sin(l)),st=(280.46062+360.98564737*n+boy)*rd;return Math.asin(Math.sin(en*rd)*Math.sin(d)+Math.cos(en*rd)*Math.cos(d)*Math.cos(st-ra))/rd}
function safak(yer,su){const b=Math.floor(su/6e4)*6e4;for(let i=0;i<2880;i++){const t=b+i*6e4;if(yuk(t,yer)<-.833&&yuk(t+6e4,yer)>=-.833){const gun=t+6e4;let f=gun;while(yuk(f,yer)>-18&&gun-f<4*36e5)f-=6e4;return{f,gun}}}return null}
let yer=null,ad='İstanbul',S=null;const saat=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'}),gunad=t=>new Date(t).toLocaleDateString('tr-TR',{weekday:'long',day:'numeric',month:'long'});
function yazSaat(){S=safak(yer,Date.now());if(!S)return;const s=[[saat(S.f),'Göğün ilk ağarması. Enine mi, dikine mi, bakın.'],[saat(S.gun),'Güneşin kenarı ufukta. Baştan sona izleyin.']];$('saat').replaceChildren(...s.map(([a,b])=>{const l=document.createElement('li'),m=document.createElement('small');l.textContent=a;m.textContent=b;l.append(m);return l}));
 $('tarif').textContent=`${ad}, ${gunad(S.gun)}. Doğuyu gören bir yer seçin. Şehir ışığında yalancı fecir görünmez; onu görmek için Bekir gibi yola çıkmak gerekir.`}
function simdi(){const s=safak(yer,Date.now());if(s&&Date.now()>=s.f){$('simdi').hidden=false;$('simdi').textContent=`Şu anda ${ad} göğünde fecir var, güneş ${saat(s.gun)}’te doğacak. Bu sayfayı bırakın, pencereye gidin.`}}
Object.keys(SEHIR).forEach(k=>{const o=document.createElement('option');o.textContent=k;$('il').append(o)});ad=SEHIR[ET.oku('et-sehir')]?ET.oku('et-sehir'):'İstanbul';yer=SEHIR[ad];$('il').value=ad;simdi();
$('il').onchange=()=>{ad=$('il').value;yer=SEHIR[ad];ET.yaz('et-sehir',ad);yazSaat()};
$('konum').onclick=()=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{yer=[p.coords.latitude,p.coords.longitude];ad='Bulunduğunuz yer';yazSaat()},()=>{$('konum').textContent='Konum alınamadı, şehir seçin'}):0;
$('gercek').onclick=$('gercek2').onclick=()=>{yazSaat();ekran('sehir')};
$('takvim').onclick=()=>{const z=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,''),b=S.gun-35*6e4;const m=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Evrenin Taniklari//Safak//TR','BEGIN:VEVENT','UID:'+S.gun+'@evrenintaniklari.com','DTSTAMP:'+z(Date.now()),'DTSTART:'+z(b),'DTEND:'+z(S.gun+10*6e4),'SUMMARY:Fecir: doğuya bak',`DESCRIPTION:Güneş ${saat(S.gun)} civarında doğuyor. Baştan sona izleyin. Siz Evrenin Tanıkları\\, s. 126`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Fecir','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([m],{type:'text/calendar'}));a.download='fecir.ics';document.body.append(a);a.click();a.remove()};
addEventListener('resize',boyut);boyut();
if(!im)ET.resim('img/havran.webp').then(i=>{im=i;if(!yurur)ciz(0)}).catch(()=>{});
})();
