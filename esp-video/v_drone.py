"""Reels 40 · Yedinci yüzyıla drone uçurduk (esprili, ~42 sn).
Görseller: tanitim-medya dalı drone/dr-1..6 (Gemini, gerçekçi). HUD ve yazılar kodla.
Kullanım: python3 v_drone.py <drone_klasoru> <cikti.mp4> [--stills]
"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
import rl
from rl import W, H, FPS, font, ROM, ITA, CIN, CREAM, GOLD, text_layer, fade, ramp

SRC, OUT = sys.argv[1], sys.argv[2]
MONO = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 34)
MONO_S = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 28)
WHITE = (250, 250, 246)

# (dosya, süre, kamera hareketi (z0,z1,x0,x1,y0,y1 oranları), irtifa, yazılar [(t0, metin)])
EPS = {
 '40': dict(sc=[
    ('dr-1-kervan.jpg', 6.0, (1.18, 1.05, .5, .5, .85, .25), 140,
     [(0.4, 'Kervan Şam yolunda.|Kırk deve, tek sıra.'), (3.2, 'Sollamak yasak.')], None),
    ('dr-2-deve.jpg', 5.5, (1.05, 1.22, .5, .5, .45, .4), 6,
     [(0.3, 'Biri bizi fark etti.'), (2.8, 'Deve, dronu|onaylamıyor.')], None),
    ('dr-3-sehir.jpg', 6.0, (1.20, 1.06, .35, .6, .6, .45), 220,
     [(0.4, 'Şam.|İrtifa 220 metre.'), (3.1, 'Henüz kimse|vergi sormadı.')], None),
    ('dr-4-carsi.jpg', 6.0, (1.10, 1.10, .5, .5, .1, .9), 45,
     [(0.4, 'Çarşı.|Herkes pazarlıkta.'), (3.2, 'Bir tente kaçıyor.|Sahibi peşinde.')], None),
    ('dr-5-vaha.jpg', 5.5, (1.15, 1.03, .45, .55, .5, .5), 90,
     [(0.4, 'Vaha.|Hurmalar olgun.'), (2.9, 'Batarya yüzde on iki.|Eve dönsek mi?')], (2.9, 'DÜŞÜK BATARYA')),
    ('dr-6-deve-drone.jpg', 5.0, (1.02, 1.12, .5, .55, .45, .42), 2,
     [(0.5, 'Dönemedik.')], (0, 'YAKIN TEMAS!')),
  ], intro=('YEDİNCİ YÜZYILA', 'DRON UÇURDUK', '(kimseye sormadan)'),
  outro=('Kitapta dron yok.', 'Deve var. Bol bol.', 'Kervanlar, çarşılar, Şam yolu:|Siz Evrenin Tanıkları Susarsınız Söze'),
  date='M.S. 7. YY'),
 '41': dict(sc=[
    ('b1-bozkir.jpg', 6.0, (1.18, 1.04, .5, .5, .3, .7), 160,
     [(0.4, 'Bozkır.|Sabah, at sürüsü, keçe çadırlar.'), (3.2, 'Trafik yoğun.|Hepsi at.')], None),
    ('b2-kartal.jpg', 5.0, (1.04, 1.24, .5, .5, .45, .45), 120,
     [(0.3, 'Hava sahası|kartala aitmiş.'), (2.6, 'Kartal, dronu|tanımıyor.')], (2.4, 'HAVA TEHDİDİ')),
    ('b3-otag.jpg', 6.0, (1.20, 1.06, .4, .6, .6, .4), 80,
     [(0.4, 'Hakanın otağı.|Kurt başlı sancaklar.'), (3.1, 'İzin almadan|uçmak yasakmış.')], None),
    ('b4-kimiz.jpg', 5.5, (1.04, 1.16, .5, .5, .5, .5), 4,
     [(0.3, 'Bir çoban kımız ikram ediyor.'), (2.9, 'Dronlar kımız içmez.|Çoban ısrar ediyor.')], None),
    ('b5-urga.jpg', 5.0, (1.02, 1.14, .5, .5, .4, .45), 3,
     [(0.5, 'Urga.|Bozkırın yakalama aleti.')], (0, 'YAKIN TEMAS!')),
  ], intro=('BOZKIRA', 'DRON UÇURDUK', '(kartala sormadan)'),
  outro=('Kitapta dron yok.', 'At var, kımız var, sancak var.', 'Göktürk bozkırından Şam yoluna:|Siz Evrenin Tanıkları Susarsınız Söze'),
  date='M.S. 7. YY'),
}
EP = EPS[sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith('--') else '40']
SC = EP['sc']
INTRO, LOST, OUTRO, END = 2.6, 1.6, 3.4, 4.6
T_SC = sum(s[1] for s in SC)
TOTAL = INTRO + T_SC + LOST + OUTRO + END

def load(fn):
    im = Image.open(f'{SRC}/{fn}').convert('RGB')
    return im.resize((int(W * 1.25), int(H * 1.25)), Image.LANCZOS)
BASES = [load(s[0]) for s in SC]

def cap(txt):
    return text_layer([(txt, font(ROM, 68, 600), WHITE, 0)], 1380, shadow=1.0, center_y=True)
CAPS = [[(t0, cap(tx)) for t0, tx in s[4]] for s in SC]

def cam(base, t, dur, mv):
    z0, z1, x0, x1, y0, y1 = mv; u = t / dur; e = u * u * (3 - 2 * u)
    z = z0 + (z1 - z0) * e
    # titreme: rüzgârda drone
    sx = 4 * np.sin(t * 2.3) + 2 * np.sin(t * 5.1); sy = 3 * np.sin(t * 1.7 + 1) + 2 * np.sin(t * 4.3)
    cw, ch = W / z * 1.25 / 1.25, H / z
    bw, bh = base.size
    cw, ch = bw / 1.25 / z * 1.0, bh / 1.25 / z
    cx = (bw - cw) * (x0 + (x1 - x0) * e) + sx; cy = (bh - ch) * (y0 + (y1 - y0) * e) + sy
    cx = min(max(cx, 0), bw - cw); cy = min(max(cy, 0), bh - ch)
    return base.resize((W, H), Image.BILINEAR, box=(cx, cy, cx + cw, cy + ch))

def hud(fr, t, alt, batt, rec=True, warn=None):
    d = ImageDraw.Draw(fr)
    L, c = 70, (255, 255, 255)
    for (x, y, dx, dy) in [(60, 150, 1, 1), (W - 60, 150, -1, 1), (60, H - 260, 1, -1), (W - 60, H - 260, -1, -1)]:
        d.line([(x, y), (x + L * dx, y)], fill=c, width=5); d.line([(x, y), (x, y + L * dy)], fill=c, width=5)
    if rec and int(t * 2) % 2 == 0: d.ellipse((90, 186, 122, 218), fill=(230, 40, 40))
    d.text((136, 182), 'REC', font=MONO, fill=c)
    tc = f'00:{int(t)//60:02d}:{int(t)%60:02d}:{int(t*FPS)%FPS:02d}'
    d.text((W - 90 - d.textlength(tc, font=MONO), 182), tc, font=MONO, fill=c)
    d.text((96, H - 330), f'İRT {alt:>4} m', font=MONO_S, fill=c)
    d.text((96, H - 292), 'TARİH  '+EP['date'], font=MONO_S, fill=c)
    bt = f'BATARYA %{batt}'
    bc = (255, 80, 70) if batt < 15 else c
    d.text((W - 96 - d.textlength(bt, font=MONO_S), H - 330), bt, font=MONO_S, fill=bc)
    d.text((W - 96 - d.textlength('GPS: YOK (DAHA İCAT EDİLMEDİ)', font=MONO_S), H - 292),
           'GPS: YOK (DAHA İCAT EDİLMEDİ)', font=MONO_S, fill=c)
    # orta artı
    d.line([(W / 2 - 26, H / 2), (W / 2 + 26, H / 2)], fill=(255, 255, 255), width=3)
    d.line([(W / 2, H / 2 - 26), (W / 2, H / 2 + 26)], fill=(255, 255, 255), width=3)
    if warn:
        tw = d.textlength(warn, font=MONO)
        d.rectangle((W / 2 - tw / 2 - 24, 300, W / 2 + tw / 2 + 24, 360), fill=(200, 30, 30))
        d.text((W / 2 - tw / 2, 308), warn, font=MONO, fill=c)
    return fr

I1, I2, I3 = EP['intro']; O1, O2, O3 = EP['outro']
INTRO_TXT = text_layer([(I1, font(CIN, 66, 700), GOLD, 10),
                        (I2, font(CIN, 66, 700), GOLD, 40),
                        (I3, font(ITA, 56, 450), CREAM, 0)], H // 2, center_y=True)
OUT_TXT = text_layer([(O1, font(ROM, 72, 600), CREAM, 24),
                      (O2, font(ROM, 72, 600), GOLD, 60),
                      (O3, font(ITA, 50, 450), CREAM, 0)],
                     H // 2, center_y=True)
DARK = rl.dark_bg(7)
END_BG, END_TXT = rl.end_card(DARK)
END_TXT2 = text_layer([('evrenintaniklari.com', font(ROM, 52, 600), GOLD, 16),
                       ('İstek listesine adınızı yazdırın.', font(ITA, 44, 450), CREAM, 0)], 1660)
END_TXT = Image.alpha_composite(END_TXT, END_TXT2)
RNG = np.random.default_rng(4)
NOISE = [Image.fromarray(RNG.integers(0, 255, (H // 4, W // 4), np.uint8)).resize((W, H), Image.NEAREST).convert('RGB') for _ in range(6)]
LOST_TXT = text_layer([('SİNYAL KAYBOLDU', font(CIN, 64, 700), WHITE, 0)], H // 2, center_y=True)
# batarya: 87'den 3'e
def batt(t): return max(3, int(87 - (t - INTRO) / T_SC * 84))

def frame(t):
    if t < INTRO:
        fr = DARK.copy().convert('RGBA')
        return Image.alpha_composite(fr, fade(INTRO_TXT, ramp(t, 0.2, 0.6))).convert('RGB')
    t1 = t - INTRO
    if t1 < T_SC:
        acc = 0
        for k, s in enumerate(SC):
            if t1 < acc + s[1]: break
            acc += s[1]
        lt = t1 - acc; fn, dur, mv, alt, _, wn = s
        fr = cam(BASES[k], lt, dur, mv)
        if lt < 0.25 and k > 0:  # kısa beyaz flaş geçiş
            fr = Image.blend(fr, Image.new('RGB', (W, H), (255, 255, 255)), 1 - lt / 0.25)
        warn = wn[1] if wn and lt > wn[0] else None
        last = k == len(SC) - 1
        a = alt if not last else max(0, int(alt - lt))
        fr = hud(fr, t, a, batt(t), warn=warn)
        if last and lt > dur - 1.8:  # deve ısırınca sarsıntı + parazit
            fr = Image.blend(fr, NOISE[int(t * 30) % 6], min(1, (lt - (dur - 1.8)) / 1.8) * 0.8)
        fr = fr.convert('RGBA')
        caps = CAPS[k]
        for j, (t0, L) in enumerate(caps):
            t_end = caps[j + 1][0] - 0.15 if j + 1 < len(caps) else dur - 0.2
            if t0 <= lt < t_end:
                fr = Image.alpha_composite(fr, fade(L, ramp(lt, t0, 0.25) * min(1, (t_end - lt) / 0.2)))
        return fr.convert('RGB')
    t2 = t1 - T_SC
    if t2 < LOST:
        fr = NOISE[int(t * 30) % 6].copy()
        fr = Image.blend(fr, Image.new('RGB', (W, H), (20, 40, 110)), min(1, t2 / 0.5) * 0.85).convert('RGBA')
        return Image.alpha_composite(fr, LOST_TXT).convert('RGB')
    t3 = t2 - LOST
    if t3 < OUTRO:
        fr = DARK.copy().convert('RGBA')
        return Image.alpha_composite(fr, fade(OUT_TXT, ramp(t3, 0.1, 0.5))).convert('RGB')
    t4 = t3 - OUTRO
    return rl.end_frame(END_BG, END_TXT, t4, END)

def audio(path):
    import wave
    rl.music(TOTAL, [('D', 1), ('F#', 1), ('A', 1), ('G', 1), ('F#', 2), (None, 1), ('E', 1), ('G', 1), ('F#', 1), ('E', 1), ('D', 2),
                     (None, 1), ('A', 1), ('Bb', 1), ('A', 1), ('G', 1), ('F#', 2), ('E', 1), ('D', 3)],
             '/tmp/dr-mus.wav', seed=9, gain=0.16)
    SR = 44100
    with wave.open('/tmp/dr-mus.wav') as w: mus = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32767
    N = len(mus); ta = np.arange(N) / SR
    # pervane vızıltısı: sahneler boyunca, sinyal kaybında kesilir
    on = ((ta > INTRO - 0.3) & (ta < INTRO + T_SC)).astype(np.float32)
    on = np.convolve(on, np.ones(4410) / 4410, 'same')
    f = 190 + 6 * np.sin(2 * np.pi * 0.7 * ta)
    ph = 2 * np.pi * np.cumsum(f) / SR
    buzz = (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * (0.8 + 0.2 * np.sin(2 * np.pi * 23 * ta))
    hp = np.random.default_rng(2).normal(0, 1, N); hp = np.convolve(hp, np.ones(6) / 6, 'same')
    drone = (0.05 * buzz + 0.03 * hp) * on
    # parazit (sinyal kaybı)
    st = ((ta > INTRO + T_SC - 1.8) & (ta < INTRO + T_SC + LOST)).astype(np.float32)
    stat = np.random.default_rng(3).normal(0, 1, N) * 0.12 * st
    # dronun yendiği an: üç ezilme sesi
    for c0 in [INTRO + T_SC - 1.8, INTRO + T_SC - 1.3, INTRO + T_SC - 0.8]:
        n0 = int(c0 * SR); tt = np.arange(int(.12 * SR)) / SR
        stat[n0:n0 + len(tt)] += np.random.default_rng(int(c0 * 10)).normal(0, 1, len(tt)) * np.exp(-tt * 30) * .5
    mduck = np.where((ta > INTRO + T_SC - 0.1) & (ta < INTRO + T_SC + LOST), 0.15, 1.0)
    mduck = np.convolve(mduck, np.ones(4410) / 4410, 'same')
    a = mus * mduck + drone + stat
    a /= np.abs(a).max() * 1.1
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype(np.int16).tobytes())

if __name__ == '__main__':
    print('toplam', TOTAL)
    if '--stills' in sys.argv:
        acc=INTRO; ts=[1.5]
        for s_ in SC: ts.append(acc + s_[1] * .7); acc += s_[1]
        rl.stills(frame, ts + [INTRO + T_SC + 0.8, TOTAL - 2], '/tmp/dr-stills.jpg')
    else:
        audio('/tmp/dr-audio.wav'); rl.encode(OUT, TOTAL, frame, '/tmp/dr-audio.wav')
