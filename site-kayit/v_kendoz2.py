"""Reels 60 v2 "Kendöz nedir?" — sitedeki "Yöntem: Kendöz" bölümünün tanıtımı (defter/#yontem).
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
TMP = '/tmp/kendoz2'; os.makedirs(TMP, exist_ok=True)
FPS = 30; VO = 0.6; TOTAL = 63.5; XF = 0.45
# (tür, kaynak, başlangıç, bitiş, ek)
# 'vid': (klip adı, başlangıç saniyesi klipte) — klip segment süresine yavaşlatılır (minterpolate)
SEG = [('vid', ('k3-sam', 0.0), 0.0, 4.2, None),
       ('card', 'yunus', 4.2, 10.4, None),
       ('vid', ('k4-binici', 0.0), 10.4, 14.9, None),
       ('vid', ('k10-yanki', 0.0), 14.9, 19.3, None),
       ('vid', ('k7-kervan', 0.0), 19.3, 22.3, None),
       ('vid', ('k2-kapi', 0.0), 22.3, 26.4, None),
       ('vid', ('k9-yukari', 0.0), 26.4, 34.3, None),
       ('vid', ('k5-medine', 0.0), 34.3, 37.4, None),
       ('vid', ('k11-silme', 0.0), 37.4, 41.0, None),
       ('vid', ('k1-yatak', 0.0), 41.0, 45.0, None),
       ('card', 'sus', 45.0, 51.2, None),
       ('rec', 'defter', 51.2, 57.8, 1.6),
       ('end', None, 57.8, TOTAL, None)]
# alt yazı (ses zamanı + VO)
CAP = [(0.0, 3.1, 'Bu roman kendöz tekniğiyle yazıldı.'),
       (10.3, 13.8, 'Kendöz, olayları yaşayan|kişinin bilincidir.'), (14.3, 18.4, 'Ama yalnız dışarıya bakmaz.|Kendine de tanıklık eder.'),
       (19.1, 21.4, 'Her şeyi bilen bir anlatıcı değildir.'), (22.0, 25.4, 'Bir odaya girmeden, içeride|ne konuşulduğunu bilmez.'),
       (26.0, 30.3, 'Deve üstünde yorgun düşen Bekir,|içinden kendine bakar.'), (30.9, 33.4, '“Gören kimdi, görülen kimdi?”'),
       (34.1, 36.5, 'Yaşlı Mahmud anlatırken durur:'), (37.0, 40.0, '“Bunu Tarık bana anlatmadı.|Sil onu.”'),
       (40.7, 44.0, 'Gördüğünü söyler.|Görmediği yerde susar.'),
       (51.0, 57.1, 'Romanın yöntemi sitede,|Kervan Defteri’nde.')]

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

def vclip(name, t0, d):
    """Klibi segment süresine yay (gerekirse hareket ara-kareli yavaşlatma), W x H rgb kareleri üretir."""
    p = f'{TM}/kendoz2/{name}.mp4'
    src = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                               capture_output=True, text=True).stdout) - t0 - 0.05
    f = max(1.0, (d + 0.6) / src)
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
def card_yunus(u):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    lines = [('Bir ben vardır bende,', font(ITA, 84, 450), CREAM, 1.2), ('benden içeru.', font(ITA, 84, 450), CREAM, 2.4),
             ('YUNUS EMRE', font(CIN, 36, 600), GOLD, 3.6)]
    pre = text_layer([('Adı Yunus Emre’den geliyor:', font(ROM, 46, 450), (200, 190, 170), 0)], 560, shadow=0.6)
    L = Image.alpha_composite(L, rl.fade(pre, ease((u * 6.2 - 0.1) / 0.5)))
    y = 760
    for t, f, c, t0 in lines:
        lay = text_layer([(t, f, c, 0)], y, shadow=0.8); L = Image.alpha_composite(L, rl.fade(lay, ease((u * 6.2 - t0) / 0.7)))
        y += 130 if f.size > 50 else 0
    return Image.alpha_composite(BG.convert('RGBA'), L)

def card_sus(u):
    tt = u * 6.2
    big = text_layer([('SUSARSINIZ', font(CIN, 104, 700), GOLD, 0)], 620, shadow=0.9)
    a = text_layer([('söze susamak', font(ITA, 70, 450), CREAM, 0)], 880, shadow=0.8)
    b = text_layer([('söz karşısında susmak', font(ITA, 70, 450), CREAM, 0)], 1010, shadow=0.8)
    hem = text_layer([('İki anlamı da roman için doğru.', font(ROM, 42, 450), (200, 190, 170), 0)], 1240, shadow=0.6)
    L = Image.alpha_composite(BG.convert('RGBA'), rl.fade(big, ease(tt / 0.6)))
    L = Image.alpha_composite(L, rl.fade(a, ease((tt - 1.4) / 0.6))); L = Image.alpha_composite(L, rl.fade(b, ease((tt - 2.9) / 0.6)))
    return Image.alpha_composite(L, rl.fade(hem, ease((tt - 4.0) / 0.6)))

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
            if src[0] == 'k10-yanki':   # ruhun sıyrılışı: karenin soluk, bulanık bir yankısı yukarı süzülür
                g = fr.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(3)).resize((W, H))
                g = ImageChops.offset(g, 0, -int(40 + 260 * ease(u)))
                g = ImageEnhance.Brightness(g).enhance(0.42 * math.sin(math.pi * min(1, u * 1.1)))
                fr = ImageChops.screen(fr, g)
        elif kind == 'img': fr = img_frame(imgs[src], u, ex)
        elif kind == 'card': fr = (card_yunus if src == 'yunus' else card_sus)(u)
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
            prev = seg_frame(k - 1, SEG[k][2] - 1 / FPS)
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
                     ('D', 2), ('E', 1), ('C0', 2), ('D', 4)], f'{TMP}/mus.wav', seed=60, gain=0.10)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{TMP}/v.mp4', '-i', f'{TM}/veo1/kendoz-tts.wav', '-i', f'{TMP}/mus.wav',
                    '-filter_complex',
                    f'[1:a]adelay={int(VO*1000)}|{int(VO*1000)},aresample=48000,pan=stereo|c0=c0|c1=c0,deesser=i=0.4,volume=1.25[vo];'
                    f'[2:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=0.22[m];'
                    f'[vo][m]amix=inputs=2:duration=longest:normalize=0,atrim=duration={TOTAL},afade=t=out:st={TOTAL-1.2}:d=1.2,'
                    f'alimiter=limit=0.80:level=0[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)

if __name__ == '__main__':
    main()
