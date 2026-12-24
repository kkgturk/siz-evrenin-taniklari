// Birinci şahıs yürüyüş motoru: geniş görselleri silindire sarar, yavaş ileri yaklaşır, bakınma + isteğe bağlı yürüyüş sallantısı, kodla ses.
import * as THREE from 'three';
import {sesMotoru} from './ses.js';
export function yurume(C){
const SAHNE=C.sahneler,SURE=C.sure||34;
const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);R.outputColorSpace=THREE.SRGBColorSpace;document.body.prepend(R.domElement);
const S=new THREE.Scene();const cam=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);cam.rotation.order='YXZ';
const ARC=THREE.MathUtils.degToRad(150),RAD=10;
const hfov=()=>2*Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov)/2)*cam.aspect);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
const loader=new THREE.TextureLoader();const mesh=[];
function yuz(tex){const asp=tex.image.width/tex.image.height;const h=RAD*ARC/asp;const g=new THREE.CylinderGeometry(RAD,RAD,h,96,1,true,Math.PI-ARC/2,ARC);
 const me=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide}));me.scale.x=-1;me.userData.h=h;me.visible=false;return me}
const _h=decodeURIComponent(location.hash.slice(1)),_b=Math.max(0,SAHNE.findIndex(s=>s.id&&s.id===_h));
// yalnız açılan sahne ile sıradaki yüklenir; ötekiler sırası gelince
const _ist={};function yukle(i){const s=SAHNE[i];if(!s||_ist[i])return;_ist[i]=1;loader.load(s.img,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();mesh[i]=yuz(t);S.add(mesh[i]);if(i===_b)basla()},undefined,()=>{_ist[i]=0})}
yukle(_b);
// toz/zerre
const TN=400,tp=new Float32Array(TN*3);for(let i=0;i<TN;i++){tp[i*3]=(Math.random()-.5)*8;tp[i*3+1]=(Math.random()-.5)*4;tp[i*3+2]=-Math.random()*8}
const tozG=new THREE.BufferGeometry();tozG.setAttribute('position',new THREE.BufferAttribute(tp,3));
const tozT=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');const r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,240,210,1)');r.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
const toz=new THREE.Points(tozG,new THREE.PointsMaterial({size:.03,map:tozT,transparent:true,opacity:.4,depthWrite:false}));S.add(toz);
// bakış
let yaw=0,pitch=0,dragging=false,lx=0,ly=0,gyro=false,g0=null,elle=-1e9;
const ip=$('ipucu');
R.domElement.addEventListener('pointerdown',e=>{dragging=true;lx=e.clientX;ly=e.clientY;R.domElement.setPointerCapture(e.pointerId);ip.style.opacity=0});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{if(!dragging)return;yaw+=(e.clientX-lx)*.0035;pitch+=(e.clientY-ly)*.003;lx=e.clientX;ly=e.clientY;elle=performance.now()});
if('DeviceOrientationEvent'in window&&matchMedia('(pointer:coarse)').matches){const b=$('bgyro');b.hidden=false;b.onclick=async()=>{try{if(DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted')return}}catch(e){}gyro=!gyro;g0=null;b.setAttribute('aria-pressed',gyro);ip.style.opacity=0}}
// telefon hareketini yumuşat (titremeyi süz)
let gy=0,gp=0;addEventListener('deviceorientation',e=>{if(!gyro||e.alpha==null)return;if(g0===null)g0={a:e.alpha,y:yaw};let d=e.alpha-g0.a;if(d>180)d-=360;if(d<-180)d+=360;gy=g0.y+d*Math.PI/180;gp=((e.beta||90)-85)*Math.PI/180*.7;elle=performance.now()});
// canlı sahne (video), sahnenin kendi ortam sesi, sesli kitap
const vk=document.createElement('video');vk.id='vkat';vk.muted=true;vk.playsInline=true;vk.loop=true;vk.setAttribute('playsinline','');vk.preload='none';R.domElement.after(vk);
const bd=document.createElement('button');bd.className='dinle';bd.setAttribute('aria-pressed','false');document.body.append(bd);
const dc=document.createElement('div');dc.className='dcubuk';document.body.append(dc);
let vkZ=[],dinle=false;const anl=new Audio();anl.preload='none';const amb=new Audio();amb.loop=true;amb.preload='none';
let gA=null,gN=null;function ag(){if(gA||!ses)return;const AC=ses.AC;gA=AC.createGain();gN=AC.createGain();gA.gain.value=0;AC.createMediaElementSource(amb).connect(gA).connect(AC.destination);AC.createMediaElementSource(anl).connect(gN).connect(AC.destination)}
function ortamDuzey(){if(!gA)return;const AC=ses.AC,s=SAHNE[Math.max(cur,0)];const v=(ses.acik&&s&&s.amb)?(dinle?.28:.9):0;gA.gain.setTargetAtTime(v,AC.currentTime,.8);gN.gain.setTargetAtTime(ses.acik?1:0,AC.currentTime,.3)}
function ortamSahne(i){const s=SAHNE[i];if(!ses)return;ag();if(s.amb){ses.sahne('sessiz');if(!amb.src.endsWith(s.amb)){amb.src=s.amb;}if(ses.acik)amb.play().catch(()=>{})}else{amb.pause();ses.sahne(s.ses)}ortamDuzey()}
function vidGoster(on){if(on){vk.classList.add('on');vk.play().catch(()=>{})}else{vk.classList.remove('on')}}
function vidSahne(i){vkZ.forEach(clearTimeout);vkZ=[];const s=SAHNE[i];if(!s.vid){vidGoster(false);setTimeout(()=>{if(!vk.classList.contains('on'))vk.removeAttribute('src')},1700);return}
 vk.src=s.vid;if(s.poster)vk.poster=s.poster;vidGoster(true);
 const dongu=()=>{vkZ.push(setTimeout(()=>{if(cur!==i)return;vidGoster(false);vkZ.push(setTimeout(()=>{if(cur!==i)return;if(dinle){vidGoster(true);dongu()}},(C.panoSure||14)*1000))},(C.vidSure||16)*1000))};dongu()}
R.domElement.addEventListener('pointerdown',()=>{vkZ.forEach(clearTimeout);vkZ=[];vidGoster(false)});
const dk=t=>{t=Math.round(t);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function dinleDugme(i){const s=SAHNE[i];anl.pause();dinle=false;bd.setAttribute('aria-pressed','false');dc.style.transform='scaleX(0)';
 if(!s.anl){bd.classList.remove('var');return}bd.classList.add('var');bd.innerHTML='🎧 Bu kısmı sesli dinleyin <b>'+(s.anlSure?dk(s.anlSure):'')+'</b>'}
// uzun alıntılarda düğme sözün üstüne binmesin
function dinleYer(){bd.style.bottom=Math.max(0,innerHeight-soz.getBoundingClientRect().top+10)+'px'}
addEventListener('resize',()=>{if($('sozq').textContent)dinleYer()});
bd.onclick=e=>{e.stopPropagation();const s=SAHNE[cur];if(!s||!s.anl)return;
 if(dinle){anl.pause();dinle=false;bd.setAttribute('aria-pressed','false');bd.innerHTML='🎧 Kaldığı yerden dinleyin <b>'+dk(anl.currentTime)+' / '+dk(anl.duration||s.anlSure||0)+'</b>';ortamDuzey();return}
 if(!ses||!ses.acik)sesAc(true);ag();if(!anl.src.endsWith(s.anl))anl.src=s.anl;dinle=true;bd.setAttribute('aria-pressed','true');bd.innerHTML='❚❚ Okunuyor <b>'+$('sozk').textContent+'</b>';
 anl.play().catch(()=>{});ortamDuzey();soz.style.opacity=1;if(s.vid&&!vk.classList.contains('on')){vidGoster(true);vidSahne(cur)}};
anl.addEventListener('timeupdate',()=>{if(anl.duration)dc.style.transform='scaleX('+(anl.currentTime/anl.duration)+')'});
anl.addEventListener('ended',()=>{dinle=false;bd.setAttribute('aria-pressed','false');bd.innerHTML='🎧 Yeniden dinleyin';dc.style.transform='scaleX(0)';ortamDuzey();yol=Math.min(yol,SURE-6)});
// düğmeler
let yuru=true,salla=false;
$('byur').onclick=e=>{yuru=!yuru;e.target.textContent=yuru?'❚❚ Dur':'▶ Yürü';e.target.setAttribute('aria-pressed',yuru)};
$('bsalla').onclick=e=>{salla=!salla;e.target.setAttribute('aria-pressed',salla)};
// ses: ilk dokunuşta açılır
let ses=null;const bses=$('bses');
function sesAc(v){if(!ses){ses=sesMotoru();ses.sahne(SAHNE[Math.max(cur,0)].ses)}ses.ac(v);ortamSahne(Math.max(cur,0));if(!v){amb.pause();anl.pause();dinle=false}else if(SAHNE[Math.max(cur,0)].amb)amb.play().catch(()=>{});bses.setAttribute('aria-pressed',v);bses.textContent=v?'Ses açık':'Ses kapalı'}
bses.onclick=e=>{e.stopPropagation();sesAc(!(ses&&ses.acik))};
addEventListener('pointerdown',function ilk(e){if(e.target.closest&&e.target.closest('#bses'))return;removeEventListener('pointerdown',ilk,true);ip.style.opacity=0;if(!ses)sesAc(true)},true);
// akış
let cur=-1,yol=0,walkT=0;const perde=$('perde'),soz=$('soz'),nk=$('nokta');
SAHNE.forEach((s,i)=>{const d=document.createElement('i');d.title=s.yer;d.onclick=()=>git(i);nk.append(d)});
let zam=[];function git(i){yukle(i);if(!mesh[i]){setTimeout(()=>git(i),300);return}
 zam.forEach(clearTimeout);zam=[];$('son').style.display='none';
 perde.style.opacity=cur<0?0:.9;
 zam.push(setTimeout(()=>{mesh.forEach((m,k)=>{if(m)m.visible=k===i});cur=i;yukle(i+1);yol=0;yaw=0;pitch=0;
  perde.style.opacity=0;$('yer').textContent=(SAHNE[i].cag?SAHNE[i].cag+' · ':(C.altbaslik||''))+SAHNE[i].yer;
  [...nk.children].forEach((d,k)=>d.classList.toggle('on',k===i));
  soz.style.opacity=0;zam.push(setTimeout(()=>{$('sozq').textContent=SAHNE[i].soz;$('sozk').textContent=SAHNE[i].k+' · s. '+SAHNE[i].s;soz.style.opacity=1;dinleYer()},1800));
  zam.push(setTimeout(()=>{if(cur===i&&!dinle)soz.style.opacity=0},SURE*1000-4500));
  if(ses)ortamSahne(i);vidSahne(i);dinleDugme(i);
  toz.material.opacity=SAHNE[i].toz??.35},cur<0?0:1300))}
function basla(){$('yuk').style.opacity=0;setTimeout(()=>$('yuk').remove(),1000);const h=decodeURIComponent(location.hash.slice(1));const b0=Math.max(0,SAHNE.findIndex(s=>s.id&&s.id===h));git(b0);setTimeout(()=>ip.style.opacity=0,7000);requestAnimationFrame(tick)}
$('bastan').onclick=()=>git(0);
let last=performance.now(),sonAdim=0;
function tick(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(cur>=0&&yuru){if(!dinle)yol+=dt;walkT+=dt}
 const p=Math.min(1,yol/SURE),ph=walkT*Math.PI*2/(C.adim||1.1);
 const hH=mesh[cur]?mesh[cur].userData.h:11;const f0=Math.min(56,THREE.MathUtils.radToDeg(2*Math.atan(hH/2/RAD))*.95);
 const ease=p*p*(3-2*p);cam.fov=f0-13*ease;cam.updateProjectionMatrix();
 const vf=THREE.MathUtils.degToRad(cam.fov),vlim=Math.max(0,Math.atan(hH/2/RAD)-vf/2-.01);
 const hf=hfov(),lim=Math.max(0,ARC/2-hf/2-.02);
 if(gyro){yaw+=(gy-yaw)*.12;pitch+=(gp-pitch)*.12}
 yaw=Math.max(-lim,Math.min(lim,yaw));pitch=Math.max(-vlim,Math.min(vlim,pitch));
 const bob=salla&&yuru?Math.sin(ph*2)*.006:0,sw=salla&&yuru?Math.sin(ph)*.006:0;
 const bos=(now-elle)>6000&&!gyro;const oto=bos?Math.sin(now/14000)*.12:0;
 cam.rotation.set(Math.max(-vlim,Math.min(vlim,pitch+bob)),Math.max(-lim,Math.min(lim,yaw+oto))+sw,0);
 if(ses&&yuru&&!dinle&&walkT-sonAdim>(C.adim||1.1)/2){sonAdim=walkT;ses.adim(C.yumusak)}
 const a=tozG.attributes.position;for(let i=0;i<TN;i++){let z=a.getZ(i)+(yuru?dt*.35:0);if(z>0)z-=8;a.setZ(i,z);a.setY(i,a.getY(i)+Math.sin(now/1300+i)*.0004)}a.needsUpdate=true;
 if(cur>=0&&yol>=SURE&&yuru){if(cur<SAHNE.length-1)git(cur+1);else{$('son').style.display='grid';yol=-1e9}}
 R.render(S,cam);requestAnimationFrame(tick)}
}
