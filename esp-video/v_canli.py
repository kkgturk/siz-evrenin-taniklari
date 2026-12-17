"""Reels 53 · Kervandan canlı yayın (esprili seri). python3 v_canli.py <tanitim-medya kökü> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

R = sys.argv[1]
RED = (230, 40, 40)
COLS = [(255, 200, 90), (140, 210, 255), (180, 255, 160), (255, 160, 200), (220, 190, 255)]
SC = [
    ('esp-navi/n1-cikis.jpg', 6.4, (1.04, 1.14, .5, .5, .5, .45), dict(v=3, ch=[
        (0.6, 'hurmaci_ali', 'ilk!'), (1.6, 'samli_bakirci', 'ses gelmiyor'), (2.6, 'deveci', 'ses geliyor, deve konuşmuyor'),
        (3.8, 'yolcu42', 'nereye gidiyoruz'), (4.8, 'kervanbasi', 'Şam’a. Başlıkta yazıyor.')],
        cap=[(0.4, 'Kervandan|canlı yayın açtık.')])),
    ('drone/dr-1-kervan.jpg', 6.0, (1.06, 1.14, .5, .5, .5, .45), dict(v=11, ch=[
        (0.6, 'yolcu42', 'bu kısım biraz uzun'), (1.8, 'hurmaci_ali', 'kum kum kum'), (3.0, 'samli_bakirci', 'hızlı sar'),
        (4.2, 'kervanbasi', 'Canlı yayın hızlı sarılmaz.')],
        cap=[(0.4, 'İkinci saat.')])),
    ('esp-navi/n3-inat.jpg', 6.2, (1.04, 1.16, .5, .5, .55, .5), dict(v=240, ch=[
        (0.6, 'yolcu42', 'deve durdu mu yayın mı dondu'), (1.8, 'deveci', 'deve'), (2.8, 'hurmaci_ali', 'DEVE DEVE DEVE'),
        (3.8, 'izleyici_7', 'bir dirhem bağış: yürü artık'), (4.8, 'deveci', 'okudu, yürümedi')],
        cap=[(0.4, 'İzleyici sayısı|birden arttı.')])),
    ('esp-hava/h3-firtina.jpg', 5.8, (1.02, 1.12, .5, .5, .5, .5), dict(v=1800, shake=1.0, ch=[
        (0.5, 'samli_bakirci', 'görüntü bozuldu'), (1.5, 'yolcu42', 'kum fırtınası filtresi mi'), (2.5, 'deveci', 'filtre değil'),
        (3.6, 'hurmaci_ali', 'ağzım kum doldu yazamıyorum')],
        cap=[(0.4, 'Bağlantı zayıf.')])),
    ('esp-navi/n5-varis.jpg', 6.2, (1.04, 1.14, .5, .5, .5, .45), dict(v=6, ch=[
        (0.6, 'kervanbasi', 'Şam’a vardık.'), (1.8, 'yolcu42', 'bitti mi'), (2.8, 'hurmaci_ali', 'devamı ne zaman'),
        (4.0, 'kervanbasi', 'Dönüş yolu: 27 gün sonra, aynı saatte.')],
        cap=[(0.4, 'Yirmi yedinci gün.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    rrect(d, (40, 70, 200, 130), 10, RED + (255,)); d.text((62, 80), 'CANLI', font=sf(38), fill=WHITE)
    vt = f'👁 {o["v"]}'; rrect(d, (220, 70, 440, 130), 10, (0, 0, 0, 150))
    d.text((240, 82), f'{o["v"]:,}'.replace(',', '.') + ' izleyici', font=sf(30), fill=WHITE)
    for i in range(700): d.line((0, H - 700 + i, W, H - 700 + i), fill=(0, 0, 0, int(170 * i / 700)))
    shown = [m for m in o['ch'] if m[0] <= lt][-6:]
    y = H - 210 - 70 * len(shown)
    for j, (t0, who, msg) in enumerate(shown):
        a = min(1, (lt - t0) / 0.25)
        col = COLS[hash(who) % len(COLS)]
        d.text((60, y), who, font=sf(36), fill=col + (int(255 * a),))
        d.text((80 + d.textlength(who, font=sf(36)), y), msg, font=sf(36, False), fill=WHITE + (int(255 * a),))
        y += 70
    rrect(d, (40, H - 170, W - 40, H - 90), 40, (255, 255, 255, 60))
    d.text((80, H - 152), 'Sohbete katıl...', font=sf(34, False), fill=(230, 230, 230))
    return fr

ep = Episode(R, SC, ('KERVANDAN', 'CANLI YAYIN', '(27 gün sürdü)'),
             ('Kitapta canlı yayın yok.', 'Kervan var, tanık var.', 'Şam’dan Medine’ye bir yol hikâyesi:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ep.caps = [[(t0, caption(tx, y=420)) for t0, tx in s[3].get('cap', [])] for s in SC]
ev = [(st + m[0], 'beep') for st, s in zip(ep.starts, SC) for m in s[3]['ch'][::2]]
MEL = [('E', 1), ('G', 1), ('A', 1), ('G', 1), ('E', 2), (None, 1), ('D', 1), ('E', 1), ('G', 1), ('A', 2), (None, 1),
       ('B', 1), ('A', 1), ('G', 1), ('A', 1), ('E', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
