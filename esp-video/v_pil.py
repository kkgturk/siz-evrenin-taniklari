"""Reels 49 · Devenin şarjı (esprili seri). python3 v_pil.py <tanitim-medya kökü> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
DARK = (28, 28, 30)
SC = [
    ('esp-navi/n1-cikis.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .45), dict(p0=100, p1=96, note='Tam dolu · Kalan: 7 gün',
        cap=[(0.4, 'Deve tam şarjlı.'), (2.8, 'Hörgüç: dolu.|Su: dolu.')])),
    ('drone/dr-1-kervan.jpg', 6.0, (1.06, 1.14, .5, .5, .5, .45), dict(p0=71, p1=58, note='Arka planda çalışan: 60 deve',
        cap=[(0.4, 'Üçüncü gün.'), (2.8, 'Tasarruf modu:|deve konuşmuyor.')])),
    ('esp-hava/h2-col.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .5), dict(p0=22, p1=14, note='Düşük şarj · Yakındaki kuyu: 2 gün', low=True,
        cap=[(0.4, 'Altıncı gün.'), (2.8, 'Deve|uyarı verdi.')])),
    ('esp-navi/n4-mola.jpg', 6.6, (1.04, 1.16, .5, .5, .55, .5), dict(p0=9, p1=100, note='Hızlı şarj · 10 dakikada 100 litre', charge=True,
        cap=[(0.4, 'Kuyu bulundu.'), (3.0, 'Hızlı şarj|destekleniyor.')])),
    ('drone/dr-2-deve.jpg', 6.0, (1.04, 1.16, .5, .5, .45, .4), dict(p0=100, p1=100, note='Pil sağlığı: %98 · Yaş: 14',
        cap=[(0.4, 'Garanti süresi:|deve ne derse.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    u = min(1, lt / (s[1] * .8)); p = o['p0'] + (o['p1'] - o['p0']) * (u * u * (3 - 2 * u))
    # durum çubuğu
    d.rectangle((0, 0, W, 90), fill=(0, 0, 0, 120))
    d.text((40, 22), 'Hicrî 99 · Kervan', font=sf(36), fill=WHITE)
    bx = W - 200; rrect(d, (bx, 26, bx + 110, 66), 8, None, outline=WHITE, width=4)
    d.rectangle((bx + 110, 38, bx + 118, 54), fill=WHITE)
    col = (230, 60, 50) if p < 20 else ((90, 210, 110) if o.get('charge') or p > 50 else (240, 200, 60))
    d.rectangle((bx + 7, 33, bx + 7 + int(96 * p / 100), 59), fill=col)
    # büyük kart
    a = min(1, lt / 0.4); y0 = H - 560 + int(480 * (1 - a) ** 3)
    rrect(d, (60, y0, W - 60, y0 + 400), 44, (255, 255, 255, 240))
    d.text((110, y0 + 40), 'Deve · Sarı Hörgüç', font=sf(38), fill=(110, 110, 110))
    pt = f'%{int(round(p))}'
    d.text((110, y0 + 95), pt, font=sf(120), fill=DARK)
    if o.get('charge'):
        d.text((130 + d.textlength(pt, font=sf(120)), y0 + 120), '⚡', font=sf(80), fill=(60, 180, 90))
    rrect(d, (110, y0 + 255, W - 110, y0 + 295), 20, (230, 230, 230))
    rrect(d, (110, y0 + 255, 110 + int((W - 220) * p / 100), y0 + 295), 20, col)
    d.text((110, y0 + 320), o['note'], font=sf(34, False), fill=(200, 50, 40) if o.get('low') else (90, 90, 90))
    return fr

ep = Episode(R, SC, ('DEVENİN', 'ŞARJI', '(hörgüç dolu, yola hazır)'),
             ('Kitapta şarj yok.', 'Deve var, sabır var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=440)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + 0.05, 'beep' if s[3].get('low') else 'ding') for st, s in zip(ep.starts, SC)]
MEL = [('G', 1), ('B', 1), ('D', 1), ('B', 1), ('C', 2), (None, 1), ('A', 1), ('C', 1), ('E', 1), ('D', 2), (None, 1),
       ('B', 1), ('A', 1), ('G', 1), ('A', 1), ('G', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
