"""Sintesis SFX deterministik (seed tetap) -> trek 330 detik + one-shot. Hanya numpy/scipy."""
import json, sys, os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
rng = np.random.default_rng(1945)
D = json.load(open('events.json'))
TOTAL = D['total']; N = int(TOTAL * SR)

def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, min(hi, SR / 2 - 100)], 'band', fs=SR, output='sos'); return signal.sosfilt(sos, x)
def lp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, order=2): return signal.sosfilt(signal.butter(order, f, 'high', fs=SR, output='sos'), x)
def fade(x, a=.003, r=.02):
    n = len(x); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e = np.ones(n); e[:na] = np.linspace(0, 1, na); e[-nr:] = np.linspace(1, 0, nr); return x * e
def norm(x, peak=1.0): m = np.max(np.abs(x)) or 1; return x / m * peak

def stereo(l, r=None):
    if r is None: r = l
    n = max(len(l), len(r)); o = np.zeros((n, 2)); o[:len(l), 0] = l; o[:len(r), 1] = r; return o

def whoosh(d=1.2, peak=.55, bright=1.0):
    t = t_(d); out = []
    for _ in range(2):  # dua kanal tak berkorelasi = lebar
        x = noise(d); y = np.zeros_like(x)
        centers = [250, 500, 900, 1600, 2800, 5000]
        for k, c in enumerate(centers):
            band = bp(x, c * .6, c * 1.5)
            mu = peak * d * (.35 + .5 * k / (len(centers) - 1))   # pita tinggi puncak lebih akhir = sapuan naik
            g = np.exp(-((t - mu) / (.22 * d)) ** 2) * (1 if k < 5 else bright)
            y += band * g
        env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
        out.append(fade(y * env, .01, .15))
    o = stereo(out[0], out[1]); return norm(o, .9)

def boom(d=1.8, f0=120, f1=34, tau=.45, click=True):
    t = t_(d); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / .09)) / SR
    x = np.sin(ph) * np.exp(-t / tau) + .35 * np.sin(2 * ph) * np.exp(-t / (tau * .5))
    if click: x += .5 * lp(noise(d), 220) * np.exp(-t / .05) * 3
    x = np.tanh(x * 1.6); return stereo(fade(norm(x, .95), .001, .3))

def stamp(d=.7):
    t = t_(d)
    thump = np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t / .03)) / SR) * np.exp(-t / .12)
    wood = np.sin(2 * np.pi * 210 * t) * np.exp(-t / .045) * .5 + np.sin(2 * np.pi * 330 * t) * np.exp(-t / .03) * .25
    slap = hp(noise(d), 1800) * np.exp(-t / .018) * .6
    x = np.tanh((thump * 1.2 + wood + slap) * 1.5)
    rev = lp(noise(d), 1200) * np.exp(-t / .22) * .05
    return stereo(fade(norm(x + rev, .95), .0005, .2))

def tick(f=800, d=.16, tone=.8):
    t = t_(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t / .028) + .4 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t / .015)
    x += .5 * hp(noise(d), 3000) * np.exp(-t / .004); return stereo(fade(norm(x, tone), .0005, .05))

def click(d=.12):
    t = t_(d); x = bp(noise(d), 1500, 6000) * np.exp(-t / .006) * 3 + np.sin(2 * np.pi * 1900 * t) * np.exp(-t / .018) * .5
    x += np.sin(2 * np.pi * 140 * t) * np.exp(-t / .03) * .5; return stereo(fade(norm(x, .8), .0003, .04))

def blip(d=.22):
    t = t_(d); x = np.sin(2 * np.pi * 1180 * t) * np.exp(-t / .05) + .3 * np.sin(2 * np.pi * 2360 * t) * np.exp(-t / .03)
    return stereo(fade(norm(x, .6), .001, .05))

def photo(d=.5):   # geser kertas / rana pendek
    t = t_(d); x = bp(noise(d), 700, 7000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2 * 1.0
    x += lp(noise(d), 160) * np.exp(-t / .05) * 1.5 * (t < .12)
    return stereo(fade(norm(x, .5), .005, .12))

def glitch(d=.6, seed=0):
    g = np.random.default_rng(100 + seed); n = int(d * SR); step = int(.016 * SR)
    gate = np.repeat((g.random(n // step + 2) > .45).astype(float), step)[:n]
    x = (noise(d) * gate * .7)
    x = np.round(x * 6) / 6          # bitcrush
    hold = 5; x = np.repeat(x[::hold], hold)[:n]  # sample-hold
    t = t_(d); zap = np.sin(2 * np.pi * np.cumsum(3200 * np.exp(-t / .1) + 200) / SR) * np.exp(-t / .12) * .6
    hum = np.sin(2 * np.pi * 60 * t) * .25 * np.exp(-t / .3)
    y = bp(x + zap, 300, 9000) + hum
    y *= np.exp(-t / (d * .55)); l = y; r = np.roll(y, int(.0007 * SR)); return norm(stereo(fade(l, .001, .12), fade(r, .001, .12)), .8)

def drone(d=30, f=55.0):
    t = t_(d)
    x = sum(a * signal.sawtooth(2 * np.pi * f * m * t * (1 + .0015 * np.sin(2 * np.pi * (.07 + .02 * k) * t + k))) for k, (m, a) in enumerate([(1, 1), (1.5, .5), (2.0, .35), (3.0, .15)]))
    x = lp(x, 260, 3) * (.75 + .25 * np.sin(2 * np.pi * .11 * t))
    return stereo(norm(x, .8), norm(np.roll(x, 380), .8))

def hiss(d):
    return stereo(bp(noise(d), 2500, 9500, 2) * .02, bp(noise(d), 2500, 9500, 2) * .02)

def reverb(x, d=.55, wet=.22, seed=7):
    g = np.random.default_rng(seed); n = int(d * SR); env = np.exp(-np.arange(n) / SR / (d / 5))
    o = np.zeros((len(x) + n - 1, 2))
    for c in range(2):
        ir = lp(g.standard_normal(n), 4200) * env; ir[:int(.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
        o[:len(x), c] = x[:, c]; o[:, c] += wet * signal.fftconvolve(x[:, c], ir)
    return o

def paper(d=.6, seed=1, rip=False):
    g = np.random.default_rng(seed); t = t_(d); n = len(t)
    grains = lp((g.random(n) > (.985 if rip else .995)).astype(float) * g.standard_normal(n) * 6, 7000)
    body = bp(g.standard_normal(n), 500 if rip else 250, 6500)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** (.7 if rip else 2)
    x = (body * (.35 if rip else .8) + grains) * env
    return reverb(stereo(fade(norm(x, .7), .004, .08), fade(norm(np.roll(x, 90), .7), .004, .08)), .3, .12, seed)

def riser(d=1.0):
    t = t_(d); k = t / d; x = np.zeros_like(t)
    nz = noise(d)
    for i, c in enumerate([220, 420, 800, 1500]): x += bp(nz, c * .7, c * 1.4) * np.exp(-((k - (.35 + .2 * i)) / .25) ** 2)
    x += np.sin(2 * np.pi * np.cumsum(55 + 180 * k ** 2) / SR) * .6
    return stereo(fade(norm(x * k ** 2.2, .8), .02, .015))

def scratch(d=.7):
    t = t_(d); x = bp(noise(d), 2200, 8000) * (.55 + .45 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .6
    return stereo(fade(norm(x, .5), .02, .08))

def roll(d=.95):
    o = np.zeros((int((d + .2) * SR), 2)); tt = 0.0; k = 0
    while tt < d:
        s_ = tick(1500 + 40 * k, .07, .5); i = int(tt * SR); o[i:i + len(s_)] += s_[:len(o) - i] * (1 - .4 * tt / d)
        tt += .035 + .09 * (tt / d) ** 2; k += 1
    return o

def typing(n):
    d = min(n * .035, 1.6); o = np.zeros((int((d + .15) * SR), 2)); g = np.random.default_rng(n)
    for k in range(int(d / .07)):
        c = click(.06) * (.45 + .4 * g.random()); i = int((k * .07 + g.random() * .012) * SR); m = min(len(c), len(o) - i); o[i:i + m] += c[:m]
    return o

def impact(big=1.0):   # hantaman berlapis: sub + badan + ketukan + ekor ruangan
    a = boom(1.9, 130, 32, .5); b = boom(.5, 260, 90, .09); c = stamp(.5)
    n = len(a); x = a.copy(); x[:len(b)] += .5 * b; x[:len(c)] += .3 * c
    return reverb(norm(x, .95 * big), .8, .18, 11)

def shimmer(d=2.5):
    t = t_(d); g = np.random.default_rng(17); o = np.zeros((len(t), 2))
    for k in range(70):
        st = g.random() * (d - .3); f = 4500 + 4500 * g.random(); s_ = np.sin(2 * np.pi * f * t_(.12)) * np.exp(-t_(.12) / .025)
        i = int(st * SR); o[i:i + len(s_), k % 2] += s_ * g.random()
    return norm(o, .35)

# ---------- mix ----------
mix = np.zeros((N + 5 * SR, 2))
def put(snd, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i < 0: snd = snd[-i:]; i = 0
    n = min(len(snd), len(mix) - i)
    if n <= 0: return
    l = gain * np.cos((pan + 1) * np.pi / 4); r = gain * np.sin((pan + 1) * np.pi / 4)
    mix[i:i + n, 0] += snd[:n, 0] * l * 1.414; mix[i:i + n, 1] += snd[:n, 1] * r * 1.414

W = reverb(whoosh(), .5, .15); WS = reverb(whoosh(.8, .6, .6), .4, .15, 9); B = impact(); S = reverb(stamp(), .45, .2, 3)
BL = blip(); PH = paper(.55, 2); CL = click(); PAGE = paper(.9, 4); TEAR = paper(.75, 5, True); TP = paper(.16, 6, True)
RI = riser(1.0); SC = scratch(); RO = roll(); SH = shimmer()
CUES = []
def cue(t, name, note=''): CUES.append((max(0, t), name, note))

gi = 0
for e in D['events']:
    t = e['t']; ty = e['type']
    if ty == 'wipe':
        put(RI, t - 1.0, .35); put(W, t - .75, .65); put(TEAR, t - .5, .25); put(B, t - .03, .7 if e['newCh'] else .45); put(WS, t + .15, .35)
        cue(t - 1.0, 'RISER', 'menuju pergantian'); cue(t - .75, 'PITA TERTARIK', 'tiga lembar menyapu layar'); cue(t - .03, 'HANTAMAN BERLAPIS', 'layar tertutup')
    elif ty == 'page': put(PAGE, t, .5, -.2); put(WS, t, .2); cue(t, 'BALIK HALAMAN', 'halaman arsip membalik')
    elif ty == 'drop': put(WS, t - .1, .35); put(PH, t + .45, .5); put(boom(.5, 110, 45, .1), t + .65, .3); cue(t, 'LEMBAR JATUH', 'lembar baru turun')
    elif ty == 'dive': put(W, t - .35, .4); put(boom(.8, 90, 38, .2), t + .5, .3); cue(t - .35, 'TEMBUS FOTO', 'kamera menembus layar')
    elif ty == 'tear': put(TEAR, t, .6, .25); put(WS, t + .1, .2); cue(t, 'KERTAS ROBEK', 'lembar lama disobek')
    elif ty == 'glitch':
        gi += 1; put(glitch(.6, gi), t - .1, .35, pan=((gi % 5) - 2) / 4); cue(t - .1, 'GLITCH/STATIS VHS', 'tracking glitch + RGB split')
    elif ty == 'stamp': put(S, t + .18, .85); cue(t + .18, 'STEMPEL', 'cap menghantam layar')
    elif ty == 'boom': put(B, t + .05, .55); cue(t, 'HANTAMAN JUDUL', 'judul besar muncul')
    elif ty == 'riser':
        if t > 1.2: put(RI, t - 1.0, .3); cue(t - 1.0, 'RISER JUDUL', 'sebelum judul')
    elif ty == 'blip': put(BL, t, .3, pan=-.3); cue(t, 'BLIP LABEL', 'label muncul')
    elif ty == 'type': put(typing(e['n']), t, .28, pan=-.35); cue(t, 'MESIN KETIK', 'label diketik')
    elif ty == 'photo':
        p = max(-.6, min(.6, e['x'])); put(WS, t, .28, p); put(PH, t + .25, .35, p); cue(t, 'DOLLY FOTO', 'foto datang dari kedalaman')
    elif ty == 'tape': put(TP, t, .35, .2)
    elif ty == 'draw': put(scratch(min(1.2, e['d'])), t, .22, -.15); cue(t, 'GARIS MENGGAMBAR', 'garis/garis waktu')
    elif ty == 'card': put(PH, t, .3); put(CL, t + .3, .55 if not e['hi'] else .75); cue(t, 'KARTU BALIK' + (' (aksen)' if e['hi'] else ''), 'kartu memutar masuk')
    elif ty == 'roll': put(RO, t, .25, .15); cue(t, 'ANGKA BERGULIR', 'tahun bergulir')
    elif ty == 'click':
        put(CL, t, .45 if not e['hi'] else .65)
        if e['hi']: put(tick(660, .3, .6), t, .25)
        cue(t, 'KLIK' + (' (aksen)' if e['hi'] else ''), 'butir muncul')
    elif ty == 'intro': put(RI, t - .9, .4); put(B, t + .3, .75); cue(t + .3, 'HANTAMAN 1960', 'angka raksasa 1960')
    elif ty == 'dolly': put(W, t - .25, .4); cue(t, 'DOLLY MUNDUR', '1960 mengecil ke tempatnya')
    elif ty == 'tally':
        i, n = e['i'], e['n']; f = 520 * 2 ** (i * 1.9 / (n - 1))
        put(tick(f, .18, .9), t, .4 + .25 * i / n, pan=((i % 3) - 1) * .3)
        put(boom(.35, 100 + 3 * i, 48, .07), t, .12 + .3 * i / n)
        cue(t, 'TIK %02d' % (i + 1), e['name'])
    elif ty == 'finale':
        put(riser(1.3), t - 1.3, .55); put(B, t, .95); put(impact(.8), t + .3, .6); put(SH, t + .4, .5); put(S, t + .55, .35)
        cue(t - 1.3, 'RISER KLIMAKS', 'menuju 17'); cue(t, 'HANTAMAN 17', 'layar klimaks'); cue(t + .4, 'KILAU PARTIKEL', 'garis sinar menggambar diri')

# drone di babak bersenjata (hitam arang) + debu/partikel
for a, b in D['coal']:
    d = b - a + 1.0; x = drone(d); env = np.ones(len(x)); fi, fo = int(2.0 * SR), int(2.5 * SR)
    env[:fi] = np.linspace(0, 1, fi) ** 2; env[-fo:] = np.linspace(1, 0, fo) ** 2
    put(x * env[:, None], a - .8, .12); cue(a - .8, 'DRONE MASUK', 'babak bersenjata'); cue(b + .2, 'DRONE KELUAR', '')
h = hiss(TOTAL + 1); mix[:len(h)] += h * .6
tail = hp(noise(1.6), 400) * np.linspace(0, .15, int(1.6 * SR)) * np.linspace(1, 0, int(1.6 * SR)) ** .3
put(stereo(tail), TOTAL - 2.0); cue(TOTAL - 2.0, 'STATIS PENUTUP', 'naik lalu hilang')

# beri ruang untuk voiceover: redam pita 1-4 kHz sekitar 9 dB, buang sub di bawah 28 Hz
band = signal.sosfiltfilt(signal.butter(2, [1000, 4000], 'band', fs=SR, output='sos'), mix[:N], axis=0)
out = mix[:N] - .65 * band
out = signal.sosfilt(signal.butter(2, 28, 'high', fs=SR, output='sos'), out, axis=0)
out = np.tanh(out * .8) / np.tanh(.8)
out = out / np.max(np.abs(out)) * .71          # puncak -3 dBFS (ada cadangan untuk encoder MP3)
os.makedirs('out', exist_ok=True)
wavfile.write('out/sfx-track-330s.wav', SR, (out * 32767).astype(np.int16))
print('peak dBFS', 20 * np.log10(np.max(np.abs(out))), 'rms dBFS', 20 * np.log10(np.sqrt(np.mean(out ** 2))), 'dur', len(out) / SR)

os.makedirs('out/oneshot', exist_ok=True)
def save(name, s): wavfile.write('out/oneshot/' + name + '.wav', SR, (norm(s, .8) * 32767).astype(np.int16))
for name, s in [('whoosh-pita', W), ('whoosh-pendek', WS), ('hantaman-berlapis', B), ('riser', RI), ('stempel', S), ('blip-label', BL), ('klik-kartu', CL),
                ('geser-kertas', PH), ('balik-halaman', PAGE), ('kertas-robek', TEAR), ('selotip', TP), ('garis-menggambar', SC), ('angka-bergulir', RO),
                ('mesin-ketik', typing(30)), ('kilau-partikel', SH)]: save(name, s)
for k in (1, 2, 3): save('glitch-vhs-%d' % k, glitch(.6, k))
for k, f in enumerate([520, 700, 950, 1300, 1800]): save('tik-%d' % (k + 1), tick(f, .18, .9))
save('drone-rendah-30s', drone(30)); save('desis-pita-10s', hiss(10) * 20)

def mmss(t): m = int(t // 60); return '%02d:%04.1f' % (m, t - 60 * m)
CUES.sort()
with open('out/DAFTAR_SFX.txt', 'w') as f:
    f.write('DAFTAR SFX (waktu = posisi di video 05:30). Trek penuh: sfx-track-330s.mp3, taruh di detik 0 CapCut.\n')
    f.write('Puncak trek -3 dBFS, pita 1-4 kHz diredam untuk narasi. Saran volume di CapCut: 50-70% saat ada voiceover.\n\n')
    for t, n, note in CUES: f.write('%s  %-20s %s\n' % (mmss(t), n, note))
print('cue', len(CUES))
