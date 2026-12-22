// Sahne sayfalarının ortak işleri: ekran değiştirme, hareket izni, ekranı uyanık tutma, paylaşma, ses.
window.ET=(()=>{
const $=i=>document.getElementById(i);let AC=null,kilit=null,gur=null;
const ekran=ad=>{document.querySelectorAll('main').forEach(m=>m.hidden=m.id!==ad);const m=$(ad);if(m){m.scrollTop=0;const h=m.querySelector('h1,blockquote');if(h){h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}}};
const izinIste=async T=>{try{if(T&&T.requestPermission)return await T.requestPermission()==='granted';return !!T}catch(e){return false}};
// iOS iki izni de dokunuşun içinde ister
const hareket=async()=>{const a=izinIste(window.DeviceMotionEvent),b=izinIste(window.DeviceOrientationEvent);return await a|await b};
const uyanik=async a=>{try{if(a){kilit=await navigator.wakeLock.request('screen')}else if(kilit){await kilit.release();kilit=null}}catch(e){}};
const paylas=async(b,baslik,text,url)=>{try{if(navigator.share)await navigator.share({title:baslik,text,url});else{await navigator.clipboard.writeText(text+' '+url);const e=b.textContent;b.textContent='Bağlantı kopyalandı';setTimeout(()=>b.textContent=e,2500)}return true}catch(e){return false}};
const titre=d=>{try{navigator.vibrate&&navigator.vibrate(d)}catch(e){}};
const ses=()=>{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();gur=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=gur.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(AC.state==='suspended')AC.resume();return AC};
const gurultu=()=>{ses();const s=AC.createBufferSource();s.buffer=gur;s.loop=true;return s};
const oku=(k,v)=>{try{const x=localStorage.getItem(k);return x?JSON.parse(x):v}catch(e){return v}},yaz=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
// Dikey fotoğraf telefonda ekranı kaplar; geniş ekranda boyuna sığar, kenarları karanlığa karışır.
const kapla=(im,W,H)=>{const s=W>H?H/im.height:Math.max(W/im.width,H/im.height);return[(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s]};
const kenar=(g,[x,,w],W,H)=>{if(x<=0)return;const e=w*.22;for(const[a,b]of[[x,x+e],[x+w,x+w-e]]){const f=g.createLinearGradient(a,0,b,0);f.addColorStop(0,'#0b0906');f.addColorStop(1,'rgba(11,9,6,0)');g.fillStyle=f;g.fillRect(Math.min(a,b)-1,0,e+2,H)}};
const resim=y=>new Promise((r,h)=>{const i=new Image();i.onload=()=>r(i);i.onerror=h;i.src=y});
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
return{$,ekran,hareket,uyanik,paylas,titre,ses,gurultu,oku,yaz,az,kapla,kenar,resim,KOK:'https://evrenintaniklari.com'};
})();
