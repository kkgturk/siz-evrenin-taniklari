// Okur kervanı: kervan haritası, mektuplar, altı çizili cümleler duvarı, "Senin tanığın kim?"
(() => {
const API = new URLSearchParams(location.search).get('api') || 'https://api.evrenintaniklari.com';
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SON = 246;

// Okurun bu cihazdaki kimliği (yalnız silme ve güncelleme için)
let ben = {};
try { ben = JSON.parse(localStorage.getItem('et-yolcu') || '{}') } catch (e) {}
if (!ben.id) { ben.id = (crypto.randomUUID ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2))); }
const sakla = () => localStorage.setItem('et-yolcu', JSON.stringify(ben));
sakla();

let sunucuVar = true;
async function api(yol, govde, secenek = {}) {
  const o = { method: govde ? 'POST' : 'GET', ...secenek };
  if (govde && !(govde instanceof FormData)) { o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(govde); }
  else if (govde) o.body = govde;
  let r;
  try { r = await fetch(API + yol, o); } catch (e) { sunucuVar = false; $('kapali').classList.add('on'); throw new Error('Sunucuya ulaşılamadı. Biraz sonra yine deneyin.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.hata || 'Bir şey ters gitti.');
  return j;
}
const durum = (el, t, tur) => { el.textContent = t; el.className = 'durum' + (tur ? ' ' + tur : ''); };

// ------------------------------------------------ 1. KERVAN
const R = [[38.28,9.18],[38.78,10.71],[39.53,12.88],[40.16,15.41],[40.28,18.04],[39.7,20.86],[38.65,23.94],[37.41,27.03],[36.27,29.86],[35.13,32.32],[33.89,34.56],[32.86,36.72],[32.36,38.9],[32.53,41.16],[33.17,43.44],[34.12,45.66],[35.22,47.76],[36.51,49.73],[38.05,51.61],[39.69,53.39],[41.23,55.1],[42.58,56.66],[43.85,58.1],[45.2,59.55],[46.83,61.19],[49.01,63.18],[51.57,65.4],[54.0,67.55],[55.81,69.33],[56.56,70.55],[56.63,71.39],[56.69,72.19],[57.39,73.27],[59.04,74.68],[61.25,76.24],[63.63,78.0],[65.84,79.99],[67.96,82.51],[70.12,85.46],[72.01,88.2],[73.34,90.1]].map(([x, y]) => [x * 16.08, y * 21.68]);
const KONAK = [
  { k: 'Şam', i: 0, s: 0, d: 'Vedalar, hazırlık, Bekir’in Şam’ı.' },
  { k: 'Busrâ', i: 4, s: 35, d: 'Şam’ın ardında kalan ilk konak.' },
  { k: 'Maân', i: 12, s: 75, d: 'Çölün eşiği.' },
  { k: 'Tebük', i: 20, s: 115, d: 'Hurmalar, su kırbaları, hummalı yolcular.' },
  { k: 'Hicr', i: 28, s: 150, d: 'Oyalanmadan, sulardan içmeden geçilir.' },
  { k: 'Vâdi’l-Kurâ', i: 32, s: 175, d: 'Hurmalıklarda dinlenme.' },
  { k: 'Medine', i: 40, s: 205, d: 'Kervanın başı hilal gibi döner.' }
];
const SAYFA_IZ = { '/gok/#hicret': 24, '/sam/': 55, '/parsomen/': 58, '/zaman/#emevi': 62, '/turk/': 98, '/zaman/#sam': 100, '/soylenti/': 114, '/yol/': 124, '/mizac/': 138, '/dizbagi/': 157, '/gok/#ay': 182, '/gok/#tarik': 192, '/zaman/#mescid': 209 };

function noktaIdx(f) { // kesirli indisten nokta
  const a = Math.max(0, Math.min(R.length - 1, Math.floor(f))), b = Math.min(R.length - 1, a + 1), t = f - a;
  return [R[a][0] + (R[b][0] - R[a][0]) * t, R[a][1] + (R[b][1] - R[a][1]) * t, Math.atan2(R[b][1] - R[a][1], R[b][0] - R[a][0])];
}
function sayfaIdx(s) {
  s = Math.max(0, Math.min(SON, s || 0));
  for (let j = 0; j < KONAK.length - 1; j++) {
    const a = KONAK[j], b = KONAK[j + 1];
    if (s < b.s) return a.i + (b.i - a.i) * (s - a.s) / (b.s - a.s);
  }
  return KONAK[KONAK.length - 1].i;
}
const konakOf = s => { let k = 0; KONAK.forEach((x, j) => { if ((s || 0) >= x.s) k = j; }); return k; };
const hashSay = (n) => { let h = 2166136261; for (const c of String(n)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };

let yolcular = [], secKonak = null;
const svg = $('hsvg'), NS = 'http://www.w3.org/2000/svg';
const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
function yildiz(cx, cy, R1, r1) { let d = ''; for (let i = 0; i < 16; i++) { const rr = i % 2 ? r1 : R1, a = -Math.PI / 2 + i * Math.PI / 8; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; }

function ciz() {
  svg.innerHTML = '';
  // okunan yol (benim sayfama kadar)
  const benIdx = sayfaIdx(ben.sayfa || 0);
  const pts = [];
  for (let f = 0; f <= benIdx; f += .25) pts.push(noktaIdx(f));
  pts.push(noktaIdx(benIdx));
  if (pts.length > 1) svg.appendChild(el('polyline', { points: pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' '), fill: 'none', stroke: '#127a78', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .55 }));
  // diğer yolcular
  yolcular.forEach((y, n) => {
    const f = sayfaIdx(y.sayfa), [x, yy, a] = noktaIdx(f), j = (hashSay(n + ':' + y.guncel) - .5) * 70, j2 = (hashSay('b' + n) - .5) * 26;
    const px = x + Math.cos(a + Math.PI / 2) * j + Math.cos(a) * j2, py = yy + Math.sin(a + Math.PI / 2) * j + Math.sin(a) * j2;
    const c = el('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: y.ad ? 17 : 13, fill: y.ad ? '#b3412e' : '#6b5a46', stroke: '#fff8ea', 'stroke-width': 3, opacity: .9 });
    const t = el('title', {}); t.textContent = (y.ad ? y.ad + (y.sehir ? ', ' + y.sehir : '') : 'Bir yolcu') + ' · s. ' + y.sayfa; c.appendChild(t);
    svg.appendChild(c);
  });
  // konaklar
  KONAK.forEach((k, j) => {
    const [x, y] = R[k.i], g = el('g', { class: 'konak', tabindex: 0, role: 'button', 'aria-label': k.k });
    g.appendChild(el('circle', { cx: x, cy: y, r: 30, fill: 'transparent' }));
    g.appendChild(el('path', { d: yildiz(x, y, 22, 11), fill: secKonak === j ? '#127a78' : '#f4ead3', stroke: '#3a2a18', 'stroke-width': 3 }));
    g.addEventListener('click', () => konakSec(j)); g.addEventListener('keydown', e => { if (e.key === 'Enter') konakSec(j) });
    svg.appendChild(g);
  });
  // ben
  if (ben.yazildi || ben.sayfa) {
    const [x, y] = noktaIdx(benIdx);
    const g = el('g', {});
    g.appendChild(el('circle', { cx: x, cy: y, r: 34, fill: '#127a78', opacity: .25 }, ));
    g.appendChild(el('path', { d: yildiz(x, y, 28, 13), fill: (ben.sayfa || 0) >= 240 ? '#d4a63a' : '#127a78', stroke: '#fff8ea', 'stroke-width': 4 }));
    const t = el('text', { x: x + 40, y: y + 10, 'font-size': 38, 'font-family': 'Cormorant Garamond, serif', 'font-weight': 600, fill: '#241c14', stroke: '#f6efe2', 'stroke-width': 8, 'paint-order': 'stroke' });
    t.textContent = ben.ad || 'Siz'; g.appendChild(t);
    svg.appendChild(g);
  }
  konakListe();
}
function konakListe() {
  const say = KONAK.map(() => []); yolcular.forEach(y => say[konakOf(y.sayfa)].push(y));
  const bk = konakOf(ben.sayfa || 0);
  $('konaklist').innerHTML = KONAK.map((k, j) => `<button aria-pressed="${secKonak === j}" data-j="${j}"><b>${esc(k.k)}${j === bk && (ben.yazildi || ben.sayfa) ? ' · siz buradasınız' : ''}</b><span>${say[j].length ? say[j].length + ' yolcu' : 'henüz kimse yok'}</span></button>`).join('');
  $('konaklist').querySelectorAll('button').forEach(b => b.onclick = () => konakSec(+b.dataset.j));
  const j = secKonak ?? bk, adlar = say[j].filter(y => y.ad), anonim = say[j].length - adlar.length;
  $('yolcular').innerHTML = `<b>${esc(KONAK[j].k)}</b> <span class="not">· ${esc(KONAK[j].d)} (s. ${KONAK[j].s}${KONAK[j + 1] ? '–' + (KONAK[j + 1].s - 1) : '–' + SON})</span><br>` +
    (adlar.length ? adlar.slice(0, 60).map(y => `<span class="ad">${esc(y.ad)}${y.sehir ? ' · ' + esc(y.sehir) : ''}</span>`).join('') : '') +
    (anonim ? ` <span class="not">ve ${anonim} yolcu daha</span>` : '') + (!say[j].length ? '<span class="not">Bu konakta henüz kimse yok.</span>' : '');
}
function konakSec(j) { secKonak = j; ciz(); }

function sayfaKur(s) { s = Math.max(0, Math.min(SON, +s || 0)); $('kkay').value = s; $('ksayfa').value = s; ben.sayfa = s; ciz(); }
$('kkay').oninput = e => sayfaKur(e.target.value);
$('ksayfa').oninput = e => sayfaKur(e.target.value);
$('kad').value = ben.ad || ''; $('ksehir').value = ben.sehir || '';
// karekod izleri
let izMax = 0;
try { (JSON.parse(localStorage.getItem('et-iz') || '[]')).forEach(y => { if (SAYFA_IZ[y] > izMax) izMax = SAYFA_IZ[y]; }); } catch (e) {}
if (izMax > (ben.sayfa || 0)) {
  $('kipucu').hidden = false;
  $('kipucu').innerHTML = `Okuttuğunuz karekodlara göre en az <b>${izMax}. sayfaya</b> gelmişsiniz. <button id="izal" style="font-size:15px;padding:3px 12px;margin-left:6px">Oraya taşı</button>`;
  $('izal').onclick = () => { sayfaKur(izMax); $('kipucu').hidden = true; };
}
sayfaKur(ben.sayfa || 0);

async function kervanYukle() {
  try { const j = await api('/kervan'); yolcular = j.yolcular || []; ciz(); } catch (e) {}
}
$('kyaz').onclick = async () => {
  ben.ad = $('kad').value.trim(); ben.sehir = $('ksehir').value.trim(); ben.sayfa = +$('ksayfa').value || 0; sakla();
  try {
    const j = await api('/kervan', { id: ben.id, ad: ben.ad, sehir: ben.sehir, sayfa: ben.sayfa });
    ben.yazildi = true; sakla(); $('kyaz').textContent = 'Yerimi güncelle';
    durum($('kdurum'), j.durum === 'bekliyor' ? 'Kervandasınız. Adınız onaydan sonra görünecek; o zamana kadar “bir yolcu” olarak yürüyorsunuz.' : 'Kervandaki yeriniz güncellendi.', 'i');
    kervanYukle();
  } catch (e) { durum($('kdurum'), e.message, 'h'); }
};
if (ben.yazildi) $('kyaz').textContent = 'Yerimi güncelle';
kervanYukle();

// ------------------------------------------------ 2. MEKTUP
const KIME = [['tarik', 'Tarık’a'], ['mahmud', 'Mahmud’a'], ['bekir', 'Bekir’e'], ['ahmet', 'Ahmet’e'], ['ibnsihab', 'İbn Şihab’a'], ['yazarlar', 'Yazarlara']];
const KIMAD = { tarik: 'Tarık’a', mahmud: 'Mahmud’a', bekir: 'Bekir’e', ahmet: 'Ahmet’e', ibnsihab: 'İbn Şihab’a', yazarlar: 'Yazarlara' };
let kime = 'tarik';
$('kime').innerHTML = KIME.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === kime}">${t}</button>`).join('');
$('kime').onclick = e => { const b = e.target.closest('button'); if (!b) return; kime = b.dataset.k; $('kime').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('mcevapk').style.display = kime === 'yazarlar' ? 'none' : ''; const ph = { tarik: 'Sevgili Tarık,', mahmud: 'Sevgili Mahmud,', bekir: 'Sevgili Bekir,', ahmet: 'Sevgili Ahmet,', ibnsihab: 'Muhterem İbn Şihab,', yazarlar: 'Merve Hanım, Kaan Bey,' }; $('mmetin').placeholder = ph[kime]; };
$('mmetin').oninput = () => $('msay').textContent = $('mmetin').value.length + ' / 1200';
$('mad').value = ben.ad || ''; $('msehir').value = ben.sehir || '';
$('mgonder').onclick = async () => {
  const metin = $('mmetin').value.trim();
  if (metin.length < 20) return durum($('mdurum'), 'Mektup biraz daha uzun olsun.', 'h');
  if (!$('mizin').checked) return durum($('mdurum'), 'Yayın izni kutusunu işaretleyin.', 'h');
  const cevapIste = $('mcevap').checked && kime !== 'yazarlar';
  $('mgonder').disabled = true; durum($('mdurum'), cevapIste ? 'Mektubunuz yola çıktı. Bekir okuyor…' : 'Gönderiliyor…');
  try {
    const j = await api('/mektup', { sahip: ben.id, kime, metin, ad: $('mad').value.trim(), sehir: $('msehir').value.trim(), sayfa: ben.sayfa || null, izin: true, cevap: cevapIste, web: $('mweb').value });
    durum($('mdurum'), 'Mektubunuz ulaştı. Okunup onaylandıktan sonra burada yayımlanacak.', 'i');
    $('mmetin').value = ''; $('msay').textContent = '0 / 1200';
    if (j.cevap) $('mcevapkutu').innerHTML = `<div class="parsomen"><small>Bekir’in cevabı · yapay zekâyla yazıldı, yalnız size</small>${esc(j.cevap)}</div>`;
    else if (cevapIste) $('mcevapkutu').innerHTML = '<p class="not">Bekir bugün çok mektup okudu; cevabı yazamadı. Mektubunuz yine de bize ulaştı.</p>';
  } catch (e) { durum($('mdurum'), e.message, 'h'); }
  $('mgonder').disabled = false;
};
async function mektupYukle() {
  try {
    const j = await api('/mektuplar'); if (!j.mektuplar?.length) return;
    $('mektuplar').innerHTML = j.mektuplar.map(m => `<article class="mk"><div class="kim">${esc(KIMAD[m.kime] || '')}</div><p>${esc(m.metin)}</p><div class="imza">${esc(m.ad || 'Bir okur')}${m.sehir ? ', ' + esc(m.sehir) : ''} · ${new Date(m.zaman).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>${m.cevap ? `<details><summary>Bekir’in cevabı (yapay zekâ)</summary><p>${esc(m.cevap)}</p></details>` : ''}</article>`).join('');
  } catch (e) {}
}
mektupYukle();

// ------------------------------------------------ 3. ÇİZGİ
let fotoBlob = null, fotoEn = 0, fotoBoy = 0;
async function kucult(dosya) {
  const bmp = await createImageBitmap(dosya, { imageOrientation: 'from-image' }).catch(() => null);
  let img = bmp;
  if (!img) { img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(dosya); }); }
  const w = img.width, h = img.height, k = Math.min(1, 1600 / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  let q = .84, b;
  do { b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); q -= .1; } while (b.size > 1_200_000 && q > .3);
  return [b, c.width, c.height];
}
$('cfoto').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  durum($('cdurum'), 'Fotoğraf hazırlanıyor…');
  try {
    [fotoBlob, fotoEn, fotoBoy] = await kucult(f);
    $('seconiz').src = URL.createObjectURL(fotoBlob); $('seconiz').hidden = false; $('secyazi').hidden = true; durum($('cdurum'), '');
  } catch (er) { durum($('cdurum'), 'Bu fotoğraf açılamadı; başka bir fotoğraf deneyin.', 'h'); }
};
$('cad').value = ben.ad || ''; $('csehir').value = ben.sehir || '';
$('cgonder').onclick = async () => {
  if (!fotoBlob) return durum($('cdurum'), 'Önce fotoğrafı seçin.', 'h');
  if (!$('cizin').checked) return durum($('cdurum'), 'Onay kutusunu işaretleyin.', 'h');
  const fd = new FormData();
  fd.set('foto', fotoBlob, 'cizgi.jpg'); fd.set('sahip', ben.id); fd.set('izin', '1');
  fd.set('sayfa', $('csayfa').value); fd.set('cumle', $('ccumle').value); fd.set('ad', $('cad').value); fd.set('sehir', $('csehir').value);
  fd.set('en', fotoEn); fd.set('boy', fotoBoy); if ($('cweb').value) fd.set('web', $('cweb').value);
  $('cgonder').disabled = true; durum($('cdurum'), 'Gönderiliyor…');
  try {
    await api('/cizgi', fd);
    durum($('cdurum'), 'Fotoğrafınız ulaştı. Onaylandıktan sonra duvarda görünecek.', 'i');
    fotoBlob = null; $('seconiz').hidden = true; $('secyazi').hidden = false; $('cfoto').value = ''; $('ccumle').value = '';
  } catch (e) { durum($('cdurum'), e.message, 'h'); }
  $('cgonder').disabled = false;
};
const KARTLAR = Array.from({ length: 25 }, (_, i) => '/v/kart/c' + String(i + 1).padStart(2, '0') + '.webp');
let duvar = [];
async function duvarYukle() {
  let cz = [];
  try { cz = (await api('/cizgiler')).cizgiler || []; } catch (e) {}
  const kartlar = KARTLAR.slice().sort((a, b) => hashSay(a + new Date().toDateString()) - hashSay(b + new Date().toDateString()));
  duvar = [];
  let k = 0;
  cz.forEach((c, i) => { duvar.push({ tur: 'foto', src: API + '/foto/' + c.id, c }); if (i % 2 === 1 && k < kartlar.length) duvar.push({ tur: 'kart', src: kartlar[k++] }); });
  while (k < kartlar.length && duvar.length < Math.max(12, cz.length * 1.5)) duvar.push({ tur: 'kart', src: kartlar[k++] });
  $('duvar').innerHTML = duvar.map((d, i) => d.tur === 'foto'
    ? `<figure data-i="${i}"><img src="${esc(d.src)}" alt="Bir okurun altını çizdiği sayfa${d.c.sayfa ? ', s. ' + d.c.sayfa : ''}" loading="lazy" crossorigin="anonymous"${d.c.en ? ` width="${d.c.en}" height="${d.c.boy}"` : ''}><figcaption>${d.c.cumle ? `<q>${esc(d.c.cumle)}</q>` : ''}${esc(d.c.ad || 'Bir okur')}${d.c.sehir ? ', ' + esc(d.c.sehir) : ''}${d.c.sayfa ? ' · s. ' + d.c.sayfa : ''}</figcaption></figure>`
    : `<figure data-i="${i}"><img src="${d.src}" alt="Romandan alıntı kartı" loading="lazy" width="1080" height="1350"></figure>`).join('');
}
$('duvar').onclick = e => {
  const f = e.target.closest('figure'); if (!f) return; const d = duvar[+f.dataset.i];
  $('isikimg').src = d.src; $('isikyazi').textContent = d.tur === 'foto' ? [d.c.cumle, (d.c.ad || 'Bir okur') + (d.c.sayfa ? ' · s. ' + d.c.sayfa : '')].filter(Boolean).join(' — ') : '';
  $('isik').classList.add('on');
};
$('isikkapa').onclick = () => $('isik').classList.remove('on');
$('isik').onclick = e => { if (e.target === $('isik')) $('isik').classList.remove('on'); };
duvarYukle();

const resimAl = src => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
function kapla(x, i, dx, dy, dw, dh) { const k = Math.max(dw / i.width, dh / i.height), sw = dw / k, sh = dh / k; x.drawImage(i, (i.width - sw) / 2, (i.height - sh) / 2, sw, sh, dx, dy, dw, dh); }
function satirla(x, t, w) { const s = []; let l = ''; for (const k of t.split(/\s+/)) { const d = l ? l + ' ' + k : k; if (x.measureText(d).width > w && l) { s.push(l); l = k; } else l = d; } if (l) s.push(l); return s; }
$('derle').onclick = async () => {
  $('derle').disabled = true;
  try {
    await document.fonts.load('600 60px "Cormorant Garamond"'); await document.fonts.load('400 30px Cinzel');
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#1b2233'); g.addColorStop(1, '#0f131d'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = '#e9dcc3'; x.textAlign = 'center'; x.font = '600 64px "Cormorant Garamond"'; x.fillText('Okurların altını çizdikleri', 540, 108);
    x.font = '24px Cinzel'; x.fillStyle = '#b8ab95'; x.fillText('SİZ EVRENİN TANIKLARI SUSARSINIZ SÖZE', 540, 152);
    const sec = duvar.filter(d => d.tur === 'foto').slice(0, 6);
    for (const d of duvar.filter(d => d.tur === 'kart')) { if (sec.length >= 9) break; sec.push(d); }
    sec.sort((a, b) => hashSay(a.src) - hashSay(b.src));
    const gw = 316, gh = 340, gx = 48, gy = 196, ar = 18;
    for (let i = 0; i < 9 && i < sec.length; i++) {
      const im = await resimAl(sec[i].src).catch(() => null); if (!im) continue;
      const cx = gx + (i % 3) * (gw + ar), cy = gy + Math.floor(i / 3) * (gh + ar);
      x.save(); x.beginPath(); x.roundRect(cx, cy, gw, gh, 10); x.clip(); kapla(x, im, cx, cy, gw, gh); x.restore();
    }
    x.font = '26px "EB Garamond"'; x.fillStyle = '#b8ab95'; x.fillText('evrenintaniklari.com/kervan', 540, 1318);
    const url = c.toDataURL('image/jpeg', .9);
    $('derlekutu').innerHTML = `<img src="${url}" alt="Okurların altını çizdiği cümlelerden derleme görseli" style="max-width:440px;width:100%;border-radius:8px;box-shadow:0 14px 40px #0005"><div class="dugmeler"><a class="dugme" download="okurlarin-altini-cizdikleri.jpg" href="${url}">Görseli indir</a></div>`;
  } catch (e) { $('derlekutu').innerHTML = '<p class="not">Derleme görseli şu an hazırlanamadı.</p>'; }
  $('derle').disabled = false;
};

// ------------------------------------------------ 4. TANIK
const ARKA = ['../yol/img/y1-gece.jpg', '../yol/img/y2-safak.jpg', '../sam/img/s5-avlu.jpg', '../sam/img/s0-varrak.jpg', '../dizbagi/img/dz3.jpg', '../yol/img/y3-vaha.jpg'];
let arka = 0, tanikMetin = '', tanikAd = '';
$('tarka').innerHTML = ARKA.map((a, i) => `<button aria-pressed="${i === 0}" data-i="${i}" aria-label="Görsel ${i + 1}"><img src="${a}" alt=""></button>`).join('');
$('tarka').onclick = e => { const b = e.target.closest('button'); if (!b) return; arka = +b.dataset.i; $('tarka').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); kartCiz(); };
async function kartCiz() {
  await document.fonts.load('italic 500 40px "Cormorant Garamond"'); await document.fonts.load('400 22px Cinzel');
  const c = $('tkart'), x = c.getContext('2d'), W = 1080, H = 1350;
  x.fillStyle = '#efe2c4'; x.fillRect(0, 0, W, H);
  const im = await resimAl(ARKA[arka]).catch(() => null);
  if (im) { kapla(x, im, 0, 0, W, 600); const g = x.createLinearGradient(0, 380, 0, 610); g.addColorStop(0, 'rgba(239,226,196,0)'); g.addColorStop(1, 'rgba(239,226,196,1)'); x.fillStyle = g; x.fillRect(0, 380, W, 230); }
  x.textAlign = 'center'; x.fillStyle = '#7a6446'; x.font = '22px Cinzel'; x.fillText('BENİM TANIĞIM', W / 2, 650);
  const metin = tanikMetin || '“Bana dedi ki…”\n\nSolda kimden ne işittiğinizi yazın; tanıklığınız burada belirecek.';
  let fs = 44, satirlar;
  do { x.font = `italic 500 ${fs}px "Cormorant Garamond"`; satirlar = metin.split('\n').flatMap(p => p.trim() ? satirla(x, p.trim(), 900) : ['']); fs -= 2; } while (satirlar.length * fs * 1.36 > 560 && fs > 26);
  fs += 2; x.fillStyle = '#2b2116'; const lh = fs * 1.36; let y = 720 + Math.max(0, (560 - satirlar.length * lh) / 2);
  satirlar.forEach(s => { x.fillText(s, W / 2, y); y += s ? lh : lh * .5; });
  x.strokeStyle = '#b39a72'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(420, 1290); x.lineTo(660, 1290); x.stroke();
  x.fillStyle = '#7a6446'; x.font = '20px Cinzel'; x.fillText('SİZ EVRENİN TANIKLARI SUSARSINIZ SÖZE', W / 2, 1322);
}
kartCiz();
$('tad').value = ben.ad || '';
$('tyaz').onclick = async () => {
  const kim = $('tkim').value.trim(), ne = $('tne').value.trim();
  if (kim.length < 2 || ne.length < 10) return durum($('tdurum'), 'Kimden ve ne işittiğinizi biraz anlatın.', 'h');
  $('tyaz').disabled = true; durum($('tdurum'), 'Kalem yazıyor…');
  try {
    const j = await api('/tanik', { kim, ne, nerede: $('tnerede').value.trim(), ad: $('tad').value.trim() });
    tanikMetin = j.metin; tanikAd = $('tad').value.trim(); await kartCiz(); durum($('tdurum'), 'Tanıklığınız yazıldı.', 'i');
  } catch (e) { durum($('tdurum'), e.message, 'h'); }
  $('tyaz').disabled = false;
};
$('tindir').onclick = () => { const a = document.createElement('a'); a.download = 'tanikligim.jpg'; a.href = $('tkart').toDataURL('image/jpeg', .92); a.click(); };
$('tpaylas').onclick = async () => {
  const b = await new Promise(r => $('tkart').toBlob(r, 'image/jpeg', .92)), f = new File([b], 'tanikligim.jpg', { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: 'Benim tanığım · evrenintaniklari.com' }); } catch (e) {} }
  else $('tindir').click();
};

// ------------------------------------------------ 1b. KERVANDA İŞİN
let isSonuc = null;
async function isCiz() {
  await document.fonts.load('italic 500 40px "Cormorant Garamond"'); await document.fonts.load('400 22px Cinzel'); await document.fonts.load('600 52px "Cormorant Garamond"');
  const c = $('ikart'), x = c.getContext('2d'), W = 1080, H = 1350;
  x.fillStyle = '#efe2c4'; x.fillRect(0, 0, W, H);
  const im = await resimAl('img/rol-' + (isSonuc ? isSonuc.rol : 'deveci') + '.webp').catch(() => null);
  if (im) { kapla(x, im, 0, 0, W, 620); const g = x.createLinearGradient(0, 420, 0, 630); g.addColorStop(0, 'rgba(239,226,196,0)'); g.addColorStop(1, 'rgba(239,226,196,1)'); x.fillStyle = g; x.fillRect(0, 420, W, 212); }
  x.textAlign = 'center'; x.fillStyle = '#7a6446'; x.font = '22px Cinzel'; x.fillText('707 · ŞAM–MEDİNE KERVANI', W / 2, 668);
  x.fillStyle = '#2b2116'; x.font = '600 52px "Cormorant Garamond"';
  const bas = isSonuc ? ((isSonuc.kim ? isSonuc.kim + ', ' : '') + isSonuc.ad.toLocaleUpperCase('tr').slice(0, 1) + isSonuc.ad.slice(1)) : 'Kervanda senin işin';
  x.fillText(bas, W / 2, 730);
  x.fillStyle = '#7a6446'; x.font = '20px Cinzel'; x.fillText('BEKİR’İN DEFTERİNDEN', W / 2, 778);
  const metin = isSonuc ? isSonuc.metin : 'Solda ne iş bildiğinizi, yanınıza ne alacağınızı yazın; Bekir akşam sizi defterine yazsın.';
  let fs = 38, sat;
  do { x.font = `italic 500 ${fs}px "Cormorant Garamond"`; sat = metin.split('\n').flatMap(p => p.trim() ? satirla(x, p.trim(), 920) : ['']); fs -= 2; } while (sat.length * fs * 1.34 > 470 && fs > 24);
  fs += 2; x.fillStyle = '#2b2116'; const lh = fs * 1.34; let y = 830 + Math.max(0, (470 - sat.length * lh) / 2);
  sat.forEach(s => { x.fillText(s, W / 2, y); y += s ? lh : lh * .5; });
  x.strokeStyle = '#b39a72'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(420, 1290); x.lineTo(660, 1290); x.stroke();
  x.fillStyle = '#7a6446'; x.font = '20px Cinzel'; x.fillText('SİZ EVRENİN TANIKLARI SUSARSINIZ SÖZE', W / 2, 1322);
}
isCiz();
$('iad').value = ben.ad || '';
$('iyaz').onclick = async () => {
  const beceri = $('ibeceri').value.trim();
  if (beceri.length < 2) return durum($('idurum'), 'Ne iş bildiğinizi biraz yazın.', 'h');
  $('iyaz').disabled = true; durum($('idurum'), 'Bekir defterini açıyor…');
  try {
    const j = await api('/is', { ad: $('iad').value.trim(), beceri, esya: $('iesya').value.trim(), sayfa: ben.sayfa || 0 });
    isSonuc = { ...j, kim: $('iad').value.trim() }; await isCiz(); durum($('idurum'), 'Kervana katıldınız.', 'i');
  } catch (e) { durum($('idurum'), e.message, 'h'); }
  $('iyaz').disabled = false;
};
$('iindir').onclick = () => { const a = document.createElement('a'); a.download = 'kervanda-isim.jpg'; a.href = $('ikart').toDataURL('image/jpeg', .92); a.click(); };
$('ipaylas').onclick = async () => {
  const b = await new Promise(r => $('ikart').toBlob(r, 'image/jpeg', .92)), f = new File([b], 'kervanda-isim.jpg', { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: 'Kervanda benim işim · evrenintaniklari.com' }); } catch (e) {} }
  else $('iindir').click();
};

// ------------------------------------------------ 5. EŞYA
let esyaBlob = null, esyaResim = null, esyaMetin = '';
async function esyaCiz() {
  await document.fonts.load('italic 500 40px "Cormorant Garamond"'); await document.fonts.load('400 22px Cinzel');
  const c = $('ekart'), x = c.getContext('2d'), W = 1080, H = 1350;
  x.fillStyle = '#efe2c4'; x.fillRect(0, 0, W, H);
  const im = esyaResim || await resimAl('esya-ornek.jpg').catch(() => null);
  if (im) { kapla(x, im, 0, 0, W, 640); const g = x.createLinearGradient(0, 430, 0, 650); g.addColorStop(0, 'rgba(239,226,196,0)'); g.addColorStop(1, 'rgba(239,226,196,1)'); x.fillStyle = g; x.fillRect(0, 430, W, 222); }
  x.textAlign = 'center'; x.fillStyle = '#7a6446'; x.font = '22px Cinzel'; x.fillText('SUSAN TANIK SÖZE GELDİ', W / 2, 690);
  const metin = esyaMetin || 'Ben bir eşyayım; susarım.\n\nSolda fotoğrafımı seçin, kimden kaldığımı yazın; o zaman söze gelirim.';
  let fs = 42, sat;
  do { x.font = `italic 500 ${fs}px "Cormorant Garamond"`; sat = metin.split('\n').flatMap(p => p.trim() ? satirla(x, p.trim(), 920) : ['']); fs -= 2; } while (sat.length * fs * 1.34 > 540 && fs > 24);
  fs += 2; x.fillStyle = '#2b2116'; const lh = fs * 1.34; let y = 750 + Math.max(0, (540 - sat.length * lh) / 2);
  sat.forEach(s => { x.fillText(s, W / 2, y); y += s ? lh : lh * .5; });
  x.strokeStyle = '#b39a72'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(420, 1290); x.lineTo(660, 1290); x.stroke();
  x.fillStyle = '#7a6446'; x.font = '20px Cinzel'; x.fillText('SİZ EVRENİN TANIKLARI SUSARSINIZ SÖZE', W / 2, 1322);
}
esyaCiz();
$('efoto').onchange = async () => {
  const f = $('efoto').files[0]; if (!f) return;
  try {
    [esyaBlob] = await kucult(f);
    const u = URL.createObjectURL(esyaBlob); $('eonizle').src = u; $('eonizle').hidden = false; $('esecyazi').hidden = true;
    esyaResim = await resimAl(u); esyaMetin = ''; esyaCiz(); durum($('edurum'), '');
  } catch (e) { durum($('edurum'), 'Bu fotoğraf açılamadı, başka biriyle deneyin.', 'h'); }
};
$('eyaz').onclick = async () => {
  if (!esyaBlob) return durum($('edurum'), 'Önce eşyanın fotoğrafını seçin.', 'h');
  $('eyaz').disabled = true; durum($('edurum'), 'Eşya izlerine bakılıyor, söze geliyor…');
  try {
    const fd = new FormData(); fd.set('foto', esyaBlob, 'esya.jpg'); fd.set('kimin', $('ekimin').value.trim()); fd.set('not', $('enot').value.trim()); fd.set('ad', ben.ad || '');
    const j = await api('/esya', fd); esyaMetin = j.metin; await esyaCiz(); durum($('edurum'), 'Eşya söze geldi.', 'i');
  } catch (e) { durum($('edurum'), e.message, 'h'); }
  $('eyaz').disabled = false;
};
$('eindir').onclick = () => { const a = document.createElement('a'); a.download = 'susan-tanik.jpg'; a.href = $('ekart').toDataURL('image/jpeg', .92); a.click(); };
$('epaylas').onclick = async () => {
  const b = await new Promise(r => $('ekart').toBlob(r, 'image/jpeg', .92)), f = new File([b], 'susan-tanik.jpg', { type: 'image/jpeg' });
  if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: 'Susan tanık söze geldi · evrenintaniklari.com' }); } catch (e) {} }
  else $('eindir').click();
};

// ------------------------------------------------ SİL
$('sil').onclick = async () => {
  if (!confirm('Bu cihazdan kervana, mektuplara, duvara ve ortak deneyimlere (adım, ateş, nabız, nöbet, Târık) gönderdiğiniz her şey silinecek. Emin misiniz?')) return;
  try { await api('/sil', { sahip: ben.id }); const yid = localStorage.getItem('et-yuru-id'); if (yid) { await api('/sil', { sahip: yid }); localStorage.removeItem('et-yuru-id') } const eid = localStorage.getItem('et-eski-id'); if (eid) { await api('/sil', { sahip: eid }); localStorage.removeItem('et-eski-id') } localStorage.removeItem('et-yolcu'); localStorage.removeItem('et-gordun'); durum($('sdurum'), 'Verileriniz silindi.', 'i'); setTimeout(() => location.reload(), 1200); }
  catch (e) { durum($('sdurum'), e.message, 'h'); }
};
})();
