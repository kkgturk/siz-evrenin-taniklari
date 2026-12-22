// Zincir ya telefon elden ele verilerek ya da #z= bağlantısıyla yürür. Serbest yazı yok: her halka yalnız kelime numarası taşır. Sunucu yok.
(()=>{
const {$,ekran}=ET;
// İlk on kelime romandaki sözün kendisi (İnal, s. 162); gerisi söylentinin getirebileceği kelimeler.
const K=['henüz','ne','olduğunu','bilmiyoruz','bulaşıcı','bir şey','olabilir','uzak','dur','kesin','humma','kervanın','yarısı','yakalanmış','diyorlar','yakında','herkes','bulaşıcıymış','tabipler','kaçmış','ölmüş','var','değil','yaklaşma'];
const ILK=[0,1,2,3,4,5,6,7,8],EN=12,HALKA=8;
let Z=[ILK],secili=[],sr=null,surer=false;
const cumle=a=>{const s=a.map(i=>K[i]).join(' ');return s?s[0].toLocaleUpperCase('tr')+s.slice(1)+'.':'…'};
const h=/^#z=([\d.,]+)$/.exec(location.hash);
if(h){const g=h[1].split(',').slice(0,HALKA).map(p=>p.split('.').filter(Boolean).map(Number).filter(n=>n>=0&&n<K.length).slice(0,EN)).filter(p=>p.length);if(g.length)Z=[ILK,...g];
 $('giris').querySelector('h1').textContent='Size bir şey fısıldanacak';$('giris').querySelector('p').textContent=`Kervanda bir söz kulaktan kulağa yürüyor. Sizden önce ${g.length} kişi duydu, sıra sizde.`}
// Fısıltı: kelime görünüp geçer; Türkçe ses varsa telefon kulağa da söyler.
let tr=null;const sesler=()=>{try{tr=speechSynthesis.getVoices().find(v=>/^tr/i.test(v.lang))||tr}catch(e){}};sesler();try{speechSynthesis.onvoiceschanged=sesler}catch(e){}
function nefes(){try{const A=ET.ses(),s=ET.gurultu(),f=A.createBiquadFilter(),v=A.createGain(),t=A.currentTime;f.type='bandpass';f.frequency.value=2400+Math.random()*1600;f.Q.value=1.4;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.09,t+.05);v.gain.linearRampToValueAtTime(0,t+.3);s.connect(f).connect(v).connect(A.destination);s.start();s.stop(t+.32)}catch(e){}}
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
async function fisilda(){if(surer)return;surer=true;const a=Z[Z.length-1];$('kim').textContent=`${Z.length}. kulak`;$('kelime').textContent='';ekran('soz');
 if(tr){const u=new SpeechSynthesisUtterance(cumle(a));u.voice=tr;u.lang='tr-TR';u.volume=.55;u.rate=1.02;u.pitch=.8;setTimeout(()=>speechSynthesis.speak(u),900)}
 await bekle(1000);for(const i of a){$('kelime').textContent=K[i];if(!tr)nefes();await bekle(430)}$('kelime').textContent='';await bekle(1500);kur();surer=false}
function kur(){secili=[];const k=K.map((_,i)=>i).sort((x,y)=>K[x].localeCompare(K[y],'tr'));$('kel').replaceChildren(...k.map(i=>{const b=document.createElement('button');b.textContent=K[i];b.dataset.i=i;b.onclick=()=>{if(secili.length<EN&&!secili.includes(i)){secili.push(i);yazdir()}};return b}));yazdir();ekran('kur')}
function yazdir(){$('cumle').textContent=secili.length?cumle(secili):'…';for(const b of $('kel').children)b.disabled=secili.includes(+b.dataset.i);$('ver').disabled=secili.length<2;$('sil').disabled=!secili.length}
$('sil').onclick=()=>{secili.pop();yazdir()};$('duy').onclick=()=>{ET.ses();fisilda()};
$('ver').onclick=()=>{Z.push(secili.slice());const n=Z.length-1,dolu=n>=HALKA;
 $('gp').textContent=dolu?'Söz kervanın sonuna vardı.':`Söz ${n} ağızdan geçti. Sıradaki ona yalnız bir kez kulak verecek.`;$('el').hidden=$('bag').hidden=dolu;$('acz').hidden=n<2;$('gn').textContent=n<2?'Zincir en az iki ağızdan sonra açılabilir.':'';ekran('gec')};
$('el').onclick=()=>{$('giris').querySelector('h1').textContent='Size bir şey fısıldanacak';$('giris').querySelector('p').textContent='Hazır olunca kulağınızı uzatın. Söz bir kez söylenir.';ekran('giris')};
$('bag').onclick=()=>ET.paylas($('bag'),'Kulaktan kulağa','Sana bir şey fısıldayacağım, bir kez. Sen de birine geçir.',`${ET.KOK}/fisilti/#z=${Z.slice(1).map(a=>a.join('.')).join(',')}`);
$('acz').onclick=()=>{$('lis').replaceChildren(...Z.map((a,n)=>{const l=document.createElement('li'),s=document.createElement('small');l.textContent=n?cumle(a):'Henüz ne olduğunu bilmiyoruz, bulaşıcı bir şey olabilir. Uzak dur.';s.textContent=n?`${n}. ağız`:'İnal’ın söylediği';l.append(s);return l}));
 const son=Z[Z.length-1],kal=ILK.filter(i=>son.includes(i)).length,ek=son.filter(i=>!ILK.includes(i)).length;
 $('kiyas').textContent=`İlk sözün ${ILK.length} kelimesinden ${kal} tanesi yerine vardı`+(ek?`, yolda ${ek} yeni kelime eklendi.`:'.');ekran('zincir')};
$('yine').onclick=()=>{location.hash='';location.reload()};
})();
