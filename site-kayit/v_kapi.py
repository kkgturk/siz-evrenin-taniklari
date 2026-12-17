"""Reels 57 "Bir karekod, beş kapı" — günlük "kitap ve site ne?" reklamlarının 2.si.
Açılış: kitabın gerçek 24. sayfası (karekodlu) yavaş yakınlaşma; telefon aşağıdan girer; telefon ekranında
sitenin gerçek kayıtları (Playwright, site-kayit/*.webm): gök, parşömen, haritalar, Şam, avlu. Kişi yok.
Ses: veo1/kapi-tts.wav (AI Studio, Fola) + hafif müzik. Hareketler kesirli kutuyla (titreme yok).
Kullanım: python3 v_kapi.py <tanitim-medya klasörü> <çıktı.mp4>
"""
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rl
from rl import W, H, font, ROM, CIN, CREAM, GOLD, text_layer

TM, OUT = sys.argv[1], sys.argv[2]
TMP = '/tmp/kapi'; os.makedirs(TMP, exist_ok=True)
FPS = 30; VO = 0.4; TOTAL = 46.5
SW, SH = 600, 1298            # telefon ekranı
PX, PY = (W - SW) // 2, 300   # ekran sol üst
R = 46; BZ = 16

# (kayıt, başlangıç, bitiş, kayıttaki başlangıç sn, üst etiket)
SEG = [('gok', 5.8, 12.6, 2.4, ('BİRİNCİ BÖLÜM · SAYFA 24', 'Hicret yolunda bir gece')),
       ('parsomen', 12.6, 18.4, 2.0, ('İKİNCİ BÖLÜM · SAYFA 58', 'Süryanice parşömen')),
       ('haritalar', 18.4, 21.4, 2.5, ('ROMANIN HARİTALARI', 'Dört eski tomar')),
       ('sam', 21.4, 24.9, 2.6, ('İKİNCİ BÖLÜM · SAYFA 55', 'Şam’da, Bekir’in gözünden')),
       ('zaman', 24.9, 31.4, 2.7, ('İKİNCİ BÖLÜM · SAYFA 62', 'Bir avlunun üç çağı'))]
TITLE0, END0 = 31.4, 38.6
# seslendirme (kapi-tts.wav, sessizlik ölçümü) → alt yazı
CAP = [(0.0, 3.67, "Bu bir roman.|Ama bazı sayfalarında küçük bir kapı var."),
       (4.42, 6.03, "Karekodu telefonunuzla okutun."),
       (6.79, 8.58, "Hicret gecesinin gökyüzü açılır."),
       (9.06, 11.33, "Yıldızlar, o gece|nerede durduysa orada."),
       (12.57, 14.45, "Mumu parşömenin üstünde gezdirin."),
       (15.16, 17.18, "Süryanice satırlar ışıkta belirir."),
       (18.03, 20.55, "Mühre dokunun.|Kervanın yolu açılır."),
       (20.96, 23.88, "Şam’da, Bekir’in gözünden|etrafınıza bakın."),
       (24.74, 30.32, "Bir avlunun üç çağını parmağınızla geçin:|tapınak, kilise, cami."),
       (34.77, 37.67, "Okunan, dinlenen,|içinde gezilen bir roman.")]

def ease(u):
    u = min(1, max(0, u)); return u * u * (3 - 2 * u)

def decode(name, t0, d):
    f = f'{TM}/site-kayit/{name}.webm'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0}', '-i', f, '-t', f'{d + 0.5}',
                          '-vf', f'fps={FPS},scale={SW}:{SH}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(-1, SH, SW, 3)
    return [Image.fromarray(x) for x in a]

def rrect_mask(w, h, r):
    m = Image.new('L', (w * 4, h * 4), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], r * 4, fill=255)
    return m.resize((w, h), Image.LANCZOS)

SMASK = rrect_mask(SW, SH, R)
def phone_layer():
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bw, bh = SW + 2 * BZ, SH + 2 * BZ
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh.paste((0, 0, 0, 170), (PX - BZ + 10, PY - BZ + 26), rrect_mask(bw, bh, R + BZ))
    sh = sh.filter(ImageFilter.GaussianBlur(28))
    body = Image.new('RGBA', (bw, bh), (20, 18, 16, 255)); body.putalpha(rrect_mask(bw, bh, R + BZ))
    ImageDraw.Draw(body).rounded_rectangle([1, 1, bw - 2, bh - 2], R + BZ, outline=(78, 70, 60, 255), width=2)
    L = Image.alpha_composite(L, sh); L.alpha_composite(body, (PX - BZ, PY - BZ))
    return L
PHONE = phone_layer()

def label_layer(a, b):
    return text_layer([(a, font(CIN, 30, 600), GOLD, 12), (b, font(ROM, 58, 500), CREAM, 0)], 118, shadow=0.9)

def cap_layer(text, y=1668):
    return text_layer([(text, font(ROM, 50, 500), CREAM, 0)], y, shadow=1.0)

def blur_bg(fr):
    s = fr.resize((135, 240), Image.BILINEAR).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BILINEAR)
    return Image.eval(s, lambda v: int(v * 0.38))

# --- açılış: sayfa 24 ---
spread = Image.open(f'{TM}/ref/spread-24-25.jpg').convert('RGB')
page = spread.crop((0, 0, spread.width // 2, spread.height))
PG = rl.dark_bg(24, base=(30, 24, 18)).convert('RGBA')
pw = 940; pg = page.resize((pw, int(page.height * pw / page.width)), Image.LANCZOS)
ph = pg.height; px0, py0 = (W - pw) // 2, (H - ph) // 2 - 60
s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.paste((0, 0, 0, 200), (px0 + 8, py0 + 20, px0 + pw + 8, py0 + ph + 20))
PG = Image.alpha_composite(PG, s.filter(ImageFilter.GaussianBlur(24))); PG.paste(pg, (px0, py0)); PG = PG.convert('RGB')
QR = (px0 + pw * 0.80, py0 + ph * 0.89)   # sayfadaki karekodun yeri

def page_frame(t):
    u = ease(t / 6.0); z = 1 + 0.55 * u
    cx = W / 2 + (QR[0] - W / 2) * u * 0.75; cy = H / 2 + (QR[1] - H / 2) * u * 0.75
    cw, ch = W / z, H / z
    cx = min(max(cx, cw / 2), W - cw / 2); cy = min(max(cy, ch / 2), H - ch / 2)
    return PG.resize((W, H), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))

# --- başlık: T2 kapak ---
def title_base():
    B = rl.dark_bg(57, base=(16, 18, 30)).convert('RGBA')
    cv = Image.open(f'{TM}/ref/kapak-t2.jpg').convert('RGB'); cw = 620; cv = cv.resize((cw, int(cv.height * cw / cv.width)), Image.LANCZOS)
    x0, y0 = (W - cw) // 2, 300
    s = Image.new('RGBA', (W, H), (0, 0, 0, 0)); s.paste((0, 0, 0, 210), (x0 + 10, y0 + 24, x0 + cw + 10, y0 + cv.height + 24))
    B = Image.alpha_composite(B, s.filter(ImageFilter.GaussianBlur(26))); B.paste(cv, (x0, y0))
    return B.convert('RGB')
TB = title_base()

def title_frame(t):
    z = 1 + 0.035 * ease(t / (END0 - TITLE0)); cw, ch = W / z, H / z
    return TB.resize((W, H), Image.BICUBIC, box=(W / 2 - cw / 2, H / 2 - ch / 2 + 20 * (z - 1), W / 2 + cw / 2, H / 2 + ch / 2))

def end_img():
    bg, txt = rl.end_card(rl.dark_bg(58))
    im = Image.alpha_composite(bg.convert('RGBA'), txt)
    t2 = text_layer([('Kitap çıkınca haber almak için|istek listesine adınızı yazdırın.', font(ROM, 50, 450), CREAM, 30),
                     ('evrenintaniklari.com', font(CIN, 44, 600), GOLD, 0)], 1570, shadow=0.9)
    return Image.alpha_composite(im, t2).convert('RGB')

def main():
    clips = {n: decode(n, r0, b - a) for n, a, b, r0, _ in SEG}
    labels = {n: label_layer(*lb) for n, _, _, _, lb in SEG}
    caps = [(a + VO, b + VO + 0.3, cap_layer(tx)) for a, b, tx in CAP]
    band = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(band)
    for y in range(1600, H): d.line([(0, y), (W, y)], fill=(6, 5, 4, int(170 * min(1, (y - 1600) / 120))))
    END = end_img(); gok0 = clips['gok'][0]
    n = int(TOTAL * FPS)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', f'{TMP}/v.mp4'], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        if t < SEG[0][1]:
            fr = page_frame(t).convert('RGBA')
            u = ease((t - 4.6) / 1.2)
            if u > 0:
                dy = int(round((1 - u) * (H - PY + 60)))     # telefon girişi (tam piksel; hareket hızlı, titreme görünmez)
                ph_ = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ph_.alpha_composite(PHONE, (0, 0))
                scr = gok0.copy().convert('RGBA'); scr.putalpha(SMASK); ph_.alpha_composite(scr, (PX, PY))
                lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.alpha_composite(ph_.crop((0, 0, W, H - dy)), (0, dy))
                fr = Image.alpha_composite(fr, lay)
        elif t < TITLE0:
            k = max(j for j, s_ in enumerate(SEG) if s_[1] <= t)
            nm, a, b, _, _ = SEG[k]; fl = clips[nm]
            j = min(len(fl) - 1, int((t - a) * FPS)); sc = fl[j]
            if k > 0 and t - a < 0.3:   # ekranda yumuşak geçiş
                pn = SEG[k - 1][0]; pf = clips[pn]; pj = min(len(pf) - 1, int((t - SEG[k - 1][1]) * FPS + (SEG[k-1][2]-SEG[k-1][1]) * FPS))
                pj = min(len(pf) - 1, int((a - SEG[k - 1][1]) * FPS) - 1)
                sc = Image.blend(pf[pj], sc, (t - a) / 0.3)
            fr = blur_bg(sc).convert('RGBA')
            fr = Image.alpha_composite(fr, PHONE)
            s2 = sc.convert('RGBA'); s2.putalpha(SMASK); fr.alpha_composite(s2, (PX, PY))
            la = labels[nm]; al = min(1, (t - a) / 0.4, (b - t) / 0.3) if k == len(SEG) - 1 else min(1, (t - a) / 0.4)
            fr = Image.alpha_composite(fr, rl.fade(la, al))
            if t > TITLE0 - 0.5: fr = Image.blend(fr.convert('RGB'), title_frame(0), (t - (TITLE0 - 0.5)) / 0.5).convert('RGBA')
        elif t < END0:
            fr = title_frame(t - TITLE0).convert('RGBA')
            if t > END0 - 0.6: fr = Image.blend(fr.convert('RGB'), END, (t - (END0 - 0.6)) / 0.6).convert('RGBA')
        else:
            fr = END.convert('RGBA')
            if t > TOTAL - 0.9: fr = Image.blend(fr.convert('RGB'), Image.new('RGB', (W, H)), (t - (TOTAL - 0.9)) / 0.9).convert('RGBA')
        act = [c for c in caps if c[0] <= t <= c[1]]
        if act and t < END0:
            fr = Image.alpha_composite(fr, band)
            for a, b, L in act: fr = Image.alpha_composite(fr, rl.fade(L, min(1, (t - a) / 0.2, (b - t) / 0.2)))
        p.stdin.write(fr.convert('RGB').tobytes())
    p.stdin.close(); p.wait()
    rl.music(TOTAL, [('D', 2), ('F', 1), ('E', 1), ('D', 2), (None, 1), ('A', 2), ('G', 1), ('F', 1), ('E', 2), (None, 1),
                     ('D', 2), ('C0', 1), ('D', 3)], f'{TMP}/mus.wav', seed=57, gain=0.12)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{TMP}/v.mp4', '-i', f'{TM}/veo1/kapi-tts.wav', '-i', f'{TMP}/mus.wav',
                    '-filter_complex',
                    f'[1:a]adelay={int(VO*1000)}|{int(VO*1000)},aresample=48000,pan=stereo|c0=c0|c1=c0,deesser=i=0.4,volume=1.25[vo];'
                    f'[2:a]aresample=48000,pan=stereo|c0=c0|c1=c0,volume=0.22[m];'
                    f'[vo][m]amix=inputs=2:duration=longest:normalize=0,atrim=duration={TOTAL},afade=t=out:st={TOTAL-1.2}:d=1.2,'
                    f'alimiter=limit=0.80:level=0[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', OUT], check=True)

if __name__ == '__main__':
    main()
