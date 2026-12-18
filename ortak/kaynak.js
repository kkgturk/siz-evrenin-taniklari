/* Ziyaretçinin hangi kanaldan geldiğini (yalnız kanal adı, kişisel veri yok) tarayıcıda saklar.
   Bağlantılara ?r=x | fb | yt | ig | tt | wa | tg | mail | qr eklenir (?k= ve ?utm_source= de okunur).
   İlk geliş 'et-kaynak', son geliş 'et-kaynak-son'. Parametre yoksa yönlendiren siteden tahmin edilir.
   istek.js bu değeri tıklama ve bekleme listesi sayımına "kaynak:…" olarak ekler. */
(function(){try{
 var q=new URL(location.href).searchParams,izin=/^(x|fb|yt|ig|tt|wa|tg|mail|qr)$/,v='';
 ['r','utm_source','k'].some(function(a){var x=(q.get(a)||'').toLowerCase();if(izin.test(x)){v=x;return true}});
 if(!v&&document.referrer){var h=new URL(document.referrer).hostname.replace(/^www\.|^m\./,'');
  if(h!==location.hostname){v=/youtube|youtu\.be/.test(h)?'yt':/facebook|fb\.com/.test(h)?'fb':/(^|\.)x\.com|twitter|t\.co$/.test(h)?'x':/instagram/.test(h)?'ig':/tiktok/.test(h)?'tt':/google\./.test(h)?'arama':'site:'+h.slice(0,30)}}
 if(v){if(!localStorage.getItem('et-kaynak'))localStorage.setItem('et-kaynak',v);localStorage.setItem('et-kaynak-son',v)}
}catch(e){}})();
