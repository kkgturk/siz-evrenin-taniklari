"""Reels 59 "Bir cümle, bir sahne" — günlük "kitap ve site ne?" reklamlarının 4.sü.
Basılı sayfada (prova-27) cümle fosforlu kalemle belirir, Riko okur; sonra sitedeki aynı sahnenin
gerçekçi görseline açılır (site-main medine/dimask img). Kişi yakın çekimi yok.
Kullanım: python3 v_cumle.py <tanitim-medya klasörü> <site klasörü> <prova.pdf> <çıktı.mp4>
"""
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import pymupdf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rl
from rl import W, H, font, ROM, CIN, CREAM, GOLD, text_layer

TM, SITE, PDF, OUT = sys.argv[1:5]
TMP = '/tmp/cumle'; os.makedirs(TMP, exist_ok=True)
FPS = 30; TOTAL = 52.5; ZM = 4.0
# (sayfa, aranan cümle, görsel, bölüm, sitedeki yer, kaydırma yönü)
SC = [(65, 'Medine için develer kentin dışında ayrıldı, şimdiden bir sürü deve yığılmıştı oraya.', 'dimask/img/ambar.jpg', 'İKİNCİ BÖLÜM', 'Şam’ın öbür yüzleri', 1),
      (115, 'Guta bunun için vardı sanki: şehirle çöl arasına serilmiş yeşil bir serap.', 'dimask/img/guta.jpg', 'İKİNCİ BÖLÜM', 'Şam’ın öbür yüzleri', -1),
      (186, 'Bu harre taşları Medine’nin habercisidir', 'medine/img/harre.jpg', 'İKİNCİ BÖLÜM', 'Medine’nin çağları', 1),
      (223, 'Daha önce hiç görmediği büyük taşlar hendeklerin dibine döşeniyordu.', 'medine/img/santiye.jpg', 'ÜÇÜNCÜ BÖLÜM', 'Medine’nin çağları', -1)]
B0, BL, PG = 2.6, 8.6, 3.4          # ilk blok, blok süresi, sayfa kısmı
OUTRO0, END0 = 37.0, 42.4
# ses parçaları (cumle-tts.wav): (baş, son, videodaki yer)
A = [(0.0, 2.20, 0.3), ('ambar', 0.0, 0.0, 2.9), (9.50, 15.60, 11.6), (16.35, 19.85, 20.2), (20.45, 25.55, 28.8),
     (26.25, 31.30, 37.3), (32.00, 40.71, 42.8)]
AMB = (0.0, 0.0)   # main() içinde ölçülür
CAP_OUT = [(37.3, 39.9, 'Sonra karekodu okutursunuz.'), (39.9, 42.4, 'Ve o cümlenin içinde durursunuz.')]

def ease(u):
    u = min(1, max(0, u)); return u * u * (3 - 2 * u)

def page_assets(pno, q):
    d = pymupdf.open(PDF); p = d[pno - 1]
    rects = p.search_for(q)
    assert rects, (pno, q)
    pix = p.get_pixmap(matrix=pymupdf.Matrix(ZM, ZM))
    im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
    rs = [(r.x0 * ZM - 6, r.y0 * ZM + 2, r.x1 * ZM + 6, r.y1 * ZM + 4) for r in rects]
    return im, rs

def page_frame(im, rs, u_t, hl):
    """Kâğıt; cümle merkezde. hl: 0..1 fosforlu kalem ilerleyişi."""
    pg = im.copy()
    if hl > 0:
        L = Image.new('RGBA', pg.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(L)
        tot = sum(r[2] - r[0] for r in rs); left = tot * ease(hl)
        for r in rs:
            w = min(r[2] - r[0], max(0, left)); left -= r[2] - r[0]
            if w > 0: dr.rounded_rectangle([r[0], r[1], r[0] + w, r[3]], 8, fill=(236, 196, 92, 120))
        pg = Image.composite(Image.blend(pg, Image.new('RGB', pg.size, (236, 196, 92)), 0.0), pg, Image.new('L', pg.size, 0))
        a = np.asarray(pg).astype(np.float32); m = np.asarray(L)[..., 3:4].astype(np.float32) / 255
        c = np.array([236, 196, 92], np.float32)
        a = a * (1 - m) + (a * c / 255) * m            # çarpma: mürekkep koyu kalır
        pg = Image.fromarray(a.astype(np.uint8))
    cx = sum((r[0] + r[2]) / 2 for r in rs) / len(rs); cy = sum((r[1] + r[3]) / 2 for r in rs) / len(rs)
    cx = 0.5 * cx + 0.5 * pg.width / 2
    bw = pg.width * (0.80 - 0.08 * ease(u_t)); bh = bw * H / W
    cy = cy + (0.5 - ease(u_t)) * 40
    x0 = min(max(cx - bw / 2, 0), pg.width - bw); y0 = min(max(cy - bh / 2, 0), pg.height - bh)
    return pg.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh))

def scene_frame(img, u, dirn):
    iw, ih = img.size; bh = ih * 0.96; bw = bh * W / H
    u = ease(u); s = 0.28 + 0.44 * (u if dirn > 0 else 1 - u)
    x0 = (iw - bw) * s; y0 = (ih - bh) / 2
    return img.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh))

def end_img():
    bg, txt = rl.end_card(rl.dark_bg(60))
    im = Image.alpha_composite(bg.convert('RGBA'), txt)
    t2 = text_layer([('Kitap çıkınca haber almak için|istek listesine adınızı yazdırın.', font(ROM, 50, 450), CREAM, 30),
                     ('evrenintaniklari.com', font(CIN, 44, 600), GOLD, 0)], 1570, shadow=0.9)
    return Image.alpha_composite(im, t2).convert('RGB')

def main():
    pages = [page_assets(p, q) for p, q, *_ in SC]
    imgs = [Image.open(f'{SITE}/{f}').convert('RGB') for _, _, f, *_ in SC]
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(band)
    for y in range(1380, H): d.line([(0, y), (W, y)], fill=(6, 5, 4, int(185 * min(1, (y - 1380) / 200))))
    caps = [text_layer([(f'{bol} · SAYFA {p}', font(CIN, 30, 600), GOLD, 18), (q.rstrip('.') + '.', font(ROM, 50, 500), CREAM, 22),
                        (f'Sitede: {yer}', font(ROM, 38, 450), (200, 190, 170), 0)], 1500, shadow=1.0)
            for p, q, _, bol, yer, _ in SC]
    capo = [(a, b, text_layer([(t, font(ROM, 56, 500), CREAM, 0)], 1650, shadow=1.0)) for a, b, t in CAP_OUT]
    intro = text_layer([('Kitapta bir cümle okursunuz.', font(ROM, 64, 500), CREAM, 0)], 1640, shadow=1.0)
    rec = subprocess.run(['ffmpeg', '-v', 'error', '-ss', '6', '-i', f'{TM}/site-kayit/medine.webm', '-t', f'{END0 - OUTRO0 + 0.5}',
                          '-vf', f'fps={FPS},scale={W}:-2:flags=lanczos,crop={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    recf = np.frombuffer(rec, np.uint8).reshape(-1, H, W, 3)
    END = end_img()
    n = int(TOTAL * FPS)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', f'{TMP}/v.mp4'], stdin=subprocess.PIPE)
    def block(k, tb):
        im, rs = pages[k]
        if tb < PG:
            return page_frame(im, rs, tb / PG, (tb - 0.5) / 2.2).convert('RGBA'), None
        fr = scene_frame(imgs[k], (tb - PG) / (BL - PG), SC[k][5]).convert('RGBA')
        if tb - PG < 0.6:
            fr = Image.blend(page_frame(im, rs, 1.0, 1.0), fr.convert('RGB'), ease((tb - PG) / 0.6)).convert('RGBA')
        fr = Image.alpha_composite(fr, rl.fade(band, min(1, (tb - PG) / 0.5)))
        fr = Image.alpha_composite(fr, rl.fade(caps[k], min(1, (tb - PG - 0.3) / 0.5, (BL - tb) / 0.3)))
        return fr, None
    for i in range(n):
        t = i / FPS
        if t < B0:                                     # açılış: sayfa 45, cümle henüz işaretsiz
            im, rs = pages[0]
            fr = page_frame(im, rs, 0.0, 0).convert('RGBA')
            fr = Image.blend(Image.new('RGB', (W, H)), fr.convert('RGB'), ease(t / 0.6)).convert('RGBA')
            fr = Image.alpha_composite(fr, rl.fade(band, 1)); fr = Image.alpha_composite(fr, rl.fade(intro, min(1, (t - 0.3) / 0.4, (B0 - t) / 0.3)))
        elif t < OUTRO0:
            k = int((t - B0) // BL); tb = t - B0 - k * BL
            if k == 0 and tb < PG:   # açılıştan kesintisiz devam (aynı kadraj)
                im, rs = pages[0]; fr = page_frame(im, rs, tb / PG * 0.999, (tb - 0.5) / 2.2).convert('RGBA')
                if tb < 0.0: pass
            else:
                fr, _ = block(k, tb)
        elif t < END0:
            j = min(len(recf) - 1, int((t - OUTRO0) * FPS)); fr = Image.fromarray(recf[j]).convert('RGBA')
            if t - OUTRO0 < 0.5: fr = Image.blend(scene_frame(imgs[3], 1.0, SC[3][5]), fr.convert('RGB'), (t - OUTRO0) / 0.5).convert('RGBA')
            fr = Image.alpha_composite(fr, band)
            for a, b, L in capo:
                if a <= t <= b: fr = Image.alpha_composite(fr, rl.fade(L, min(1, (t - a) / 0.25, (b - t) / 0.25)))
            if t > END0 - 0.5: fr = Image.blend(fr.convert('RGB'), END, (t - (END0 - 0.5)) / 0.5).convert('RGBA')
        else:
            fr = END.convert('RGBA')
            if t > TOTAL - 0.9: fr = Image.blend(END, Image.new('RGB', (W, H)), (t - (TOTAL - 0.9)) / 0.9).convert('RGBA')
        p.stdin.write(fr.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    rl.music(TOTAL, [('D', 3), ('E', 1), ('F', 2), (None, 1), ('E', 1), ('D', 1), ('C0', 2), ('D', 3), (None, 1),
                     ('F', 1), ('G', 1), ('F', 1), ('E', 1), ('D', 4)], f'{TMP}/mus.wav', seed=59, gain=0.10)
    global AMB
    import wave as _w
    w = _w.open(f'{TM}/veo1/cumle-ambar-tts.wav'); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
    e = np.array([np.sqrt((x[i:i+240]**2).mean()) for i in range(0, len(x) - 240, 240)]); v = np.where(20 * np.log10(e / 32768 + 1e-9) > -42)[0]
    AMB = (max(0, v[0] * 0.01 - 0.05), v[-1] * 0.01 + 0.15)
    fc = []; ins = ['-i', f'{TMP}/v.mp4', '-i', f'{TMP}/mus.wav']
    for k, a_ in enumerate(A):
        if a_[0] == 'ambar':
            _, s0, s1, at = a_; s0, s1 = AMB; ins += ['-i', f'{TM}/veo1/cumle-ambar-tts.wav']
        else:
            s0, s1, at = a_; ins += ['-i', f'{TM}/veo1/cumle-tts.wav']
        fc.append(f'[{k+2}:a]atrim={s0}:{s1},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={s1-s0-0.08:.2f}:d=0.08,'
                  f'aresample=48000,pan=stereo|c0=c0|c1=c0,adelay={int(at*1000)}|{int(at*1000)}[a{k}]')
    fc.append(''.join(f'[a{k}]' for k in range(len(A))) + f'amix=inputs={len(A)}:normalize=0,deesser=i=0.4,volume=1.25[vo]')
    fc.append('[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=0.22[m]')
    fc.append(f'[vo][m]amix=inputs=2:duration=longest:normalize=0,atrim=duration={TOTAL},afade=t=out:st={TOTAL-1.2}:d=1.2,alimiter=limit=0.80:level=0[a]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[a]',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)

if __name__ == '__main__':
    main()
