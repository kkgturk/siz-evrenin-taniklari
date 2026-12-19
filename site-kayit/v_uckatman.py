"""Reels 61 "Üç katman" (19 Ara, kkg isteği): romanın her paragrafının İslam metafiziği, psikoloji ve edebiyat kuramıyla
kurulduğunu tek sahne (Bekir'in "Şahit misin?" rüyası, roman-v9 2048-2066) üzerinden gösterir.
Klipler tanitim-medya uckatman/u0-u6 (Flow, yalnız bu video için), ses veo1/uc1-2-tts.wav (Riko) -> /tmp/uc/vo1-2.wav
(duraklar kısaltılmış, atempo 1.1), cümle zamanları /home/user/uc/align.json.
Kullanım: python3 v_uckatman.py <tanitim-medya> <çıktı.mp4>
"""
import sys, os, json
TMv, OUTv = sys.argv[1], sys.argv[2]
sys.argv = [sys.argv[0], TMv, 'uc', OUTv]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v_viral import *          # bold_layer, render, vclip, ambient, dec, mux ...
import v_viral as V

AL = json.load(open('/home/user/uc/align.json'))
T1, T2 = 0.4, 33.0
total = 69.0; XF = 0.45
U = lambda i: f'../uckatman/u{i}'

SEG = [('vid', U(3), 0.0, 9.9, {'pp': True, 'kb': (1.0, 1.10, 0.5, 0.45)}),
       ('vid', U(2), 9.9, 15.7, {'pp': True, 'kb': (1.0, 1.08, 0.5, 0.4)}),
       ('vid', U(4), 15.7, 26.6, {'pp': True, 'kb': (1.0, 1.10, 0.5, 0.55)}),
       ('vid', U(2), 26.6, 30.5, {'ss': 1.5, 'kb': (1.08, 1.25, 0.5, 0.3)}),
       ('vid', U(1), 30.5, 33.2, {'kb': (1.0, 1.06, 0.5, 0.6)}),
       ('vid', U(0), 33.2, 38.0, {'ss': 1.0, 'kb': (1.0, 1.06, 0.5, 0.35)}),
       ('vid', U(6), 38.0, 41.5, {'kb': (1.0, 1.08, 0.5, 0.3)}),
       ('vid', U(0), 41.5, 48.0, {'ss': 1.5, 'pp': True, 'kb': (1.06, 1.16, 0.5, 0.25)}),
       ('vid', U(3), 48.0, 55.0, {'ss': 0.5, 'pp': True, 'kb': (1.05, 1.22, 0.45, 0.45)}),
       ('vid', U(6), 55.0, 58.5, {'ss': 0.5, 'kb': (1.08, 1.0, 0.5, 0.3)}),
       ('vid', U(0), 58.5, 61.0, {'ss': 2.4, 'kb': (1.12, 1.2, 0.5, 0.25)}),
       ('vid', U(2), 61.0, 64.9, {'ss': 0.3, 'kb': (1.0, 1.12, 0.5, 0.35)}),
       ('end', end_img(['Üç katmanı kitapta okuyun:', 'evrenintaniklari.com']), 64.9, total, None)]

SKIP = {'Birinci katman: İslam metafiziği.', 'İkinci katman: psikoloji.', 'Üçüncü katman: edebiyat kuramı.',
        'Köle, şahidim, öyle oldu, der.', 'Bu romanda tek bir sahne, üç ayrı katmanda okunur.'}
chunks = []
for key, off in (('p1', T1), ('p2', T2)):
    for a, b, s in AL[key]['s']:
        if s in SKIP: continue
        s = s.replace('Şahit misin?', '“Şahit misin?”').replace(', şahidim,', ', “Şahidim”,').replace("şahidim'i", '“Şahidim”i')
        s = s.replace('uyukluyordum', '“Uyukluyordum”')
        chunks.append((a + off, b - a, s))
caps = cap_groups(chunks)

t_of = lambda key, s: next(a for a, b, x in AL[key]['s'] if x == s)
L1 = t_of('p1', 'Birinci katman: İslam metafiziği.') + T1
L2 = T2
L3 = t_of('p2', 'Üçüncü katman: edebiyat kuramı.') + T2
K = t_of('p2', 'Köle, şahidim, öyle oldu, der.') + T2
END = t_of('p2', 'Bu romanın her paragrafı, bu üç katmanla kuruldu.') + T2

HOOK = bold_layer([up('Bu romanın her paragrafı'), up('üç katmanla yazıldı')], 560, sz=86, hi={1})
HOOK2 = bold_layer(['İslam metafiziği · psikoloji · edebiyat kuramı'], 1010, sz=44, stroke=4)
NAMES = [('1', 'İSLAM METAFİZİĞİ'), ('2', 'PSİKOLOJİ'), ('3', 'EDEBİYAT KURAMI')]
def badge(n, name, big):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    if big:
        r = 120; cx, cy = W // 2, 640
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=YEL + (255,), outline=(0, 0, 0, 255), width=9)
        f = ifont(170); tw = d.textlength(n, font=f); d.text((cx - tw / 2, cy - 105), n, font=f, fill=(0, 0, 0, 255))
        lay = bold_layer(['KATMAN'], 800, sz=60, stroke=5); L = Image.alpha_composite(L, lay)
        lay = bold_layer([name], 880, sz=96, stroke=8, hi={0}); L = Image.alpha_composite(L, lay)
    else:
        d.ellipse((60, 150, 170, 260), fill=YEL + (255,), outline=(0, 0, 0, 255), width=6)
        f = ifont(80); tw = d.textlength(n, font=f); d.text((115 - tw / 2, 158), n, font=f, fill=(0, 0, 0, 255))
        d.text((195, 172), name, font=ifont(60), fill=(255, 255, 255, 255), stroke_width=6, stroke_fill=(0, 0, 0, 255))
    a = L.split()[3].filter(ImageFilter.GaussianBlur(8)); sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: int(v * 0.5)))
    return Image.alpha_composite(sh, L)
BIG = [badge(n, nm, True) for n, nm in NAMES]; SMALL = [badge(n, nm, False) for n, nm in NAMES]
# Vehb'in cümlesi: Bekir'in duyduğu "Şahidim", duymadığı "öyle oldu"
SH = bold_layer(['“ŞAHİDİM.”'], 700, sz=120, stroke=9, hi={0})
OO = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(OO); f = ifont(72)
tw = d.textlength('Öyle oldu.', font=f); d.text(((W - tw) / 2, 860), 'Öyle oldu.', font=f, fill=(255, 255, 255, 255))
OO = OO.filter(ImageFilter.GaussianBlur(5))
NOTE = bold_layer(['Bekir yalnız birini duyar'], 990, sz=46, stroke=4)
TRI = bold_layer(['1 · Metafizik', '2 · Psikoloji', '3 · Edebiyat kuramı'], 560, sz=70, stroke=6)

def ov(t, fr, k):
    if t < 4.6:
        a = 1 if t < 4.0 else 1 - ease((t - 4.0) / 0.6)
        fr = Image.alpha_composite(fr, rl.fade(HOOK, a))
        if t > 1.2: fr = Image.alpha_composite(fr, rl.fade(HOOK2, min(a, ease((t - 1.2) / 0.3))))
    for j, (a0, a1) in enumerate(((L1, L2 - 0.3), (L2, L3 - 0.3), (L3, END - 0.2))):
        if a0 <= t < a0 + 3.0:
            al = min(ease((t - a0) / 0.3), 1 - ease((t - a0 - 2.6) / 0.4))
            fr = Image.alpha_composite(fr, rl.fade(BIG[j], al))
        if a0 + 2.6 <= t < a1:
            fr = Image.alpha_composite(fr, rl.fade(SMALL[j], min(ease((t - a0 - 2.6) / 0.4), 1 - ease((t - a1 + 0.3) / 0.3))))
    if K - 0.1 <= t < K + 5.4:
        al = min(ease((t - K + 0.1) / 0.25), 1 - ease((t - K - 5.0) / 0.4))
        fr = Image.alpha_composite(fr, rl.fade(SH, al))
        oo = 0.85 if t < K + 1.6 else max(0.18, 0.85 - 0.67 * ease((t - K - 1.6) / 0.8))
        fr = Image.alpha_composite(fr, rl.fade(OO, al * oo))
        if t > K + 2.6: fr = Image.alpha_composite(fr, rl.fade(NOTE, min(al, ease((t - K - 2.6) / 0.3))))
    if END <= t < 64.9:
        fr = Image.alpha_composite(fr, rl.fade(TRI, min(ease((t - END) / 0.4), 1 - ease((t - 64.5) / 0.4))))
    return fr

def main():
    render(SEG, caps, ov, total, XF, f'{V.TMP}/v.mp4', cap_y=1230, cap_sz=78)
    buf = np.zeros((int((total + 1) * SR), 2), np.float32)
    for kind, src, a, b, op in SEG:
        if kind == 'vid': put(buf, ambient(src, b - a + XF, (op or {}).get('ss', 0), target=-33), max(0, a - XF))
    voc = np.zeros(len(buf), np.float32)
    for p_, t0 in (('/tmp/uc/vo1.wav', T1), ('/tmp/uc/vo2.wav', T2)):
        put(voc[:, None], dec(p_, af='deesser=i=0.4', ch=1), t0)
    duck = 1 - 0.6 * np.clip(env(voc[:, None]) * 8, 0, 1)
    rl.music(total + 1, [('D', 3), ('A', 2), ('F', 2), ('E', 2), (None, 1), ('D', 2), ('F', 1), ('G', 2), ('A', 3), (None, 1),
                         ('Bb', 2), ('A', 2), ('G', 2), ('F', 1), ('E', 2), ('D', 4), (None, 1), ('A', 2), ('F', 2), ('D', 5)],
             f'{V.TMP}/mus.wav', seed=61, gain=0.09)
    mus = dec(f'{V.TMP}/mus.wav'); m = np.zeros_like(buf); m[:min(len(m), len(mus))] = mus[:len(m)]
    mix = buf * duck[:, None] + m * 0.55 + np.repeat(voc[:, None], 2, 1) * 1.15
    write_wav(f'{V.TMP}/a.wav', mix); mux(f'{V.TMP}/v.mp4', f'{V.TMP}/a.wav', total)

main()
