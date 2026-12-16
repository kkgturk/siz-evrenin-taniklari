"""Reels 47 · Kervanın mesajlaşma grubu (esprili seri). python3 v_grup.py <tanitim-medya kökü> <cikti.mp4> [--stills]
Görseller esprili serinin kendi Gemini görselleri."""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
TEAL, DARK, GRAY = (18, 110, 98), (28, 28, 30), (110, 110, 110)
NAMES = {'K': ('Kervanbaşı', (190, 80, 30)), 'B': ('Bakırcı', (40, 100, 170)), 'H': ('Hurmacı', (130, 60, 150)),
         'D': ('Deveci', (30, 130, 70)), 'S': ('Sen', None)}
# (zaman, kim, metin) ; kim 'X' = sistem satırı
SC = [
    ('drone/dr-4-carsi.jpg', 7.0, (1.04, 1.14, .5, .5, .4, .35), dict(
        msg=[(0.5, 'K', 'Yarın sabah namazından|sonra yola çıkıyoruz.'), (2.4, 'B', 'Kaçta?'),
             (4.2, 'K', 'Sabah namazından sonra.')],
        cap=[(0.4, 'Şam kervanının|grubu.')])),
    ('esp-navi/n4-mola.jpg', 6.4, (1.06, 1.14, .5, .5, .5, .45), dict(
        msg=[(0.5, 'K', 'Suları kim aldı?'), (2.2, 'D', 'Ben develeri aldım.'), (3.9, 'H', 'Ben hurmaları.')],
        cap=[(0.4, 'İlk gün.')])),
    ('esp-kamera/g3-hurma.jpg', 6.6, (1.04, 1.16, .5, .5, .5, .5), dict(
        msg=[(0.5, 'H', 'Hurmaları bitiren|kendini bilsin.'), (2.5, 'X', 'Görüldü · 214 kişi'),
             (4.0, 'X', 'Deveci yazıyor...')],
        cap=[(0.4, 'Üçüncü gün.')])),
    ('esp-hava/h3-firtina.jpg', 6.4, (1.02, 1.12, .5, .5, .5, .5), dict(shake=1.0,
        msg=[(0.5, 'K', 'Kum fırtınası!|Develeri çöktürün.'), (2.4, 'D', 'Sesli mesaj atamıyorum,|ağzım kum dolu.')],
        cap=[(0.4, 'On ikinci gün.')])),
    ('esp-navi/n5-varis.jpg', 7.0, (1.04, 1.14, .5, .5, .5, .45), dict(
        msg=[(0.5, 'K', 'Şam’a vardık.|Allah razı olsun.'), (2.6, 'X', 'Kervanbaşı gruptan ayrıldı'),
             (4.3, 'B', 'Dönüş ne zaman?')],
        cap=[(0.4, 'Yirmi yedinci gün.')])),
]

def bubble(d, y, who, txt, a):
    lines = txt.split('|')
    if who == 'X':
        f = sf(32, False); tw = d.textlength(lines[0], font=f)
        rrect(d, (W / 2 - tw / 2 - 30, y, W / 2 + tw / 2 + 30, y + 64), 32, (225, 238, 240, int(235 * a)))
        d.text((W / 2 - tw / 2, y + 14), lines[0], font=f, fill=(70, 90, 95, int(255 * a)))
        return y + 90
    f = sf(40, False); lh = 54
    tw = max(d.textlength(l, font=f) for l in lines)
    name, col = NAMES[who]
    nh = 0 if col is None else 46
    if col is not None: tw = max(tw, d.textlength(name, font=sf(32)))
    bh = nh + lh * len(lines) + 40
    x0 = 50; x1 = x0 + tw + 60
    rrect(d, (x0, y, x1, y + bh), 28, (255, 255, 255, int(244 * a)))
    if col is not None: d.text((x0 + 30, y + 16), name, font=sf(32), fill=col + (int(255 * a),))
    for i, l in enumerate(lines):
        d.text((x0 + 30, y + 20 + nh + i * lh), l, font=f, fill=DARK + (int(255 * a),))
    return y + bh + 22

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    d.rectangle((0, 0, W, 170), fill=TEAL + (240,))
    d.ellipse((40, 52, 130, 142), fill=(230, 200, 140))
    d.text((62, 70), 'ŞK', font=sf(36), fill=TEAL)
    d.text((160, 58), 'Şam Kervanı', font=sf(46), fill=WHITE)
    d.text((160, 116), '214 üye · 60 deve', font=sf(30, False), fill=(215, 240, 235))
    shown = [m for m in o['msg'] if m[0] <= lt]
    # mesajların toplam yüksekliği: alttan yukarı diz
    y = 1080
    for t0, who, txt in shown:
        a = min(1, (lt - t0) / 0.25)
        y = bubble(d, y + int(30 * (1 - a)), who, txt, a)
    return fr

ep = Episode(R, SC, ('KERVANIN', 'MESAJLAŞMA GRUBU', '(214 üye, bir kervanbaşı)'),
             ('Kitapta grup yok.', 'Kervan var, tanıklar var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=420)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + m[0], 'ding' if m[1] != 'X' else 'beep') for st, s in zip(ep.starts, SC) for m in s[3]['msg']]
MEL = [('D', 1), ('F#', 1), ('A', 1), ('F#', 1), ('G', 2), (None, 1), ('E', 1), ('G', 1), ('B', 1), ('A', 2), (None, 1),
       ('F#', 1), ('E', 1), ('D', 1), ('E', 1), ('D', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
