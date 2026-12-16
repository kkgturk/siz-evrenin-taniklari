"""Reels 48 · Kervanla kargo takibi (esprili seri). python3 v_kargo.py <tanitim-medya kökü> <cikti.mp4> [--stills]
Görseller esprili serinin kendi Gemini görselleri."""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
BROWN, DARK, GRAY, GREEN, AMBER = (120, 72, 30), (28, 28, 30), (120, 120, 120), (30, 130, 70), (220, 140, 20)
STEPS = ['Gönderi alındı', 'Kervana yüklendi', 'Transfer merkezinde', 'Dağıtıma çıktı', 'Teslim edildi']
SC = [
    ('esp-kamera/g1-ambar.jpg', 6.4, (1.04, 1.14, .5, .5, .45, .4), dict(st=0, note='Şam ambarı · 1 top ipek, 2 küp zeytinyağı',
        cap=[(0.4, 'Şam’dan Medine’ye|bir paket yolladık.')])),
    ('drone/dr-1-kervan.jpg', 6.2, (1.06, 1.14, .5, .5, .5, .45), dict(st=1, note='Taşıyıcı: Sarı Hörgüç · Tahmini teslim: 30 gün',
        cap=[(0.4, 'Takip numarası:|bir deve.')])),
    ('esp-navi/n4-mola.jpg', 6.4, (1.04, 1.16, .5, .5, .55, .5), dict(st=2, note='Tebük kuyusu · 6 gündür burada', warn=True,
        cap=[(0.4, 'Paket bir kuyuda|bekliyor.'), (3.2, 'Deve|su içiyor.')])),
    ('esp-hava/h3-firtina.jpg', 6.0, (1.02, 1.12, .5, .5, .5, .5), dict(st=2, note='Gecikme sebebi: kum fırtınası', warn=True, shake=1.0,
        cap=[(0.4, 'Gecikme için|özür dileriz.'), (3.0, 'Özür,|deveden.')])),
    ('esp-navi/n5-varis.jpg', 6.6, (1.04, 1.14, .5, .5, .5, .45), dict(st=4, note='Teslim alan: komşu · Kapıda kimse yoktu',
        cap=[(0.4, 'Paket geldi.'), (3.0, 'Komşuya bırakmışlar.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    d.rectangle((0, 50, W, 160), fill=(255, 255, 255, 236))
    d.text((50, 70), 'KervanKargo', font=sf(52), fill=BROWN)
    tr = 'Takip: DEVE-0627'
    d.text((W - 50 - d.textlength(tr, font=sf(32, False)), 86), tr, font=sf(32, False), fill=GRAY)
    a = min(1, lt / 0.4); y0 = H - 620 + int(540 * (1 - a) ** 3)
    rrect(d, (40, y0, W - 40, y0 + 560), 40, (255, 255, 255, 246))
    for i, name in enumerate(STEPS):
        yy = y0 + 50 + i * 82
        done = i < o['st'] or (i == o['st'] and not o.get('warn'))
        cur = i == o['st']
        col = (AMBER if o.get('warn') else GREEN) if cur else (GREEN if done else (205, 205, 205))
        if i < 4: d.line((96, yy + 22, 96, yy + 104), fill=GREEN if i < o['st'] else (215, 215, 215), width=6)
        r = 20 if cur else 15
        d.ellipse((96 - r, yy + 22 - r, 96 + r, yy + 22 + r), fill=col)
        d.text((140, yy + 2), name, font=sf(40 if cur else 36, cur), fill=DARK if (done or cur) else (170, 170, 170))
    d.text((80, y0 + 470), o['note'], font=sf(30, False), fill=(AMBER if o.get('warn') else GRAY))
    return fr

ep = Episode(R, SC, ('KERVANLA', 'KARGO TAKİBİ', '(tahmini teslim: bir ay, inşallah)'),
             ('Kitapta kargo yok.', 'Kervan var, emanet var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=420)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + 0.05, 'beep' if s[3].get('warn') else 'ding') for st, s in zip(ep.starts, SC)]
MEL = [('E', 1), ('G', 1), ('B', 1), ('A', 1), ('G', 2), (None, 1), ('F#', 1), ('A', 1), ('C', 1), ('B', 2), (None, 1),
       ('A', 1), ('G', 1), ('F#', 1), ('G', 1), ('E', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
