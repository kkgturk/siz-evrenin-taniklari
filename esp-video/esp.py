"""Esprili seri ortak çatı: 'bugünün teknolojisi 7. yüzyılda' (navigasyon, hava durumu, güvenlik kamerası...).
Bir bölüm: SC listesi [(gorsel, sure, hareket, ozel_dict)], intro/outro metinleri, overlay(fr, k, lt, t, sc) fonksiyonu.
"""
import sys, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
import rl
from rl import W, H, FPS, font, ROM, ITA, CIN, CREAM, GOLD, text_layer, fade, ramp

SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
SANSB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MONOB = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def sf(size, bold=True): return ImageFont.truetype(SANSB if bold else SANS, size)
def mf(size): return ImageFont.truetype(MONOB, size)
WHITE = (250, 250, 246)

def load(path, k=1.2):
    return Image.open(path).convert('RGB').resize((int(W * k), int(H * k)), Image.LANCZOS)

def cam(base, t, dur, mv, shake=0.0):
    z0, z1, x0, x1, y0, y1 = mv; u = min(1, t / dur); e = u * u * (3 - 2 * u)
    z = z0 + (z1 - z0) * e; bw, bh = base.size
    cw, ch = bw / 1.2 / z, bh / 1.2 / z
    sx = shake * (4 * np.sin(t * 2.3) + 2 * np.sin(t * 5.1)); sy = shake * (3 * np.sin(t * 1.7 + 1) + 2 * np.sin(t * 4.3))
    cx = (bw - cw) * (x0 + (x1 - x0) * e) + sx; cy = (bh - ch) * (y0 + (y1 - y0) * e) + sy
    cx = min(max(cx, 0), bw - cw); cy = min(max(cy, 0), bh - ch)
    return base.resize((W, H), Image.BILINEAR, box=(cx, cy, cx + cw, cy + ch))

def caption(txt, y=1380, size=68):
    return text_layer([(txt, font(ROM, size, 600), WHITE, 0)], y, shadow=1.0, center_y=True)

def rrect(d, box, r, fill, outline=None, width=0):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)

class Episode:
    def __init__(self, src, sc, intro, outro, overlay, intro_dur=2.6, outro_dur=3.4, end_dur=4.6, tail=None, tail_dur=0):
        self.src, self.sc, self.overlay = src, sc, overlay
        self.bases = [load(f'{src}/{s[0]}') for s in sc]
        self.caps = [[(t0, caption(tx)) for t0, tx in s[3].get('cap', [])] for s in sc]
        self.INTRO, self.OUTRO, self.END = intro_dur, outro_dur, end_dur
        self.tail, self.TAIL = tail, tail_dur
        self.T_SC = sum(s[1] for s in sc)
        self.TOTAL = self.INTRO + self.T_SC + self.TAIL + self.OUTRO + self.END
        self.dark = rl.dark_bg(7)
        I1, I2, I3 = intro; O1, O2, O3 = outro
        self.intro_txt = text_layer([(I1, font(CIN, 66, 700), GOLD, 10), (I2, font(CIN, 66, 700), GOLD, 40),
                                     (I3, font(ITA, 56, 450), CREAM, 0)], H // 2, center_y=True)
        self.out_txt = text_layer([(O1, font(ROM, 72, 600), CREAM, 24), (O2, font(ROM, 72, 600), GOLD, 60),
                                   (O3, font(ITA, 50, 450), CREAM, 0)], H // 2, center_y=True)
        self.end_bg, et = rl.end_card(self.dark)
        et2 = text_layer([('evrenintaniklari.com', font(ROM, 52, 600), GOLD, 16),
                          ('İstek listesine adınızı yazdırın.', font(ITA, 44, 450), CREAM, 0)], 1660)
        self.end_txt = Image.alpha_composite(et, et2)
        self.starts = []; acc = self.INTRO
        for s in sc: self.starts.append(acc); acc += s[1]

    def frame(self, t):
        if t < self.INTRO:
            return Image.alpha_composite(self.dark.convert('RGBA'), fade(self.intro_txt, ramp(t, 0.2, 0.6))).convert('RGB')
        t1 = t - self.INTRO
        if t1 < self.T_SC:
            acc = 0
            for k, s in enumerate(self.sc):
                if t1 < acc + s[1]: break
                acc += s[1]
            lt = t1 - acc; dur = s[1]
            fr = cam(self.bases[k], lt, dur, s[2], s[3].get('shake', 0))
            if lt < 0.25 and k > 0:
                fr = Image.blend(fr, Image.new('RGB', (W, H), (255, 255, 255)), (1 - lt / 0.25) * s[3].get('flash', 1))
            fr = self.overlay(fr, k, lt, t, s)
            fr = fr.convert('RGBA')
            caps = self.caps[k]
            for j, (t0, L) in enumerate(caps):
                t_end = caps[j + 1][0] - 0.15 if j + 1 < len(caps) else dur - 0.2
                if t0 <= lt < t_end:
                    fr = Image.alpha_composite(fr, fade(L, ramp(lt, t0, 0.25) * min(1, (t_end - lt) / 0.2)))
            return fr.convert('RGB')
        t2 = t1 - self.T_SC
        if t2 < self.TAIL: return self.tail(t2)
        t3 = t2 - self.TAIL
        if t3 < self.OUTRO:
            return Image.alpha_composite(self.dark.convert('RGBA'), fade(self.out_txt, ramp(t3, 0.1, 0.5))).convert('RGB')
        return rl.end_frame(self.end_bg, self.end_txt, t3 - self.OUTRO, self.END)

    def audio(self, path, mel, events=(), seed=11, bed=None):
        rl.music(self.TOTAL, mel, '/tmp/esp-mus.wav', seed=seed, gain=0.16)
        SR = 44100
        with wave.open('/tmp/esp-mus.wav') as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32767
        N = len(a); ta = np.arange(N) / SR
        if bed is not None: a = a + bed(ta)
        for t0, kind in events:
            n0 = int(t0 * SR)
            if kind == 'ding':
                tt = np.arange(int(.6 * SR)) / SR
                s_ = (np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 7) + .6 * np.sin(2 * np.pi * 1980 * tt) * np.exp(-tt * 9) * (tt > .12)) * .22
            elif kind == 'beep':
                tt = np.arange(int(.18 * SR)) / SR; s_ = np.sin(2 * np.pi * 880 * tt) * .18 * (tt < .15)
            elif kind == 'whoosh':
                tt = np.arange(int(.5 * SR)) / SR
                s_ = np.random.default_rng(int(t0 * 7)).normal(0, 1, len(tt)); s_ = np.convolve(s_, np.ones(30) / 30, 'same') * np.sin(np.pi * tt / .5) * .25
            elif kind == 'static':
                tt = np.arange(int(1.2 * SR)) / SR; s_ = np.random.default_rng(5).normal(0, 1, len(tt)) * .1
            else: continue
            m = max(0, min(len(s_), N - n0)); a[n0:n0 + m] += s_[:m]
        a /= np.abs(a).max() * 1.1
        with wave.open(path, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())

    def run(self, out, mel, events=(), bed=None, stills=False):
        print('toplam', self.TOTAL)
        if stills:
            ts = [1.5] + [st + s[1] * .7 for st, s in zip(self.starts, self.sc)] + [self.INTRO + self.T_SC + self.TAIL + 1.5, self.TOTAL - 2]
            rl.stills(self.frame, ts, '/tmp/esp-stills.jpg')
        else:
            self.audio('/tmp/esp-audio.wav', mel, events, bed=bed); rl.encode(out, self.TOTAL, self.frame, '/tmp/esp-audio.wav')
