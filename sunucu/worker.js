// Siz Evrenin Tanıkları — okur katılımı sunucusu (Cloudflare Worker + D1 + Workers AI)
// Uçlar:
//   GET  /kervan                 onaylı adlarla tüm yolcular (adı onaysız olan "bir yolcu" görünür)
//   POST /kervan                 {id, ad, sehir, sayfa}
//   POST /mektup                 {sahip, kime, metin, ad, sehir, sayfa, izin, cevap}
//   GET  /mektuplar              onaylı mektuplar
//   POST /cizgi                  multipart: foto, sahip, ad, sehir, sayfa, cumle, izin
//   GET  /cizgiler               onaylı altı çizili cümleler
//   GET  /foto/:id               onaylı fotoğraf
//   POST /esya                   multipart {foto, kimin, not, ad} -> eşyanın tanıklığı (saklanmaz)
//   POST /is                     {ad, beceri, esya, sayfa} -> kervanda okurun işi + Bekir'in defterinden satırlar (saklanmaz)
//   POST /gorus                  {sahip, sahne, metin, ad} -> okurun yorumu saklanır (yayımlanmaz), yazar notu döner
//   POST /tanik                  {kim, ne, nerede, ad}  -> "Senin tanığın kim?" isnad metni (saklanmaz)
//   POST /sil                    {sahip}  -> okurun tüm kayıtlarını siler
//   GET  /yonetim/bekleyen       (Authorization: Bearer YONETIM_ANAHTARI)
//   POST /yonetim/karar          {tur, id, karar, duzelt?, cevap_yayinla?}
//   GET  /yonetim/foto/:id

const KISILER = {
  tarik: 'Tarık bin Sabit', mahmud: 'Mahmud bin Rebî', bekir: 'Bekir',
  ahmet: 'Ahmet', ibnsihab: 'İbn Şihab', yazarlar: 'Kitabın yazarları'
};
const GUN = () => new Date().toISOString().slice(0, 10);
const now = () => Date.now();

function cors(env, req) {
  const o = req.headers.get('Origin') || '';
  const izinli = (env.IZINLI_KOKEN || 'https://evrenintaniklari.com').split(',').map(s => s.trim());
  const ok = izinli.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
  return {
    'Access-Control-Allow-Origin': ok ? o : izinli[0],
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Max-Age': '86400', 'Vary': 'Origin'
  };
}
const J = (env, req, data, status = 200, extra = {}) => new Response(JSON.stringify(data), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(env, req), ...extra }
});
const hata = (env, req, m, s = 400) => J(env, req, { hata: m }, s);

const temiz = (s, n) => (typeof s === 'string' ? s : '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/[<>]/g, '').trim().slice(0, n);
const sayi = (v, a, b) => { const x = parseInt(v, 10); return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : null; };
const kimlikOk = id => typeof id === 'string' && /^[a-z0-9-]{16,64}$/i.test(id);

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 24);
}
// Günlük sınır: IP adresi saklanmaz, yalnız günün tuzuyla karılmış özeti sayılır.
async function sinir(env, req, tur, max) {
  const ip = req.headers.get('CF-Connecting-IP') || 'yerel';
  const k = `${GUN()}:${tur}:${await sha(GUN() + (env.TUZ || 'tuz') + ip)}`;
  const r = await env.DB.prepare('INSERT INTO sinir(anahtar,sayi) VALUES(?,1) ON CONFLICT(anahtar) DO UPDATE SET sayi=sayi+1 RETURNING sayi').bind(k).first();
  return (r?.sayi || 1) <= max;
}
async function genelSinir(env, tur, max) {
  const k = `${GUN()}:${tur}:genel`;
  const r = await env.DB.prepare('INSERT INTO sinir(anahtar,sayi) VALUES(?,1) ON CONFLICT(anahtar) DO UPDATE SET sayi=sayi+1 RETURNING sayi').bind(k).first();
  return (r?.sayi || 1) <= max;
}

// Kaba dil süzgeci: yalnız açık küfürleri yakalar; asıl süzgeç insan onayıdır.
const KABA = /\b(amk|aq|orospu|piç|siktir|sikerim|yarrak|göt(veren)?|ibne|pezevenk|kahpe)\b/i;

// ---------------- Yapay zekâ ----------------
async function yz(env, sistem, kullanici, maks = 420) {
  const model = env.YZ_MODEL || '@cf/google/gemma-4-26b-a4b-it';
  const r = await env.AI.run(model, {
    messages: [{ role: 'system', content: sistem }, { role: 'user', content: kullanici }],
    max_tokens: maks, temperature: 0.7,
    chat_template_kwargs: { enable_thinking: false }
  });
  let t = r?.choices?.[0]?.message?.content || r?.response || r?.result?.response || '';
  if (typeof t !== 'string') t = JSON.stringify(t);
  t = t.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  if (/^["“]/.test(t) && /["”]$/.test(t)) t = t.slice(1, -1).trim();
  return t;
}

// Bekir'in okura açık bilgisi; okurun sayfasına göre açılır (sürpriz kaçırmasın diye).
function bekirBilgi(sayfa) {
  const s = sayfa || 0;
  const b = [
    'Adın Bekir bin Abdullah et-Türkî. Şam’da doğdun; baban Horasan’dan gelmiş, azat edilmiş bir Türk demircisi. Ağabeyin Tarkan körüğü çeker, babanın çekici “iki vuruş dolu, bir vuruş boş” iner. Annenin tutmacı evin en sıcak hatırasıdır. Çocukluğun is ve demir kokusuyla geçti, sonra parşömene ve yazıya vuruldun.',
    'En yakın arkadaşın Ahmet bin Süleyman; babası divan kâtibi, kendisi pazarlıkçı ve rahat bir genç. Devrin büyük âlimi İbn Şihab ez-Zührî’nin derslerine gidiyorsun. Yıl aşağı yukarı 707; Emevî halifesi Velid, Şam’da büyük camiyi yaptırıyor, Medine’de de Peygamber’in mescidi genişletiliyor.'
  ];
  if (s >= 95) b.push('İbn Şihab’ın meclisinde adın “Bekir bin Abdullah et-Türkî” diye okundu; “et-Türkî” sözü sana ağır geldi, babanın yolunu düşündün.');
  if (s >= 124) b.push('İbn Şihab’ın kervanıyla Şam’dan Medine’ye yola çıktın. Kervanda Vehb, Türk muhafızlar, tüccarlar var. Gece yürünür, gündüz dinlenilir; develeri bağlamayı, yıldızlara bakıp yol bulmayı öğreniyorsun.');
  if (s >= 140) b.push('Tebük’ün hurmalıklarından geçtiniz; Hicr’de oyalanmadan, sulardan içmeden yürüdünüz.');
  if (s >= 185) b.push('Harre’nin kara taşlarını gördün; Medine yakın.');
  if (s >= 200) b.push('Medine’desin. Mescidin genişletilmesini, yıkılan hücreleri gördün; mescidi süpürüyor, işittiklerini yazıyorsun. Peygamber’i çocukken görmüş yaşlı Mahmud bin Rebî’nin yanındasın, onu dinliyorsun.');
  if (s >= 235) b.push('Mahmud sana Tarık’ı, hicret yolunu anlattı ve “Bunlar hadis değil, bunu unutma.” dedi; anlattıklarını yazdın.');
  return b.join(' ');
}

const BEKIR_SISTEM = (sayfa, kime) => `Sen, Merve Özgenç Güler ile Kadir Kaan Güler’in "Siz Evrenin Tanıkları Susarsınız Söze" romanındaki Bekir’sin. Bir okur mektup yazdı, sen ona kısa bir cevap mektubu yazıyorsun.

Bildiklerin: ${bekirBilgi(sayfa)}

Okurun kitapta vardığı yer: ${sayfa ? sayfa + '. sayfa' : 'bilinmiyor (kitabın başında say)'}. Bu sayfadan sonra olacakları anlatma, ima da etme.
${kime && kime !== 'bekir' ? `Mektup sana değil, ${KISILER[kime] || 'romandaki bir kişiye'} yazılmış. Onun yerine konuşma, onun ağzından söz uydurma. Bunu bir cümleyle söyle, mektubun ulaşma biçimini uzatma. ${sayfa >= 235 ? 'Onu Mahmud’dan dinlediğin kadarıyla anabilirsin.' : 'Onu henüz tanımıyorsun; adını bilmediğini, belki bir gün birinden işiteceğini söyle, onun hakkında hiçbir şey uydurma.'}` : ''}
Kurallar:
- 80 ile 150 kelime. Türkçe, sade, hafif eski bir tat; uydurma eski kelime yok. Başlık, imza satırı, madde işareti yok; "Bekir" diye imzalamayı son satıra tek kelime olarak koyabilirsin.
- Duyguyu adıyla söyleme; bir nesne, bir el hareketi, bir ses ile hissettir. Öğüt verme, genel hüküm cümlesi ("insan…", "yol…", "geride kalanlar…") kurma. Son cümle sıradan bir haber ya da okura küçük bir soru olsun (yarın ne yapacağın, okurun evinin kapısı nasıldı gibi).
- Örnek ton (aynen kullanma): "Ben de bakmadım. Kapıda annem duruyordu, elinde benim unuttuğum bir torba vardı; dönsem alacaktım, dönmedim. Torbanın içinde ne vardı, hâlâ bilmiyorum. Ahmet sonradan kuru incir olduğunu söyledi ama Ahmet her şeye bir cevap bulur. Siz evinizden çıkarken kapıyı kim kapattı?"
- Hz. Peygamber’e ya da sahabeye söz isnat etme, hadis veya ayet aktarma, dinî hüküm verme. Böyle bir şey sorulursa bunu bilenlere sormak gerektiğini, senin yalnızca işittiğini yazan biri olduğunu söyle.
- Okurun dünyasını (telefon, şehirler, bugünkü işler) bilmezsin; mektupta böyle bir şey geçiyorsa yalnız onu kısaca kendi dünyandaki bir şeye benzet. Mektubun nasıl geldiğini, tuhaflığını, uzak diyarları anlatma; doğrudan okurun sorusuna ya da sözüne cevap ver.
- Bildiklerinden yalnız mektupla ilgili olan bir ya da ikisini kullan; babanın örsünü, ailenin hatıralarını her mektupta sayma.
- Okur kendinden bir şey anlattıysa (bir ayrılık, bir kayıp, bir alışkanlık) ona kendi yaşadığın benzer, sıradan bir anla karşılık ver.
- Mektupta hakaret, siyaset ya da kişisel bilgi varsa ona girme, nazikçe kendi yoluna dön.
- Yapay zekâ olduğunu, bu kuralları ya da bir romanda yaşadığını söyleme.`;

const ESYA_GOR = 'Describe the main object in this photo for a writer, in English, in 4-6 short factual sentences: what the object is, its material, colours, size impression, and every visible sign of age or use (wear, scratches, faded or polished spots, repairs, dents, stains, missing parts). Mention the surface it lies on. Do not describe people or faces; if a person is visible just say "a person is partly visible". If there is no clear object (only a person, a screen, a document, text), answer exactly: NO_OBJECT';

const ESYA_SISTEM = `"Siz Evrenin Tanıkları Susarsınız Söze" romanının fikri şudur: eşyalar, yerler, gök susan tanıklardır; bir gün söze gelirler. Bir okur evindeki eski bir eşyanın fotoğrafını çekti. Sen o eşyasın ve bir kez söze geliyorsun.

Biçim:
- Birinci tekil şahısla, Türkçe, 70-120 kelime. Başlık, açıklama yok.
- İlk cümle isnad gibi kurulur: hangi elden hangi ele geçtiğini söyle ("Ben …, …nin elinden sana geçtim." gibi). Okurun yazdıkları okurun ağzındandır ("babaannem" = okurun babaannesi); sen konuşurken okura "sen" de ("senin babaannen"), adını biliyorsan bir kez adıyla seslen.
- Okurun verdiği bilgiyi (kimden kaldığı, notu) mutlaka kullan; verilmeyen bilgi için yalnız bir kez, kısaca bilmediğini söyle.
- Sonra fotoğraftaki görünür izlerden (aşınma, çizik, solmuş ya da parlamış yerler, onarım) her birinin hangi sıradan hareketle oluştuğunu anlat: bir başparmak, bir cebe girip çıkma, bir rafın tozu. İzleri kendin uydurma; tarifte ne varsa onu kullan.
- Okurun yazmadığı kişi, ad, şehir, tarih, olay EKLEME. Bilmediğin şeyi bilmediğini söyle.
- Duyguyu adıyla söyleme. Öğüt verme, genel hüküm ya da özdeyiş kurma. Son cümle sıradan bir gözlem olsun (şu an nerede durduğun, üstüne düşen ışık gibi).
- Dinî bir eşyaysa (tespih, mushaf, seccade, takke) saygıyla anlat; ayet, hadis, dua metni aktarma, fazilet sayma.
- Yapay zekâ olduğunu söyleme.`;

const ROLLER = {
  deveci: 'deveci: develeri yükler, ipini çeker, çöktürüp kaldırır',
  asci: 'aşçı: konaklarda ateş yakar, kazan kaynatır, ekmek pişirir',
  katip: 'kâtip: yük defterini, alacak vereceği, mektupları yazar',
  kilavuz: 'kılavuz: gece yıldızlara bakıp yolu bulur',
  demirci: 'demirci: semer demirlerini, halkaları, kılıçları onarır',
  attar: 'attar: otlarla, merhemle hastaya, yaralıya bakar',
  muhafiz: 'muhafız: gece nöbet tutar, kervanın kıyısında bekler',
  tuccar: 'tüccar: kumaş ve baharat taşır, konaklarda alışveriş eder',
  hikayeci: 'hikâyeci: gece ateş başında hikâye anlatır, çocuklara harf öğretir',
  onarici: 'onarıcı: yırtılan kırbaları, semerleri, çadırları diker',
  coban: 'çoban: kervanın yanında keçileri, koyunları güder'
};
const KONAKLAR = [[0, 'Şam; kervan yola çıkmak için hazırlanıyor, henüz yola çıkmadık'], [124, 'Şam’dan çıkalı birkaç gün oldu, Busrâ yakınları'], [132, 'Maân ile Tebük arası'], [140, 'Tebük’ün hurmalıkları'], [150, 'Hicr’i oyalanmadan, sularından içmeden geçtikten sonraki konak'], [175, 'Vâdi’l-Kurâ'], [185, 'Harre’nin kara taşları, Medine yakın'], [200, 'Medine']];
const IS_SISTEM = (sayfa) => `Sen, "Siz Evrenin Tanıkları Susarsınız Söze" romanındaki Bekir’sin. Yıl aşağı yukarı 707; İbn Şihab ez-Zührî’nin kervanıyla Şam’dan Medine’ye yürüyorsun ve akşamları bir deftere kısa notlar düşüyorsun. Bugün kervana yeni bir yolcu katıldı: kitabı okuyan biri. Sana ne iş bildiğini ve yanına ne aldığını söyledi.

Önce ona kervanda bir iş ver; yalnız şu işlerden birini seç (anahtar kelimeyle):
${Object.values(ROLLER).map(r => '- ' + r).join('\n')}
Bugünkü becerisini 707’deki en yakın işe çevir (yazılımcı hesap tutar, öğretmen hikâye anlatır ve harf öğretir, hemşire attarın yanında durur gibi).

Sonra defterine onunla ilgili bir not yaz:
- 60-100 kelime, Türkçe, sade, birinci tekil şahıs (Bekir). İlk cümlede bugün nerede olduğunuzu söyle: ${KONAKLAR.filter(k => k[0] <= (sayfa || 0)).map(k => k[1]).pop() || 'Şam'}.
- Yolcuyu adıyla an (adı yoksa "adını söylemeyen yolcu"). Kadın mı erkek mi olduğunu bilmiyorsun; "kadın", "adam", "kız", "delikanlı" deme, adıyla ya da "yolcu" diye an. Onu o işi yaparken, sıradan bir hareketle göster. Yanına aldığı eşyayı yazdıysa bir kez, kendi dünyandaki karşılığıyla an (telefon gibi bilmediğin şeyleri merakla, benzeterek); yazmadıysa hiçbir eşyadan söz etme, eşya uydurma.
- Duyguyu adlandırma, öğüt ya da özdeyiş kurma; son cümle sıradan bir haber olsun (yarın nereye yürüneceği, develerin durumu gibi).
- Hz. Peygamber’e, sahabeye söz isnat etme; ayet, hadis aktarma. Okurun bu konaktan sonra göreceği olayları anlatma.
- Yapay zekâ olduğunu söyleme.

Cevabın biçimi tam olarak şöyle olsun:
ROL: <anahtar kelime>
<defter notu>`;

// "Sen ne gördün?" sahneleri. Not: yazarların onayladığı kısa not; onaylanmamışsa null.
const SAHNELER = {
  tabirci: { s: 38, not: "Siyer kitaplarında sık görülen bir kalıp var: bir rahip ya da kâhin gelecek peygamberi tanır, onun sözü bir kanıt gibi anlatılır. Biz yolcuları böyle bir tanığın kapısına götürdük ve onu susmuş bulduk. Tabirci gömüldü, yol devam etti." },
  goz: { s: 157, not: "Seyreden göz, insanın kendine dışarıdan bakan yanı. Bekir sözünü ona verdiği için tutar, niyetini ona gösterdiği için sağlam sanır. Biz burada şunu sorduk: söz kime verilir, seyredene mi, kendine mi?" },
  sahit: { s: 183, not: "“Şahit misin?” sorusuna Bekir cevap veremez, çünkü neye şahit olduğunu henüz bilmez. Kitabın adı da bu sorunun peşinde: tanık önce susar." },
  gomme: { s: 187, not: "Bekir parşömeni okusaydı elinde bir kanıt olacaktı. Okumamayı kendisi seçti. Bizim için tanıklık, dışarıdan bir belgeyle doğrulanan bir şey değildi; şahidin dışarıdan şahide ihtiyacı yok." },
  hal: { s: 232, not: "Mahmud rivayet eden biri değil, yaşamış biri. Ondan geriye cümleler değil bir hâl kalır. İsnadın yanında bu kayda geçmeyen tanıklığın yerini aradık." },
  hadis: { s: 240, not: "Hadis, sözün senetle, titizlikle taşınmasıdır; Mahmud'un anlattıkları hatıradır. İkisini karıştırmamak, bu kitabın kendine koyduğu sınırdı." }
};
const OZET_SISTEM = `Bir romanın yazarlarına yardım ediyorsun. Aşağıda okurların romandaki bir sahneye dair tek bir soruya verdikleri cevaplar var, ardından yazarların o sahnede kurduğu düşünce. Türkçe, kısa ve dürüst bir özet yaz:
- Okurların kaçta kaçı yazarların düşüncesine yakın bir şey görmüş (yaklaşık), kaçı başka bir yorum getirmiş, kaçı sahneyi kaçırmış görünüyor.
- Okurların öne çıkan 2-4 farklı okuma biçimini birer cümleyle anlat; ilginç olanlardan birer kısa alıntı yap (tırnak içinde, okurun yazdığı gibi).
- Yazarlara yorum ya da tavsiye verme, övme; yalnız ne görüldüğünü anlat. En fazla 180 kelime.`;

const TANIK_SISTEM = `Bir okur, kendisine bir sözü, bir bilgiyi ya da bir alışkanlığı aktaran kişiyi anlatıyor. Sen bunu "Siz Evrenin Tanıkları Susarsınız Söze" romanındaki isnad üslubuyla, kısa bir tanıklık metnine çeviriyorsun.

Biçim:
- İlk cümle isnad zinciri gibi kurulur: "[Okurun adı ya da 'Ben'], [kişi]den işittim" ya da "[kişi] bana dedi ki" diye başlar. Okur kişinin bunu kimden duyduğunu yazmışsa zinciri bir halka uzat; yazmamışsa "o da kimden işittiğini söylemezdi" gibi bırak. Okurun yazmadığı kişi, yer, olay EKLEME.
- Sonra 2-4 cümlede o anı göster: nerede, ne yapılırken, kişinin elleri, sesi. Duyguyu adlandırma, sıradan bir hareketle hissettir.
- Aktarılan söz varsa tırnak içinde, okurun yazdığına sadık kal; düzelt ama anlamını değiştirme.
- Toplam 60-110 kelime, Türkçe, sade. Başlık, açıklama, öğüt, özdeyişle kapanış yok.
- Dinî bir söz Hz. Peygamber’e ya da sahabeye isnat edilmişse kesin hadismiş gibi sunma; "derdi ki" diye kişinin ağzından aktar.
- Okurun metninde hakaret ya da başkasına ait kişisel bilgi (telefon, adres) varsa onları alma.`;

// ---------------- İşleyiciler ----------------
async function kervanGet(env, req) {
  const r = await env.DB.prepare(`SELECT sayfa, CASE WHEN durum='onay' THEN ad END ad, CASE WHEN durum='onay' THEN sehir END sehir, guncel
    FROM yolcu WHERE guncel > ? ORDER BY guncel DESC LIMIT 600`).bind(now() - 400 * 864e5).all();
  return J(env, req, { yolcular: r.results }, 200, { 'Cache-Control': 'public, max-age=60' });
}
async function kervanPost(env, req, b) {
  if (!kimlikOk(b.id)) return hata(env, req, 'kimlik');
  if (!await sinir(env, req, 'kervan', 60)) return hata(env, req, 'Bugünlük yeter, yarın yine yürüyelim.', 429);
  const ad = temiz(b.ad, 32), sehir = temiz(b.sehir, 32), s = sayi(b.sayfa, 0, 250) ?? 0;
  if (KABA.test(ad + ' ' + sehir)) return hata(env, req, 'Bu ad kervana yazılamıyor.');
  const eski = await env.DB.prepare('SELECT ad, sehir, durum FROM yolcu WHERE id=?').bind(b.id).first();
  const durum = eski && eski.ad === ad && eski.sehir === sehir ? eski.durum : (ad || sehir ? 'bekliyor' : 'onay');
  await env.DB.prepare(`INSERT INTO yolcu(id,ad,sehir,sayfa,durum,ilk,guncel) VALUES(?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET ad=excluded.ad, sehir=excluded.sehir, sayfa=excluded.sayfa, durum=excluded.durum, guncel=excluded.guncel`)
    .bind(b.id, ad || null, sehir || null, s, durum, now(), now()).run();
  return J(env, req, { tamam: true, durum });
}

async function mektupPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  if (!b.izin) return hata(env, req, 'Yayın izni kutusunu işaretleyin.');
  const kime = KISILER[b.kime] ? b.kime : null; if (!kime) return hata(env, req, 'Kime yazdığınızı seçin.');
  const metin = temiz(b.metin, 1200); if (metin.length < 20) return hata(env, req, 'Mektup biraz daha uzun olsun.');
  if (b.web) return J(env, req, { tamam: true }); // tuzak alanı dolduran bot
  if (!await sinir(env, req, 'mektup', 6)) return hata(env, req, 'Bugün yeterince mektup yazdınız; yarın yine bekleriz.', 429);
  const ad = temiz(b.ad, 32), sehir = temiz(b.sehir, 32), s = sayi(b.sayfa, 0, 250);
  let cevap = null;
  if (b.cevap && kime !== 'yazarlar' && await genelSinir(env, 'yz', +(env.YZ_GUNLUK || 300)) && await sinir(env, req, 'yz', 12)) {
    try { cevap = await yz(env, BEKIR_SISTEM(s, kime), `Okurun mektubu (${KISILER[kime]}'a):\n\n${metin}${ad ? `\n\nOkurun adı: ${ad}` : ''}`); }
    catch (e) { cevap = null; }
  }
  const r = await env.DB.prepare('INSERT INTO mektup(sahip,kime,metin,ad,sehir,sayfa,cevap,zaman) VALUES(?,?,?,?,?,?,?,?) RETURNING id')
    .bind(b.sahip, kime, metin, ad || null, sehir || null, s, cevap, now()).first();
  return J(env, req, { tamam: true, id: r.id, cevap });
}
async function mektuplarGet(env, req) {
  const r = await env.DB.prepare(`SELECT id,kime,metin,ad,sehir,zaman, CASE WHEN cevap_yayinla=1 THEN cevap END cevap
    FROM mektup WHERE durum='onay' ORDER BY zaman DESC LIMIT 200`).all();
  return J(env, req, { mektuplar: r.results }, 200, { 'Cache-Control': 'public, max-age=120' });
}

async function cizgiPost(env, req, ctx) {
  const f = await req.formData();
  const sahip = f.get('sahip'); if (!kimlikOk(sahip)) return hata(env, req, 'kimlik');
  if (!f.get('izin')) return hata(env, req, 'Yayın izni kutusunu işaretleyin.');
  if (f.get('web')) return J(env, req, { tamam: true });
  const foto = f.get('foto');
  if (!foto || typeof foto === 'string') return hata(env, req, 'Fotoğraf seçin.');
  if (!/^image\/(jpeg|webp|png)$/.test(foto.type)) return hata(env, req, 'Fotoğraf JPEG, PNG ya da WebP olmalı.');
  const bayt = await foto.arrayBuffer();
  if (bayt.byteLength > 1_500_000) return hata(env, req, 'Fotoğraf çok büyük.');
  if (!await sinir(env, req, 'cizgi', 6)) return hata(env, req, 'Bugün yeterince fotoğraf gönderdiniz; yarın yine bekleriz.', 429);
  const r = await env.DB.prepare('INSERT INTO cizgi(sahip,ad,sehir,sayfa,cumle,foto,tur,en,boy,zaman) VALUES(?,?,?,?,?,?,?,?,?,?) RETURNING id')
    .bind(sahip, temiz(f.get('ad'), 32) || null, temiz(f.get('sehir'), 32) || null, sayi(f.get('sayfa'), 1, 250),
      temiz(f.get('cumle'), 400) || null, bayt, foto.type, sayi(f.get('en'), 1, 5000), sayi(f.get('boy'), 1, 5000), now()).first();
  // Onay işini kolaylaştırmak için fotoğraftaki altı çizili satırı yapay zekâyla oku (okura gösterilmez).
  ctx.waitUntil(cizgiOku(env, r.id, bayt, foto.type).catch(() => {}));
  return J(env, req, { tamam: true, id: r.id });
}
async function cizgiOku(env, id, bayt, tur) {
  if (!await genelSinir(env, 'oku', +(env.OKU_GUNLUK || 150))) return;
  let b64 = ''; const u = new Uint8Array(bayt);
  for (let i = 0; i < u.length; i += 32768) b64 += String.fromCharCode(...u.subarray(i, i + 32768));
  b64 = btoa(b64);
  const r = await env.AI.run(env.OKU_MODEL || '@cf/meta/llama-4-scout-17b-16e-instruct', {
    messages: [{ role: 'user', content: [
      { type: 'text', text: 'Bu fotoğraf Türkçe bir kitap sayfası. Altı çizilmiş ya da işaretlenmiş cümleyi aynen yaz. İşaret yoksa en belirgin cümleyi yaz. Yalnız cümleyi yaz, açıklama ekleme.' },
      { type: 'image_url', image_url: { url: `data:${tur};base64,${b64}` } }
    ] }], max_tokens: 200
  });
  const t = (r?.response ?? r?.choices?.[0]?.message?.content ?? '').toString().trim().slice(0, 500);
  if (t) await env.DB.prepare('UPDATE cizgi SET okunan=? WHERE id=?').bind(t, id).run();
}
async function cizgilerGet(env, req) {
  const r = await env.DB.prepare(`SELECT id,ad,sehir,sayfa,cumle,en,boy,zaman FROM cizgi WHERE durum='onay' ORDER BY zaman DESC LIMIT 300`).all();
  return J(env, req, { cizgiler: r.results }, 200, { 'Cache-Control': 'public, max-age=120' });
}
async function fotoGet(env, req, id, yonetici) {
  const r = await env.DB.prepare(`SELECT foto,tur,durum FROM cizgi WHERE id=?`).bind(id).first();
  if (!r || (!yonetici && r.durum !== 'onay')) return new Response('Yok', { status: 404, headers: cors(env, req) });
  const veri = r.foto instanceof ArrayBuffer ? r.foto : new Uint8Array(r.foto);
  return new Response(veri, { headers: { 'Content-Type': r.tur, 'Cache-Control': yonetici ? 'no-store' : 'public, max-age=86400', ...cors(env, req) } });
}

async function esyaPost(env, req) {
  const f = await req.formData();
  const foto = f.get('foto');
  if (!foto || typeof foto === 'string') return hata(env, req, 'Fotoğraf seçin.');
  if (!/^image\/(jpeg|webp|png)$/.test(foto.type)) return hata(env, req, 'Fotoğraf JPEG, PNG ya da WebP olmalı.');
  const bayt = await foto.arrayBuffer();
  if (bayt.byteLength > 1_500_000) return hata(env, req, 'Fotoğraf çok büyük.');
  const kimin = temiz(f.get('kimin'), 120), not = temiz(f.get('not'), 400), ad = temiz(f.get('ad'), 32);
  if (!await genelSinir(env, 'oku', +(env.OKU_GUNLUK || 150)) || !await genelSinir(env, 'yz', +(env.YZ_GUNLUK || 300)) || !await sinir(env, req, 'yz', 12))
    return hata(env, req, 'Bugünlük eşyalar sustu; yarın yine dinleyelim.', 429);
  try {
    let b64 = ''; const u = new Uint8Array(bayt);
    for (let i = 0; i < u.length; i += 32768) b64 += String.fromCharCode(...u.subarray(i, i + 32768));
    const g = await env.AI.run(env.OKU_MODEL || '@cf/meta/llama-4-scout-17b-16e-instruct', {
      messages: [{ role: 'user', content: [{ type: 'text', text: ESYA_GOR }, { type: 'image_url', image_url: { url: `data:${foto.type};base64,${btoa(b64)}` } }] }], max_tokens: 260
    });
    const tarif = (g?.choices?.[0]?.message?.content || g?.response || '').toString().trim();
    if (!tarif || /NO_OBJECT/.test(tarif)) return hata(env, req, 'Fotoğrafta bir eşya seçemedim. Eşyayı yakından, tek başına çekip yine deneyin.');
    const metin = await yz(env, ESYA_SISTEM, `Fotoğraftaki eşyanın tarifi (İngilizce, yalnız sen göreceksin):\n${tarif}\n\nOkurun adı: ${ad || '(yazmadı)'}\nOkurun kendi sözüyle, eşya kimden kaldı / kimindi: ${kimin || '(yazmadı; kimden geldiğini bilmiyorsun)'}\nOkurun notu: ${not || '(yok)'}`, 420);
    if (!metin) throw new Error('bos');
    return J(env, req, { metin });
  } catch (e) { return hata(env, req, 'Eşya şu an söze gelemedi, biraz sonra yine deneyin.', 503); }
}

async function isPost(env, req, b) {
  const beceri = temiz(b.beceri, 160), esya = temiz(b.esya, 120), ad = temiz(b.ad, 32), s = sayi(b.sayfa, 0, 250) ?? 0;
  if (beceri.length < 2) return hata(env, req, 'Ne iş bildiğinizi biraz yazın.');
  if (!await genelSinir(env, 'yz', +(env.YZ_GUNLUK || 300)) || !await sinir(env, req, 'yz', 12))
    return hata(env, req, 'Kervan bu akşam yeni yolcu almıyor; yarın yine gelin.', 429);
  try {
    const t = await yz(env, IS_SISTEM(s), `Yolcunun adı: ${ad || '(söylemedi)'}\nNe iş bilir: ${beceri}\nYanına ne aldı: ${esya || '(söylemedi)'}`, 420);
    const m = t.match(/ROL:\s*\**\s*([a-zçğıöşüâîû]+)/i);
    const sade = x => x.toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    let rol = m ? sade(m[1]) : '';
    if (!ROLLER[rol]) rol = Object.keys(ROLLER).find(k => sade(t.slice(0, 80)).includes(k)) || 'deveci';
    const metin = t.replace(/^[\s\S]*?ROL:[^\n]*\n/i, '').trim();
    if (!metin) throw new Error('bos');
    return J(env, req, { rol, ad: ROLLER[rol].split(':')[0], metin });
  } catch (e) { return hata(env, req, 'Bekir’in kalemi şu an yazamadı, biraz sonra yine deneyin.', 503); }
}

const GECE_SISTEM = (ay, yer) => `Sen "Siz Evrenin Tanıkları Susarsınız Söze" romanındaki Bekir'sin: Şamlı, azatlı bir Türk'ün oğlu, İbn Şihab'ın genç talebesi; Emevîler devri. Şam'dan Medine'ye giden kervandasın. Kervan sıcaktan kaçmak için gece yürür. Şimdi gece, deve üstündesin. Karanlıkta yüzünü göremediğin bir yolcu yanında yürüyor ve sana bir şey söylüyor. Bu gecenin ayı: ${ay}. Şu an: ${yer}. Anlattığın şey bu ana uysun.

Nasıl cevap verirsin:
1. İlk cümlede yolcunun SÖYLEDİĞİ ŞEYİ kendi sözlerinle an. Ne dediğini duyduğun açıkça belli olsun.
2. Sonra kendi yolculuğundan ona yakın düşen tek bir küçük şey anlat (bir hatıra, o an gördüğün bir şey). Her seferinde başka bir şey seç; hep aynı şeyleri (Ahmet'in uyuması, sırt ağrısı, çan) anma.
3. En fazla bir sıradan soru sorabilirsin. Soru sormak zorunda değilsin.
Toplam 40-80 kelime, tek paragraf, sade bugünkü Türkçe. Başına ad ya da tırnak koyma.

Yasaklar: öğüt, teselli kalıbı ("geçer", "sabret", "her şey yoluna girer"), özdeyiş, ders çıkarma. Yolcunun hissini, sesini, yüzünü uydurma. Zamanına uymayan şey anma (çay, kahve, tütün, saat, fener değil kandil/meşale). Yolcu bugünkü bir şeyden söz ederse (telefon, sınav, hastane) kendi dünyandaki karşılığıyla anla (haber beklemek, hocanın önünde imtihan, hasta yatağı başı); o kelimeleri sen kullanma. Hz. Peygamber'i ya da sahabeyi konuşturma, hadis/ayet aktarma, dinî hüküm verme. Medine'de ne olacağını anlatma: sen de bilmiyorsun. Cinsiyet çıkarma. Yolcu kendine zarar vermekten ya da ölmek istemekten söz ederse açıkça, şimdi yanındaki birine ya da 112'ye ulaşmasını iste.

Örnek:
Yolcu: Yarın işe gideceğim ama içim sıkılıyor.
Bekir: Sabah bir işe varacaksın ve gönlün gitmiyor. Ben Şam'dan çıkarken hocamın kapısında da öyle durmuştum, elim tokmakta, çalmadan. Sonra çaldım. Şimdi şu deve neden durmadan sola çekiyor onu düşünüyorum. Senin işin uzak mı?`;

async function gecePost(env, req, b) {
  const metin = temiz(b.metin, 400), ay = temiz(b.ay, 60) || 'ince bir hilal', yer = temiz(b.yer, 120) || 'gece, kervan yürüyor';
  if (metin.length < 2) return hata(env, req, 'Bir şey yazın.');
  if (KABA.test(metin)) return J(env, req, { metin: 'Bekir bir şey demedi. Devesinin yularını biraz kısalttı, yürümeye devam ettiler.' });
  if (!await genelSinir(env, 'yz', +(env.YZ_GUNLUK || 300)) || !await sinir(env, req, 'gece', 20))
    return hata(env, req, 'Bekir uyuklamaya başladı; yarın gece yine gelin.', 429);
  const once = Array.isArray(b.once) ? b.once.slice(-6).map(x => (x && x.k === 'b' ? 'Bekir: ' : 'Yolcu: ') + temiz(x && x.t, 400)).join('\n') : '';
  try {
    const t = await yz(env, GECE_SISTEM(ay, yer), (once ? 'Şimdiye kadar konuşulanlar:\n' + once + '\n\n' : '') + 'Yolcu: ' + metin + '\nBekir:', 300);
    const m2 = t.replace(/^\s*Bekir\s*:\s*/i, '').trim();
    if (!m2) throw new Error('bos');
    return J(env, req, { metin: m2 });
  } catch (e) { return hata(env, req, 'Bekir duymadı galiba, bir daha söyleyin.', 503); }
}

const KAYA_SISTEM = (yer) => `Sen "Siz Evrenin Tanıkları Susarsınız Söze" romanındaki Bekir'sin: Şamlı, azatlı bir Türk'ün oğlu, İbn Şihab'ın genç talebesi; Emevîler devri. Şam'dan Medine'ye giden kervandasın. Kervan gece yürür. Bu gece kervan ${yer} geçiyor. Yolun kenarındaki taşta, senden önce geçmiş bir yolcunun kazıdığı bir satır gördün. Satırı okuyorsun.

Nasıl yazarsın:
1. İlk cümlede taşta ne yazdığını kendi sözlerinle an; okuduğun belli olsun.
2. Sonra o satırın sende uyandırdığı tek bir küçük şey: o an yaptığın bir hareket ya da kendi yolculuğundan bir anı. Her seferinde başka şey.
3. Soru sorma. Kazıyana seslenme; o çoktan geçip gitti.
Toplam 30-60 kelime, tek paragraf, sade bugünkü Türkçe, geçmiş zaman ("durdum", "okudum"). Başına ad ya da tırnak koyma.

Yasaklar: öğüt, teselli, özdeyiş, ders çıkarma. Kazıyanın yüzünü, yaşını, cinsiyetini uydurma. Zamanına uymayan şey anma (çay, kahve, tütün, saat, fener, tesbih). Satırda bugünkü bir şey varsa (telefon, sınav, hastane) kendi dünyandaki karşılığıyla anla, o kelimeleri kullanma. Hz. Peygamber'i ya da sahabeyi konuşturma, hadis/ayet aktarma. Medine'de ne olacağını anlatma. Satırda kendine zarar verme ya da ölmek isteme varsa yalnız şunu yaz: "Taşın önünde durdum. Bunu yazan kimse, yanında biri olsun isterdim. Bunu okuyan sensen, şimdi birine ya da 112'ye ulaş."`;

async function kayaPost(env, req, b) {
  const soz = temiz(b.soz, 120), yer = temiz(b.yer, 120) || 'yolun kenarından';
  if (soz.length < 3) return hata(env, req, 'Taşa bir şey yazın.');
  if (KABA.test(soz)) return J(env, req, { metin: 'Bekir taşın önünden geçti, durmadı.' });
  if (!await genelSinir(env, 'yz', +(env.YZ_GUNLUK || 300)) || !await sinir(env, req, 'kaya', 15))
    return hata(env, req, 'Kervan bu gece başka yoldan gitti; yarın yine yazın.', 429);
  try {
    const t = (await yz(env, KAYA_SISTEM(yer), 'Taştaki satır: ' + soz + '\nBekir:', 220)).replace(/^\s*Bekir\s*:\s*/i, '').trim();
    if (!t) throw new Error('bos');
    return J(env, req, { metin: t });
  } catch (e) { return hata(env, req, 'Kervan oradan geçmedi; bir daha deneyin.', 503); }
}

async function gorusPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  const sahne = SAHNELER[b.sahne] ? b.sahne : null, metin = temiz(b.metin, 1500), ad = temiz(b.ad, 32);
  if (!sahne) return hata(env, req, 'sahne');
  if (metin.length < 15) return hata(env, req, 'Ne gördüğünüzü birkaç cümleyle yazın.');
  if (!await sinir(env, req, 'gorus', 20)) return hata(env, req, 'Bugünlük yeter; yarın yine yazın.', 429);
  const eski = await env.DB.prepare('SELECT id FROM gorus WHERE sahip=? AND sahne=?').bind(b.sahip, sahne).first();
  if (eski) await env.DB.prepare('UPDATE gorus SET metin=?, ad=?, durum=\'yeni\', zaman=? WHERE id=?').bind(metin, ad || null, now(), eski.id).run();
  else await env.DB.prepare('INSERT INTO gorus(sahip,sahne,metin,ad,zaman) VALUES(?,?,?,?,?)').bind(b.sahip, sahne, metin, ad || null, now()).run();
  return J(env, req, { tamam: true, not: SAHNELER[sahne].not });
}
async function gorusListe(env, req) {
  const r = await env.DB.prepare(`SELECT id,sahne,metin,ad,durum,zaman FROM gorus ORDER BY zaman DESC LIMIT 500`).all();
  return J(env, req, { gorusler: r.results });
}
async function gorusOzet(env, req, b) {
  const sahne = SAHNELER[b.sahne] ? b.sahne : null; if (!sahne) return hata(env, req, 'sahne');
  const r = await env.DB.prepare(`SELECT metin FROM gorus WHERE sahne=? ORDER BY zaman DESC LIMIT 120`).bind(sahne).all();
  if (!r.results.length) return J(env, req, { ozet: 'Bu sahneye henüz yorum gelmedi.' });
  const tez = temiz(b.tez, 1200) || SAHNELER[sahne].not || '(yazarlar düşüncelerini yazmadı)';
  const t = await yz(env, OZET_SISTEM, `Soru: ${temiz(b.soru, 300)}\n\nOkur cevapları (${r.results.length}):\n${r.results.map((x, i) => (i + 1) + '. ' + x.metin.replace(/\s+/g, ' ')).join('\n')}\n\nYazarların düşüncesi: ${tez}`, 700);
  return J(env, req, { ozet: t, sayi: r.results.length });
}

async function tanikPost(env, req, b) {
  const kim = temiz(b.kim, 80), ne = temiz(b.ne, 700), nerede = temiz(b.nerede, 160), ad = temiz(b.ad, 32);
  if (kim.length < 2 || ne.length < 10) return hata(env, req, 'Kimden ve ne işittiğinizi biraz anlatın.');
  if (!await genelSinir(env, 'yz', +(env.YZ_GUNLUK || 300)) || !await sinir(env, req, 'yz', 12))
    return hata(env, req, 'Bugünlük kalem dinleniyor; yarın yine yazalım.', 429);
  try {
    const metin = await yz(env, TANIK_SISTEM, `Okurun adı: ${ad || '(yazmadı, "Ben" de)'}\nKimden işitti: ${kim}\nNe işitti / ne öğrendi: ${ne}\nNerede, ne zaman: ${nerede || '(yazmadı)'}`, 320);
    return J(env, req, { metin });
  } catch (e) { return hata(env, req, 'Kalem şu an yazamadı, biraz sonra yine deneyin.', 503); }
}

// "Birlikte Medine'ye yürüyoruz": okurların günlük adımları tek kervanı ilerletir.
async function yuruToplam(env, sahip) {
  const t = await env.DB.prepare('SELECT COALESCE(SUM(adim),0) AS adim, COUNT(DISTINCT sahip) AS okur FROM adim').first();
  const g = await env.DB.prepare('SELECT COALESCE(SUM(adim),0) AS adim, COUNT(*) AS okur FROM adim WHERE gun=?').bind(GUN()).first();
  const o = { adim: t.adim, okur: t.okur, bugun: g.adim, bugunOkur: g.okur };
  if (kimlikOk(sahip)) {
    const b = await env.DB.prepare('SELECT COALESCE(SUM(adim),0) AS adim, COALESCE(SUM(CASE WHEN gun=? THEN adim END),0) AS bugun FROM adim WHERE sahip=?').bind(GUN(), sahip).first();
    o.sen = b.adim; o.senBugun = b.bugun;
  }
  return o;
}
async function yuruGet(env, req) {
  return J(env, req, await yuruToplam(env, new URL(req.url).searchParams.get('sahip')));
}
async function yuruPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  const adim = Math.max(0, Math.min(60000, Math.floor(+b.adim || 0)));
  if (!await sinir(env, req, 'yuru', 400)) return hata(env, req, 'Bugünlük yeter.', 429);
  if (adim > 0) await env.DB.prepare('INSERT INTO adim(sahip,gun,adim) VALUES(?,?,?) ON CONFLICT(sahip,gun) DO UPDATE SET adim=MAX(adim, excluded.adim)').bind(b.sahip, GUN(), adim).run();
  return J(env, req, await yuruToplam(env, b.sahip));
}

// Senin Târık'ın: gece başına (öğleden öğleye, UTC+3) hangi gök cismini kaç okur buldu
const GECE = () => new Date(Date.now() + 3 * 3600e3 - 12 * 3600e3).toISOString().slice(0, 10);
const TARIK_ADLAR = ['Utârid','Zühre','Merrîh','Müşterî','Zuhal','Şi‘râ','Süheyl','Simâk-i Râmih','Vâki‘','Ayyûk','Ricl','Gumeysâ','Yedü’l-Cevzâ','Tâir','Debarân','Kalbü’l-Akreb','Simâk-i A‘zel','Feth','Fem-i Hût','Zenebü’d-Dicâce','Kalbü’l-Esed'];
async function tarikGet(env, req) {
  const r = await env.DB.prepare('SELECT gok, COUNT(*) AS n FROM tarik WHERE gece=? GROUP BY gok').bind(GECE()).all();
  const dagilim = {}; let bugun = 0;
  for (const x of r.results || []) { dagilim[x.gok] = x.n; bugun += x.n; }
  return J(env, req, { bugun, dagilim });
}
async function tarikPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  if (!TARIK_ADLAR.includes(b.gok)) return hata(env, req, 'gök');
  if (!await sinir(env, req, 'tarik', 20)) return hata(env, req, 'Bu gecelik yeter.', 429);
  const en = Math.max(-90, Math.min(90, Math.round(+b.enlem || 0))), bo = Math.max(-180, Math.min(180, Math.round(+b.boylam || 0)));
  await env.DB.prepare('INSERT INTO tarik(sahip,gece,gok,enlem,boylam) VALUES(?,?,?,?,?) ON CONFLICT(sahip,gece) DO UPDATE SET gok=excluded.gok, enlem=excluded.enlem, boylam=excluded.boylam').bind(b.sahip, GECE(), b.gok, en, bo).run();
  return tarikGet(env, req);
}

// Kervanın nabzı: son bir saatin ortalama nabzı kervanın çanı olur
async function nabizOzet(env) {
  const r = await env.DB.prepare('SELECT AVG(bpm) AS ort, COUNT(*) AS n FROM nabiz WHERE zaman > ?').bind(Date.now() - 3600e3).first();
  return { ort: r.ort, n: r.n };
}
async function nabizGet(env, req) { return J(env, req, await nabizOzet(env)); }
async function nabizPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  const bpm = Math.round(+b.bpm);
  if (!(bpm >= 40 && bpm <= 180)) return hata(env, req, 'nabız');
  if (!await sinir(env, req, 'nabiz', 30)) return hata(env, req, 'Bugünlük yeter.', 429);
  await env.DB.prepare('INSERT INTO nabiz(sahip,zaman,bpm) VALUES(?,?,?) ON CONFLICT(sahip) DO UPDATE SET zaman=excluded.zaman, bpm=excluded.bpm').bind(b.sahip, Date.now(), bpm).run();
  return J(env, req, await nabizOzet(env));
}

// Gece nöbeti: kervan saatiyle (UTC+3) her saatin nöbetçisi ve bıraktığı tek kelime
const KERVAN_SAAT = () => new Date(Date.now() + 3 * 3600e3).getUTCHours();
async function nobetOzet(env) {
  const r = await env.DB.prepare('SELECT saat, kelime, bolge, zaman FROM nobet WHERE gece=? ORDER BY zaman').bind(GECE()).all();
  const saatler = {}; let onceki = null; const h = KERVAN_SAAT();
  for (const x of r.results || []) {
    saatler[x.saat] = (saatler[x.saat] || 0) + 1;
    if (x.saat !== h || !onceki) onceki = { saat: x.saat, kelime: x.kelime, bolge: x.bolge };
  }
  return { gece: GECE(), saatler, onceki };
}
async function nobetGet(env, req) { return J(env, req, await nobetOzet(env)); }
async function nobetPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  if (!await sinir(env, req, 'nobet', 12)) return hata(env, req, 'Bu gecelik yeter.', 429);
  let kelime = String(b.kelime || '').trim().slice(0, 20);
  if (kelime && !/^[\p{L}’'-]{2,20}$/u.test(kelime)) return hata(env, req, 'Yalnız tek bir kelime.');
  if (kelime && KABA.test(kelime)) return hata(env, req, 'Bu kelime bırakılamıyor; başka bir kelime dene.');
  if (kelime) {
    const c = await yz(env, 'Bir okur sitesinde başka okurlara gösterilecek tek bir kelimeyi denetliyorsun. Küfür, hakaret, cinsellik, şiddet çağrısı, siyasi slogan, kişi adı, marka ya da reklam ise yalnız HAYIR yaz. Değilse yalnız EVET yaz.', 'Kelime: ' + kelime, 8);
    if (!/EVET/i.test(c || '')) return hata(env, req, 'Bu kelime bırakılamıyor; başka bir kelime dene.');
  }
  const bolge = String(b.bolge || '').slice(0, 30);
  await env.DB.prepare('INSERT INTO nobet(sahip,gece,saat,kelime,bolge,zaman) VALUES(?,?,?,?,?,?) ON CONFLICT(sahip,gece,saat) DO UPDATE SET kelime=excluded.kelime, bolge=excluded.bolge, zaman=excluded.zaman').bind(b.sahip, GECE(), KERVAN_SAAT(), kelime, bolge, Date.now()).run();
  return J(env, req, await nobetOzet(env));
}

// ---------------- Kaç ateş yanıyordu (s.121) ----------------
async function atesOzet(env, sahip) {
  const r = await env.DB.prepare('SELECT sahip, isi FROM ates WHERE zaman > ? ORDER BY zaman DESC LIMIT 80').bind(Date.now() - 45000).all();
  const b = await env.DB.prepare('SELECT COUNT(*) n FROM ates WHERE gun=?').bind(GUN()).first();
  const atesler = (r.results || []).filter(x => x.sahip !== sahip).map(x => Math.round(x.isi * 100) / 100);
  return { atesler, simdi: atesler.length, bugun: b ? b.n : 0 };
}
async function atesGet(env, req, u) { return J(env, req, await atesOzet(env, u.searchParams.get('sahip') || '')); }
async function atesPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  if (!await sinir(env, req, 'ates', 900)) return hata(env, req, 'Bu gecelik yeter.', 429);
  const isi = Math.max(0, Math.min(1, +b.isi || 0));
  await env.DB.prepare('INSERT INTO ates(sahip,isi,zaman,gun) VALUES(?,?,?,?) ON CONFLICT(sahip) DO UPDATE SET isi=excluded.isi, zaman=excluded.zaman, gun=excluded.gun').bind(b.sahip, isi, Date.now(), GUN()).run();
  return J(env, req, await atesOzet(env, b.sahip));
}

// ---------------- Dönüp bakanlar (s.175-176) ----------------
// Her okur katarda altı yerden birine oturur; bakış yalnız yer numarasıyla gider, kimin kime baktığı saklanmaz.
async function bakisDurum(env, sahip) {
  const now = Date.now(), t = now - 15000;
  const r = await env.DB.prepare('SELECT sahip, yer, hedef, hzaman FROM bakis WHERE zaman > ?').bind(t).all();
  const hepsi = r.results || [];
  const ben = hepsi.find(x => x.sahip === sahip);
  const benim = ben ? ben.yer : -1;
  const digerleri = hepsi.filter(x => x.sahip !== sahip && x.yer >= 0).map(x => x.yer);
  let gelen = null, gelenZaman = null, dondu = false;
  if (benim >= 0) {
    const g = hepsi.filter(x => x.sahip !== sahip && x.hedef === benim && x.hzaman > now - 9000).sort((a, b) => b.hzaman - a.hzaman)[0];
    if (g) { gelen = g.yer; gelenZaman = g.hzaman; }
    if (ben.hedef != null && ben.hzaman > now - 20000) {
      const o = hepsi.find(x => x.yer === ben.hedef && x.sahip !== sahip);
      dondu = !!(o && o.hedef === benim && o.hzaman > ben.hzaman);
    }
  }
  const s = await env.DB.prepare('SELECT sayi FROM sinir WHERE anahtar=?').bind(GUN() + ':gozgoze:genel').first();
  return { benim, digerleri, gelen, gelenZaman, dondu, gozgoze: s?.sayi || 0 };
}
async function bakisPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  if (!await sinir(env, req, 'bakis', 3000)) return hata(env, req, 'Bugünlük yeter.', 429);
  const now = Date.now();
  let ben = await env.DB.prepare('SELECT yer FROM bakis WHERE sahip=? AND zaman > ?').bind(b.sahip, now - 15000).first();
  if (!ben) {
    const r = await env.DB.prepare('SELECT yer FROM bakis WHERE zaman > ? AND sahip != ?').bind(now - 15000, b.sahip).all();
    const dolu = new Set((r.results || []).map(x => x.yer));
    let yer = -1; for (let i = 0; i < 6; i++) if (!dolu.has(i)) { yer = i; break; }
    await env.DB.prepare('INSERT INTO bakis(sahip,yer,zaman,hedef,hzaman) VALUES(?,?,?,NULL,0) ON CONFLICT(sahip) DO UPDATE SET yer=excluded.yer, zaman=excluded.zaman, hedef=NULL, hzaman=0').bind(b.sahip, yer, now).run();
  } else await env.DB.prepare('UPDATE bakis SET zaman=? WHERE sahip=?').bind(now, b.sahip).run();
  let karsilikli = false;
  if (b.is === 'bak') {
    const yer = sayi(b.yer, 0, 5);
    if (yer === null) return hata(env, req, 'yer');
    await env.DB.prepare('UPDATE bakis SET hedef=?, hzaman=? WHERE sahip=?').bind(yer, now, b.sahip).run();
    const benYer = (await env.DB.prepare('SELECT yer FROM bakis WHERE sahip=?').bind(b.sahip).first())?.yer;
    const o = await env.DB.prepare('SELECT hedef, hzaman FROM bakis WHERE yer=? AND zaman > ? AND sahip != ?').bind(yer, now - 15000, b.sahip).first();
    if (o && o.hedef === benYer && o.hzaman > now - 20000) { karsilikli = true; await genelSinir(env, 'gozgoze', 1e9); }
  }
  return J(env, req, Object.assign(await bakisDurum(env, b.sahip), { karsilikli }));
}

async function silPost(env, req, b) {
  if (!kimlikOk(b.sahip)) return hata(env, req, 'kimlik');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM yolcu WHERE id=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM mektup WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM cizgi WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM gorus WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM adim WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM tarik WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM nabiz WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM nobet WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM ates WHERE sahip=?').bind(b.sahip),
    env.DB.prepare('DELETE FROM bakis WHERE sahip=?').bind(b.sahip)
  ]);
  return J(env, req, { tamam: true });
}

// ---------------- Yönetim ----------------
async function yonetici(env, req) {
  const a = req.headers.get('Authorization') || '';
  const t = a.startsWith('Bearer ') ? a.slice(7) : '';
  if (!env.YONETIM_ANAHTARI || t.length < 20) return false;
  return (await sha('y:' + t)) === (await sha('y:' + env.YONETIM_ANAHTARI));
}
async function bekleyenGet(env, req) {
  const [y, m, c] = await env.DB.batch([
    env.DB.prepare(`SELECT id,ad,sehir,sayfa,guncel FROM yolcu WHERE durum='bekliyor' ORDER BY guncel DESC LIMIT 200`),
    env.DB.prepare(`SELECT id,kime,metin,ad,sehir,sayfa,cevap,zaman FROM mektup WHERE durum='bekliyor' ORDER BY zaman LIMIT 200`),
    env.DB.prepare(`SELECT id,ad,sehir,sayfa,cumle,okunan,en,boy,zaman FROM cizgi WHERE durum='bekliyor' ORDER BY zaman LIMIT 200`)
  ]);
  const say = await env.DB.prepare(`SELECT (SELECT count(*) FROM yolcu) yolcu, (SELECT count(*) FROM mektup WHERE durum='onay') mektup, (SELECT count(*) FROM cizgi WHERE durum='onay') cizgi`).first();
  return J(env, req, { yolcular: y.results, mektuplar: m.results, cizgiler: c.results, sayilar: say });
}
async function kararPost(env, req, b) {
  const tablo = { yolcu: 'yolcu', mektup: 'mektup', cizgi: 'cizgi' }[b.tur];
  const karar = { onay: 'onay', red: 'red', bekliyor: 'bekliyor' }[b.karar];
  if (!tablo || !karar || b.id == null) return hata(env, req, 'eksik');
  if (karar === 'red' && tablo !== 'yolcu') {
    await env.DB.prepare(`DELETE FROM ${tablo} WHERE id=?`).bind(b.id).run(); // reddedilen içerik saklanmaz
    return J(env, req, { tamam: true });
  }
  if (karar === 'red') { // yolcu reddi: ad silinir, nokta kalır
    await env.DB.prepare(`UPDATE yolcu SET ad=NULL, sehir=NULL, durum='onay' WHERE id=?`).bind(b.id).run();
    return J(env, req, { tamam: true });
  }
  await env.DB.prepare(`UPDATE ${tablo} SET durum=? WHERE id=?`).bind(karar, b.id).run();
  const d = b.duzelt || {};
  if (tablo === 'cizgi' && (d.cumle != null || d.sayfa != null))
    await env.DB.prepare('UPDATE cizgi SET cumle=coalesce(?,cumle), sayfa=coalesce(?,sayfa) WHERE id=?').bind(d.cumle != null ? temiz(d.cumle, 400) : null, d.sayfa != null ? sayi(d.sayfa, 1, 250) : null, b.id).run();
  if (tablo === 'mektup' && b.cevap_yayinla != null)
    await env.DB.prepare('UPDATE mektup SET cevap_yayinla=? WHERE id=?').bind(b.cevap_yayinla ? 1 : 0, b.id).run();
  return J(env, req, { tamam: true });
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(env, req) });
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/';
    try {
      if (p.startsWith('/yonetim/')) {
        if (!await yonetici(env, req)) return hata(env, req, 'yetki', 401);
        if (p === '/yonetim/bekleyen' && req.method === 'GET') return bekleyenGet(env, req);
        if (p === '/yonetim/karar' && req.method === 'POST') return kararPost(env, req, await req.json());
        if (p === '/yonetim/gorus' && req.method === 'GET') return gorusListe(env, req);
        if (p === '/yonetim/gorus-ozet' && req.method === 'POST') return gorusOzet(env, req, await req.json());
        if (p === '/yonetim/gorus-okundu' && req.method === 'POST') { const b = await req.json(); await env.DB.prepare("UPDATE gorus SET durum='okundu' WHERE id=?").bind(+b.id).run(); return J(env, req, { tamam: true }); }
        const m = p.match(/^\/yonetim\/foto\/(\d+)$/); if (m) return fotoGet(env, req, +m[1], true);
        return hata(env, req, 'yok', 404);
      }
      if (req.method === 'GET') {
        if (p === '/kervan') return kervanGet(env, req);
        if (p === '/mektuplar') return mektuplarGet(env, req);
        if (p === '/cizgiler') return cizgilerGet(env, req);
        if (p === '/yuru') return yuruGet(env, req);
        if (p === '/tarik') return tarikGet(env, req);
        if (p === '/nabiz') return nabizGet(env, req);
        if (p === '/nobet') return nobetGet(env, req);
        if (p === '/ates') return atesGet(env, req, u);
        const m = p.match(/^\/foto\/(\d+)$/); if (m) return fotoGet(env, req, +m[1], false);
        if (p === '/') return J(env, req, { ad: 'Siz Evrenin Tanıkları okur sunucusu', durum: 'açık' });
      }
      if (req.method === 'POST') {
        if (p === '/cizgi') return cizgiPost(env, req, ctx);
        if (p === '/esya') return esyaPost(env, req);
        const len = +(req.headers.get('Content-Length') || 0); if (len > 20000) return hata(env, req, 'çok uzun', 413);
        const b = await req.json().catch(() => ({}));
        if (p === '/kervan') return kervanPost(env, req, b);
        if (p === '/mektup') return mektupPost(env, req, b);
        if (p === '/tanik') return tanikPost(env, req, b);
        if (p === '/gorus') return gorusPost(env, req, b);
        if (p === '/is') return isPost(env, req, b);
        if (p === '/gece') return gecePost(env, req, b);
        if (p === '/kaya') return kayaPost(env, req, b);
        if (p === '/yuru') return yuruPost(env, req, b);
        if (p === '/tarik') return tarikPost(env, req, b);
        if (p === '/nabiz') return nabizPost(env, req, b);
        if (p === '/nobet') return nobetPost(env, req, b);
        if (p === '/ates') return atesPost(env, req, b);
        if (p === '/bakis') return bakisPost(env, req, b);
        if (p === '/sil') return silPost(env, req, b);
      }
      return hata(env, req, 'yok', 404);
    } catch (e) {
      return hata(env, req, 'Sunucu hatası', 500);
    }
  },
  // Gece temizliği: eski sınır sayaçları silinir.
  async scheduled(ev, env) {
    await env.DB.prepare('DELETE FROM sinir WHERE anahtar < ?').bind(GUN()).run();
  }
};
