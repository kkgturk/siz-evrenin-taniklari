/* İstek listesi tıklama sayacı: e-posta istemeden her tıklamayı Google Formlar'a tek satır olarak yazar.
   Sonuçlar: kkgturk hesabında "İstek listesi tıklamaları (evrenintaniklari.com)" formu → Yanıtlar. Kişisel veri gönderilmez. Her satırın sonunda gelinen kanal yazar (kaynak:yt, kaynak:x, kaynak:fb…; ilk>son), bkz. ortak/kaynak.js. */
(function(){
 var URL='https://docs.google.com/forms/d/e/1FAIpQLScACOTbLVtai1F5en_TFPxaMWNGuOzVLe5E7eFFVW-JPth0cg/formResponse',ALAN='entry.1608270070',gonderildi={};
 function gonder(ad){
  if(gonderildi[ad])return;gonderildi[ad]=1;
  var k='yok';try{k=localStorage.getItem('et-kaynak')||'yok';var son=localStorage.getItem('et-kaynak-son');if(son&&son!==k)k+='>'+son}catch(e){}
  var p=new URLSearchParams();p.append(ALAN,ad+' · kaynak:'+k);
  try{fetch(URL,{method:'POST',mode:'no-cors',keepalive:true,body:p})}catch(e){}
 }
 window.istekSay=gonder;
 document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href$="#bekle"],[data-istek]');if(!a)return;
  var ad=(a.getAttribute('data-istek')||a.textContent||'').replace(/\s+/g,' ').trim().slice(0,60);
  gonder(ad+' · '+location.pathname);
 },true);
})();
