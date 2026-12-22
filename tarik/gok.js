// Gök hesabı: gezegenler (Schlyter yöntemi) ve parlak yıldızlar; yerel ufukta yükseklik ve yön.
// Doğruluk ~1°: yönlendirme için yeter.
(function(g){
const R=Math.PI/180,sin=x=>Math.sin(x*R),cos=x=>Math.cos(x*R),atan2=(y,x)=>Math.atan2(y,x)/R,asin=x=>Math.asin(x)/R;
const rev=x=>x-Math.floor(x/360)*360;
const gunD=t=>t/86400000+2440587.5-2451543.5;
// Yörünge öğeleri: N i w a e M (d gün)
const EL={
 merkur:d=>[48.3313+3.24587e-5*d,7.0047+5e-8*d,29.1241+1.01444e-5*d,.387098,.205635+5.59e-10*d,168.6562+4.0923344368*d],
 zuhre:d=>[76.6799+2.4659e-5*d,3.3946+2.75e-8*d,54.891+1.38374e-5*d,.72333,.006773-1.302e-9*d,48.0052+1.6021302244*d],
 merih:d=>[49.5574+2.11081e-5*d,1.8497-1.78e-8*d,286.5016+2.92961e-5*d,1.523688,.093405+2.516e-9*d,18.6021+.5240207766*d],
 musteri:d=>[100.4542+2.76854e-5*d,1.303-1.557e-7*d,273.8777+1.64505e-5*d,5.20256,.048498+4.469e-9*d,19.895+.0830853001*d],
 zuhal:d=>[113.6634+2.3898e-5*d,2.4886-1.081e-7*d,339.3939+2.97661e-5*d,9.55475,.055546-9.499e-9*d,316.967+.0334442282*d]};
const PAR={merkur:[-.36,.027],zuhre:[-4.34,.013],merih:[-1.51,.016],musteri:[-9.25,.014],zuhal:[-9.0,.044]};
function kepler(M,e){let E=M+e/R*sin(M)*(1+e*cos(M));for(let k=0;k<6;k++)E=E-(E-e/R*sin(E)-M)/(1-e*cos(E));return E}
function gunes(d){const w=282.9404+4.70935e-5*d,e=.016709-1.151e-9*d,M=rev(356.047+.9856002585*d);
 const E=kepler(M,e),xv=cos(E)-e,yv=Math.sqrt(1-e*e)*sin(E),v=atan2(yv,xv),r=Math.hypot(xv,yv),lon=rev(v+w);
 return {x:r*cos(lon),y:r*sin(lon),r,L:rev(M+w)}}
function gezegen(ad,d,S){const [N,i,w,a,e,M0]=EL[ad](d),M=rev(M0),E=kepler(M,e);
 const xv=a*(cos(E)-e),yv=a*Math.sqrt(1-e*e)*sin(E),v=atan2(yv,xv),r=Math.hypot(xv,yv);
 const xh=r*(cos(N)*cos(v+w)-sin(N)*sin(v+w)*cos(i)),yh=r*(sin(N)*cos(v+w)+cos(N)*sin(v+w)*sin(i)),zh=r*sin(v+w)*sin(i);
 const xg=xh+S.x,yg=yh+S.y,zg=zh,ecl=23.4393-3.563e-7*d;
 const xe=xg,ye=yg*cos(ecl)-zg*sin(ecl),ze=yg*sin(ecl)+zg*cos(ecl);
 const RA=rev(atan2(ye,xe)),Dec=atan2(ze,Math.hypot(xe,ye)),Rg=Math.hypot(xg,yg,zg);
 const FV=Math.acos(Math.max(-1,Math.min(1,(r*r+Rg*Rg-S.r*S.r)/(2*r*Rg))))/R,[m0,k]=PAR[ad];
 let mag=m0+5*Math.log10(r*Rg)+k*FV;if(ad==='zuhre')mag+=4.2e-7*FV**3;
 return {RA,Dec,mag}}
// Parlak yıldızlar: RA, Dec (J2000, derece), parlaklık; eski adları
const YILDIZ=[
 ['Şi‘râ','Sirius',101.287,-16.716,-1.46],['Süheyl','Canopus',95.988,-52.696,-.74],['Simâk-i Râmih','Arcturus',213.915,19.182,-.05],
 ['Vâki‘','Vega',279.235,38.784,.03],['Ayyûk','Capella',79.172,45.998,.08],['Ricl','Rigel',78.634,-8.202,.13],
 ['Gumeysâ','Procyon',114.825,5.225,.34],['Yedü’l-Cevzâ','Betelgeuse',88.793,7.407,.5],['Tâir','Altair',297.696,8.868,.77],
 ['Debarân','Aldebaran',68.98,16.509,.85],['Kalbü’l-Akreb','Antares',247.352,-26.432,.96],['Simâk-i A‘zel','Spica',201.298,-11.161,.97],
 ['Feth','Pollux',116.329,28.026,1.14],['Fem-i Hût','Fomalhaut',344.413,-29.622,1.16],['Zenebü’d-Dicâce','Deneb',310.358,45.28,1.25],['Kalbü’l-Esed','Regulus',152.093,11.967,1.35]];
const GEZ={merkur:['Utârid','Merkür'],zuhre:['Zühre','Venüs'],merih:['Merrîh','Mars'],musteri:['Müşterî','Jüpiter'],zuhal:['Zuhal','Satürn']};
function ufuk(RA,Dec,lat,lon,d,S){const UT=(d-Math.floor(d))*24,LST=rev((S.L+180)+UT*15+lon),HA=rev(LST-RA);
 const alt=asin(sin(lat)*sin(Dec)+cos(lat)*cos(Dec)*cos(HA));
 const az=rev(atan2(sin(HA),cos(HA)*sin(lat)-Math.tan(Dec*R)*cos(lat))+180);return {alt,az}}
function gokler(t,lat,lon){const d=gunD(t),S=gunes(d),out=[];
 const sRA=rev(atan2(S.y*cos(23.44),S.x)),sDec=asin(S.y*sin(23.44)/S.r);const gun=ufuk(sRA,sDec,lat,lon,d,S);
 for(const ad in EL){const p=gezegen(ad,d,S),u=ufuk(p.RA,p.Dec,lat,lon,d,S);out.push({ad:GEZ[ad][0],bilinen:GEZ[ad][1],tur:'gezegen',mag:p.mag,...u})}
 for(const y of YILDIZ){const u=ufuk(y[2],y[3],lat,lon,d,S);out.push({ad:y[0],bilinen:y[1],tur:'yıldız',mag:y[4],...u})}
 return {gunesAlt:gun.alt,hepsi:out}}
// Görünen en parlak gök cismi (ufuk sönümüyle); güneş yeterince batmamışsa null
function tarik(t,lat,lon){const G=gokler(t,lat,lon);if(G.gunesAlt>-7)return {gunesAlt:G.gunesAlt,yok:true};
 let en=null;for(const c of G.hepsi){if(c.alt<9)continue;if(c.tur==='gezegen'&&c.ad==='Utârid'&&G.gunesAlt>-12)continue;
  const etkin=c.mag+.25/Math.sin(c.alt*R);if(!en||etkin<en.etkin)en={...c,etkin}}return {gunesAlt:G.gunesAlt,...en}}
// Bir sonraki karanlık anı (10 dk adımla, 26 saate kadar)
function sonraki(t,lat,lon){for(let k=0;k<160;k++){const tt=t+k*600000,r=tarik(tt,lat,lon);if(!r.yok&&r.ad)return {t:tt,...r}}return null}
const YONLER=['kuzey','kuzeydoğu','doğu','güneydoğu','güney','güneybatı','batı','kuzeybatı'];
const yonAd=az=>YONLER[Math.round(rev(az)/45)%8];
function kerteriz(lat1,lon1,lat2,lon2){const y=sin(lon2-lon1)*cos(lat2),x=cos(lat1)*sin(lat2)-sin(lat1)*cos(lat2)*cos(lon2-lon1);
 const km=6371*2*Math.asin(Math.sqrt(sin((lat2-lat1)/2)**2+cos(lat1)*cos(lat2)*sin((lon2-lon1)/2)**2));return {az:rev(atan2(y,x)),km}}
g.GOK={gokler,tarik,sonraki,yonAd,kerteriz,ufuk};
})(typeof window!=='undefined'?window:globalThis);
