"""Reels 43 · Yedinci yüzyıl hava durumu (esprili seri). python3 v_hava.py <gorsel_klasoru> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *

NAVY, ORANGE, RED, ICE = (18, 40, 86), (236, 140, 30), (200, 40, 36), (70, 140, 210)

def icon(d, cx, cy, kind, s=1.0):
    if kind == 'sun':
        for i in range(12):
            a = i * np.pi / 6
            d.line([(cx + 52 * s * np.cos(a), cy + 52 * s * np.sin(a)), (cx + 74 * s * np.cos(a), cy + 74 * s * np.sin(a))], fill=(255, 200, 40), width=int(9 * s))
        d.ellipse((cx - 40 * s, cy - 40 * s, cx + 40 * s, cy + 40 * s), fill=(255, 205, 50))
    elif kind in ('cloud', 'rain', 'snow', 'sand'):
        c = (235, 235, 240) if kind != 'sand' else (214, 170, 100)
        for (x, y, r) in [(-34, 6, 30), (0, -12, 40), (36, 8, 28)]:
            d.ellipse((cx + (x - r) * s, cy + (y - r) * s, cx + (x + r) * s, cy + (y + r) * s), fill=c)
        d.rectangle((cx - 60 * s, cy + 6 * s, cx + 62 * s, cy + 36 * s), fill=c)
        if kind == 'rain':
            for x in (-36, -4, 28): d.line([(cx + x * s, cy + 50 * s), (cx + (x - 12) * s, cy + 82 * s)], fill=(90, 160, 240), width=int(7 * s))
        if kind == 'snow':
            for x in (-36, -4, 28): d.ellipse((cx + (x - 7) * s, cy + 56 * s, cx + (x + 7) * s, cy + 70 * s), fill=(120, 170, 230))
        if kind == 'sand':
            for i, x in enumerate((-50, -20, 10)): d.line([(cx + x * s, cy + (52 + i * 12) * s), (cx + (x + 70) * s, cy + (52 + i * 12) * s)], fill=(200, 150, 80), width=int(6 * s))

# (gorsel, sure, hareket, {yer, ikon, derece, hissedilen, uyari, cap})
SC = [
    ('h1-sam.jpg', 6.0, (1.04, 1.14, .5, .5, .5, .5), dict(
        yer='ŞAM', ic='sun', deg='34°', his='Gölgede 29°, çarşıda 41°', cap=[(0.4, 'Şam’da hava açık.'), (3.0, 'Çarşıda pazarlık|sıcaklığı yüksek.')])),
    ('h2-col.jpg', 6.0, (1.14, 1.04, .5, .5, .5, .5), dict(
        yer='HİCAZ YOLU', ic='sun', deg='46°', his='Deve hissi: 51°', uy='SICAK HAVA UYARISI',
        cap=[(0.4, 'Hicaz yolunda|sıcak hava uyarısı.'), (3.0, 'Develer etkilenmiyor.|Yolcular etkileniyor.')])),
    ('h3-firtina.jpg', 6.0, (1.02, 1.12, .5, .5, .45, .5), dict(
        yer='SURİYE ÇÖLÜ', ic='sand', deg='38°', his='Görüş: 3 deve boyu', uy='KUM FIRTINASI',
        cap=[(0.4, 'Kum fırtınası yaklaşıyor.'), (3.0, 'Kervanlara öneri:|develeri çöktürün,|ağzınızı kapatın.')])),
    ('h4-bozkir.jpg', 6.0, (1.12, 1.03, .5, .5, .5, .5), dict(
        yer='TÜRK BOZKIRI', ic='snow', deg='−18°', his='Kımızla hissedilen: −5°',
        cap=[(0.4, 'Bozkırda kar.'), (2.9, 'Keçe çadırlar dolu.|Kımız stoku yeterli.')])),
    ('h5-deniz.jpg', 6.0, (1.04, 1.14, .5, .5, .5, .5), dict(
        yer='BİZANS KIYILARI', ic='rain', deg='12°', his='Rüzgâr: kuzeyden, sert', uy='FIRTINA',
        cap=[(0.4, 'Bizans kıyılarında fırtına.'), (2.9, 'Gemiler limanda.|Elçiler yolda,|keyifleri yerinde değil.')])),
]

def overlay(fr, k, lt, t, s):
    o = s[3]; d = ImageDraw.Draw(fr, 'RGBA')
    # üst bant: kanal logosu + saat
    d.rectangle((0, 70, W, 150), fill=NAVY + (230,))
    d.text((50, 86), 'KERVAN HABER', font=sf(44), fill=WHITE)
    d.text((W - 50 - d.textlength('HAVA DURUMU', font=sf(36, False)), 94), 'HAVA DURUMU', font=sf(36, False), fill=(200, 215, 240))
    # hava kartı (soldan kayar)
    a = min(1, lt / 0.4); x0 = int(-700 + 740 * (1 - (1 - a) ** 3))
    rrect(d, (x0, 230, x0 + 640, 580), 30, (255, 255, 255, 235))
    d.text((x0 + 40, 255), o['yer'], font=sf(46), fill=NAVY)
    icon(d, x0 + 140, 400, o['ic'], 0.85)
    d.text((x0 + 270, 350), o['deg'], font=sf(120), fill=ORANGE if o['ic'] in ('sun', 'sand') else ICE)
    d.text((x0 + 40, 515), o['his'], font=sf(32, False), fill=(70, 70, 80))
    if o.get('uy') and int(lt * 2.5) % 2 == 0:
        tw = d.textlength(o['uy'], font=sf(40))
        d.rectangle((x0, 610, x0 + tw + 60, 680), fill=RED + (240,))
        d.text((x0 + 30, 622), o['uy'], font=sf(40), fill=WHITE)
    # alt kayan yazı
    d.rectangle((0, H - 200, W, H - 120), fill=NAVY + (235,))
    tick = '   ◆   Yarın: Şam–Medine yolunda develer sakin   ◆   Haftalık: hurma bol, su az   ◆   Kervansaraylarda yer yok, erken gelin'
    f = sf(36, False); tw = d.textlength(tick, font=f); x = W - ((t * 160) % (tw + W))
    d.text((x, H - 178), tick, font=f, fill=WHITE)
    return fr

ep = Episode(sys.argv[1], SC, ('YEDİNCİ YÜZYIL', 'HAVA DURUMU', '(kervanlar için)'),
             ('Kitapta hava durumu yok.', 'Kum fırtınası var, kar var.', 'Hicaz’dan bozkıra, Şam’dan Bizans’a:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ev = [(st + 0.05, 'whoosh') for st in ep.starts]
MEL = [('A', 1), ('G', 1), ('F#', 1), ('D', 2), (None, 1), ('E', 1), ('F#', 1), ('G', 2), ('A', 1), ('Bb', 1), ('A', 2), (None, 1),
       ('G', 1), ('F#', 1), ('E', 1), ('D', 3)]
ep.run(sys.argv[2], MEL, ev, stills='--stills' in sys.argv)
