"""Reels 42 · Kervana navigasyon taktık (esprili seri). python3 v_navi.py <gorsel_klasoru> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

GREEN, RED, DGREEN = (15, 118, 74), (196, 48, 40), (10, 90, 56)

def arrow(d, cx, cy, kind, s=1.0, col=WHITE):
    if kind == 'up':
        d.polygon([(cx, cy - 46 * s), (cx + 38 * s, cy), (cx + 14 * s, cy), (cx + 14 * s, cy + 46 * s), (cx - 14 * s, cy + 46 * s), (cx - 14 * s, cy), (cx - 38 * s, cy)], fill=col)
    elif kind in ('left', 'right'):
        m = -1 if kind == 'left' else 1
        d.line([(cx, cy + 46 * s), (cx, cy - 4 * s), (cx + m * 30 * s, cy - 4 * s)], fill=col, width=int(26 * s), joint='curve')
        d.polygon([(cx + m * 24 * s, cy - 40 * s), (cx + m * 60 * s, cy - 4 * s), (cx + m * 24 * s, cy + 32 * s)], fill=col)
    elif kind == 'reroute':
        d.arc((cx - 40 * s, cy - 40 * s, cx + 40 * s, cy + 40 * s), 40, 320, fill=col, width=int(14 * s))
        d.polygon([(cx + 30 * s, cy - 44 * s), (cx + 52 * s, cy - 8 * s), (cx + 14 * s, cy - 10 * s)], fill=col)
    elif kind == 'flag':
        d.line([(cx - 26 * s, cy + 46 * s), (cx - 26 * s, cy - 46 * s)], fill=col, width=int(8 * s))
        for i in range(3):
            for j in range(4):
                c = col if (i + j) % 2 == 0 else (30, 30, 30)
                d.rectangle((cx - 22 * s + j * 16 * s, cy - 46 * s + i * 16 * s, cx - 22 * s + (j + 1) * 16 * s, cy - 46 * s + (i + 1) * 16 * s), fill=c)
    elif kind == 'well':
        d.ellipse((cx - 36 * s, cy - 10 * s, cx + 36 * s, cy + 40 * s), outline=col, width=int(9 * s))
        d.line([(cx - 36 * s, cy - 40 * s), (cx + 36 * s, cy - 40 * s)], fill=col, width=int(8 * s))
        d.line([(cx, cy - 40 * s), (cx, cy + 4 * s)], fill=col, width=int(5 * s))

# (gorsel, sure, hareket, {banner:(renk, ikon, buyuk, kucuk), eta, hiz, cap})
SC = [
    ('n1-cikis.jpg', 5.6, (1.06, 1.16, .5, .5, .55, .45), dict(
        banner=(GREEN, 'up', 'Şam’a rota oluşturuldu', '1.240 km · ücretli yol yok'),
        eta=('27 gün', 'Varış: Şevval başı'), cap=[(0.4, 'Rota hazır.'), (2.6, 'Ücretli yol yok.|Ücretli çöl var.')])),
    ('n2-catal.jpg', 6.0, (1.16, 1.04, .5, .5, .5, .5), dict(
        banner=(GREEN, 'left', '200 adım sonra', 'taş yığınından sola dönün'),
        eta=('26 gün', 'Varış: Şevval başı'), cap=[(0.4, 'Kervanbaşı sola diyor.|Kılavuz sağa.'), (3.1, 'Navigasyon|susmayı seçiyor.')])),
    ('n3-inat.jpg', 6.0, (1.04, 1.18, .5, .5, .55, .5), dict(
        banner=(RED, 'reroute', 'Yeniden hesaplanıyor', 'yolda çökmüş deve'),
        eta=('?', 'Varış: deve kalkınca'), cap=[(0.4, 'Deve itiraz etti.'), (3.0, 'Alternatif rota yok.|Alternatif deve de yok.')])),
    ('n4-mola.jpg', 5.6, (1.14, 1.04, .45, .55, .5, .5), dict(
        banner=(GREEN, 'well', 'Sağınızda mola yeri', '1 kuyu · 0 şarj istasyonu'),
        eta=('9 gün', 'Varış: Şevval ortası'), cap=[(0.4, 'Önce develer içer.'), (2.8, 'Sonra insanlar.|Kural bu.')])),
    ('n5-varis.jpg', 6.0, (1.04, 1.16, .5, .5, .5, .45), dict(
        banner=(DGREEN, 'flag', 'Hedefe vardınız', 'Şam · Bab el-Câbiye'),
        eta=('0', 'Yolculuk: 27 gün'), cap=[(0.4, 'Şam.'), (2.3, 'Navigasyon dört kez|yeniden hesapladı.'), (4.2, 'Deve dokuz kez.')])),
]

BIG, SMALL = sf(54), sf(36, False)
def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    col, ic, big, small = o['banner']
    a = min(1, lt / 0.35); y0 = int(-220 + 290 * a) if k == 0 else 70
    rrect(d, (40, y0, W - 40, y0 + 200), 34, col + (245,))
    blink = not (ic == 'reroute' and int(lt * 3) % 2)
    if blink: arrow(d, 135, y0 + 100, ic, 1.15)
    d.text((240, y0 + 38), big, font=BIG, fill=WHITE)
    d.text((240, y0 + 112), small, font=SMALL, fill=(225, 240, 230))
    # alt kart
    ey, sub = o['eta']
    rrect(d, (40, H - 300, W - 40, H - 120), 34, (255, 255, 255, 240))
    d.text((80, H - 270), ey, font=sf(64), fill=(20, 120, 60) if ey != '?' else RED)
    d.text((80, H - 185), sub, font=sf(34, False), fill=(60, 60, 60))
    hz = 'Hız: 1 deve gücü'
    d.text((W - 80 - d.textlength(hz, font=sf(34, False)), H - 255), hz, font=sf(34, False), fill=(60, 60, 60))
    sat = 'Uydu: yok'
    d.text((W - 80 - d.textlength(sat, font=sf(34, False)), H - 195), sat, font=sf(34, False), fill=(150, 150, 150))
    return fr

ep = Episode(sys.argv[1], SC, ('BİR KERVANA', 'NAVİGASYON TAKTIK', '(kimse dinlemedi)'),
             ('Kitapta navigasyon yok.', 'Yıldızlar var, kılavuz var.', 'Kervan yolları, kuyular, inatçı develer:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ev = [(st + 0.05, 'ding') for st in ep.starts]
MEL = [('D', 1), ('E', 1), ('F#', 1), ('A', 2), (None, 1), ('G', 1), ('F#', 1), ('E', 2), ('D', 1), ('E', 1), ('F#', 2), (None, 1),
       ('A', 1), ('G', 1), ('F#', 1), ('E', 1), ('D', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
