// Vuruş düzeni: demir, demir, örs. Sallayınca sertlik, dokununca yer belirler.
(()=>{
const {$,ekran,az}=ET,cv=$('c'),g=cv.getContext('2d'),GEREK=8;
let W,H,D,im=null,A=null,t0=0;
const boyut=()=>{D=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*D;H=cv.height=innerHeight*D};
// --- ses: çınlayan demir, boğuk örs, su
function vur(cesit,siddet=1,{duvar=false,pn=0,ton=1}={}){A=ET.ses();const t=A.currentTime+.005,c=A.createGain(),lp=A.createBiquadFilter(),p=A.createStereoPanner?A.createStereoPanner():A.createGain();if(p.pan)p.pan.value=pn;
 lp.type='lowpass';lp.frequency.value=duvar?420:14000;c.gain.value=(duvar?1.5:.55)*siddet;c.connect(lp).connect(p).connect(A.destination);
 const o=cesit==='demir'?[[523,.16,.9],[1290,.12,.5],[2110,.09,.35],[3480,.05,.2]]:[[1180,1.5,.22],[2790,1.1,.16],[4630,.7,.1],[6900,.35,.05]];
 for(const[f,d,v]of o){const s=A.createOscillator(),e=A.createGain();s.type='sine';s.frequency.value=f*ton;e.gain.setValueAtTime(v,t);e.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(e).connect(c);s.start(t);s.stop(t+d+.02)}
 const n=ET.gurultu(),nf=A.createBiquadFilter(),ng=A.createGain();nf.type='bandpass';nf.frequency.value=cesit==='demir'?700:3200;ng.gain.setValueAtTime(cesit==='demir'?1:.25,t);ng.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(nf).connect(ng).connect(c);n.start(t);n.stop(t+.09)}
function cizirti(){A=ET.ses();const t=A.currentTime,n=ET.gurultu(),f=A.createBiquadFilter(),v=A.createGain();f.type='highpass';f.frequency.setValueAtTime(1800,t);f.frequency.exponentialRampToValueAtTime(5200,t+3);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.4,t+.08);v.gain.exponentialRampToValueAtTime(.001,t+3.4);n.connect(f).connect(v).connect(A.destination);n.start(t);n.stop(t+3.5)}
// --- 1. duvar: üç ustanın eli
const USTA=[{d:'DDD',ton:1.12,s:.5},{d:'DO',ton:.86,s:.62},{d:'DDO',ton:1,s:.56}].map(u=>({u,r:Math.random()})).sort((a,b)=>a.r-b.r).map(x=>x.u);
let calan=-1,zam=null,vn=0,yanlis=0;
function cal(i){clearInterval(zam);calan=i;vn=0;const u=USTA[i],v=()=>{vur(u.d[vn%u.d.length]==='D'?'demir':'ors',1,{duvar:true,pn:(i-1)*.6,ton:u.ton});vn++};v();zam=setInterval(v,u.s*1000);[...$('usta').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));$('bu').disabled=false}
['Soldaki usta','Karşıdaki usta','Sağdaki usta'].forEach((a,i)=>{const b=document.createElement('button');b.textContent=a;b.setAttribute('aria-pressed','false');b.onclick=()=>cal(i);$('usta').append(b)});
$('daya').onclick=()=>{ET.ses();ekran('duvar');cal(0)};
$('bu').onclick=()=>{if(USTA[calan].d==='DDO'){clearInterval(zam);kapi()}else{yanlis++;$('dp').textContent=yanlis<2?'Bu el başkasının. Babanız demiri hiç aralıksız dövmez.':'“İki vuruş dolu, bir vuruş boş; boş vuruş örse gelirdi.” (s. 70) Bir daha dinleyin.'}};
async function kapi(){$('z').style.backgroundImage='url(img/ors.webp)';$('z').style.opacity=1;ekran('ocak')}
// --- 2. ocak
let oyun=false,sallama=false,sira=0,tur=0,isi=1,catlak=0,parla=0,sonV=0,basT=0,kiv=[],buh=[],evre='',suT=0;
// örs yüzünün fotoğraftaki yeri (oran): demir sol yarıda, sağ yarı boş
const nok=(x,y)=>{const k=ET.kapla({width:756,height:1344},W,H);return[k[0]+x*k[2],k[1]+y*k[3],k[2]]};
function yol(){const p=Math.min(1,tur/GEREK),n=[];for(let i=0;i<=26;i++){const u=i/26,x=.13+u*.44,y=.665-u*.205,b=Math.max(0,(u-.42)/.58);n.push(nok(x+p*.05*Math.sin(b*3.1)-p*b*b*.1,y-p*b*b*.075+Math.sin(u*9)*.003*(1-p)))}return n}
function serit(n,en,renk){g.beginPath();const u=n.length;for(let k=0;k<2;k++)for(let i=0;i<u;i++){const j=k?u-1-i:i,a=n[Math.max(0,j-1)],b=n[Math.min(u-1,j+1)],q=Math.atan2(b[1]-a[1],b[0]-a[0])+(k?1:-1)*Math.PI/2,s=j/u,e=en*(s>.8?(1-s)/.2*.85+.15:1);g.lineTo(n[j][0]+Math.cos(q)*e,n[j][1]+Math.sin(q)*e)}g.closePath();g.fillStyle=renk;g.fill()}
function demir(){const n=yol(),w=n[0][2]*.024,a=n[0],b=n[n.length-1];
 g.save();g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=w*1.4;g.shadowOffsetY=w*.7;serit(n,w,'#1c1512');g.restore();
 const f=g.createLinearGradient(a[0],a[1],b[0],b[1]),k=isi*(evre==='su'?Math.max(0,1-suT/1.6):1),r=(o,c,l)=>f.addColorStop(o,`rgba(${c},${l*k})`);r(0,'60,20,10',0);r(.38,'120,26,8',.2);r(.6,'230,84,18',.95);r(.8,'255,166,60',1);r(1,'255,214,130',1);
 g.save();g.globalCompositeOperation='lighter';g.shadowColor=`rgba(255,110,30,${.9*k})`;g.shadowBlur=w*(3+parla*4);serit(n,w*.94,f);g.restore();
 // üst yüzdeki soluk tufal, çekiç izleri
 g.save();g.globalAlpha=.35;for(let i=9;i<26;i+=2){const[x,y]=n[i];g.fillStyle=i%4?'rgba(60,20,8,.6)':'rgba(255,240,200,.5)';g.beginPath();g.ellipse(x,y,w*.42,w*.2,-.45,0,7);g.fill()}g.restore();
 for(let c=0;c<catlak;c++){const[x,y]=n[15+c*3];g.strokeStyle='#120a06';g.lineWidth=w*.16;g.beginPath();g.moveTo(x-w*.7,y-w*.7);g.lineTo(x+w*.1,y-w*.1);g.lineTo(x-w*.1,y+w*.3);g.lineTo(x+w*.6,y+w*.8);g.stroke()}
 if(k>.05){const[x,y]=n[20],R=w*15,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(255,120,40,${(.26+parla*.3)*k})`);q.addColorStop(1,'rgba(255,90,20,0)');g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2);g.globalCompositeOperation='source-over'}}
function ciz(ms){const t=ms/1000,dt=Math.min(.05,t-t0);t0=t;g.clearRect(0,0,W,H);if(!evre)return;
 if(evre==='dov'){isi=Math.max(.25,isi-dt*(t-sonV>2.2?.12:.012));if(t-sonV>3.5&&sonV&&oyun){sonV=t;isi=Math.min(1,isi+.4);soyle('Demir soğuyor. Ağabeyiniz körüğü çekti, devam edin.')}}
 parla*=Math.exp(-dt*7);demir();
 g.globalCompositeOperation='lighter';for(const k of kiv){k.x+=k.vx*dt;k.y+=k.vy*dt;k.vy+=H*1.1*dt;k.o-=dt*1.5;if(k.o>0){g.strokeStyle=`rgba(255,${150+k.o*90|0},70,${k.o})`;g.lineWidth=1.6*D;g.beginPath();g.moveTo(k.x,k.y);g.lineTo(k.x-k.vx*.022,k.y-k.vy*.022);g.stroke()}}kiv=kiv.filter(k=>k.o>0);g.globalCompositeOperation='source-over';
 if(evre==='su'){suT+=dt;if(suT<2.4&&buh.length<120){const[x,y]=nok(.35+Math.random()*.25,.5);buh.push({x,y,r:W*.05,o:.3,vx:(Math.random()-.5)*W*.22})}for(const b of buh){b.y-=H*.1*dt;b.x+=b.vx*dt;b.r+=W*.2*dt;b.o-=dt*.1;if(b.o<=0)continue;const q=g.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);q.addColorStop(0,`rgba(214,206,194,${b.o*.5})`);q.addColorStop(1,'rgba(214,206,194,0)');g.fillStyle=q;g.fillRect(b.x-b.r,b.y-b.r,b.r*2,b.r*2)}if(suT>4.4&&$('son').hidden)bitir()}
 requestAnimationFrame(ciz)}
const soyle=m=>$('hm').textContent=m;
function vurus(demire){const t=performance.now()/1000;if(!oyun||t-basT<.2)return;basT=t;const bek=sira%3<2;vur(demire?'demir':'ors',demire?1:.6);ET.titre(demire?35:12);sonV=t;
 if(demire){parla=1;const[x,y]=nok(.5,.475);for(let i=0;i<(az?8:26);i++){const a=-Math.PI*Math.random(),h=W*(.3+Math.random()*.9);kiv.push({x,y,vx:Math.cos(a)*h,vy:Math.sin(a)*h*.8,o:.5+Math.random()*.6})}}
 if(demire===bek){sira++;isi=demire?isi:Math.min(1,isi+.12);if(sira%3===0){tur++;soyle(tur===1?'Böyle. Aynısını sürdürün.':'')}else if(tur<1)soyle(sira%3===2?'Şimdi örse, boş.':'Demire bir daha.')}
 else if(demire){catlak=Math.min(3,catlak+1);sira-=sira%3;tur=Math.max(0,tur-1);soyle('Dinlenmeden vurdunuz, demir çatladı. Baştan: iki dolu, bir boş.')}
 else{sira-=sira%3;soyle('Erken durdunuz. İki kez demire, sonra örse.')}
 $('cb').style.setProperty('--d',tur/GEREK*100+'%');if(tur>=GEREK){oyun=false;ET.uyanik(false);soyle('Orak suya giriyor.');setTimeout(()=>{evre='su';suT=0;cizirti()},900)}}
function bitir(){$('hal').hidden=true;$('sp').textContent=catlak?`Orağınız ${catlak===1?'bir':catlak===2?'iki':'üç'} çatlakla sudan çıktı. Tarlada iş görür, komşu ses etmez.`:'Orak sudan çatlaksız çıktı. Babanız “Tamam” demez, bir sonrakini uzatır.';ekran('son')}
function basla(s){sallama=s;oyun=true;evre='dov';sira=tur=catlak=0;isi=1;sonV=0;kiv=[];buh=[];ekran('');$('hal').hidden=false;$('cb').style.setProperty('--d','0%');soyle(s?'Sert indirin: demire.':'Kızgın demire dokunun.');t0=performance.now()/1000;ET.uyanik(true);requestAnimationFrame(ciz)}
$('dokun').onclick=()=>basla(false);
$('salla').onclick=async()=>{const v=await ET.hareket();let geldi=false;const d=()=>geldi=true;addEventListener('devicemotion',d,{once:true});await new Promise(r=>setTimeout(r,500));if(v&&geldi)basla(true);else{const p=$('ocak').querySelector('.not');p.textContent='Bu cihaz hareketi bildirmiyor. Ekrana dokunarak vurun: iki kez demire, bir kez örsün boş yüzüne.';p.classList.add('hata')}};
// sallama: tepe ivmesi; sert vuruş demir, hafif vuruş örs
let tepe=0,tepeT=0;addEventListener('devicemotion',e=>{if(!oyun||!sallama)return;const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;const m=Math.abs(Math.hypot(a.x,a.y,a.z)-9.8),t=performance.now()/1000;if(m>5&&m>tepe){tepe=m;tepeT=t}else if(tepe&&t-tepeT>.07){const s=tepe;tepe=0;if(t-basT>.28)vurus(s>15)}});
cv.addEventListener('pointerdown',e=>{if(!oyun||sallama)return;const x=e.clientX*D,y=e.clientY*D,n=yol();const u=Math.min(...n.map(q=>Math.hypot(q[0]-x,q[1]-y))),o=nok(.70,.44),k=Math.hypot(o[0]-x,o[1]-y);if(Math.min(u,k)<n[0][2]*.24)vurus(u<=k)});
addEventListener('keydown',e=>{if(!oyun)return;if(e.key==='d'||e.key===' '){vurus(true);e.preventDefault()}if(e.key==='o'||e.key==='ö')vurus(false)});
$('yine').onclick=()=>{evre='';ekran('ocak')};$('pay').onclick=()=>ET.paylas($('pay'),'İki vuruş dolu, bir vuruş boş','Bir orak dövdüm: iki vuruş demire, bir vuruş örse. Boş vuruşu unutursan demir çatlıyor.',ET.KOK+'/cekic/');
addEventListener('resize',boyut);boyut();document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInterval(zam)});
})();
