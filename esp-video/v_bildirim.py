"""Reels 50 · Kervancının kilit ekranı (esprili seri). python3 v_bildirim.py <tanitim-medya kökü> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
DARK = (28, 28, 30)
APPS = {'deve': ('DeveGel', (236, 120, 30)), 'hava': ('Çöl Hava', (40, 120, 200)), 'carsi': ('Şam Çarşısı', (170, 50, 60)),
        'kuyu': ('Kuyu Bul', (30, 140, 150)), 'grup': ('Şam Kervanı', (18, 110, 98)), 'saat': ('Güneş Saati', (200, 150, 20))}
SC = [
    ('drone2/b3-otag.jpg', 6.4, (1.04, 1.14, .5, .5, .5, .45), dict(clock='Fecir',
        n=[(0.5, 'saat', 'Kalk. Kervan sabah namazından sonra çıkıyor.'), (2.6, 'grup', 'Kervanbaşı: Kalkan var mı?')],
        cap=[(0.4, 'Sabah.')])),
    ('drone/dr-4-carsi.jpg', 6.4, (1.04, 1.16, .5, .5, .4, .35), dict(clock='Kuşluk',
        n=[(0.5, 'carsi', 'Büyük indirim! İkinci küp zeytinyağı yarı fiyatına.'), (2.4, 'carsi', 'Sepetinizde 3 top ipek unutuldu.'),
           (4.2, 'deve', 'Deveniz kapıda. Sabrı azalıyor.')],
        cap=[(0.4, 'Çarşıdan geçerken.')])),
    ('esp-hava/h2-col.jpg', 6.4, (1.04, 1.14, .5, .5, .5, .5), dict(clock='Öğle',
        n=[(0.5, 'hava', 'Bugün sıcak. Yarın da sıcak. Hep sıcak.'), (2.6, 'kuyu', 'Yakınınızda kuyu bulunamadı.')],
        cap=[(0.4, 'Çölde.')])),
    ('esp-hava/h3-firtina.jpg', 6.0, (1.02, 1.12, .5, .5, .5, .5), dict(clock='İkindi', shake=1.0,
        n=[(0.5, 'hava', 'Kum fırtınası yaklaşıyor. Ağzınızı kapatın.'), (2.4, 'grup', 'Deveci: ağzım kum dolu')],
        cap=[(0.4, 'Fırtına.')])),
    ('esp-navi/n5-varis.jpg', 6.6, (1.04, 1.14, .5, .5, .5, .45), dict(clock='Akşam',
        n=[(0.5, 'deve', 'Yolculuğunuz nasıldı? Deveyi puanlayın.'), (2.4, 'carsi', 'Şam’a hoş geldiniz! Hamam %20 indirimli.'),
           (4.2, 'grup', '214 okunmamış mesaj')],
        cap=[(0.4, 'Şam kapısı.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    for i in range(40): d.rectangle((0, i * 10, W, i * 10 + 10), fill=(0, 0, 0, int(110 * (1 - i / 40))))
    # kilit ekranı saati
    ct = o['clock']; f = sf(110)
    d.text((W / 2 - d.textlength(ct, font=f) / 2 + 3, 183), ct, font=f, fill=(0, 0, 0, 90))
    d.text((W / 2 - d.textlength(ct, font=f) / 2, 180), ct, font=f, fill=WHITE)
    dt = 'Perşembe · Hicrî 99'; f2 = sf(36, False)
    d.text((W / 2 - d.textlength(dt, font=f2) / 2, 320), dt, font=f2, fill=WHITE)
    shown = [m for m in o['n'] if m[0] <= lt]
    y = 1060
    for t0, app, txt in reversed(shown):
        a = min(1, (lt - t0) / 0.3)
        name, col = APPS[app]
        words = txt.split(); lines = ['']
        for w in words:
            tst = (lines[-1] + ' ' + w).strip()
            if d.textlength(tst, font=sf(36, False)) > W - 230: lines.append(w)
            else: lines[-1] = tst
        bh = 110 + 48 * len(lines)
        yy = y - int(40 * (1 - a))
        rrect(d, (50, yy, W - 50, yy + bh), 34, (250, 250, 250, int(225 * a)))
        rrect(d, (80, yy + 26, 124, yy + 70), 10, col + (int(255 * a),))
        d.text((140, yy + 30), name.upper(), font=sf(28), fill=(90, 90, 90, int(255 * a)))
        d.text((W - 160, yy + 30), 'şimdi', font=sf(28, False), fill=(130, 130, 130, int(255 * a)))
        for i, l in enumerate(lines):
            d.text((80, yy + 86 + i * 48), l, font=sf(36, False), fill=DARK + (int(255 * a),))
        y = yy + bh + 20
    return fr

ep = Episode(R, SC, ('BİR KERVANCININ', 'KİLİT EKRANI', '(bildirimler açık kalmış)'),
             ('Kitapta bildirim yok.', 'Kervan var, sessizlik var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=1700)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + m[0], 'beep') for st, s in zip(ep.starts, SC) for m in s[3]['n']]
MEL = [('C', 1), ('E', 1), ('G', 1), ('E', 1), ('F', 2), (None, 1), ('D', 1), ('F', 1), ('A', 1), ('G', 2), (None, 1),
       ('E', 1), ('D', 1), ('C', 1), ('D', 1), ('C', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
