// defter#yontem kaydı (600x1298): yavaş kaydırma
const {chromium}=require('playwright');
const S=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
const c=await b.newContext({viewport:{width:600,height:1298},isMobile:true,hasTouch:true,recordVideo:{dir:'/tmp/ad2/vid3',size:{width:600,height:1298}}});
await c.route(/cloudflareinsights/,r=>r.abort());
const p=await c.newPage();await p.goto('http://localhost:8765/defter/#yontem');await S(3500);
for(let i=0;i<160;i++){await p.mouse.wheel(0,6);await S(33);}
await S(1500);await c.close();await b.close();console.log('ok');})();
