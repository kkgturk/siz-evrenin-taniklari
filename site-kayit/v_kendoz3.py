"""Reels 60 v3 (18 Ara geri bildirimi: geçişler yavaş, Bekir'de ruhun kısmen çekilişi ve kendini yukarıdan görüşü,
Mahmud kısmı romandaki bilinç kaybı + Medine üstüne yükseliş + odaya dönüş; ses veo1/kendoz3-tts.wav).
Eski açıklama (v2): "Kendöz nedir?" — sitedeki "Yöntem: Kendöz" bölümünün tanıtımı (defter/#yontem).
v2: yalnız bu video için Flow'da üretilmiş hareketli klipler (tanitim-medya kendoz2/): Bekir deve üstünde,
ruhunun sıyrılıp kendini yukarıdan görmesi, kervan ve Şam yukarıdan, kapalı kapı, mürekkep silen el,
Mahmud'un gözünden (bedeni görünmez) odadan yükselip Medine damlarına çıkış. Ses aynı (veo1/kendoz-tts.wav).
Kullanım: python3 v_kendoz.py <tanitim-medya klasörü> <site klasörü> <çıktı.mp4>
"""
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance
import math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rl
from rl import W, H, font, ROM, ITA, CIN, CREAM, GOLD, text_layer

TM, SITE, OUT = sys.argv[1:4]
TMP = '/tmp/kendoz3'; os.makedirs(TMP, exist_ok=True)
FPS = 30; VO = 0.6; TOTAL = 96.0; XF = 1.0
# (tür, kaynak, başlangıç, bitiş, ek) — 'vid': (klip adı, klipte başlangıç)
SEG = [('vid', ('k7-kervan', 0.0), 0.0, 4.6, None),
       ('card', 'yunus', 4.6, 11.6, None),
       ('vid', ('k4-binici', 0.0), 11.6, 17.2, None),
       ('vid', ('k3-sam', 0.0), 17.2, 21.4, None),
       ('vid', ('k2-kapi', 0.0), 21.4, 29.4, None),
       ('vid', ('k10-yanki', 0.0), 29.4, 35.3, None),     # Bekir uykuyla uyanıklık arasında
       ('vid', ('n1', 0.0), 35.3, 42.7, None),            # hafiflik: soluk bir eşi bedenden yukarı sıyrılır
       ('vid', ('k9-yukari', 0.0), 42.7, 47.4, None),     # bir parça yukarıdan kendini seyreder
       ('vid', ('k1-yatak', 0.0), 47.4, 54.9, None),      # Mahmud: tavan, damdan yükseliş
       ('vid', ('n3', 0.0), 54.9, 58.7, None),            # Medine yukarıdan
       ('vid', ('n0', 0.0), 58.7, 62.3, None),            # mescit taştan hurma kütüğüne
       ('vid', ('n4', 0.0), 62.3, 68.1, None),            # odaya dönüş: hurma dalları, kandil
       ('vid', ('k5-medine', 0.0), 68.1, 73.1, None),     # âlemlerden küçücük odaya (içe yakınlaşma)
       ('vid', ('k11-silme', 0.0), 73.1, 76.6, None),
       ('card', 'sus', 76.6, 84.6, None),
       ('rec', 'defter', 84.6, 92.2, 1.6),
       ('end', None, 92.2, TOTAL, None)]
CAP = [(1.14, 3.15, 'Bu roman kendöz tekniğiyle yazıldı.'),
       (11.81, 15.43, 'Kendöz, olayları yaşayan|kişinin bilincidir.'), (16.13, 18.42, 'Ama yalnız dışarıya bakmaz.'),
       (18.99, 20.34, 'Kendine de tanıklık eder.'), (21.55, 23.71, 'Her şeyi bilen bir anlatıcı değildir.'),
       (24.51, 28.13, 'Bir odaya girmeden, içeride|ne konuşulduğunu bilmez.'),
       (29.33, 34.02, 'Bekir, deve üstünde, uykuyla|uyanıklık arasında gidip gelir.'),
       (34.85, 38.52, 'Bedeni ağırken üstüne|tuhaf bir hafiflik iner.'), (39.21, 41.96, 'Sanki deve üstünde giden|başka biridir.'),
       (42.62, 45.91, 'O ise bir parça yukarıdan,|onu seyreder.'),
       (46.99, 50.16, 'Yaşlı Mahmud hasta yatağında|bilincini yitirir.'), (50.88, 53.76, 'Hurma kütüklerinden dam|onu tutamaz.'),
       (54.44, 55.5, 'Yükselir.'), (55.79, 60.97, 'Evin çatısını, dar sokağı, iç içe|geçmiş kutular gibi Medine’yi görür.'),
       (61.77, 62.9, 'Sonra odaya döner.'), (63.46, 66.92, 'Tavandaki hurma dallarını,|oyuktaki kandili görür.'),
       (67.38, 72.01, 'Az önce bütün âlemleri dolaşan,|yine o küçücük odaya, bedenine sığar.'),
       (72.46, 73.32, 'Gördüğünü söyler.'), (74.2, 75.6, 'Görmediği yerde susar.'),
       (84.61, 88.24, 'Romanın yöntemini sitedeki|Kervan Defteri’nde okuyun:'), (89.08, 91.3, 'evrenintaniklari.com')]

def ease(u):
    u = min(1, max(0, u)); return u * u * (3 - 2 * u)

def img_frame(im, u, mode):
    iw, ih = im.size; kind, d = mode; u = ease(u)
    if kind == 'pan':
        bh = ih * 0.97; bw = bh * W / H; s = 0.3 + 0.4 * (u if d > 0 else 1 - u)
        x0 = (iw - bw) * s; y0 = (ih - bh) / 2
    else:
        z = 1 + 0.10 * u; bh = ih * 0.97 / z; bw = bh * W / H
        x0 = iw * 0.62 - bw / 2; y0 = (ih - bh) / 2 + (ih - bh) * 0.1 * u
    return im.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh))

ZC = (540, 1000)
def soul(fr, u):
    """Bedenin soluk, açık bir eşi yavaşça yukarı sıyrılır; ayakları bedende kalır (kısmi çekiliş)."""
    e = ease(min(1, u * 1.15))
    cx, cy = 480, 780 - 60 * u; rx, ry = 240 + 20 * u, 400 + 40 * u
    m = Image.new('L', (W // 4, H // 4), 0)
    ImageDraw.Draw(m).ellipse([(cx - rx) / 4, (cy - ry) / 4, (cx + rx) / 4, (cy + ry) / 4], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(10)).resize((W, H))
    dk = fr.convert('L').point(lambda v: max(0, min(255, (128 - v) * 5)))   # yalnız gökten koyu olan beden
    m = ImageChops.multiply(m, dk.filter(ImageFilter.GaussianBlur(2)))
    g = ImageEnhance.Brightness(ImageEnhance.Color(fr).enhance(0.25)).enhance(1.9)
    g = g.filter(ImageFilter.GaussianBlur(1.5))
    sh = int(190 * e)
    g = ImageChops.offset(g, 0, -sh); m = ImageChops.offset(m, 0, -sh)
    a = 0.55 * ease(u / 0.25) * (1 - 0.35 * ease((u - 0.8) / 0.2))
    m = m.point(lambda v: int(v * a))
    return Image.composite(g, fr, m)

def vclip(name, t0, d):
    """Klibi segment süresine yay (gerekirse hareket ara-kareli yavaşlatma), W x H rgb kareleri üretir."""
    p = f'{TM}/kendoz2/{name}.mp4'
    src = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                               capture_output=True, text=True).stdout) - t0 - 0.05
    f = max(1.0, (d + XF + 0.4) / src)
    vf = f'setpts={f:.4f}*PTS,' + ('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,' if f > 1.05 else 'fps=30,') + \
         f'scale={W}:{H}:flags=lanczos'
    pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{t0}', '-i', p, '-an', '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                          stdout=subprocess.PIPE)
    last = None
    while True:
        b = pr.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        last = Image.frombytes('RGB', (W, H), b); yield last
    while True: yield last

def decode(name, t0, d):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0}', '-i', f'{TM}/site-kayit/{name}.webm', '-t', f'{d + 0.5}',
                          '-vf', f'fps={FPS},scale={W}:-2:flags=lanczos,crop={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)

BG = rl.dark_bg(60, base=(22, 18, 14))
def card_yunus(u, D=7.0):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    lines = [('Bir ben vardır bende,', font(ITA, 84, 450), CREAM, 3.4), ('benden içeru.', font(ITA, 84, 450), CREAM, 4.9),
             ('YUNUS EMRE', font(CIN, 36, 600), GOLD, 5.9)]
    pre = text_layer([('Adı Yunus Emre’den geliyor:', font(ROM, 46, 450), (200, 190, 170), 0)], 560, shadow=0.6)
    L = Image.alpha_composite(L, rl.fade(pre, ease((u * D - 0.1) / 0.8)))
    y = 760
    for t, f, c, t0 in lines:
        lay = text_layer([(t, f, c, 0)], y, shadow=0.8); L = Image.alpha_composite(L, rl.fade(lay, ease((u * D - t0) / 0.9)))
        y += 130 if f.size > 50 else 0
    return Image.alpha_composite(BG.convert('RGBA'), L)

def card_sus(u, D=8.0):
    tt = u * D
    big = text_layer([('SUSARSINIZ', font(CIN, 104, 700), GOLD, 0)], 620, shadow=0.9)
    a = text_layer([('söze susamak', font(ITA, 70, 450), CREAM, 0)], 880, shadow=0.8)
    b = text_layer([('söz karşısında susmak', font(ITA, 70, 450), CREAM, 0)], 1010, shadow=0.8)
    hem = text_layer([('İki anlamı da roman için doğru.', font(ROM, 42, 450), (200, 190, 170), 0)], 1240, shadow=0.6)
    L = Image.alpha_composite(BG.convert('RGBA'), rl.fade(big, ease((tt - 0.1) / 0.8)))
    L = Image.alpha_composite(L, rl.fade(a, ease((tt - 2.4) / 0.8))); L = Image.alpha_composite(L, rl.fade(b, ease((tt - 4.6) / 0.8)))
    return Image.alpha_composite(L, rl.fade(hem, ease((tt - 6.0) / 0.8)))

TITLE = text_layer([('KENDÖZ', font(CIN, 130, 700), GOLD, 20), ('romanın yöntemi', font(ITA, 56, 450), CREAM, 0)], 640, shadow=1.0)

def end_img():
    bg, txt = rl.end_card(rl.dark_bg(61))
    im = Image.alpha_composite(bg.convert('RGBA'), txt)
    t2 = text_layer([('Yöntemi okuyun:', font(ROM, 50, 450), CREAM, 12), ('evrenintaniklari.com/defter', font(CIN, 44, 600), GOLD, 0)], 1600, shadow=0.9)
    return Image.alpha_composite(im, t2).convert('RGB')

def main():
    imgs = {}
    gens, cur, lastfr = {}, {}, {}
    recs = {s[1]: decode(s[1], s[4], s[3] - s[2]) for s in SEG if s[0] == 'rec'}
    END = end_img()
    caps = [(a + VO, b + VO + 0.2, text_layer([(t, font(ROM, 54, 500), CREAM, 0)], 1650, shadow=1.0)) for a, b, t in CAP]
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(band)
    for y in range(1520, H): d.line([(0, y), (W, y)], fill=(6, 5, 4, int(180 * min(1, (y - 1520) / 180))))
    def seg_frame(k, t):
        kind, src, a, b, ex = SEG[k]; u = (t - a) / (b - a)
        if kind == 'vid':
            if k not in gens: gens[k] = vclip(src[0], src[1], b - a)
            fi = int(round((t - a) * FPS))
            while cur.get(k, -1) < fi: lastfr[k] = next(gens[k]); cur[k] = cur.get(k, -1) + 1
            fr = lastfr[k]
            if src[0] == 'n1': fr = soul(fr, u)
            elif src[0] == 'k5-medine':   # bütün âlemlerden küçücük odaya: yavaşça bir pencereye yakınlaş
                z = 1 + 0.9 * ease(u); bw, bh = W / z, H / z; cx, cy = ZC
                x0 = min(W - bw, max(0, cx - bw / 2)); y0 = min(H - bh, max(0, cy - bh / 2))
                fr = fr.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh))
        elif kind == 'img': fr = img_frame(imgs[src], u, ex)
        elif kind == 'card': fr = (card_yunus(u, b - a) if src == 'yunus' else card_sus(u, b - a))
        elif kind == 'rec': r = recs[src]; fr = Image.fromarray(r[min(len(r) - 1, int((t - a) * FPS))])
        else: fr = END
        fr = fr.convert('RGBA')
        if k == 0: fr = Image.alpha_composite(fr, rl.fade(TITLE, min(ease((t - 0.3) / 0.8), ease((b - t) / 0.4))))
        return fr
    n = int(TOTAL * FPS)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', f'{TMP}/v.mp4'], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        k = max(j for j, s in enumerate(SEG) if s[2] <= t)
        fr = seg_frame(k, t)
        if k > 0 and t - SEG[k][2] < XF:     # yumuşak geçiş: önceki bölümün son karesinden
            prev = seg_frame(k - 1, t)
            fr = Image.blend(prev.convert('RGB'), fr.convert('RGB'), ease((t - SEG[k][2]) / XF)).convert('RGBA')
        if SEG[k][0] in ('img', 'rec', 'vid'):
            act = [c for c in caps if c[0] <= t <= c[1]]
            if act or k == 0:
                fr = Image.alpha_composite(fr, band)
                for a, b, L in act: fr = Image.alpha_composite(fr, rl.fade(L, min(1, (t - a) / 0.2, (b - t) / 0.2)))
        if t > TOTAL - 0.9: fr = Image.blend(fr.convert('RGB'), Image.new('RGB', (W, H)), (t - (TOTAL - 0.9)) / 0.9).convert('RGBA')
        p.stdin.write(fr.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    rl.music(TOTAL, [('D', 3), (None, 1), ('F', 2), ('E', 1), ('D', 2), (None, 1), ('A', 2), ('G', 1), ('F', 2), ('E', 1), (None, 1),
                     ('D', 2), ('E', 1), ('C0', 2), ('D', 3), (None, 1), ('F', 2), ('G', 1), ('A', 2), (None, 1), ('G', 2), ('F', 1),
                     ('E', 2), ('D', 4)], f'{TMP}/mus.wav', seed=60, gain=0.10)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{TMP}/v.mp4', '-i', f'{TM}/veo1/kendoz3-tts.wav', '-i', f'{TMP}/mus.wav',
                    '-filter_complex',
                    f'[1:a]adelay={int(VO*1000)}|{int(VO*1000)},aresample=48000,pan=stereo|c0=c0|c1=c0,deesser=i=0.4,volume=1.25[vo];'
                    f'[2:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=0.22[m];'
                    f'[vo][m]amix=inputs=2:duration=longest:normalize=0,atrim=duration={TOTAL},afade=t=out:st={TOTAL-1.2}:d=1.2,'
                    f'alimiter=limit=0.80:level=0[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)

if __name__ == '__main__':
    main()
