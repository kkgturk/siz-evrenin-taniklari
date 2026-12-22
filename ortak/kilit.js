// Okur kilidi: kitaptaki karekodlar ?k= anahtarını taşır; karekodsuz gelene bir sayfanın ilk kelimesi sorulur.
(()=>{
try{const z=JSON.parse(localStorage.getItem('et-iz')||'[]'),y=location.pathname+location.hash;if(!z.includes(y)){z.push(y);localStorage.setItem('et-iz',JSON.stringify(z.slice(-80)))}}catch(e){}
const KH='a2c031ae3e121e03485b7f30f9a7a472d6ff10fe1a21ec7927e27be84ae7d6bb',S=[[14, "9c6f452abae143cd"], [16, "59516bf462d5949a"], [18, "49169e3ad8040c74"], [19, "149fb435ecde7ee6"], [20, "2b95c2b94ca27abf"], [22, "4ff69341586c676c"], [24, "a2d95dc3ac897822"], [25, "f7e282b32d272ff6"], [26, "702bd016b7a1c128"], [27, "deca27a475bb88cd"], [33, "d86bcb75de1401d6"], [34, "58fe68b43b92e539"], [35, "76cc36189b57870a"], [36, "2c96687ec54c9d4c"], [37, "8412bed206fd85f0"], [38, "e9ace2d322ae78c8"], [39, "2551d3ffc6ae6b66"], [40, "0fa48b1332c7d64b"], [41, "ea0ac41d9fb62c89"], [44, "950fe102968647a4"], [47, "7b72a71e6fa17b7f"], [48, "5d74e55abdfc85de"], [49, "cc231a88077078ad"], [55, "9a798bc4b5789815"], [56, "b2daa94503e8b84d"], [57, "744dbfb93a12c33d"], [58, "78d63783e74aceea"], [59, "263b1bb159792250"], [60, "a39cca42fdd062f6"], [61, "60e1e3a27c58edd0"], [63, "ce1b7416f97f4c51"], [65, "676f96bf8873e354"], [66, "58933c6e0d9b2edb"], [68, "aa07a8adcfe0fe78"], [72, "f9f0ecc64ca0daab"], [73, "4c55ba17d5b1c2bc"], [75, "65c54d0c8e145b30"], [76, "fcab88a390421935"], [77, "b3262d56e4f1bae1"], [78, "09976a981eb939c6"], [79, "03b8fa4361cf8a43"], [80, "e400ec8a81c58c1e"], [81, "ab1e81e5af11b1ce"], [84, "3cbb2c2db5c3c689"], [85, "36e249a5bcc14aec"], [86, "408178b717aebbd1"], [88, "2033a29fe63f0084"], [91, "413b2fe35c97b725"], [92, "2109b82282bfa733"], [93, "1be78ef97cc2480d"], [96, "5a7307c0c748d61b"], [97, "39a72af413de3172"], [98, "71d2bd74702d6330"], [99, "d1625a45441980bc"], [100, "e8beefc356f26863"], [101, "cb414350b991e29b"], [102, "7c1f8ac0c241b7d0"], [103, "fbbfe16f78c44355"], [105, "78c3fc2b05b80142"], [107, "55303d532f689886"], [108, "d01d9c5a6be2d002"], [109, "555018312bb6030d"], [110, "4da4d3a034cf3262"], [111, "d3ac61924474d11a"], [112, "a5890b4eca7970a3"], [113, "c277a1e5f1581a23"], [114, "0bd77601acd20c54"], [116, "be78f8389bc521f3"], [117, "d1e9f1c17a4576b1"], [118, "b1ce8bbc018dc55c"], [119, "0db3c940f9dbd823"], [120, "3cfcbdd44b354d60"], [121, "163489499dcc1757"], [123, "7ad4d091975ae702"], [124, "051b004cc8a66cf0"], [125, "8a425ab5e853d02a"], [127, "24cdbe6361728300"], [128, "1d74bf275e4a6739"], [129, "b87fa4ec44c17c32"], [130, "27a9f22b3b5f12b6"], [131, "9090183e1d0b72ed"], [132, "a55ab4143247aae2"], [134, "fac19527f9d64e44"], [135, "e3fda40d0f8214cb"], [136, "c2a3bff2f6e90ad2"], [137, "b6e91051e033f97c"], [138, "312f9a3999201131"], [139, "d061a683bb05e5a7"], [140, "06de03013832e47a"], [142, "dcae9b4b300acedc"], [144, "ab10c080c6056152"], [145, "e1fd8b8eb9810305"], [147, "dbf249696bb1e7e7"], [148, "6ae77f0ae4e4fdbe"], [149, "647b6a28c14111d8"], [150, "760b40b65d93684f"], [151, "bac7831cde70614e"], [152, "020d29f88dc724f2"], [154, "90ba6c21be50731e"], [155, "62d8b5e7b63fdb58"], [156, "e0f4d248fe7c4c00"], [157, "301738beceaa18e0"], [158, "c55cc3ea58407408"], [159, "eb0b2dd82062a207"], [160, "24fd07c072ff23ef"], [161, "3b718a15d9e44f5e"], [162, "4b0e5df4baae9606"], [163, "8a1babbeac431f96"], [165, "818a988f97f7fa38"], [167, "d8af303dfa1942a1"], [168, "af5c0da2e9f88b94"], [170, "1bac7cb7a031d05d"], [171, "7ef4c65489d61b35"], [172, "c2e5a045a5841e86"], [174, "2d1b9e24e6288e47"], [177, "068b39c5c94c8dc3"], [178, "6b888d1593dbc16c"], [179, "36711af0c0c065f3"], [180, "ed5b7ba582a556e6"], [181, "095cbe0d32347f70"], [182, "c4a360675f87556f"], [184, "d6974171eff336b8"], [185, "40901d865636c222"], [187, "5087f3b11399a763"], [189, "5891ff9f75ce4f88"], [190, "e5589635531540fc"], [192, "efb2ec9d756d2129"], [193, "a8d6cbd88087dad3"], [200, "14507f8ecdbaf816"], [201, "c917a8f936bdb682"], [202, "9e6a56f2cf850cbc"], [203, "a29f86c02c2d43c3"], [204, "21bd5bbed009a72e"], [205, "8fec1d7f7c60c638"], [206, "e20f31fb6f3d87b2"], [208, "2999d8e583b40292"], [209, "15b5b80862d6bb9c"], [210, "a323586395b7ccff"], [212, "cefa34d8711cc1e9"], [214, "1d60e6677890a8bb"], [215, "0bcb162cc5c7357a"], [216, "7fff48dc26fecae2"], [219, "95ffcae691eb392e"], [222, "8adc0c9aae7a1b7a"], [223, "59c94c3e9e294088"], [224, "e4ca1b26e0f6d0f0"], [225, "743deefb0880838a"], [226, "92b6dc96c99dd484"], [227, "88b1a8c63c8039cd"], [228, "63d26508ca263243"], [230, "f1f535f9cca05b69"], [231, "0393c29644949e9c"], [233, "5edebe39d02d99a1"], [234, "3c2aec1ffc5f6252"], [235, "13fac4655e3f5d84"], [236, "18aee2c79f57a9fe"]],LS='et-okur';
const d=document,H=d.documentElement,u=new URL(location.href),k=u.searchParams.get('k');
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const temizle=()=>{if(k!==null){u.searchParams.delete('k');history.replaceState(null,'',u.pathname+u.search+u.hash)}};
const acik=()=>localStorage.getItem(LS)===KH;
if(acik()&&k===null)return;
const st=d.createElement('style');st.textContent=`html.kilitli body>*:not(#kilit){visibility:hidden!important}
#kilit{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(ellipse at 50% 30%,#f8f1e3,#e9dcc3);color:#241c14;font-family:"EB Garamond",Georgia,serif}
#kilit *{box-sizing:border-box}
#kilit{overflow:auto}#kilit .k{margin:auto;max-width:440px;width:100%;text-align:center}
#kilit .y{font-size:34px;line-height:1;color:#127a78}
#kilit h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:500;font-size:30px;margin:.3em 0 .2em}
#kilit p{font-size:17px;line-height:1.5;margin:.5em 0}
#kilit input{font:inherit;font-size:22px;width:100%;padding:10px 14px;border:1px solid #cdb995;border-radius:10px;background:#fffaf0;color:#241c14;text-align:center;margin:8px 0}
#kilit button{font:inherit;font-size:17px;border-radius:24px;padding:9px 20px;border:1px solid #127a78;background:#127a78;color:#fff;cursor:pointer}
#kilit .ik{background:transparent;color:#127a78;border-color:#cdb995;margin-left:6px}
#kilit .h{color:#a33;min-height:1.4em;font-size:15px}
#kilit .b{margin-top:22px;padding-top:16px;border-top:1px solid #d8c9ad;font-size:16px}#kilit .b p{font-size:16px}#kilit .b a{display:inline-block;margin:4px;padding:7px 14px;border:1px solid #cdb995;border-radius:20px;color:#127a78;text-decoration:none;font-size:15px}#kilit .b a.i{background:#c9a46a;border-color:#c9a46a;color:#1a140c;margin-top:8px}
#kilit .a{font-size:14px;color:#6b5a46;margin-top:18px}#kilit .a a{color:#127a78}`;
d.head.appendChild(st);H.classList.add('kilitli');
function ac(){localStorage.setItem(LS,KH);temizle();H.classList.remove('kilitli');const g=d.getElementById('kilit');if(g)g.remove();window.dispatchEvent(new Event('resize'))}
function kapi(){temizle();const kur=()=>{if(d.getElementById('kilit'))return;const g=d.createElement('div');g.id='kilit';
 let s=S[Math.floor(Math.random()*S.length)];
 g.innerHTML=`<div class="k"><div class="y">✦</div><h2>Bu sayfa kitabın okurlarına açık</h2>
 <p>Kitaptaki karekodu okuttuysanız bu sayfa kendiliğinden açılır. Kitabınız yanınızdaysa şu soruyla da girebilirsiniz:</p>
 <p><b>Kitabın <span id="ks">${s[0]}</span>. sayfasındaki ilk kelime nedir?</b></p>
 <input id="kc" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="İlk kelime">
 <div class="h" id="kh"></div>
 <button id="kb">Gir</button><button class="ik" id="kd">Başka sayfa sor</button>
 <div class="b"><b>Kitabınız yok mu?</b><p>Roman yakında çıkıyor. Beklerken herkese açık sahneleri gezebilirsiniz.</p>
 <a href="/gok/#tarik">Şafağın göğü</a><a href="/soylenti/">Kesik baş söylentisi</a><a href="/haritalar/">Dört eski tomar</a>
 <a class="i" href="/#bekle">✦ Kitap çıkınca haber verin</a></div></div>`;
 d.body.appendChild(g);if(!window.istekSay){const j=d.createElement('script');j.src='/ortak/istek.js';d.head.appendChild(j)}const inp=g.querySelector('#kc');
 const dene=async()=>{const n=inp.value.replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zı]/g,'');
  if(!n)return;const h=(await sha('s'+s[0]+':'+n)).slice(0,16);if(h===s[1])ac();else{g.querySelector('#kh').textContent='Olmadı. Sayfanın ilk satırındaki ilk kelimeyi yazın (başlık hariç).'}};
 g.querySelector('#kb').onclick=dene;inp.onkeydown=e=>{if(e.key==='Enter')dene()};
 g.querySelector('#kd').onclick=()=>{s=S[Math.floor(Math.random()*S.length)];g.querySelector('#ks').textContent=s[0];inp.value='';g.querySelector('#kh').textContent='';inp.focus()};
 };
 if(d.body)kur();else d.addEventListener('DOMContentLoaded',kur)}
if(k!==null)sha(k).then(h=>{if(h===KH)ac();else if(acik())temizle(),H.classList.remove('kilitli');else kapi()});else kapi();
})();
