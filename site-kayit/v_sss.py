"""Reels 58 "Sık sorulanlar" — günlük "kitap ve site ne?" reklamlarının 3.sü.
Biçim: ekranda yazılan soru (ses yok) + sesli cevap (AI Studio Riko, veo1/sss-tts.wav) + tam ekran site kayıtları
(site-kayit/*.webm: medine, dimask, sam, gok, haritalar, zaman). Kişi/okur görseli yok; açılış soru kartı.
Kullanım: python3 v_sss.py <tanitim-medya klasörü> <çıktı.mp4>
"""
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rl
from rl import W, H, font, ROM, CIN, CREAM, GOLD, text_layer

TM, OUT = sys.argv[1], sys.argv[2]
TMP = '/tmp/sss'; os.makedirs(TMP, exist_ok=True)
FPS = 30; TOTAL = 45.0
# sorular: (başlangıç, bitiş, metin)
Q = [(0.0, 2.4, 'Etkileşimli roman ne demek?'), (10.0, 12.2, 'Uygulama indirmem gerekir mi?'),
     (15.0, 17.2, 'Telefonda ne açılıyor?'), (28.0, 30.2, 'Kitap olmadan girebilir miyim?'),
     (35.2, 37.2, 'Kitap ne zaman çıkıyor?')]
# cevap sesi: (wav başı, wav sonu, videodaki yeri)
A = [(0.0, 7.30, 2.4), (8.10, 10.40, 12.3), (11.10, 21.45, 17.3), (22.45, 27.05, 30.3), (27.65, 31.89, 37.3)]
# görüntü: (tür, kaynak, başlangıç, bitiş, kaynaktaki sn)
V = [('page', 'spread-114-115', 2.4, 6.6, 0), ('rec', 'sam', 6.6, 10.0, 3.0),
     ('rec', 'dimask', 12.2, 15.0, 3.5),
     ('rec', 'medine', 17.2, 19.4, 4.0), ('rec', 'dimask', 19.4, 20.8, 30.0), ('rec', 'gok', 20.8, 22.2, 4.0),
     ('rec', 'haritalar', 22.2, 23.6, 3.2), ('rec', 'zaman', 23.6, 28.0, 3.2),
     ('rec', 'haritalar', 30.2, 31.6, 5.0), ('cover', 'kapak-t2', 31.6, 35.2, 0)]
END0 = 37.2
CAP = [(2.4, 4.6, 'Basılı bir kitap.|Sayfaların kenarında küçük karekodlar var.'), (5.6, 9.7, 'Okuttuğunuzda o sahne|telefonunuzda açılır.'),
       (12.3, 14.6, 'Hayır.|Telefonunuzun kamerası yeter.'),
       (17.3, 22.2, 'Medine’nin hurmalıkları, Şam’ın çarşısı,|hicret gecesinin gökyüzü, kervanın haritası.'),
       (23.6, 27.6, 'Sahnenin sesi, yolu, eski hâli.'),
       (30.3, 31.7, 'Haritalar herkese açık.'), (31.9, 35.0, 'Sahnelerin kapısı ise|kitabın içinde.')]

def ease(u):
    u = min(1, max(0, u)); return u * u * (3 - 2 * u)

def decode(name, t0, d):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0}', '-i', f'{TM}/site-kayit/{name}.webm', '-t', f'{d + 0.4}',
                          '-vf', f'fps={FPS},scale={W}:-2:flags=lanczos,crop={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    return [Image.fromarray(x) for x in a]

def page_src(name):
    sp = Image.open(f'{TM}/ref/{name}.jpg').convert('RGB'); pg = sp.crop((0, 0, sp.width // 2, sp.height))
    B = rl.dark_bg(114, base=(28, 22, 17)).convert('RGBA')
    pw = 1000; pg = pg.resize((pw, int(pg.height * pw / pg.width)), Image.LANCZOS)
    x0, y0 = (W - pw) // 2, (H - pg.height) // 2
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.paste((0, 0, 0, 200), (x0 + 8, y0 + 20, x0 + pw + 8, y0 + pg.height + 20))
    B = Image.alpha_composite(B, s.filter(ImageFilter.GaussianBlur(24))); B.paste(pg, (x0, y0))
    return B.convert('RGB'), (x0 + pw * 0.80, y0 + pg.height * 0.90)

def page_frame(P, qr, u):
    u = ease(u); z = 1.25 + 0.35 * u
    cw, ch = W / z, H / z
    cx = W / 2 + (qr[0] - W / 2) * (0.3 + 0.6 * u); cy = H * 0.42 + (qr[1] - H * 0.42) * u
    cx = min(max(cx, cw / 2), W - cw / 2); cy = min(max(cy, ch / 2), H - ch / 2)
    return P.resize((W, H), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))

def cover_src():
    B = rl.dark_bg(58, base=(16, 18, 30)).convert('RGBA')
    cv = Image.open(f'{TM}/ref/kapak-t2.jpg').convert('RGB'); cw = 700; cv = cv.resize((cw, int(cv.height * cw / cv.width)), Image.LANCZOS)
    x0, y0 = (W - cw) // 2, 260
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.paste((0, 0, 0, 210), (x0 + 10, y0 + 24, x0 + cw + 10, y0 + cv.height + 24))
    B = Image.alpha_composite(B, s.filter(ImageFilter.GaussianBlur(26))); B.paste(cv, (x0, y0)); return B.convert('RGB')

def cover_frame(C, u):
    z = 1 + 0.05 * ease(u); cw, ch = W / z, H / z
    return C.resize((W, H), Image.BICUBIC, box=(W / 2 - cw / 2, H * 0.4 - ch * 0.4, W / 2 + cw / 2, H * 0.4 + ch * 0.6))

QF = font(ROM, 70, 500)
def q_layer(text, nchar):
    """Ortada mesaj balonu; nchar kadar harf yazılmış."""
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    lines = rl.wrap(d, text, QF, 760); full_w = max(d.textlength(l, font=QF) for l in lines)
    bh = len(lines) * 88 + 70; bw = full_w + 110; x0, y0 = (W - bw) / 2, H / 2 - bh / 2
    d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], 44, fill=(246, 238, 222, 238))
    d.polygon([(x0 + bw - 90, y0 + bh - 2), (x0 + bw - 40, y0 + bh + 34), (x0 + bw - 50, y0 + bh - 2)], fill=(246, 238, 222, 238))
    left = nchar; y = y0 + 32
    for l in lines:
        s = l[:max(0, left)]; left -= len(l) + 1
        d.text((x0 + 55, y), s, font=QF, fill=(40, 30, 22, 255)); y += 88
    if nchar < len(text):    # imleç
        d.text((x0 + 55 + d.textlength(s, font=QF) + 4, y - 88), '|', font=QF, fill=(150, 110, 60, 255))
    hd = text_layer([('SIK SORULANLAR', font(CIN, 34, 600), GOLD, 0)], int(y0) - 120, shadow=0.8)
    return Image.alpha_composite(hd, L)

def top_q(text):
    return text_layer([(text, font(ROM, 46, 500), CREAM, 0)], 120, shadow=1.0)

def blur_dark(fr, k=0.35):
    s = fr.resize((135, 240), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4)).resize((W, H), Image.BILINEAR)
    return Image.eval(s, lambda v: int(v * k))

def end_img():
    bg, txt = rl.end_card(rl.dark_bg(59))
    im = Image.alpha_composite(bg.convert('RGBA'), txt)
    t2 = text_layer([('Kitap çıkınca haber almak için|istek listesine adınızı yazdırın.', font(ROM, 50, 450), CREAM, 30),
                     ('evrenintaniklari.com', font(CIN, 44, 600), GOLD, 0)], 1570, shadow=0.9)
    return Image.alpha_composite(im, t2).convert('RGB')

def main():
    clips = {}
    for k, (kind, src, a, b, r0) in enumerate(V):
        if kind == 'rec': clips[k] = decode(src, r0, b - a)
    P, qr = page_src('spread-114-115'); C = cover_src(); END = end_img()
    caps = [(a, b, text_layer([(t, font(ROM, 52, 500), CREAM, 0)], 1650, shadow=1.0)) for a, b, t in CAP]
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(band)
    for y in range(1560, H): d.line([(0, y), (W, y)], fill=(6, 5, 4, int(175 * min(1, (y - 1560) / 140))))
    tq = [top_q(t) for _, _, t in Q]

    def vis(t):
        for k, (kind, src, a, b, r0) in enumerate(V):
            if a <= t < b:
                u = (t - a) / (b - a)
                if kind == 'page': return page_frame(P, qr, u)
                if kind == 'cover': return cover_frame(C, u)
                fl = clips[k]; return fl[min(len(fl) - 1, int((t - a) * FPS))]
        return None
    n = int(TOTAL * FPS)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', f'{TMP}/v.mp4'], stdin=subprocess.PIPE)
    prev_vis = None
    for i in range(n):
        t = i / FPS
        qi = next((j for j, (a, b, _) in enumerate(Q) if a <= t < b), None)
        if t >= END0 + 0.0 and qi is None:
            fr = END.convert('RGBA')
            if t < END0 + 0.5: fr = Image.blend(Image.new('RGB', (W, H)), END, (t - END0) / 0.5).convert('RGBA')
            if t > TOTAL - 0.9: fr = Image.blend(END, Image.new('RGB', (W, H)), (t - (TOTAL - 0.9)) / 0.9).convert('RGBA')
        elif qi is not None:
            a, b, txt = Q[qi]
            nxt = vis(b + 0.01) or END
            fr = blur_dark(nxt).convert('RGBA')
            nc = int(len(txt) * min(1, (t - a - 0.15) / 1.1)) if t > a + 0.15 else 0
            L = q_layer(txt, nc)
            al = min(1, (t - a) / 0.25, (b - t) / 0.25)
            fr = Image.alpha_composite(fr, rl.fade(L, al))
            if t - a < 0.25 and prev_vis is not None:   # önceki sahneden yumuşak geçiş
                fr = Image.blend(prev_vis, fr.convert('RGB'), (t - a) / 0.25).convert('RGBA')
        else:
            fr = vis(t).convert('RGBA'); prev_vis = fr.convert('RGB')
            fr = Image.alpha_composite(fr, band)
            for a, b, L in caps:
                if a <= t <= b: fr = Image.alpha_composite(fr, rl.fade(L, min(1, (t - a) / 0.2, (b - t) / 0.2)))
        p.stdin.write(fr.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    rl.music(TOTAL, [('A', 2), ('G', 1), ('F', 1), ('E', 2), (None, 1), ('D', 2), ('E', 1), ('F', 1), ('G', 2), (None, 1),
                     ('F', 1), ('E', 1), ('D', 3)], f'{TMP}/mus.wav', seed=58, gain=0.11)
    # cevapları yerlerine koy
    fc = []; ins = ['-i', f'{TMP}/v.mp4', '-i', f'{TMP}/mus.wav']
    for k, (s0, s1, at) in enumerate(A):
        ins += ['-i', f'{TM}/veo1/sss-tts.wav']
        fc.append(f'[{k+2}:a]atrim={s0}:{s1},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={s1-s0-0.08:.2f}:d=0.08,'
                  f'aresample=48000,pan=stereo|c0=c0|c1=c0,adelay={int(at*1000)}|{int(at*1000)}[a{k}]')
    fc.append(''.join(f'[a{k}]' for k in range(len(A))) + f'amix=inputs={len(A)}:normalize=0,deesser=i=0.4,volume=1.25[vo]')
    fc.append('[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=0.22[m]')
    fc.append(f'[vo][m]amix=inputs=2:duration=longest:normalize=0,atrim=duration={TOTAL},afade=t=out:st={TOTAL-1.2}:d=1.2,alimiter=limit=0.80:level=0[a]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)

if __name__ == '__main__':
    main()
