"""Reels 44 · Handa güvenlik kamerası (esprili seri). python3 v_kamera.py <gorsel_klasoru> <cikti.mp4> [--stills]"""
import sys
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from esp import *
from PIL import ImageOps

SC = [
    ('g1-ambar.jpg', 5.0, (1.0, 1.0, .5, .5, .5, .5), dict(cam='KAM 2 · AMBAR', clock=(2, 13), flash=0,
        cap=[(0.4, 'Han, ambar.|Gece yarısını geçiyor.'), (2.8, 'Her şey yolunda.')])),
    ('g2-giris.jpg', 5.0, (1.0, 1.0, .5, .5, .5, .5), dict(cam='KAM 1 · KAPI', clock=(2, 41), flash=0,
        cap=[(0.4, 'Kapıda hareket.'), (2.6, 'Şüpheli dört ayaklı.|Sakallı.')])),
    ('g3-hurma.jpg', 6.0, (1.0, 1.0, .5, .5, .5, .5), dict(cam='KAM 2 · AMBAR', clock=(2, 47), flash=0,
        cap=[(0.4, 'Hedef: hurma çuvalı.'), (3.0, 'Kimse onu|duymadı sanıyor.')])),
    ('g4-kandil.jpg', 5.5, (1.0, 1.0, .5, .5, .5, .5), dict(cam='KAM 2 · AMBAR', clock=(3, 5), flash=0,
        cap=[(0.4, 'Kandil yandı.'), (2.6, 'Tüccar uyanmış.')])),
    ('g5-bakis.jpg', 5.5, (1.0, 1.08, .5, .5, .45, .45), dict(cam='KAM 2 · AMBAR', clock=(3, 6), flash=0,
        cap=[(0.4, 'Şüpheli kameraya bakıyor.'), (2.7, 'Pişman değil.')])),
]

def cctv(fr, t):
    g = ImageOps.grayscale(fr.resize((W // 2, H // 2), Image.BILINEAR))
    g = ImageOps.autocontrast(g, cutoff=1)
    arr = np.asarray(g, np.int16)
    rng = np.random.default_rng(int(t * FPS))
    arr = arr + rng.integers(-18, 19, arr.shape, dtype=np.int16)
    arr[::2] = (arr[::2] * 0.86).astype(np.int16)  # tarama çizgileri
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    rgb = np.stack([arr * 0.82, arr, arr * 0.78], -1).astype(np.uint8)  # hafif yeşil kızılötesi
    return Image.fromarray(rgb).resize((W, H), Image.BILINEAR)

def overlay(fr, k, lt, t, s):
    o = s[3]; fr = cctv(fr, t)
    d = ImageDraw.Draw(fr, 'RGBA'); f = mf(40); fs = mf(32)
    hh, mm = o['clock']; ss = int(lt * 1) % 60
    d.text((60, 90), o['cam'], font=f, fill=WHITE)
    d.text((60, 145), f'GÜN 14 · {hh:02d}:{mm + int(lt) // 60:02d}:{ss + 10:02d}', font=fs, fill=WHITE)
    if int(t * 2) % 2 == 0: d.ellipse((W - 230, 100, W - 200, 130), fill=(230, 40, 40))
    d.text((W - 185, 92), 'REC', font=f, fill=WHITE)
    d.text((60, H - 240), 'HAN GÜVENLİK SİSTEMİ', font=fs, fill=(220, 220, 220))
    d.text((60, H - 195), 'Kayıt yeri: yok (henüz)', font=fs, fill=(170, 170, 170))
    if k >= 1 and int(lt * 2.5) % 2 == 0:
        m = 'HAREKET ALGILANDI'
        tw = d.textlength(m, font=f)
        d.rectangle((W / 2 - tw / 2 - 24, 300, W / 2 + tw / 2 + 24, 362), fill=(200, 30, 30, 230))
        d.text((W / 2 - tw / 2, 309), m, font=f, fill=WHITE)
    return fr

ep = Episode(sys.argv[1], SC, ('HANDA GÜVENLİK', 'KAMERASI', '(gece kaydı)'),
             ('Kitapta kamera yok.', 'Hanlar var, hırsızlar var.', 'Kervan, han, çarşı ve tanıklar:|Siz Evrenin Tanıkları Susarsınız Söze'),
             overlay)
ev = [(st + 0.05, 'beep') for st in ep.starts]

def bed(ta):  # cihaz uğultusu
    return 0.02 * np.sin(2 * np.pi * 60 * ta) * ((ta > ep.INTRO) & (ta < ep.INTRO + ep.T_SC))
MEL = [('D', 2), ('Eb', 1), ('D', 1), (None, 1), ('A', 2), ('Bb', 1), ('A', 1), (None, 1), ('G', 1), ('F#', 1), ('Eb', 1), ('D', 3)]
ep.run(sys.argv[2], MEL, ev, bed=bed, stills='--stills' in sys.argv)
