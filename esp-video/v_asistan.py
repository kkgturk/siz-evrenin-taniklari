"""Reels 51 · Kervanın sesli asistanı (esprili seri). python3 v_asistan.py <tanitim-medya kökü> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
DARK = (28, 28, 30)
SC = [
    ('esp-navi/n1-cikis.jpg', 6.4, (1.04, 1.14, .5, .5, .5, .45), dict(
        q='Hey Hörgüç, Şam ne kadar uzakta?', a='Yirmi yedi gün. Deveye bağlı.',
        cap=[(0.4, 'Kervana sesli|asistan taktık.')])),
    ('esp-hava/h2-col.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .5), dict(
        q='Hey Hörgüç, en yakın kuyu?', a='Bunu bilmiyorum. Deveye sorayım mı?',
        cap=[(0.4, 'Çok yardımcı oldu.')])),
    ('drone/dr-2-deve.jpg', 6.0, (1.04, 1.16, .5, .5, .45, .4), dict(
        q='Hey Hörgüç, deveyi hızlandır.', a='Üzgünüm. Deve bu komutu desteklemiyor.',
        cap=[(0.4, 'Deve de|duydu.')])),
    ('esp-kamera/g4-kandil.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .5), dict(
        q='Hey Hörgüç, bana bir masal anlat.', a='Bir zamanlar bir kervan vardı. Yirmi yedi gün yürüdü.',
        cap=[(0.4, 'Gece, handa.')])),
    ('esp-navi/n5-varis.jpg', 6.4, (1.04, 1.14, .5, .5, .5, .45), dict(
        q='Hey Hörgüç, vardık mı?', a='Vardınız. Bu soruyu 412 kez sordunuz.',
        cap=[(0.4, 'Şam kapısı.')])),
]

def wrap(d, txt, f, wmax):
    lines = ['']
    for w in txt.split():
        t = (lines[-1] + ' ' + w).strip()
        if d.textlength(t, font=f) > wmax: lines.append(w)
        else: lines[-1] = t
    return lines

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    for i in range(0, 520, 2): d.line((0, H - 520 + i, W, H - 520 + i), fill=(0, 0, 0, int(150 * i / 520)))
    # soru (kullanıcı) baloncuğu, yazılarak belirir
    f = sf(40, False)
    n = int(len(o['q']) * min(1, lt / 1.4))
    ql = wrap(d, o['q'], f, W - 260)
    shown = o['q'][:n]
    rrect(d, (120, 640, W - 60, 640 + 50 + 54 * len(ql)), 30, (60, 120, 230, 235))
    acc = 0
    for i, l in enumerate(ql):
        part = shown[acc:acc + len(l)]; acc += len(l) + 1
        d.text((150, 664 + i * 54), part, font=f, fill=WHITE)
    # asistan halkası
    cx, cy = W / 2, H - 300
    if 1.6 < lt < 2.6:  # dinliyor/düşünüyor
        ph = (lt - 1.6) * 6
        for j in range(3):
            r = 16 + 6 * np.sin(ph + j)
            d.ellipse((cx - 70 + j * 70 - r, cy - r, cx - 70 + j * 70 + r, cy + r), fill=(250, 250, 250, 230))
    elif lt >= 2.6:
        al = wrap(d, o['a'], f, W - 260)
        y0 = 640 + 50 + 54 * len(ql) + 40
        a = min(1, (lt - 2.6) / 0.3)
        rrect(d, (60, y0, W - 120, y0 + 50 + 54 * len(al)), 30, (250, 250, 250, int(240 * a)))
        for i, l in enumerate(al):
            d.text((90, y0 + 24 + i * 54), l, font=f, fill=DARK + (int(255 * a),))
        for j in range(24):
            h = 20 + 40 * abs(np.sin(lt * 9 + j * .7)) * (1 if lt < 4.6 else .2)
            x = cx - 240 + j * 20
            d.rounded_rectangle((x, cy - h / 2, x + 10, cy + h / 2), 5, fill=(120, 200, 255, 230))
    d.text((W / 2 - d.textlength('HÖRGÜÇ', font=sf(34)) / 2, H - 200), 'HÖRGÜÇ', font=sf(34), fill=(220, 230, 240))
    return fr

ep = Episode(R, SC, ('KERVANIN', 'SESLİ ASİSTANI', '(adı Hörgüç)'),
             ('Kitapta asistan yok.', 'Kervan var, anlatan var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=420)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + 2.6, 'ding') for st in ep.starts] + [(st + 0.1, 'beep') for st in ep.starts]
MEL = [('A', 1), ('C', 1), ('E', 1), ('C', 1), ('D', 2), (None, 1), ('B', 1), ('D', 1), ('F', 1), ('E', 2), (None, 1),
       ('C', 1), ('B', 1), ('A', 1), ('B', 1), ('A', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
