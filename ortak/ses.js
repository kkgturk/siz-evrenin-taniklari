// Kodla üretilen ses manzaraları (dosya yok). sahne(t): pazar, insaat, sokak, avlu, gece, dukkan, kervan-gece, safak, vaha, yaklasma
export function sesMotoru(){
 const AC=new (window.AudioContext||window.webkitAudioContext)();
 const master=AC.createGain();master.gain.value=0;
 const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=3;master.connect(comp).connect(AC.destination);
 const now=()=>AC.currentTime;
 const pan=(v)=>{const p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();if(p.pan)p.pan.value=v;return p};
 // gürültü tamponları
 function noiseBuf(sec,tip){const b=AC.createBuffer(1,AC.sampleRate*sec,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;if(tip==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.5}else if(tip==='pink'){l=.97*l+.03*w;d[i]=(l*6+w*.25)*.5}else d[i]=w}return b}
 const WHITE=noiseBuf(2,'w'),BROWN=noiseBuf(4,'brown'),PINK=noiseBuf(3,'pink');
 function loopNoise(buf){const s=AC.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=Math.random();s.start(0,Math.random()*1.5);return s}
 // ---- katmanlar (sürekli) ----
 const katman={};
 function kat(ad,kur){const g=AC.createGain();g.gain.value=0;g.connect(master);kur(g);katman[ad]=g}
 // kalabalık uğultusu: kahverengi gürültü + konuşma formantları
 kat('ugultu',g=>{const n=loopNoise(BROWN);const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.6;n.connect(f).connect(g)});
 kat('ruzgar',g=>{const n=loopNoise(PINK);const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=500;f.Q.value=.5;const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.07;lg.gain.value=300;lfo.connect(lg).connect(f.frequency);lfo.start();n.connect(f).connect(g)});
 kat('su',g=>{const n=loopNoise(WHITE);const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=2200;f.Q.value=.9;const h=AC.createBiquadFilter();h.type='highshelf';h.frequency.value=4000;h.gain.value=-10;const am=AC.createGain();am.gain.value=.6;const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=7.3;lg.gain.value=.25;lfo.connect(lg).connect(am.gain);lfo.start();n.connect(f).connect(h).connect(am).connect(g)});
 kat('oda',g=>{const n=loopNoise(BROWN);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=180;n.connect(f).connect(g)});
 // konuşan sesler (anlaşılmaz hece akışı)
 const VOW=[[730,1090],[270,2290],[300,870],[530,1840],[570,840],[440,1020],[660,1700]];
 function ses1(dur,{f0=150,vol=.05,pn=0,bagir=false}={}){const t=now();const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0,t);
  const g=AC.createGain();g.gain.value=0;const f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter();f1.type=f2.type='bandpass';f1.Q.value=6;f2.Q.value=9;
  const out=AC.createGain();out.gain.value=vol;const p=pan(pn);o.connect(f1);o.connect(f2);f1.connect(g);f2.connect(g);g.connect(out).connect(p).connect(master);
  let tt=t;while(tt<t+dur){const h=bagir?.22+Math.random()*.25:.07+Math.random()*.14;const v=VOW[Math.random()*VOW.length|0];
   f1.frequency.setValueAtTime(v[0],tt);f2.frequency.setValueAtTime(v[1],tt);
   o.frequency.linearRampToValueAtTime(f0*(bagir?1.2+Math.random()*.5:.85+Math.random()*.35),tt+h);
   g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(1,tt+.02);g.gain.setValueAtTime(1,tt+h*.7);g.gain.linearRampToValueAtTime(0,tt+h);
   tt+=h+(Math.random()<.18?.15+Math.random()*.3:.01)}
  o.start(t);o.stop(tt+.05)}
 // olaylar
 function tini(f,d,v,{tip='sine',pn=0,oranlar=[1]}={}){const t=now();const out=AC.createGain();out.gain.value=v;const p=pan(pn);out.connect(p).connect(master);
  oranlar.forEach((r,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=tip;o.frequency.value=f*r;g.gain.setValueAtTime(1/(i+1),t);g.gain.exponentialRampToValueAtTime(.0001,t+d/(1+i*.4));o.connect(g).connect(out);o.start(t);o.stop(t+d)})}
 const bakir=(pn)=>tini(900+Math.random()*500,1.1,.06,{pn,oranlar:[1,2.76,5.4,8.93]});
 function vurus(fr,d,v,pn=0,tip='lowpass'){const t=now();const s=AC.createBufferSource();s.buffer=WHITE;const f=AC.createBiquadFilter();f.type=tip;f.frequency.value=fr;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);const p=pan(pn);s.connect(f).connect(g).connect(p).connect(master);s.start(t,Math.random());s.stop(t+d)}
 const keski=(pn)=>{vurus(3500,.09,.25,pn,'highpass');tini(2400+Math.random()*800,.2,.05,{tip:'triangle',pn})};
 const taslik=(pn)=>{vurus(160,.5,.6,pn);vurus(900,.15,.15,pn)};
 function gicirti(pn){const t=now();const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(340,t);o.frequency.linearRampToValueAtTime(520,t+.7);const am=AC.createGain();am.gain.value=0;const l=AC.createOscillator();l.type='square';l.frequency.value=38;const lg=AC.createGain();lg.gain.value=.5;l.connect(lg).connect(am.gain);const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1200;f.Q.value=3;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.1);g.gain.linearRampToValueAtTime(0,t+.75);o.connect(am).connect(f).connect(g).connect(pan(pn)).connect(master);o.start(t);l.start(t);o.stop(t+.8);l.stop(t+.8)}
 function esek(pn){const t=now();const o=AC.createOscillator();o.type='sawtooth';const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=2;const g=AC.createGain();g.gain.value=0;o.connect(f).connect(g).connect(pan(pn)).connect(master);
  for(let k=0;k<4;k++){const a=t+k*.62;o.frequency.setValueAtTime(820,a);o.frequency.linearRampToValueAtTime(900,a+.25);o.frequency.setValueAtTime(260,a+.3);o.frequency.linearRampToValueAtTime(210,a+.58);f.frequency.setValueAtTime(1700,a);f.frequency.setValueAtTime(700,a+.3);
   g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.07,a+.05);g.gain.linearRampToValueAtTime(.05,a+.27);g.gain.linearRampToValueAtTime(.08,a+.33);g.gain.linearRampToValueAtTime(0,a+.6)}
  o.start(t);o.stop(t+2.6)}
 function kus(pn){const t=now();const n=3+Math.random()*6|0;const b=3000+Math.random()*2500;for(let i=0;i<n;i++){const a=t+i*(.07+Math.random()*.06);const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(b,a);o.frequency.exponentialRampToValueAtTime(b*(1.2+Math.random()*.5),a+.05);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.025,a+.01);g.gain.exponentialRampToValueAtTime(.0001,a+.06);o.connect(g).connect(pan(pn)).connect(master);o.start(a);o.stop(a+.07)}}
 const damla=(pn)=>{const t=now();const o=AC.createOscillator(),g=AC.createGain();const f=1200+Math.random()*900;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2,t+.04);g.gain.setValueAtTime(.03,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06);o.connect(g).connect(pan(pn)).connect(master);o.start(t);o.stop(t+.07)};
 const cirCir=(pn)=>{for(let k=0;k<3;k++){const t=now()+k*.06;const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=4300+Math.random()*200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.018,t+.01);g.gain.linearRampToValueAtTime(0,t+.04);o.connect(g).connect(pan(pn)).connect(master);o.start(t);o.stop(t+.05)}};
 function kopek(pn,v=.05){const t=now();for(let k=0;k<2;k++){const a=t+k*.32;const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(420,a);o.frequency.exponentialRampToValueAtTime(260,a+.12);const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=1.5;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;const g=AC.createGain();g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.01);g.gain.exponentialRampToValueAtTime(.0001,a+.16);o.connect(f).connect(lp).connect(g).connect(pan(pn)).connect(master);o.start(a);o.stop(a+.18)}}
 function horoz(pn){const t=now();const o=AC.createOscillator();o.type='sawtooth';const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=4;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;const g=AC.createGain();g.gain.value=0;o.connect(f).connect(lp).connect(g).connect(pan(pn)).connect(master);
  const seg=[[.0,.18,500,700],[.2,.18,700,760],[.4,.9,760,560]];seg.forEach(([a,d,f1,f2])=>{o.frequency.setValueAtTime(f1,t+a);o.frequency.linearRampToValueAtTime(f2,t+a+d);f.frequency.setValueAtTime(f1*2,t+a);g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(.03,t+a+.03);g.gain.linearRampToValueAtTime(0,t+a+d)});o.start(t);o.stop(t+1.4)}
 function homurti(pn,v=.09){const t=now();const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(95,t);o.frequency.linearRampToValueAtTime(70,t+1.1);const am=AC.createGain();am.gain.value=.5;const l=AC.createOscillator();l.frequency.value=22;const lg=AC.createGain();lg.gain.value=.5;l.connect(lg).connect(am.gain);const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=600;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.15);g.gain.linearRampToValueAtTime(0,t+1.2);o.connect(am).connect(f).connect(g).connect(pan(pn)).connect(master);o.start(t);l.start(t);o.stop(t+1.25);l.stop(t+1.25)}
 const can=(pn)=>tini(612,1.6,.035,{pn,oranlar:[1,2.43,3.84]});
 // deveci ezgisi (hıdâ): ağır, titreşimli, uşşak dizisinde
 const USSAK=[0,1.5,3,5,7,8,10,12].map(c=>220*Math.pow(2,c/12));
 function ezgi(pn=-.3){const t=now();const o=AC.createOscillator();o.type='triangle';const vib=AC.createOscillator(),vg=AC.createGain();vib.frequency.value=5.2;vg.gain.value=4;vib.connect(vg).connect(o.frequency);
  const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=900;f.Q.value=1;const g=AC.createGain();g.gain.value=0;const rv=AC.createDelay();rv.delayTime.value=.23;const fb=AC.createGain();fb.gain.value=.35;rv.connect(fb).connect(rv);
  o.connect(f).connect(g);g.connect(pan(pn)).connect(master);g.connect(rv);rv.connect(master);
  let a=t,i=3+(Math.random()*2|0);const n=6+Math.random()*5|0;for(let k=0;k<n;k++){i=Math.max(0,Math.min(7,i+[-1,-1,0,1,1,-2,2][Math.random()*7|0]));const d=k===n-1?2.2:.5+Math.random()*.9;o.frequency.setTargetAtTime(USSAK[i],a,.06);g.gain.setTargetAtTime(.045,a,.05);if(Math.random()<.25)g.gain.setTargetAtTime(.0,a+d-.12,.04);a+=d}
  g.gain.setTargetAtTime(0,a,.3);o.start(t);vib.start(t);o.stop(a+1.5);vib.stop(a+1.5)}
 // ---- sahne tarifleri: katman düzeyleri + olay sıklıkları (saniyede olasılık) ----
 const TARIF={
  pazar:{k:{ugultu:.32,ruzgar:.03},o:[[ses1,1.6,()=>({f0:110+Math.random()*120,vol:.035+Math.random()*.03,pn:Math.random()*1.6-.8}),()=>.8+Math.random()*1.8],[ses1,.18,()=>({f0:150+Math.random()*60,vol:.09,pn:Math.random()-.5,bagir:true}),()=>.8+Math.random()*.6],[bakir,.35],[esek,.035],[gicirti,.05]]},
  insaat:{k:{ugultu:.22,ruzgar:.05},o:[[keski,1.1],[taslik,.12],[gicirti,.35],[ses1,.25,()=>({f0:120+Math.random()*50,vol:.08,pn:Math.random()-.5,bagir:true}),()=>.5],[ses1,.8,()=>({f0:110+Math.random()*90,vol:.03,pn:Math.random()*1.4-.7}),()=>1.5]]},
  sessiz:{k:{},o:[]},
  sokak:{k:{ugultu:.07,ruzgar:.06},o:[[kus,.12],[ses1,.06,()=>({f0:140,vol:.02,pn:.6}),()=>1.2],[gicirti,.02]]},
  dukkan:{k:{oda:.25,ugultu:.05},o:[[ses1,.15,()=>({f0:120+Math.random()*30,vol:.03,pn:Math.random()-.5}),()=>1.5],[gicirti,.06]]},
  avlu:{k:{su:.12,ugultu:.02},o:[[kus,.45],[damla,1.5]]},
  gece:{k:{ruzgar:.04},o:[[cirCir,1.4],[kopek,.02,()=>[.8,.02]]]},
  'kervan-gece':{k:{ruzgar:.12},o:[[can,.6],[homurti,.06],[ezgi,.04]]},
  safak:{k:{ruzgar:.05,ugultu:.03},o:[[homurti,.1],[can,.15],[kus,.05]]},
  vaha:{k:{ugultu:.2,su:.05},o:[[ses1,1.4,()=>({f0:110+Math.random()*120,vol:.04,pn:Math.random()*1.6-.8}),()=>1+Math.random()],[homurti,.06],[kus,.1]]},
  yaklasma:{k:{ruzgar:.06,ugultu:.06},o:[[can,1.2],[homurti,.15],[kopek,.08,()=>[Math.random()*1.4-.7,.02]],[horoz,.05,()=>[Math.random()-.5]]]}
 };
 let aktif='pazar',acik=false;
 function sahne(t){aktif=TARIF[t]?t:'sokak';const T=now();for(const ad in katman)katman[ad].gain.setTargetAtTime((TARIF[aktif].k[ad]||0),T,1.2)}
 setInterval(()=>{if(!acik)return;TARIF[aktif].o.forEach(([fn,p,arg,sure])=>{if(Math.random()<p*.25){const a=arg?arg():Math.random()*1.4-.7;if(sure)fn(sure(),a);else if(Array.isArray(a))fn(...a);else fn(a)}})},250);
 function adim(yumusak){if(!acik)return;vurus(yumusak?400:700,.12,yumusak?.18:.3)}
 return{AC,sahne,adim,ac(v){acik=v;AC.resume();master.gain.setTargetAtTime(v?1:0,now(),.4)},get acik(){return acik}};
}
