"""Viral deneme serisi (18 Ara): ilk saniyede yazılı kanca, 3 sn içinde hareket, kalın büyük altyazı.
V1 "POV: kervan" (~15 sn), V2 "Hangi yolcusun?" karakter testi (~45 sn), V3 "Kulaklığını tak" ses yolculuğu (~44 sn).
Görüntüler yalnız bu seri için Flow'da üretilen klipler (tanitim-medya viral1/t00–t13), ses AI Studio (veo1/vir*-tts.wav,
duraklar kısaltılmış: /tmp/vir/vo*.wav). Kullanım: python3 v_viral.py <tanitim-medya> <1|2|3> <çıktı.mp4>
"""
import sys, os, subprocess, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rl
from rl import W, H, font, ROM, ITA, CIN, CREAM, GOLD, text_layer

TM, WHICH, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TMP = f'/tmp/viral{WHICH}'; os.makedirs(TMP, exist_ok=True)
FPS = 30; SR = 48000
INTER = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
YEL = (255, 214, 64)

def ifont(sz): return ImageFont.truetype(INTER, sz)
def up(s): return s.replace('i', 'İ').replace('ı', 'I').upper()
def ease(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)

def bold_layer(lines, y0, sz=82, stroke=7, col=(255, 255, 255), hi=None, gap=1.18):
    """Kalın, konturlu, ortalı satırlar. hi: sarı yazılacak satır indeksleri."""
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L); f = ifont(sz)
    rows = []
    for k, ln in enumerate(lines):
        words, cur = ln.split(), ''
        for w_ in words:
            t = (cur + ' ' + w_).strip()
            if d.textlength(t, font=f) > W - 150 and cur: rows.append((cur, k)); cur = w_
            else: cur = t
        rows.append((cur, k))
    y = y0
    for t, k in rows:
        tw = d.textlength(t, font=f)
        d.text(((W - tw) / 2, y), t, font=f, fill=(YEL if hi and k in hi else col) + (255,), stroke_width=stroke, stroke_fill=(0, 0, 0, 255))
        y += int(sz * gap)
    a = L.split()[3].filter(ImageFilter.GaussianBlur(10))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: int(v * 0.55)))
    return Image.alpha_composite(sh, L)

# ---------------- klipler ----------------
def probe(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p],
                                capture_output=True, text=True).stdout)

def vclip(name, d, ss=0.0, size=(W, H), pp=False):
    p = f'{TM}/viral1/{name}.mp4'; src = (probe(p) - ss - 0.05) * (2 if pp else 1)
    f = max(1.0, (d + 0.4) / src)
    pre = (f'trim=start={ss},setpts=PTS-STARTPTS,split[x][y];[y]reverse[r];[x][r]concat=n=2:v=1:a=0,') if pp else ''
    vf = pre + f'setpts={f:.4f}*PTS,' + ('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,' if f > 1.05 else 'fps=30,') + \
         f'scale={size[0]}:{size[1]}:flags=lanczos'
    inp = ['-i', p] if pp else ['-ss', f'{ss}', '-i', p]
    pr = subprocess.Popen(['ffmpeg', '-v', 'error'] + inp + ['-an', '-filter_complex' if pp else '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                          stdout=subprocess.PIPE)
    n = size[0] * size[1] * 3; last = None
    while True:
        b = pr.stdout.read(n)
        if len(b) < n: break
        last = Image.frombytes('RGB', size, b); yield last
    while True: yield last

def kb(fr, u, z0=1.0, z1=1.07, cx=0.5, cy=0.5):
    """Yumuşak yakınlaşma (titremesiz: float kutu)."""
    z = max(1.0, z0 + (z1 - z0) * min(1.15, max(0, u)))
    if abs(z - 1) < 1e-4: return fr
    bw, bh = W / z, H / z; x0 = (W - bw) * cx; y0 = (H - bh) * cy
    return fr.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + bw, y0 + bh))

# ---------------- ses ----------------
def dec(path, af=None, ss=None, t=None, ch=2):
    cmd = ['ffmpeg', '-v', 'error']
    if ss is not None: cmd += ['-ss', f'{ss}']
    if t is not None: cmd += ['-t', f'{t}']
    cmd += ['-i', path]
    if af: cmd += ['-af', af]
    cmd += ['-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
    return a.reshape(-1, ch)

def env(x, n=4800):
    e = np.abs(x).max(axis=1); k = np.ones(n) / n
    return np.convolve(e, k, mode='same')

def put(buf, x, t):
    i = int(t * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i]

def fades(x, a=0.25, b=0.35):
    n = len(x); fa, fb = int(a * SR), int(b * SR); g = np.ones(n, np.float32)
    g[:fa] = np.linspace(0, 1, fa); g[-fb:] = np.minimum(g[-fb:], np.linspace(1, 0, fb)); return x * g[:, None]

def ambient(name, d, ss=0.0, target=-28.0):
    p = f'{TM}/viral1/{name}.mp4'; src = probe(p) - ss - 0.05
    f = max(1.0, (d + 0.4) / src); tempo = max(0.5, 1 / f)
    x = dec(p, af=f'atempo={tempo:.4f},highpass=f=70,afftdn=nf=-28,lowpass=f=7000', ss=ss)
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9; g = min(10 ** (18 / 20), 10 ** (target / 20) / rms)
    x = x * g; n = int((d + 0.5) * SR)
    if len(x) < n: x = np.concatenate([x, np.zeros((n - len(x), 2), np.float32)])
    return fades(x[:n], 0.2, 0.45)

def write_wav(path, x):
    x = np.clip(x, -1, 1); b = (x * 32767).astype('<i2').tobytes()
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b)

def mux(vpath, wav, total):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vpath, '-i', wav, '-filter_complex',
                    f'[1:a]atrim=duration={total},afade=t=out:st={total-0.6}:d=0.6,alimiter=limit=0.78:level=0[a]',
                    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', OUT], check=True)

# ---------------- altyazı ----------------
def cap_groups(chunks, maxw=3):
    """chunks: (zamandizini başlangıç, süre, metin) -> (a, b, metin) 2-3 kelimelik parçalar, harf sayısıyla bölünmüş."""
    out = []
    for t0, d, txt in chunks:
        ws = txt.split(); gs = []
        while ws:
            k = maxw if len(ws) > maxw + 1 or len(ws) == maxw else len(ws)
            k = min(k, len(ws)); gs.append(' '.join(ws[:k])); ws = ws[k:]
        tot = sum(len(g) for g in gs); a = t0
        for g in gs:
            b = a + d * len(g) / tot; out.append((a, b + 0.05, g)); a = b
    return out

# ---------------- ortak çizici ----------------
def render(SEG, caps_spec, overlays, total, XF, path, cap_y=1180, cap_sz=84):
    """SEG: (tür, kaynak, a, b, seçenek) tür: vid/grid/black/end/img. overlays(t, fr, k) -> fr."""
    gens, cur, last = {}, {}, {}
    caps = [(a, b, bold_layer([g], cap_y, sz=cap_sz)) for a, b, g in caps_spec]
    def frame(k, t):
        kind, src, a, b, op = SEG[k]; u = (t - a) / (b - a); op = op or {}
        if kind == 'vid':
            if k not in gens: gens[k] = vclip(src, b - a + XF, op.get('ss', 0), pp=op.get('pp', False))
            fi = int(round((t - a) * FPS))
            while cur.get(k, -1) < fi: last[k] = next(gens[k]); cur[k] = cur.get(k, -1) + 1
            fr = kb(last[k], u, *op.get('kb', (1.0, 1.07, 0.5, 0.5)))
            if op.get('dim'):
                dm = op['dim'](t - a); fr = Image.blend(fr, Image.new('RGB', (W, H)), dm)
        elif kind == 'grid':
            if k not in gens: gens[k] = [vclip(s, b - a + XF, 1.5 if s == 't07' else 0.3, (W // 2, H // 2)) for s in src]; last[k] = [None] * 4
            fi = int(round((t - a) * FPS))
            while cur.get(k, -1) < fi:
                last[k] = [next(g) for g in gens[k]]; cur[k] = cur.get(k, -1) + 1
            fr = Image.new('RGB', (W, H))
            for j, im in enumerate(last[k]): fr.paste(im, ((j % 2) * W // 2, (j // 2) * H // 2))
            d_ = ImageDraw.Draw(fr); d_.line([(W // 2, 0), (W // 2, H)], fill=(0, 0, 0), width=8); d_.line([(0, H // 2), (W, H // 2)], fill=(0, 0, 0), width=8)
        elif kind == 'black': fr = Image.new('RGB', (W, H))
        else: fr = src
        return overlays(t, fr.convert('RGBA'), k)
    n = int(total * FPS)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', path], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS; k = max(j for j, s in enumerate(SEG) if s[2] <= t)
        fr = frame(k, t)
        if k > 0 and t - SEG[k][2] < XF:
            fr = Image.blend(frame(k - 1, t).convert('RGB'), fr.convert('RGB'), ease((t - SEG[k][2]) / XF)).convert('RGBA')
        for a, b, L in caps:
            if a <= t <= b: fr = Image.alpha_composite(fr, L)
        p.stdin.write(fr.convert('RGB').tobytes())
    p.stdin.close(); p.wait()

def cover_thumb(w=300):
    c = Image.open('/tmp/r/kapak300-1.png').convert('RGB'); return c.resize((w, int(c.height * w / c.width)), Image.LANCZOS)

def end_img(lines):
    bg, txt = rl.end_card(rl.dark_bg(71))
    im = Image.alpha_composite(bg.convert('RGBA'), txt)
    return Image.alpha_composite(im, bold_layer(lines, 1560, sz=62, stroke=5, hi={1})).convert('RGB')

# ======================= V1: POV kervan =======================
def v1():
    TEMPO = 1.04; VO = f'/tmp/vir/vo1.wav'; total = 15.4; XF = 0.18
    vo = dec(VO, af=f'atempo={TEMPO},deesser=i=0.4', ch=1)
    def cut(a, b): return vo[int(a / TEMPO * SR):int(b / TEMPO * SR)]
    A = cut(0.0, 11.62); B = cut(25.66, 29.45)
    tA, tB = 0.12, 11.55
    SEG = [('vid', 't09', 0.0, 3.1, {'kb': (1.0, 1.10, 0.5, 0.6)}),
           ('vid', 't11', 3.1, 6.3, {'kb': (1.04, 1.12, 0.5, 0.55)}),
           ('vid', 't10', 6.3, 8.9, {'kb': (1.0, 1.08, 0.5, 0.5)}),
           ('vid', 't13', 8.9, 11.4, {'kb': (1.08, 1.0, 0.5, 0.4)}),
           ('vid', 't12', 11.4, total, {'kb': (1.0, 1.06, 0.5, 0.5)})]
    s = lambda x: x / TEMPO
    chunks = [(tA + s(3.45), s(4.74 - 3.45), 'Heybende altın yok.'), (tA + s(5.19), s(6.18 - 5.19), 'Bir cümle var.'),
              (tA + s(6.57), s(8.86 - 6.57), 'Onu duyduğun gibi teslim etmezsen,'),
              (tA + s(9.32), s(11.55 - 9.32), 'yüzyıllarca yanlış söylenecek.')]
    caps = cap_groups(chunks)
    HOOK = [bold_layer(['POV:'], 470, sz=96, hi={0}), bold_layer([up('1300 yıl önce'), up('bir kervandasın')], 600, sz=96)]
    thumb = cover_thumb(330)
    END = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle(((W - 330) // 2 + 10, 450, (W + 330) // 2 + 10, 450 + thumb.height + 12), fill=(0, 0, 0, 190))
    END = Image.alpha_composite(END, sh.filter(ImageFilter.GaussianBlur(14))); END.paste(thumb, ((W - 330) // 2, 440))
    TT = text_layer([('SİZ EVRENİN TANIKLARI', font(CIN, 66, 700), GOLD, 4), ('Susarsınız Söze', font(ITA, 64, 500), CREAM, 0)],
                    440 + thumb.height + 50, shadow=1.0)
    CTA = bold_layer(['Kitaptaki karekodu okut,', 'kervana katıl', 'evrenintaniklari.com'], 1320, sz=58, stroke=5, hi={2})
    shade = Image.new('RGBA', (W, H), (0, 0, 0, 150))
    def ov(t, fr, k):
        if t < 3.1:
            for L in HOOK: fr = Image.alpha_composite(fr, L)
        if k == 4:
            e = ease((t - 11.6) / 0.5)
            fr = Image.alpha_composite(fr, rl.fade(shade, e)); fr = Image.alpha_composite(fr, rl.fade(END, e))
            fr = Image.alpha_composite(fr, rl.fade(TT, ease((t - 11.8) / 0.5)))
            fr = Image.alpha_composite(fr, rl.fade(CTA, ease((t - 12.9) / 0.4)))
        return fr
    render(SEG, caps, ov, total, XF, f'{TMP}/v.mp4')
    buf = np.zeros((int((total + 1) * SR), 2), np.float32)
    for kind, src, a, b, op in SEG: put(buf, ambient(src, b - a + XF, target=-30), max(0, a - XF))
    voc = np.zeros(len(buf), np.float32); put(voc[:, None], A[:, :1] if A.ndim > 1 else A[:, None], tA); put(voc[:, None], B, tB)
    duck = 1 - 0.55 * np.clip(env(voc[:, None]) * 8, 0, 1)
    rl.music(total + 1, [('D', 2), ('A', 2), ('F', 2), ('E', 2), ('D', 3), (None, 1), ('C0', 2), ('D', 4)], f'{TMP}/mus.wav', seed=81, gain=0.10)
    mus = dec(f'{TMP}/mus.wav'); m = np.zeros_like(buf); m[:min(len(m), len(mus))] = mus[:len(m)]
    mix = buf * duck[:, None] + m * 0.55 + np.repeat(voc[:, None], 2, 1) * 1.15
    write_wav(f'{TMP}/a.wav', mix); mux(f'{TMP}/v.mp4', f'{TMP}/a.wav', total)

# ======================= V2: karakter testi (18 Ara düzeltmesi) =======================
# İlk sürüm reddedildi (Kutlug'u Ahmet'e yazmıştı; tabirci bu kervanda değil). Kişiler roman-v9'dan doğrulandı:
# Bekir: Türk azatlı Abdullah'ın (annesinin dilinde Kutlug) oğlu, Süryanice parşömen; Ahmet: babası divan kayıtlarının adamı,
# muhafızlar arasında "sözü geçmiyordu"; Vehb: Ahmet'in kölesi, "Hep konuşuluyor efendim", azat sözüne "Aman efendim, ne azatlığı, istemem";
# İnal Reis: muhafız, tası "İstemez." diye geri çevirir. Ses: veo1/vir2b-tts.wav (kesik, 0-37.8 sn) + vir2c-tts.wav (son kısım).
def v2():
    total = 54.0; XF = 0.22
    vb = dec('/tmp/vir/vo2b.wav', af='deesser=i=0.4', ch=1)[:, 0]
    vc = dec('/tmp/vir/vo2c.wav', af='deesser=i=0.4', ch=1)[:, 0]
    cut = lambda v, a, b: v[int(a * SR):int(b * SR)]
    PL = [(vb, (0.0, 2.75), 0.25), (vb, (2.90, 12.95), 3.4), (vb, (13.25, 20.95), 13.9), (vb, (21.25, 32.0), 22.1),
          (vb, (32.35, 37.85), 33.3), (vc, (0.0, 4.85), 38.9), (vc, (5.15, 9.25), 44.3), (vc, (9.5, 11.73), 48.9)]
    G = ['t05', 't14', 't15', 't07']
    SEG = [('grid', G, 0.0, 3.3, None),
           ('vid', 't05', 3.3, 13.7, {'pp': True, 'kb': (1.0, 1.08, 0.5, 0.4)}),
           ('vid', 't14', 13.7, 21.8, {'pp': True, 'kb': (1.0, 1.07, 0.4, 0.35)}),
           ('vid', 't15', 21.8, 33.0, {'pp': True, 'kb': (1.0, 1.08, 0.5, 0.35)}),
           ('vid', 't07', 33.0, 44.0, {'ss': 1.5, 'pp': True, 'kb': (1.0, 1.08, 0.4, 0.35)}),
           ('grid', G, 44.0, 48.6, None),
           ('end', end_img(['Dördüyle aynı yolda yürüyün:', 'evrenintaniklari.com']), 48.6, total, None)]
    chunks = [(4.84 + .5, 1.37, 'Türk bir azatlının oğlu;'), (6.66 + .5, 2.33, 'annesi babasına hâlâ Kutlug der.'),
              (9.49 + .5, 3.31, 'Heybesinde çözemediği Süryanice bir parşömen taşır.'),
              (15.01 + .65, 1.75, 'Babası Şam’da divanda görevli.'), (17.28 + .65, 1.29, 'Pazarlıkta sözü geçer,'),
              (19.09 + .65, 1.76, 'muhafızların arasında geçmez.'),
              (23.10 + .85, 1.11, 'Ahmet’in kölesi.'), (24.70 + .85, 2.55, 'Kervanın bütün haberlerini ilk o duyar.'),
              (27.77 + .85, 1.35, 'Azat sözü verilince:'), (29.55 + .85, 1.51, '“Aman efendim, istemem.”'),
              (35.47 + .95, 2.27, 'Kervanın Türk muhafızı.'), (38.9, 3.51, 'Uzatılan tası tek kelimeyle geri çevirir:'),
              (38.9 + 3.97, 0.78, '“İstemez.”')]
    caps = cap_groups(chunks)
    HOOK = bold_layer([up('Bu kervanda'), up('hangi yolcusun?')], 760, sz=104, hi={1})
    ASK = bold_layer([up('Numaranı'), up('yorumlara yaz')], 790, sz=100, hi={1})
    NUMS = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(NUMS)
    for j in range(4):
        x, y = (j % 2) * W // 2 + 40, (j // 2) * H // 2 + 40
        d.ellipse((x, y, x + 120, y + 120), fill=YEL + (255,), outline=(0, 0, 0, 255), width=6)
        f = ifont(84); s_ = str(j + 1); tw = d.textlength(s_, font=f); d.text((x + 60 - tw / 2, y + 10), s_, font=f, fill=(0, 0, 0, 255))
    NAMES = [('1', 'BEKİR', 'Şam’dan Medine’ye giden genç'), ('2', 'AHMET', 'Bekir’in yol arkadaşı'),
             ('3', 'VEHB', 'Ahmet’le Medine yolunda'), ('4', 'İNAL REİS', 'Kervanın muhafızı')]
    TAGS = []
    for nm, name, sub in NAMES:
        L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        d.ellipse((70, 330, 250, 510), fill=YEL + (255,), outline=(0, 0, 0, 255), width=8)
        f = ifont(126); tw = d.textlength(nm, font=f); d.text((160 - tw / 2, 345), nm, font=f, fill=(0, 0, 0, 255))
        d.text((280, 352), name, font=ifont(92), fill=(255, 255, 255, 255), stroke_width=7, stroke_fill=(0, 0, 0, 255))
        d.text((284, 470), sub, font=ifont(44), fill=(235, 235, 235, 255), stroke_width=4, stroke_fill=(0, 0, 0, 255))
        TAGS.append(L)
    def ov(t, fr, k):
        if k in (0, 5): fr = Image.alpha_composite(fr, NUMS)
        if k == 0: fr = Image.alpha_composite(fr, HOOK)
        if k == 5: fr = Image.alpha_composite(fr, rl.fade(ASK, ease((t - 44.2) / 0.3)))
        if 1 <= k <= 4:
            a = SEG[k][2]; fr = Image.alpha_composite(fr, rl.fade(TAGS[k - 1], ease((t - a - 0.15) / 0.25)))
        return fr
    render(SEG, caps, ov, total, XF, f'{TMP}/v.mp4', cap_y=1230, cap_sz=80)
    buf = np.zeros((int((total + 1) * SR), 2), np.float32)
    for kind, src, a, b, op in SEG:
        if kind == 'vid': put(buf, ambient(src, b - a + XF, (op or {}).get('ss', 0), target=-30), max(0, a - XF))
    voc = np.zeros(len(buf), np.float32)
    for v, (x0, x1), t0 in PL: put(voc[:, None], cut(v, x0, x1)[:, None], t0)
    duck = 1 - 0.6 * np.clip(env(voc[:, None]) * 8, 0, 1)
    rl.music(total + 1, [('D', 2), ('F', 1), ('A', 2), ('G', 1), ('F', 2), ('E', 2), (None, 1), ('D', 2), ('E', 1), ('F', 2), ('G', 1),
                         ('A', 3), (None, 1), ('Bb', 1), ('A', 2), ('G', 1), ('F', 2), ('E', 1), ('D', 4)], f'{TMP}/mus.wav', seed=82, gain=0.10)
    mus = dec(f'{TMP}/mus.wav'); m = np.zeros_like(buf); m[:min(len(m), len(mus))] = mus[:len(m)]
    mix = buf * duck[:, None] + m * 0.6 + np.repeat(voc[:, None], 2, 1) * 1.15
    write_wav(f'{TMP}/a.wav', mix); mux(f'{TMP}/v.mp4', f'{TMP}/a.wav', total)

# ======================= V3: kulaklığını tak =======================
def v3():
    VO = '/tmp/vir/vo3.wav'; total = 44.5; XF = 0.5
    vo = dec(VO, af='deesser=i=0.4', ch=1)[:, 0]
    def cut(a, b): return vo[int(a * SR):int(b * SR)]
    PL = [((0.0, 1.22), 0.3), ((1.78, 2.78), 1.75), ((3.84, 4.64), 5.0), ((5.68, 7.25), 6.2), ((8.32, 9.62), 10.25),
          ((10.64, 12.33), 15.25), ((13.29, 15.50), 20.25), ((16.48, 18.30), 25.25), ((19.30, 22.28), 30.3),
          ((23.21, 26.70), 34.0), ((27.60, 32.10), 38.4)]
    SEG = [('vid', 't04', 0.0, 3.0, {'kb': (1.12, 1.18, 0.5, 0.3), 'dim': lambda x: 0.45 + 0.55 * ease((x - 1.6) / 1.4)}),
           ('black', None, 3.0, 4.7, None),
           ('vid', 't03', 4.7, 9.7, {'kb': (1.12, 1.0, 0.5, 0.5)}),
           ('vid', 't02', 9.7, 14.7, {'kb': (1.0, 1.06, 0.5, 0.45)}),
           ('vid', 't01', 14.7, 19.7, {'kb': (1.0, 1.06, 0.45, 0.5)}),
           ('vid', 't03', 19.7, 24.7, {'ss': 1.2, 'kb': (1.0, 1.10, 0.5, 0.3)}),
           ('vid', 't00', 24.7, 29.7, {'kb': (1.0, 1.07, 0.3, 0.6)}),
           ('vid', 't04', 29.7, 37.8, {'kb': (1.0, 1.10, 0.35, 0.55)}),
           ('end', end_img(['Kitaptaki karekodu okutun,', 'evrenintaniklari.com']), 37.8, total, None)]
    o = lambda i, a: PL[i][1] + (a - PL[i][0][0])
    chunks = [(o(2, 3.88), 0.72, 'Şam’dasın.'), (o(3, 5.72), 1.5, 'Bin üç yüz yıl önce.'), (o(4, 8.36), 1.21, 'Bakırcının çekici.'),
              (o(5, 10.68), 1.62, 'Baharatçının terazisi.'), (o(6, 13.33), 2.15, 'Avluda havalanan güvercinler.'),
              (o(7, 16.51), 1.75, 'Kervansarayda çöken develer.'), (o(8, 19.34), 2.9, 'Bu sesler bir romanın sayfalarından geliyor.'),
              (o(9, 23.25), 1.5, 'Kitaptaki karekodu okut,'), (o(9, 25.38), 1.3, 'sahnenin içinde dinle.')]
    caps = cap_groups(chunks)
    HOOK = bold_layer([up('Kulaklığını tak')], 760, sz=112, hi={0})
    HOOK2 = bold_layer(['ve gözlerini kapat'], 1050, sz=70)
    def ov(t, fr, k):
        if t < 3.6:
            a = 1 if t < 2.8 else 1 - ease((t - 2.8) / 0.8)
            fr = Image.alpha_composite(fr, rl.fade(HOOK, a))
            if t > 1.6: fr = Image.alpha_composite(fr, rl.fade(HOOK2, min(a, ease((t - 1.6) / 0.3))))
        return fr
    render(SEG, caps, ov, total, XF, f'{TMP}/v.mp4', cap_y=1240, cap_sz=76)
    buf = np.zeros((int((total + 1) * SR), 2), np.float32)
    for kind, src, a, b, op in SEG:
        if kind == 'vid':
            tg = -36 if a < 3 else (-22 if src in ('t02', 't01', 't03', 't00') else -27)
            put(buf, ambient(src, b - a + XF, (op or {}).get('ss', 0), target=tg), max(0, a - XF))
    voc = np.zeros(len(buf), np.float32)
    for (x0, x1), t0 in PL: put(voc[:, None], cut(x0, x1)[:, None], t0)
    duck = 1 - 0.35 * np.clip(env(voc[:, None]) * 8, 0, 1)
    mix = buf * duck[:, None] * 1.1 + np.repeat(voc[:, None], 2, 1) * 1.3
    write_wav(f'{TMP}/a.wav', mix); mux(f'{TMP}/v.mp4', f'{TMP}/a.wav', total)

if __name__ == '__main__':
    {'1': v1, '2': v2, '3': v3}[WHICH]()
