"""Reels 46 · Deve çağırma uygulaması (esprili seri). python3 v_devegel.py <tanitim-medya kökü> <cikti.mp4> [--stills]
Görseller esprili serinin kendi Gemini görselleri."""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
ORANGE, GREEN, RED, DARK = (236, 120, 30), (20, 130, 70), (200, 45, 40), (28, 28, 30)
SC = [
    ('drone/dr-2-deve.jpg', 6.2, (1.04, 1.16, .5, .5, .45, .4), dict(
        top=('Deveniz yolda', ORANGE), big='Varış: 3 gün', small='Sarı Hörgüç · ★ 4,2 · Huyu: inatçı',
        cap=[(0.4, 'Deve çağırdık.'), (3.0, 'Deve bizi|pek beğenmedi.')])),
    ('esp-navi/n1-cikis.jpg', 6.0, (1.06, 1.14, .5, .5, .55, .45), dict(
        top=('Yolculuk başladı', GREEN), big='Şam · 27 gün', small='Ücret: 12 dirhem + su',
        cap=[(0.4, 'Klima yok.'), (2.8, 'Müzik yok.|Deve şarkı söylemiyor.')])),
    ('esp-navi/n3-inat.jpg', 6.0, (1.04, 1.16, .5, .5, .55, .5), dict(
        top=('Deve durdu', RED), big='Bekleme ücreti işliyor', small='Sebep: “canı istemedi”',
        cap=[(0.4, 'Yolda kısa bir mola.'), (3.0, 'Kısa olduğuna|deve karar verecek.')])),
    ('esp-navi/n4-mola.jpg', 5.6, (1.12, 1.04, .45, .55, .45, .45), dict(
        top=('Yakıt molası', ORANGE), big='Deve su alıyor', small='Depo: 1 hafta yeter',
        cap=[(0.4, 'Yakıt: su.'), (2.7, 'Bir içişte|haftalık.')])),
    ('esp-navi/n5-varis.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .45), dict(
        top=('Vardınız', GREEN), big='Deveyi değerlendirin', small='★ ★ ★ ★ ☆   Bahşiş: hurma', stars=True,
        cap=[(0.4, 'Şam’a vardık.'), (2.9, 'Deve de bizi|değerlendirdi.|İki yıldız.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    # uygulama üst çubuğu
    d.rectangle((0, 60, W, 160), fill=(255, 255, 255, 235))
    d.text((50, 78), 'DeveGel', font=sf(54), fill=ORANGE)
    d.text((W - 50 - d.textlength('Şam yolu', font=sf(34, False)), 92), 'Şam yolu', font=sf(34, False), fill=(90, 90, 90))
    # alt kart
    a = min(1, lt / 0.4); y0 = H - 560 + int(480 * (1 - a) ** 3)
    rrect(d, (40, y0, W - 40, y0 + 420), 40, (255, 255, 255, 246))
    lab, col = o['top']
    tw = d.textlength(lab, font=sf(34))
    rrect(d, (80, y0 + 34, 80 + tw + 48, y0 + 94), 30, col + (255,))
    d.text((104, y0 + 44), lab, font=sf(34), fill=WHITE)
    d.text((80, y0 + 120), o['big'], font=sf(60), fill=DARK)
    sm = o['small']
    if o.get('stars'):
        for i in range(5):
            cx, cy, r = 100 + i * 52, y0 + 238, 22
            pts = [(cx + (r if j % 2 == 0 else r * .45) * np.cos(-np.pi / 2 + j * np.pi / 5), cy + (r if j % 2 == 0 else r * .45) * np.sin(-np.pi / 2 + j * np.pi / 5)) for j in range(10)]
            d.polygon(pts, fill=(245, 180, 20) if i < 4 else (215, 215, 215))
        d.text((380, y0 + 218), 'Bahşiş: hurma', font=sf(36, False), fill=(90, 90, 90))
    else:
        d.text((80, y0 + 215), sm, font=sf(36, False), fill=(90, 90, 90))
    # alt düğme
    rrect(d, (80, y0 + 300, W - 80, y0 + 380), 40, DARK + (255,))
    bt = 'İptal et (deve kabul etmiyor)' if k == 2 else ('Bitir' if k == 4 else 'Deveciye mesaj at')
    d.text((W / 2 - d.textlength(bt, font=sf(36)) / 2, y0 + 318), bt, font=sf(36), fill=WHITE)
    return fr

def cap_y(): pass
ep = Episode(R, SC, ('BİR DEVE ÇAĞIRDIK', '(UYGULAMADAN)', '(gelmesi üç gün sürdü)'),
             ('Kitapta uygulama yok.', 'Deve var, kervan var.', 'Şam yolunda bir kervan ve tanıkları:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
# yazıları kartın üstüne al
ep.caps = [[(t0, caption(tx, y=1080)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + 0.05, 'ding') for st in ep.starts]
MEL = [('A', 1), ('F#', 1), ('D', 1), ('E', 1), ('F#', 2), (None, 1), ('G', 1), ('A', 1), ('B', 1), ('A', 2), (None, 1),
       ('G', 1), ('F#', 1), ('E', 1), ('F#', 1), ('D', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
