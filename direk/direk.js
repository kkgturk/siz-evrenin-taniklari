// Asıl iş ekranın dışında: okur gerçek bir taşa gider. Sayfa yalnız gidiş saatini ve cevabı bu cihazda tutar.
(()=>{
const {$,ekran,oku,yaz}=ET,LS='et-direk',cv=$('c'),TUT=40;let git=0,el=false,isi=0,cam=false,t0=0;
$('z').style.backgroundImage='url(img/golge.webp)';$('g').style.backgroundImage='url(img/gunes.webp)';
const gun=o=>$('g').style.opacity=o;
const son=m=>{gun(1);$('hal').hidden=true;$('sp').textContent=m;ekran('son')};
$('git').onclick=()=>{git=Date.now();$('acele').textContent='';ekran('yolda')};
$('dondum').onclick=()=>{if(Date.now()-git<15000){$('acele').textContent='Bu kadar çabuk mu? Mahmud bekler, gidip dokunun.';return}ekran('soyle')};
const soyledi=s=>{const o=oku(LS,null),h=new Date().getHours(),gunduz=h>=8&&h<18;
 if(o&&o.s!==s){yaz(LS,null);return son(s==='sicak'?'Aynı taşa iki kez dokundunuz ve değiştiğini kendi avucunuzdan öğrendiniz.':'Önce sıcaktı, şimdi soğuk. Çocuğun sözünü tersinden buldunuz.')}
 yaz(LS,{s,t:o?o.t:Date.now()});yarim(s,gunduz,!!o)};
$('soguk').onclick=()=>soyledi('soguk');$('sicak').onclick=()=>soyledi('sicak');
function yarim(s,gunduz,ikinci){$('yq').textContent=s==='soguk'?'“Soğuk,” dedi, “ama…”':'Sıcak.';
 $('yp').textContent=ikinci?(s==='soguk'?'Hâlâ soğuk. Güneş ona uğramamış olabilir. Acelesi yok.':'Hâlâ sıcak. Gölgeye düşünce bir daha bakın.'):s==='soguk'?(gunduz?'Çocuğun cümlesi burada bitmiyor. Gerisi aynı taşta: üstüne güneş vurduğunda bir daha dokunun.':'Çocuğun cümlesi burada bitmiyor. Gerisini yarın aynı taş söyleyecek; güneş vurunca bir daha dokunun.'):'Demek güneş sizden önce dokunmuş. Akşam ya da sabah erken, gölgedeyken aynı taşa bir daha uğrayın.';
 $('yn').textContent='Bu sayfayı kapatabilirsiniz. Mahmud cevabınızı unutmaz.';ekran('yarim')}
$('tekrar').onclick=()=>{ekran('soyle')};$('bastan').onclick=()=>{yaz(LS,null);gun(0);isi=0;ekran('giris')};
$('pay').onclick=()=>ET.paylas($('pay'),'Soğuk mu, sıcak mı?','Kalk, en yakın taşa dokun, gel bana söyle: soğuk mu, sıcak mı?',ET.KOK+'/direk/');
// Taş yoksa cam: avuç ekranda kırk saniye kalır, cam gerçekten ısınır
$('cam').onclick=()=>{cam=true;isi=0;ekran('');$('hal').hidden=false;$('hm').textContent='Avucunuzu cama koyun. Soğuk.';ET.uyanik(true);t0=performance.now()/1000;requestAnimationFrame(kare)};
const parmak=new Set();cv.addEventListener('pointerdown',e=>{parmak.add(e.pointerId);el=true});for(const o of['pointerup','pointercancel'])addEventListener(o,e=>{parmak.delete(e.pointerId);el=parmak.size>0});cv.addEventListener('contextmenu',e=>e.preventDefault());cv.style.touchAction='none';
function kare(ms){const t=ms/1000,dt=Math.min(.05,t-t0);t0=t;if(!cam)return;isi=Math.max(0,Math.min(TUT,isi+(el?dt:-dt*.5)));$('cb').style.setProperty('--d',isi/TUT*100+'%');$('g').style.transition='none';gun(Math.pow(isi/TUT,1.4));
 const m=el?(isi<TUT*.35?'Soğuk.':isi<TUT*.75?'Kaldırmayın.':'Camı dinleyin: ısınıyor.'):isi?'Elinizi çektiniz, güneş çekildi.':'Avucunuzu cama koyun. Soğuk.';if($('hm').textContent!==m)$('hm').textContent=m;
 if(isi>=TUT){cam=false;$('g').style.transition='';ET.uyanik(false);return son('Camı güneş değil, siz ısıttınız. Yine de bir gün gerçek bir taşa uğrayın.')}requestAnimationFrame(kare)}
const o=oku(LS,null);if(o&&o.s){const h=new Date().getHours();yarim(o.s,h>=8&&h<18,false)}
})();
