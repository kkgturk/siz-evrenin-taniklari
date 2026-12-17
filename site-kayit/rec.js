const {chromium}=require('playwright');
const S=ms=>new Promise(r=>setTimeout(r,ms));
async function rec(b,name,fn){const c=await b.newContext({viewport:{width:600,height:1298},deviceScaleFactor:1,isMobile:true,hasTouch:true,recordVideo:{dir:'/tmp/ad2/vid/'+name,size:{width:600,height:1298}}});
await c.addInitScript(()=>{try{localStorage.setItem('et-okur','8ez63ss1')}catch(e){}});
await c.route(/cloudflareinsights/,r=>r.abort());
const p=await c.newPage();await fn(p);await c.close();}
(async()=>{const b=await chromium.launch();
const only=process.argv[2];
const J={
gok:async p=>{await p.goto('http://localhost:8765/gok/?k=8ez63ss1');await S(2500);await p.click('#oynat');await S(9000);},
parsomen:async p=>{await p.goto('http://localhost:8765/parsomen/?k=8ez63ss1');await S(2000);const bx=await p.evaluate(()=>{const e=[...document.querySelectorAll('canvas,div')].find(e=>{const r=e.getBoundingClientRect();return r.width>300&&r.height>400&&r.top>100&&r.top<300});const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
 await p.mouse.move(bx[0]+60,bx[1]+bx[3]*0.6);await p.mouse.down();
 for(let i=0;i<180;i++){const t=i/180;await p.mouse.move(bx[0]+40+t*(bx[2]-80)*1+Math.sin(t*9)*20,bx[1]+bx[3]*(0.45+0.25*Math.sin(t*3.1)));await S(40);} await p.mouse.up();await S(800);},
haritalar:async p=>{await p.goto('http://localhost:8765/haritalar/?k=8ez63ss1');await S(2200);await S(600);await p.getByText('Açmak için dokunun').first().click();await S(5000);await p.mouse.wheel(0,250);await S(2500);},
sam:async p=>{await p.goto('http://localhost:8765/sam/?k=8ez63ss1');await S(2500);await p.mouse.move(460,700);await p.mouse.down();for(let i=0;i<=200;i++){await p.mouse.move(460-340*Math.sin(i/200*Math.PI),700+20*Math.sin(i/30));await S(40);}await p.mouse.up();await S(1000);},
zaman:async p=>{await p.goto('http://localhost:8765/zaman/?k=8ez63ss1');await S(2000);const r=await p.$('#r');await r.scrollIntoViewIfNeeded();await S(800);const bb=await r.boundingBox();
 await p.mouse.move(bb.x+bb.width-4,bb.y+bb.height/2);await p.mouse.down();for(let i=0;i<=150;i++){await p.mouse.move(bb.x+bb.width-4-(bb.width-8)*i/150,bb.y+bb.height/2);await S(40);}await p.mouse.up();await S(1000);}};
for(const k of Object.keys(J)){if(only&&k!=only)continue;await rec(b,k,J[k]);console.log('ok',k);}
await b.close();})();
