// Okurun bu cihazdaki ortak numarası. İki eski biçim var: 'et-yuru-id' düz numara, 'et-yolcu' ise kervan kaydıdır (JSON).
// Bazı sayfalar bir süre 'et-yolcu'ya düz numara yazdı; o numara 'et-yuru-id'ye taşınır ki "Verilerimi sil" onu da silebilsin.
(()=>{
const gecerli=x=>typeof x==='string'&&/^[a-z0-9-]{16,64}$/i.test(x);
let id=null;
try{
 const y=localStorage.getItem('et-yolcu');id=localStorage.getItem('et-yuru-id');
 if(gecerli(y)){localStorage.removeItem('et-yolcu');if(!id){id=y;localStorage.setItem('et-yuru-id',y)}else if(id!==y)localStorage.setItem('et-eski-id',y)}
}catch(e){}
window.etKimlik=()=>{
 if(!gecerli(id)){id=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('et-yuru-id',id)}catch(e){}}
 return id};
})();
