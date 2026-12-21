"""Reels 64/65 — "kitabın içine girme" çeşitlemeleri (strateji haftalık ölçümü, 21 Ara).
İlk saniyede telefon kitabın gerçek sayfasındaki karekodu okutur (prova-27 sayfası, 200 dpi),
çerçeve sararır, adres hapı çıkar; seslendirmenin "okut" cümlesinin ardından site açılır.
Telefon ekranında sitenin gerçek Playwright kaydı (site-kayit/<ad>.webm), parça parça hızlandırılmış.
Ses: veo1/<ses>.wav (AI Studio Riko) sıkıştırılmış + hafif müzik + okutma sesi.
Kullanım: python3 v_kapi2.py <tanitim-medya> <turk|dizbagi> <sayfa.png> <vo.wav> <align.json> <çıktı.mp4>
"""
import sys, os, json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rl
from rl import W, H, font, ROM, CIN, CREAM, GOLD, text_layer

TM, KEY, PAGE, VOF, ALJ, OUT = sys.argv[1:7]
TMP = f'/tmp/kapi2-{KEY}'; os.makedirs(TMP, exist_ok=True)
FPS = 30; VO = 0.3
SW, SH = 600, 1298
PX, PY = (W - SW) // 2, 300
R = 46; BZ = 16
QRP = (866, 1378, 90)          # 200 dpi sayfada karekod merkezi ve kenarı (px)

CFG = {
    'turk': dict(al='kturk', slug='turk', top=('KİTABIN 98. SAYFASI', 'Babasının harfleri'), seed=64,
                 # (ekran başlangıcı, bitişi, kayıt başlangıcı, hız)
                 pieces=[(0, 9.8, 0.0, 1.0)],
                 cta='Adını o harflerle görmek için|98. sayfadaki karekodu okut.'),
    'dizbagi': dict(al='kdiz', slug='dizbagi', top=('KİTABIN 158. SAYFASI', 'Dizbağı'), seed=65,
                    pieces=[(0, 4.9, 0.0, 1.0), (4.9, 8.1, 5.4, 1.55), (8.1, 11.4, 19.4, 1.0)],
                    cta='Deveni bağlayacak mısın?|158. sayfadaki karekodu okut.'),
}[KEY]
AL = json.load(open(ALJ))[CFG['al']]
SENT = AL['s']; VODUR = AL['dur']
OPEN = VO + SENT[0][1] + (0.55 if KEY == 'turk' else 0.35)   # site açılışı ("okut" bittikten sonra)
if KEY == 'turk': OPEN = VO + SENT[1][1] + 0.2
END0 = VO + VODUR + 0.6
TOTAL = END0 + 3.6
SCAN = 0.85                                            # çerçevenin sarardığı an

def ease(u):
    u = min(1, max(0, u)); return u * u * (3 - 2 * u)

def rrect_mask(w, h, r):
    m = Image.new('L', (w * 4, h * 4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], r * 4, fill=255)
    return m.resize((w, h), Image.LANCZOS)
SMASK = rrect_mask(SW, SH, R)

def phone_layer():
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bw, bh = SW + 2 * BZ, SH + 2 * BZ
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.paste((0, 0, 0, 170), (PX - BZ + 10, PY - BZ + 26), rrect_mask(bw, bh, R + BZ))
    sh = sh.filter(ImageFilter.GaussianBlur(28))
    body = Image.new('RGBA', (bw, bh), (20, 18, 16, 255)); body.putalpha(rrect_mask(bw, bh, R + BZ))
    ImageDraw.Draw(body).rounded_rectangle([1, 1, bw - 2, bh - 2], R + BZ, outline=(78, 70, 60, 255), width=2)
    L = Image.alpha_composite(L, sh); L.alpha_composite(body, (PX - BZ, PY - BZ)); return L
PHONE = phone_layer()

# --- sayfa: arka plan + kamera ---
page = Image.open(PAGE).convert('RGB')
# kâğıdı krem tona çek (prova beyazı)
pa = np.asarray(page).astype(np.float32) / 255
cream = np.array([0.955, 0.925, 0.86]); ink = np.array([0.13, 0.11, 0.09])
page = Image.fromarray((ink + (cream - ink) * pa).clip(0, 1).__mul__(255).astype(np.uint8))
PAD = 700
CAMP = Image.new('RGB', (page.width + 2 * PAD, page.height + 2 * PAD), (52, 40, 30))   # masa (koyu ahşap tonu)
_sh = Image.new('L', CAMP.size, 0); ImageDraw.Draw(_sh).rectangle([PAD + 6, PAD + 14, PAD + page.width + 6, PAD + page.height + 14], fill=150)
CAMP.paste((20, 15, 11), (0, 0), _sh.filter(ImageFilter.GaussianBlur(18))); CAMP.paste(page, (PAD, PAD))
BG = rl.dark_bg(CFG['seed'], base=(26, 21, 16)).convert('RGBA')
pw = 1000; sc = pw / page.width; pg = page.resize((pw, int(page.height * sc)), Image.LANCZOS)
px0, py0 = (W - pw) // 2, (H - pg.height) // 2
s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.paste((0, 0, 0, 200), (px0 + 8, py0 + 20, px0 + pw + 8, py0 + pg.height + 20))
BG = Image.alpha_composite(BG, s.filter(ImageFilter.GaussianBlur(24))); BG.paste(pg, (px0, py0)); BG = BG.convert('RGB')
QRB = (px0 + QRP[0] * sc, py0 + QRP[1] * sc)

def bg_frame(t):
    z = 1.25 + 0.12 * ease(t / 3.0); cw, ch = W / z, H / z
    cx = W / 2 + (QRB[0] - W / 2) * 0.55; cy = H / 2 + (QRB[1] - H / 2) * 0.55
    cx = min(max(cx, cw / 2), W - cw / 2); cy = min(max(cy, ch / 2), H - ch / 2)
    im = BG.resize((W, H), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
    return Image.eval(im.filter(ImageFilter.GaussianBlur(3)), lambda v: int(v * 0.42))

def cam_frame(t):
    """Telefon kamerası: karekod çevresi; el titremesi yerine yavaş, pürüzsüz süzülme (kesirli kutu)."""
    k = QRP[2] * 4.2 / SW                     # sayfa px / ekran px
    w, h = SW * k, SH * k
    dx = 14 * np.sin(t * 1.7) * (1 - ease(t / 1.2)) + 3 * np.sin(t * 0.9)
    dy = 10 * np.cos(t * 1.3) * (1 - ease(t / 1.2)) + 3 * np.cos(t * 0.7)
    z = 1 + 0.05 * ease(t / 2.5)
    w, h = w / z, h / z
    cx, cy = QRP[0] + dx, QRP[1] + dy - 0.06 * h
    im = CAMP.resize((SW, SH), Image.BICUBIC, box=(cx - w / 2 + PAD, cy - h / 2 + PAD, cx + w / 2 + PAD, cy + h / 2 + PAD))
    if t < 0.35:                                  # odak oturuyor
        im = im.filter(ImageFilter.GaussianBlur(4 * (1 - t / 0.35)))
    return im, (SW / 2 - dx / k * z, SH / 2 + 0.06 * SH - dy / k * z), QRP[2] / k * z

def brackets(cx, cy, side, col, wd=7):
    L = Image.new('RGBA', (SW, SH), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    hs = side * 0.72; ln = side * 0.32
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = cx + sx * hs, cy + sy * hs
            d.line([(x, y), (x - sx * ln, y)], fill=col, width=wd); d.line([(x, y), (x, y - sy * ln)], fill=col, width=wd)
    return L

def pill(slug, a):
    L = Image.new('RGBA', (SW, SH), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    f = font(ROM, 34, 600); txt = f'evrenintaniklari.com/{slug}'
    tw = d.textlength(txt, font=f); bw = int(tw + 110); bx = (SW - bw) // 2; by = SH - 330
    d.rounded_rectangle([bx, by, bx + bw, by + 78], 39, fill=(250, 246, 236, int(235 * a)))
    d.ellipse([bx + 26, by + 25, bx + 54, by + 53], outline=(40, 110, 100, int(255 * a)), width=5)
    d.text((bx + 72, by + 18), txt, font=f, fill=(30, 28, 26, int(255 * a)))
    return L

def decode(name, r0, d, speed):
    f = f'{TM}/site-kayit/{name}.webm'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{r0}', '-i', f, '-t', f'{d * speed + 0.6}',
                          '-vf', f'setpts=PTS/{speed},fps={FPS},scale={SW}:{SH}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, SH, SW, 3)

def blur_bg(fr):
    s_ = fr.resize((135, 240), Image.BILINEAR).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BILINEAR)
    return Image.eval(s_, lambda v: int(v * 0.36))

def top_layer(a, b):
    return text_layer([(a, font(CIN, 32, 600), GOLD, 12), (b, font(ROM, 60, 500), CREAM, 0)], 112, shadow=0.9)

def cap_layer(text):
    return text_layer([(text, font(ROM, 52, 500), CREAM, 0)], 1668, shadow=1.0)

def end_img():
    B = rl.dark_bg(CFG['seed'] + 7, base=(16, 18, 30)).convert('RGBA')
    cv = Image.open(f'{TM}/ref/kapak-t2.jpg').convert('RGB'); cw = 470; cv = cv.resize((cw, int(cv.height * cw / cv.width)), Image.LANCZOS)
    x0, y0 = (W - cw) // 2, 330
    s_ = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s_.paste((0, 0, 0, 210), (x0 + 10, y0 + 24, x0 + cw + 10, y0 + cv.height + 24))
    B = Image.alpha_composite(B, s_.filter(ImageFilter.GaussianBlur(26))); B.paste(cv, (x0, y0))
    t = text_layer([(CFG['cta'], font(ROM, 50, 450), CREAM, 34),
                    ('Kitap çıkınca haber almak için|istek listesine adınızı yazdırın.', font(ROM, 40, 400), (200, 192, 176), 30),
                    ('evrenintaniklari.com', font(CIN, 46, 600), GOLD, 0)], y0 + cv.height + 90, shadow=0.9)
    return Image.alpha_composite(B, t).convert('RGB')

def split2(txt):
    ws = txt.split()
    if len(txt) <= 30: return txt
    best = min(range(1, len(ws)), key=lambda i: abs(len(' '.join(ws[:i])) - len(' '.join(ws[i:]))))
    return ' '.join(ws[:best]) + '|' + ' '.join(ws[best:])

def main():
    clips = [decode(CFG['slug'], r0, b - a, sp) for a, b, r0, sp in CFG['pieces']]
    caps = [(VO + a, VO + b + 0.25, cap_layer(split2(tx))) for a, b, tx in SENT]
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(band)
    for y in range(1600, H): d.line([(0, y), (W, y)], fill=(6, 5, 4, int(170 * min(1, (y - 1600) / 120))))
    TOP = top_layer(*CFG['top'])
    tg = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dg = ImageDraw.Draw(tg)
    for y in range(0, 300): dg.line([(0, y), (W, y)], fill=(8, 6, 5, int(190 * (1 - y / 300))))
    TOP = Image.alpha_composite(tg, TOP); END = end_img()
    def site(ts):
        k = max(j for j, p in enumerate(CFG['pieces']) if p[0] <= ts or j == 0)
        a = CFG['pieces'][k][0]; fl = clips[k]; fr = fl[min(len(fl) - 1, int((ts - a) * FPS))]
        if k > 0 and ts - a < 0.3:
            pa_, pb_ = CFG['pieces'][k - 1][:2]; pf = clips[k - 1][min(len(clips[k - 1]) - 1, int((ts - pa_) * FPS))]
            u = (ts - a) / 0.3; fr = (pf * (1 - u) + fr * u).astype(np.uint8)
        return Image.fromarray(fr)
    n = int(TOTAL * FPS)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', f'{TMP}/v.mp4'], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        if t < END0:
            if t < OPEN:
                fr = bg_frame(t).convert('RGBA'); fr = Image.alpha_composite(fr, PHONE)
                cam, (qx, qy), side = cam_frame(t); scr = cam.convert('RGBA')
                if t < SCAN: col = (255, 255, 255, 230)
                else: col = (255, 205, 40, 255)
                pulse = 1 + 0.08 * np.sin(min(1, (t - SCAN) / 0.25) * np.pi) if t >= SCAN else 1
                scr = Image.alpha_composite(scr, brackets(qx, qy, side * pulse, col))
                if t >= SCAN: scr = Image.alpha_composite(scr, pill(CFG['slug'], ease((t - SCAN) / 0.25)))
                if t > OPEN - 0.25:
                    scr = Image.blend(scr, Image.new('RGBA', (SW, SH), (255, 255, 255, 255)), ease((t - (OPEN - 0.25)) / 0.25))
                scr.putalpha(SMASK); fr.alpha_composite(scr, (PX, PY))
            else:
                ts = t - OPEN; sc_ = site(ts)
                fr = blur_bg(sc_).convert('RGBA'); fr = Image.alpha_composite(fr, PHONE)
                s2 = sc_.convert('RGBA')
                if ts < 0.3: s2 = Image.blend(Image.new('RGBA', (SW, SH), (255, 255, 255, 255)), s2, ts / 0.3)
                s2.putalpha(SMASK); fr.alpha_composite(s2, (PX, PY))
            fr = Image.alpha_composite(fr, TOP)
            if t > END0 - 0.5: fr = Image.blend(fr.convert('RGB'), END, (t - (END0 - 0.5)) / 0.5).convert('RGBA')
        else:
            fr = END.convert('RGBA')
            if t > TOTAL - 0.8: fr = Image.blend(fr.convert('RGB'), Image.new('RGB', (W, H)), (t - (TOTAL - 0.8)) / 0.8).convert('RGBA')
        act = [c for c in caps if c[0] <= t <= c[1]]
        if act and t < END0 - 0.3:
            fr = Image.alpha_composite(fr, band)
            for a, b, L in act: fr = Image.alpha_composite(fr, rl.fade(L, min(1, (t - a) / 0.15, (b - t) / 0.15)))
        p.stdin.write(fr.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    # okutma sesi: iki kısa yumuşak ton
    sr = 48000; tt = np.arange(int(0.22 * sr)) / sr
    def tone(f): return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 22) * 0.35
    beep = np.concatenate([tone(1568), tone(2093)[:int(0.16 * sr)]])
    bw = np.zeros(int(TOTAL * sr)); o = int(SCAN * sr); bw[o:o + len(beep)] += beep
    import wave
    with wave.open(f'{TMP}/beep.wav', 'wb') as w_:
        w_.setnchannels(1); w_.setsampwidth(2); w_.setframerate(sr); w_.writeframes((bw * 32767).astype(np.int16).tobytes())
    rl.music(TOTAL, [('D', 2), ('A', 1), ('G', 1), ('F', 2), (None, 1), ('E', 1), ('F', 1), ('D', 3)],
             f'{TMP}/mus.wav', seed=CFG['seed'], gain=0.10)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{TMP}/v.mp4', '-i', VOF, '-i', f'{TMP}/mus.wav', '-i', f'{TMP}/beep.wav',
                    '-filter_complex',
                    f'[1:a]adelay={int(VO*1000)}|{int(VO*1000)},aresample=48000,pan=stereo|c0=c0|c1=c0,deesser=i=0.4,volume=1.25[vo];'
                    f'[2:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=0.22[m];'
                    f'[3:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=0.5[b];'
                    f'[vo][m][b]amix=inputs=3:duration=longest:normalize=0,atrim=duration={TOTAL},afade=t=out:st={TOTAL-1.0}:d=1.0,'
                    f'alimiter=limit=0.80:level=0[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)
    print('ok', OUT, round(TOTAL, 2), 'open', round(OPEN, 2))

if __name__ == '__main__':
    main()
