"""POV çeşitlemeleri (21 Ara, strateji thread'i haftalık ölçüm: "POV kancası çalışıyor, 2 yeni POV").
A "POV: Gece kervanında nöbet sende" (roman-v9 1262 mühürlü sandıklar, 1406 mozaik taşları, 1677 muhafızlar, 2046 ince ay)
B "POV: Şam'da bir caminin inşaatında taş taşıyorsun" (1121 iskele kaburgaları + kireç ocağı, 687/1123 Roma burcu, 1203 hazine)
Klipler yalnız bu iki video için Flow'da üretildi: tanitim-medya pov2/p0-p9. Ses Riko: veo1/povA|B-tts.wav,
duraklar kısaltılmış -> /tmp/pov/voA|B.wav, cümle zamanları /tmp/pov/align.json.
Kullanım: python3 v_pov2.py <tanitim-medya> <A|B> <çıktı.mp4>
"""
import sys, os, json
TMv, WH, OUTv = sys.argv[1], sys.argv[2], sys.argv[3]
sys.argv = [sys.argv[0], TMv, 'pov' + WH, OUTv]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from v_viral import *
import v_viral as V

AL = json.load(open('/tmp/pov/align.json'))[WH]
P = lambda i: f'../pov2/p{i}'
T0 = 0.7; XF = 0.4

if WH == 'A':
    total = 20.6; EA = 16.9
    SEG = [('vid', P(5), 0.0, 4.6, {'pp': True, 'kb': (1.0, 1.08, 0.5, 0.6)}),
           ('vid', P(1), 4.6, 8.7, {'kb': (1.0, 1.08, 0.5, 0.55)}),
           ('vid', P(8), 8.7, 12.6, {'kb': (1.0, 1.10, 0.5, 0.5)}),
           ('vid', P(2), 12.6, total, {'pp': True, 'kb': (1.0, 1.08, 0.5, 0.45)})]
    HOOK = [bold_layer(['POV:'], 430, sz=96, hi={0}), bold_layer([up('Gece kervanında'), up('nöbet sende')], 560, sz=100)]
    CTA = bold_layer(['Bu gecenin devamı romanda', 'evrenintaniklari.com'], 1330, sz=58, stroke=5, hi={1})
    NOTES = [('D', 3), ('A', 2), ('C0', 2), ('D', 2), (None, 1), ('F', 2), ('E', 2), ('D', 5)]; SEED = 91
else:
    total = 22.4; EA = 18.7
    SEG = [('vid', P(6), 0.0, 5.7, {'pp': True, 'kb': (1.0, 1.08, 0.5, 0.6)}),
           ('vid', P(3), 5.7, 8.5, {'kb': (1.0, 1.10, 0.5, 0.4)}),
           ('vid', P(0), 8.5, 11.0, {'kb': (1.0, 1.08, 0.5, 0.5)}),
           ('vid', P(4), 11.0, 14.3, {'kb': (1.0, 1.10, 0.5, 0.3)}),
           ('vid', P(9), 14.3, total, {'pp': True, 'kb': (1.0, 1.08, 0.5, 0.5)})]
    HOOK = [bold_layer(['POV:'], 400, sz=96, hi={0}), bold_layer([up("Şam'da bir caminin"), up('inşaatında taş'), up('taşıyorsun')], 530, sz=96)]
    CTA = bold_layer(['O caminin hikâyesi romanda', 'evrenintaniklari.com'], 1330, sz=58, stroke=5, hi={1})
    NOTES = [('A', 2), ('D', 2), ('F', 2), ('G', 2), ('A', 3), (None, 1), ('F', 2), ('E', 2), ('D', 5)]; SEED = 92

chunks = [(a + T0, b - a, s) for a, b, s in AL['s'] if not (s.startswith('Gece kervanında') or s.startswith('Şam'))]
caps = cap_groups(chunks)

thumb = cover_thumb(330)
END = Image.new('RGBA', (W, H), (0, 0, 0, 0))
sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rectangle(((W - 330) // 2 + 10, 450, (W + 330) // 2 + 10, 450 + thumb.height + 12), fill=(0, 0, 0, 190))
END = Image.alpha_composite(END, sh.filter(ImageFilter.GaussianBlur(14))); END.paste(thumb, ((W - 330) // 2, 440))
TT = text_layer([('SİZ EVRENİN TANIKLARI', font(CIN, 66, 700), GOLD, 4), ('Susarsınız Söze', font(ITA, 64, 500), CREAM, 0)],
                440 + thumb.height + 50, shadow=1.0)
shade = Image.new('RGBA', (W, H), (0, 0, 0, 165))
LAST = len(SEG) - 1
FR_END = {}

def ov(t, fr, k):
    if t < 3.4:
        a = 1 if t < 2.9 else 1 - ease((t - 2.9) / 0.5)
        for L in HOOK: fr = Image.alpha_composite(fr, rl.fade(L, a))
    if t >= EA:
        e = ease((t - EA) / 0.6)
        fr = Image.alpha_composite(fr, rl.fade(shade, e)); fr = Image.alpha_composite(fr, rl.fade(END, e))
        fr = Image.alpha_composite(fr, rl.fade(TT, ease((t - EA - 0.2) / 0.5)))
        fr = Image.alpha_composite(fr, rl.fade(CTA, ease((t - EA - 1.0) / 0.4)))
    return fr

def main():
    render(SEG, caps, ov, total, XF, f'{V.TMP}/v.mp4', cap_y=1240, cap_sz=80)
    buf = np.zeros((int((total + 1) * SR), 2), np.float32)
    for kind, src, a, b, op in SEG:
        put(buf, ambient(src, b - a + XF, (op or {}).get('ss', 0), target=-31), max(0, a - XF))
    voc = np.zeros(len(buf), np.float32)
    put(voc[:, None], dec(f'/tmp/pov/vo{WH}.wav', af='deesser=i=0.4', ch=1), T0)
    duck = 1 - 0.6 * np.clip(env(voc[:, None]) * 8, 0, 1)
    rl.music(total + 1, NOTES, f'{V.TMP}/mus.wav', seed=SEED, gain=0.09)
    mus = dec(f'{V.TMP}/mus.wav'); m = np.zeros_like(buf); m[:min(len(m), len(mus))] = mus[:len(m)]
    mix = buf * duck[:, None] + m * 0.55 + np.repeat(voc[:, None], 2, 1) * 1.15
    write_wav(f'{V.TMP}/a.wav', mix); mux(f'{V.TMP}/v.mp4', f'{V.TMP}/a.wav', total)

main()
