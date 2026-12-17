"""Reels 52 · Devenin adım sayarı (esprili seri). python3 v_adim.py <tanitim-medya kökü> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
DARK, GREEN, ORANGE, RED = (24, 24, 28), (60, 200, 110), (245, 150, 40), (235, 70, 60)
SC = [
    ('esp-navi/n1-cikis.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .45), dict(s0=0, s1=4120, goal=10000, msg='Günaydın! Bugünkü hedef: 10.000 adım.',
        cap=[(0.4, 'Deveye adım sayar|taktık.')])),
    ('drone/dr-1-kervan.jpg', 6.0, (1.06, 1.14, .5, .5, .5, .45), dict(s0=4120, s1=38400, goal=10000, msg='Hedef aşıldı! Rozet kazandınız: Kum Maratoncusu',
        cap=[(0.4, 'Öğleye kadar|hedefi geçti.')])),
    ('esp-hava/h2-col.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .5), dict(s0=38400, s1=61250, goal=10000, msg='Su içmeyi unutmayın. (Deve unutmuyor, yedi gündür içmedi.)', warn=True,
        cap=[(0.4, 'Hatırlatma geldi.')])),
    ('esp-navi/n3-inat.jpg', 6.0, (1.04, 1.16, .5, .5, .55, .5), dict(s0=61250, s1=61250, goal=10000, msg='Bir saattir hareketsizsiniz. Biraz yürüyün!', bad=True,
        cap=[(0.4, 'Deve durdu.'), (2.8, 'Uyarıyı okudu.|Yine yürümedi.')])),
    ('esp-navi/n5-varis.jpg', 6.4, (1.04, 1.14, .5, .5, .5, .45), dict(s0=61250, s1=1840000, goal=10000, msg='Yolculuk özeti: Şam’a kadar 1.840.000 adım. Siz: 0. Deveye bindiniz.',
        cap=[(0.4, 'Yirmi yedi gün sonra.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    u = min(1, lt / (s[1] * .75)); e = u * u * (3 - 2 * u)
    st = int(o['s0'] + (o['s1'] - o['s0']) * e)
    for i in range(560): d.line((0, i, W, i), fill=(0, 0, 0, int(120 * (1 - i / 560))))
    a = min(1, lt / 0.4); y0 = H - 700 + int(620 * (1 - a) ** 3)
    rrect(d, (60, y0, W - 60, y0 + 600), 50, DARK + (235,))
    # halka
    cx, cy, r = 260, y0 + 230, 150
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(60, 60, 66), width=26)
    frac = min(1, st / o['goal'])
    col = RED if o.get('bad') else (ORANGE if o.get('warn') else GREEN)
    if frac > 0: d.arc((cx - r, cy - r, cx + r, cy + r), -90, -90 + 360 * frac, fill=col, width=26)
    lab = 'ADIM'; d.text((cx - d.textlength(lab, font=sf(28)) / 2, cy + 30), lab, font=sf(28), fill=(170, 170, 175))
    nt = f'{st:,}'.replace(',', '.')
    fs = 56 if len(nt) < 7 else 44
    d.text((cx - d.textlength(nt, font=sf(fs)) / 2, cy - 40), nt, font=sf(fs), fill=WHITE)
    d.text((470, y0 + 110), 'Sarı Hörgüç', font=sf(42), fill=WHITE)
    d.text((470, y0 + 170), 'Nabız: sakin', font=sf(32, False), fill=(170, 170, 175))
    d.text((470, y0 + 215), 'Kalori: hesaplanamadı', font=sf(32, False), fill=(170, 170, 175))
    d.text((470, y0 + 260), 'Uyku: ayakta', font=sf(32, False), fill=(170, 170, 175))
    # bildirim
    words = o['msg'].split(); lines = ['']
    for w in words:
        tst = (lines[-1] + ' ' + w).strip()
        if d.textlength(tst, font=sf(36, False)) > W - 240: lines.append(w)
        else: lines[-1] = tst
    ma = min(1, max(0, (lt - 1.0) / 0.3))
    for i, l in enumerate(lines):
        d.text((110, y0 + 420 + i * 48), l, font=sf(36, False), fill=(col if i == 0 and False else WHITE) + (int(255 * ma),))
    return fr

ep = Episode(R, SC, ('DEVENİN', 'ADIM SAYARI', '(hedef: günde 10.000 adım)'),
             ('Kitapta adım sayar yok.', 'Yol var, yürüyen var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=420)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + 1.0, 'beep' if (s[3].get('bad') or s[3].get('warn')) else 'ding') for st, s in zip(ep.starts, SC)]
MEL = [('D', 1), ('E', 1), ('F#', 1), ('A', 1), ('G', 2), (None, 1), ('E', 1), ('F#', 1), ('G', 1), ('B', 2), (None, 1),
       ('A', 1), ('G', 1), ('F#', 1), ('E', 1), ('D', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
