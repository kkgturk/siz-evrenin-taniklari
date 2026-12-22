// Her on adımda bir arkaya dönülür; deve her seferinde uzaklaşır, altıncıda gözden kaybolur (s. 35), sonunda kendi gelir (s. 40).
(()=>{
const {$,ekran}=ET,cv=$('c'),g=cv.getContext('2d'),ON=10;
// bakışta devenin [boy, ayak yeri, görünürlük] değerleri; fotoğraftaki yeri [1, .712]
const BAK=[[.66,.655,1],[.42,.59,.95],[.27,.535,.85],[.17,.49,.7],[.1,.455,.5],[.05,.43,0]],BOY=[1,.712,1];
const SOZ=['Deve bıraktığınız yerde, size bakıyor.','Hâlâ orada. Sırtınızdaki yük ağırlaştı.','“Buralarda engerek, akrep olur mu?”','“Deve başının çaresine bakar, merak etme.”','Orada mı, taş mı, seçemediniz.','Gözden kayboldu.'];
let W,H,bos=null,dev=null,kapi=null,evre='giris',n=0,k=0,t0=0,bak=0,yurT=0,sall=0,yon=null,yon0=null,gosT=0,toplam=0,gercek=false,kisi=0;
const boyut=()=>{const D=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D};
const soyle=m=>{if($('hm').textContent!==m)$('hm').textContent=m};
function deve([b,ay,o]){if(!dev||o<=0)return;const[x,y,w,h]=ET.kapla(bos,W,H),px=x+w*(.5+(1-b)*.06),py=y+h*ay,dw=w*b,dh=h*b;g.globalAlpha=o;g.drawImage(dev,px-dw*.5,py-dh*.712,dw,dh);g.globalAlpha=1}
function ciz(ms){const t=ms/1000,dt=Math.min(.05,t-t0);t0=t;requestAnimationFrame(ciz);g.fillStyle='#0b0906';g.fillRect(0,0,W,H);if(!bos)return;
 const K=ET.kapla(bos,W,H);
 if(evre==='kapi'){if(kapi){gosT+=dt;const a=Math.min(1,gosT/2.6),q=ET.kapla(kapi,W,H),e=1-Math.pow(1-a,3);g.save();g.beginPath();g.rect(W/2-W*.5*e,0,W*e,H);g.clip();const z=1+.05*gosT/8;g.translate(W/2,H/2);g.scale(Math.min(z,1.06),Math.min(z,1.06));g.translate(-W/2,-H/2);g.drawImage(kapi,...q);g.restore();ET.kenar(g,q,W,H);if(gosT>4.2&&$('son').hidden)son()}return}
 if(evre==='yuru'||evre==='don'){ // önünüz: karanlık yokuş, adımla sallanır
  sall+=(yurT-sall)*(1-Math.exp(-dt*8));const s=1.5+Math.min(.5,(k*ON+n)*.008);g.save();g.translate(W/2,H*.4);g.scale(-s,s);g.translate(-W/2,-H*.5+Math.sin(sall*Math.PI)*H*.008);g.drawImage(bos,...K);g.restore();g.fillStyle=`rgba(4,6,14,${.5+k*.03})`;g.fillRect(0,0,W,H);return}
 g.drawImage(bos,...K);if(evre!=='son')deve(evre==='bak'?BAK[k]:BOY);ET.kenar(g,K,W,H);
 if(evre==='bak'){g.fillStyle=`rgba(5,8,18,${.06+k*.075})`;g.fillRect(0,0,W,H);gosT+=dt;if(gosT>(k===5?6:4.2))ilerle()}}
function adim(){if(evre!=='yuru')return;n++;toplam++;yurT++;$('cb').style.setProperty('--d',n/ON*100+'%');ET.titre(8);tak();soyle(n<ON?`${n}`:'');if(n>=ON)don()}
function tak(){try{const A=ET.ses(),s=ET.gurultu(),f=A.createBiquadFilter(),v=A.createGain(),t=A.currentTime;f.type='lowpass';f.frequency.value=900+Math.random()*400;v.gain.setValueAtTime(.0,t);v.gain.linearRampToValueAtTime(.16,t+.02);v.gain.exponentialRampToValueAtTime(.001,t+.2);s.connect(f).connect(v).connect(A.destination);s.start();s.stop(t+.22)}catch(e){}}
function don(){evre='don';yon0=yon;ET.titre([90,60,90]);$('at').textContent='Dönüp bak';$('adim').hidden=false;soyle(gercek&&yon!==null?'Durun. Arkanıza dönün.':'Durun.')}
function bakis(){if(evre!=='don')return;evre='bak';gosT=0;$('adim').hidden=true;soyle(SOZ[k])}
function ilerle(){k++;if(k>=BAK.length){evre='son';ET.uyanik(false);$('hal').hidden=true;ekran('cadir');return}n=0;evre='yuru';$('cb').style.setProperty('--d','0%');soyle(gercek?'On adım daha.':'Yola devam.');$('at').textContent='Adım at';$('adim').hidden=gercek}
async function basla(g1){gercek=g1;try{[bos,dev]=await Promise.all([bos||ET.resim('img/gece.webp'),dev||ET.resim('img/deve.webp')])}catch(e){return}ET.resim('img/kapi.webp').then(i=>kapi=i).catch(()=>{});
 k=n=toplam=0;evre='yuru';ekran(g1?'':'adim');$('at').textContent='Adım at';$('hal').hidden=false;$('cb').style.setProperty('--d','0%');soyle(g1?'Yürüyün. On adım.':'On adım atın.');ET.uyanik(true)}
$('otur').onclick=()=>{ET.ses();basla(false)};
$('yuru').onclick=async()=>{ET.ses();const v=await ET.hareket();let geldi=false;addEventListener('devicemotion',()=>geldi=true,{once:true});await new Promise(r=>setTimeout(r,500));if(v&&geldi)basla(true);else{const p=$('giris').querySelector('.not');p.textContent='Bu cihaz adımı bildirmiyor. “Oturduğum yerden” ile sürdürün.';p.classList.add('hata')}};
$('at').onclick=()=>evre==='don'?bakis():adim();
let ort=9.8,ust=false,sonA=0;addEventListener('devicemotion',e=>{if(!gercek||evre!=='yuru')return;const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const m=Math.hypot(a.x,a.y,a.z);ort+=(m-ort)*.04;const t=performance.now();if(!ust&&m-ort>1.15&&t-sonA>330){ust=true;sonA=t;adim()}else if(ust&&m-ort<.25)ust=false});
// telefonun arkasının baktığı yön (dik ya da yatık tutuşta)
addEventListener('deviceorientation',e=>{if(e.alpha==null)return;const r=Math.PI/180,a=e.alpha*r,b=(e.beta||0)*r,c=(e.gamma||0)*r;const dik=Math.abs(e.beta)>45;let x,y;if(dik){x=-Math.cos(a)*Math.sin(c)-Math.sin(a)*Math.sin(b)*Math.cos(c);y=-Math.sin(a)*Math.sin(c)+Math.cos(a)*Math.sin(b)*Math.cos(c)}else{x=-Math.sin(a)*Math.cos(b);y=Math.cos(a)*Math.cos(b)}yon=Math.atan2(x,y)/r;if(evre==='don'&&yon0!==null){const f=Math.abs(((yon-yon0+540)%360)-180);if(f>115)bakis()}});
$('arala').onclick=()=>{evre='kapi';gosT=0;ekran('')};
function son(){$('sp').textContent=`${toplam} adım yürüdünüz, altı kez dönüp baktınız. O ise arkanızdan gelmiş, çadırın önüne kadar.`;ekran('son')}
$('yine').onclick=()=>{evre='giris';ekran('giris')};$('pay').onclick=()=>ET.paylas($('pay'),'On adımda bir','Altmış adım yürüdüm, on adımda bir dönüp arkama baktım.',ET.KOK+'/ardina/');
addEventListener('resize',boyut);boyut();ET.resim('img/gece.webp').then(async i=>{dev=await ET.resim('img/deve.webp');bos=i}).catch(()=>{});requestAnimationFrame(ciz);
})();
