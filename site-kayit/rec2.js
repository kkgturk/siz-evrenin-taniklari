// medine + dimask kayıtları (600x1298): sürükleyerek bakın, sonra sonraki sahne
const {chromium}=require('playwright');
const S=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
for(const u of ['medine','dimask']){
const c=await b.newContext({viewport:{width:600,height:1298},isMobile:true,hasTouch:true,recordVideo:{dir:'/tmp/ad2/vid2/'+u,size:{width:600,height:1298}}});
await c.addInitScript(()=>{try{localStorage.setItem('et-okur','8ez63ss1')}catch(e){}});
await c.route(/cloudflareinsights/,r=>r.abort());
const p=await c.newPage();await p.goto('http://localhost:8765/'+u+'/?k=8ez63ss1');await S(3000);
const drag=async(n,dir)=>{await p.mouse.move(dir>0?470:130,650);await p.mouse.down();for(let i=0;i<=n;i++){await p.mouse.move((dir>0?470:130)-dir*340*Math.sin(i/n*Math.PI/2),650+15*Math.sin(i/25));await S(40);}await p.mouse.up();};
await drag(150,1);await S(600);
await p.keyboard.press('ArrowRight');await S(3500);await drag(120,-1);await S(600);
await p.keyboard.press('ArrowRight');await S(3500);await drag(120,1);await S(800);
await c.close();console.log('ok',u);}
await b.close();})();
