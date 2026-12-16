"""Reels 45 · Yedinci yüzyıl mekân yorumları (esprili seri). python3 v_yorum.py <tanitim-medya kökü> <cikti.mp4> [--stills]
Görseller esprili serinin kendi Gemini görselleri (kitap içi görsel yok)."""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
SC = [
    ('esp-navi/n4-mola.jpg', 6.4, (1.06, 1.14, .5, .5, .4, .35), dict(
        yer='Kuyu Başı Mola Yeri', puan=4, sayi='1.204 değerlendirme', kim='Bir kervancı',
        yorum='Su soğuk, kuyruk uzun. Önce develer içiyor, sonra biz. Kural böyle, itiraz eden yok.')),
    ('drone/dr-4-carsi.jpg', 6.4, (1.10, 1.10, .5, .5, .15, .55), dict(
        yer='Şam Çarşısı', puan=5, sayi='9.870 değerlendirme', kim='Halep’ten bir tüccar',
        yorum='Pazarlık kırk dakika sürdü. Satıcı da ben de memnun ayrıldık. Sanırım.')),
    ('esp-kamera/g1-ambar.jpg', 6.4, (1.04, 1.12, .5, .5, .4, .4), dict(
        yer='Han · Ambar Odası', puan=2, sayi='311 değerlendirme', kim='Hurma taşıyan biri',
        yorum='Hurmalarım geceleyin azaldı. Han sahibi bir keçiden şüpheleniyor. Keçi konuşmuyor.')),
    ('esp-navi/n2-catal.jpg', 6.4, (1.14, 1.04, .5, .5, .4, .4), dict(
        yer='Taş Yığını (Kavşak)', puan=1, sayi='58 değerlendirme', kim='Yolunu kaybetmiş biri',
        yorum='Tabela yok. Kılavuz sağ dedi, kervanbaşı sol. Bu yorumu yazarken hâlâ tartışıyorlar.')),
    ('drone2/b3-otag.jpg', 6.4, (1.18, 1.05, .45, .55, .5, .4), dict(
        yer='Hakanın Otağı', puan=5, sayi='2.430 değerlendirme', kim='Bizanslı bir elçi',
        yorum='Kımız ikram edildi. İkinci kâseyi geri çevirmek mümkün değil. Üçüncüyü hatırlamıyorum.')),
]
GOLDS = (245, 180, 20)

def star(d, cx, cy, r, fill):
    pts = []
    for i in range(10):
        a = -np.pi / 2 + i * np.pi / 5; rr = r if i % 2 == 0 else r * 0.45
        pts.append((cx + rr * np.cos(a), cy + rr * np.sin(a)))
    d.polygon(pts, fill=fill)

FT, FS, FR, FK = sf(50), sf(32, False), sf(38, False), sf(34)
def wrapt(d, text, f, maxw):
    out, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: out.append(cur); cur = w
    if cur: out.append(cur)
    return out

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    # üst: arama çubuğu
    rrect(d, (50, 80, W - 50, 170), 45, (255, 255, 255, 240))
    d.ellipse((90, 107, 126, 143), outline=(90, 90, 90), width=5); d.line([(121, 138), (138, 155)], fill=(90, 90, 90), width=6)
    d.text((160, 102), 'Yakındaki mekânlar · Şam yolu', font=sf(36, False), fill=(80, 80, 80))
    # alt kart (aşağıdan kayar)
    a = min(1, lt / 0.45); y0 = int(H - 120 - 640 * (1 - (1 - a) ** 3)) if a < 1 else H - 760
    y0 = H - 760 + int(640 * (1 - a) ** 3)
    rrect(d, (40, y0, W - 40, y0 + 620), 40, (255, 255, 255, 246))
    d.text((90, y0 + 40), o['yer'], font=FT, fill=(25, 25, 25))
    d.text((90, y0 + 112), f"{o['puan']},0", font=sf(36), fill=(60, 60, 60))
    for i in range(5):
        star(d, 190 + i * 48, y0 + 133, 20, GOLDS if i < o['puan'] else (215, 215, 215))
    d.text((450, y0 + 114), o['sayi'], font=FS, fill=(120, 120, 120))
    d.line([(90, y0 + 185), (W - 90, y0 + 185)], fill=(230, 230, 230), width=3)
    # yorum: yazıyormuş gibi açılır
    d.ellipse((90, y0 + 215, 160, y0 + 285), fill=(70, 110, 160))
    d.text((112, y0 + 228), o['kim'][0], font=sf(38), fill=WHITE)
    d.text((185, y0 + 220), o['kim'], font=FK, fill=(40, 40, 40))
    for i in range(5): star(d, 200 + i * 30, y0 + 275, 12, GOLDS if i < o['puan'] else (215, 215, 215))
    d.text((360, y0 + 262), '1.380 yıl önce', font=sf(28, False), fill=(140, 140, 140))
    n = int(max(0, lt - 0.7) * 28); txt = o['yorum'][:n]
    y = y0 + 320
    for ln in wrapt(d, txt, FR, W - 200):
        d.text((90, y), ln, font=FR, fill=(30, 30, 30)); y += 52
    d.text((90, y0 + 560), '👍 Faydalı' if False else 'Faydalı (37)', font=sf(30, False), fill=(90, 120, 170))
    return fr

ep = Episode(R, SC, ('YEDİNCİ YÜZYIL', 'MEKÂN YORUMLARI', '(kervancılardan)'),
             ('Kitapta yıldız yok.', 'Mekânlar var, tanıklar var.', 'Şam yolu, hanlar, çarşılar, otağlar:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ev = [(st + 0.05, 'beep') for st in ep.starts]
MEL = [('D', 1), ('F#', 1), ('A', 1), ('F#', 1), ('G', 2), (None, 1), ('E', 1), ('G', 1), ('B', 1), ('A', 2), (None, 1),
       ('F#', 1), ('E', 1), ('D', 1), ('E', 1), ('D', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
