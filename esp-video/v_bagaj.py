"""Reels 54 · Kervanda online check-in (esprili seri). python3 v_bagaj.py <tanitim-medya kökü> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
NAVY, DARK, GRAY, RED, GREEN = (20, 50, 110), (28, 28, 30), (110, 110, 110), (205, 45, 40), (30, 140, 75)
SC = [
    ('esp-kamera/g1-ambar.jpg', 6.4, (1.04, 1.14, .5, .5, .45, .4), dict(h='Bagaj', big='Kabin bagajı: 1 heybe', small='Sizin: 3 top ipek, 2 küp zeytinyağı, 1 kilim', bad=True,
        cap=[(0.4, 'Online check-in|yaptık.')])),
    ('drone/dr-2-deve.jpg', 6.0, (1.04, 1.16, .5, .5, .45, .4), dict(h='Ek bagaj', big='Ücret: 1 deve daha', small='Deve fiyata dahil değildir.',
        cap=[(0.4, 'Ek bagaj aldık.'), (2.8, 'Deve bundan|memnun değil.')])),
    ('esp-navi/n1-cikis.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .45), dict(h='Koltuk seçimi', big='Hörgüç önü · Sıra 1', small='Cam kenarı yok. Her yer cam kenarı.', seat=True,
        cap=[(0.4, 'Koltuk seçtik.')])),
    ('esp-navi/n4-mola.jpg', 6.0, (1.04, 1.16, .5, .5, .55, .5), dict(h='İkram', big='Hurma ve su', small='Özel menü: hurma ve su (az)',
        cap=[(0.4, 'Yolda ikram var.')])),
    ('esp-navi/n5-varis.jpg', 6.4, (1.04, 1.14, .5, .5, .5, .45), dict(h='Varış', big='Şam · Rötar: 4 gün', small='Mil puanı: 1.200 fersah. Kullanılamaz.', bad=True,
        cap=[(0.4, 'İndik.'), (2.8, 'Deveden.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    d.rectangle((0, 50, W, 160), fill=NAVY + (240,))
    d.text((50, 72), 'HÖRGÜÇ HAVAYOLLARI', font=sf(44), fill=WHITE)
    d.text((W - 50 - d.textlength('ŞAM', font=sf(40)), 76), 'ŞAM', font=sf(40), fill=(255, 210, 90))
    a = min(1, lt / 0.4); y0 = H - 600 + int(520 * (1 - a) ** 3)
    rrect(d, (40, y0, W - 40, y0 + 500), 36, (255, 255, 255, 246))
    # biniş kartı kesik çizgisi
    for x in range(70, W - 70, 30): d.line((x, y0 + 330, x + 15, y0 + 330), fill=(200, 200, 200), width=3)
    d.ellipse((20, y0 + 310, 60, y0 + 350), fill=(0, 0, 0, 0)); 
    d.text((80, y0 + 40), o['h'].upper(), font=sf(30), fill=GRAY)
    d.text((80, y0 + 90), o['big'], font=sf(58), fill=RED if o.get('bad') else DARK)
    d.text((80, y0 + 190), o['small'], font=sf(34, False), fill=GRAY)
    d.text((80, y0 + 360), 'YOLCU', font=sf(26), fill=GRAY); d.text((80, y0 + 395), 'Kervan katılımcısı', font=sf(34), fill=DARK)
    d.text((540, y0 + 360), 'KAPI', font=sf(26), fill=GRAY); d.text((540, y0 + 395), 'Şehir kapısı', font=sf(34), fill=DARK)
    d.text((820, y0 + 360), 'BİNİŞ', font=sf(26), fill=GRAY); d.text((820, y0 + 395), 'Fecir', font=sf(34), fill=DARK)
    return fr

ep = Episode(R, SC, ('KERVANDA', 'ONLINE CHECK-IN', '(Hörgüç Havayolları ile)'),
             ('Kitapta uçak yok.', 'Deve var, yol var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=420)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + 0.05, 'beep' if s[3].get('bad') else 'ding') for st, s in zip(ep.starts, SC)]
MEL = [('C', 1), ('D', 1), ('E', 1), ('G', 1), ('A', 2), (None, 1), ('G', 1), ('E', 1), ('D', 1), ('E', 2), (None, 1),
       ('D', 1), ('C', 1), ('A', 1), ('C', 1), ('C', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
