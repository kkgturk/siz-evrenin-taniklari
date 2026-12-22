"""YERLER CANLANIYOR serisi (22 Ara, kkg: "Medine'nin, Şam'ın, kervan yolunun her yanı canlansın").
Her köşe: Flow klipleri (tanitim-medya yerler/<kod>/c1..), Riko seslendirme (veo1/<kod>-tts.wav, sıkıştırılmış
/tmp/<kod>/vo.wav, cümle zamanları /tmp/<kod>/align.json), üstte seri rozeti + yazılı kanca, sonda kapak + CTA.
Kullanım: python3 v_yer.py <tanitim-medya> <kod> <çıktı.mp4>
"""
import sys, os, json
TMv, KOD, OUTv = sys.argv[1], sys.argv[2], sys.argv[3]
sys.argv = [sys.argv[0], TMv, 'yer-' + KOD, OUTv]
sys.path.insert(0, '/mnt/project-files/kitap/tanitim')
from v_viral import *
import v_viral as V

CFG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'yerler.json')))[KOD]
AL = json.load(open(f'/tmp/{KOD}/align.json'))
T0 = 0.6; XF = 0.4
total = T0 + AL['dur'] + 3.6; EA = T0 + AL['dur'] + 0.5
P = lambda n: f'../yerler/{KOD}/{n}'
SEG = []
for i, (clip, b, kbx) in enumerate(CFG['seg']):
    a = SEG[-1][3] if SEG else 0.0
    b = total if i == len(CFG['seg']) - 1 else b
    SEG.append(('vid', P(clip), a, b, {'pp': (b - a) > 4.2, 'kb': tuple(kbx)}))

BADGE = bold_layer([CFG['badge']], 330, sz=46, stroke=4, hi={0})
HOOK = bold_layer([up(x) for x in CFG['hook']], 430, sz=92)
CTA = bold_layer([CFG['cta'], 'evrenintaniklari.com'], 1330, sz=56, stroke=5, hi={1})
skip = CFG.get('skip_first', True)
chunks = [(a + T0, b - a, s) for j, (a, b, s) in enumerate(AL['s']) if not (skip and j == 0)]
caps = cap_groups(chunks)
caps = [(a, min(b, caps[i + 1][0] - 0.02) if i + 1 < len(caps) else b, g) for i, (a, b, g) in enumerate(caps)]

thumb = cover_thumb(330)
END = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle(((W - 330) // 2 + 10, 450, (W + 330) // 2 + 10, 450 + thumb.height + 12), fill=(0, 0, 0, 190))
END = Image.alpha_composite(END, sh.filter(ImageFilter.GaussianBlur(14))); END.paste(thumb, ((W - 330) // 2, 440))
TT = text_layer([('SİZ EVRENİN TANIKLARI', font(CIN, 66, 700), GOLD, 4), ('Susarsınız Söze', font(ITA, 64, 500), CREAM, 0)],
                440 + thumb.height + 50, shadow=1.0)
shade = Image.new('RGBA', (W, H), (0, 0, 0, 165))
HOOK_END = T0 + AL['s'][0][1] + 0.3

def ov(t, fr, k):
    if t < HOOK_END + 0.5:
        a = 1 if t < HOOK_END else 1 - ease((t - HOOK_END) / 0.5)
        fr = Image.alpha_composite(fr, rl.fade(BADGE, a)); fr = Image.alpha_composite(fr, rl.fade(HOOK, a))
    if t >= EA:
        e = ease((t - EA) / 0.6)
        fr = Image.alpha_composite(fr, rl.fade(shade, e)); fr = Image.alpha_composite(fr, rl.fade(END, e))
        fr = Image.alpha_composite(fr, rl.fade(TT, ease((t - EA - 0.2) / 0.5)))
        fr = Image.alpha_composite(fr, rl.fade(CTA, ease((t - EA - 1.0) / 0.4)))
    return fr

def main():
    render(SEG, caps, ov, total, XF, f'{V.TMP}/v.mp4', cap_y=1240, cap_sz=78)
    buf = np.zeros((int((total + 1) * SR), 2), np.float32)
    for kind, src, a, b, op in SEG:
        put(buf, ambient(src, b - a + XF, (op or {}).get('ss', 0), target=-31), max(0, a - XF))
    voc = np.zeros(len(buf), np.float32)
    put(voc[:, None], dec(f'/tmp/{KOD}/vo.wav', af='deesser=i=0.4', ch=1), T0)
    duck = 1 - 0.6 * np.clip(env(voc[:, None]) * 8, 0, 1)
    rl.music(total + 1, [tuple(x) if x[0] else (None, x[1]) for x in CFG['notes']], f'{V.TMP}/mus.wav', seed=CFG['seed'], gain=0.09)
    mus = dec(f'{V.TMP}/mus.wav'); m = np.zeros_like(buf); m[:min(len(m), len(mus))] = mus[:len(m)]
    mix = buf * duck[:, None] + m * 0.55 + np.repeat(voc[:, None], 2, 1) * 1.15
    write_wav(f'{V.TMP}/a.wav', mix); mux(f'{V.TMP}/v.mp4', f'{V.TMP}/a.wav', total)
    print('ok', OUTv, round(total, 2))

main()
