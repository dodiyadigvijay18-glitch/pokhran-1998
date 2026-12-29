# Soundtrack: James on top; a sparse plucked figure that thins at the turn; a bed per place; every physical event with its cause, hit and aftermath.
# Timing comes from the picture: `npx tsx tools/dump_cues.ts` first. Run: python tools/mix.py -> ../voice/stems/*.wav, public/mix.wav (48 kHz stereo)
import json, os, re, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt
from earshot.forge import bank
SR = 48000; ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); VD = os.path.normpath(ROOT + '/../voice'); LIB = os.path.normpath(ROOT + '/../../audio-library/sfx')
C = json.load(open(VD + '/cues.json')); DUR = C['dur']; N = int(DUR * SR); tt = np.arange(N) / SR; W, E, T, CUT = C['W'], C['E'], C['T'], C['CUT']; R = np.random.default_rng(7)
os.makedirs(VD + '/stems', exist_ok=True); os.makedirs(ROOT + '/public', exist_ok=True)
def read(p, af=None, ch=1):
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'quiet', '-i', p] + (['-af', af] if af else []) + ['-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
    return y.reshape(-1, 2) if ch == 2 else y
def write(p, y):
    y = np.asarray(y); y = np.repeat(y[:, None], 2, 1) if y.ndim == 1 else y
    with wave.open(p, 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
def lufs(y):
    t = VD + '/_m.wav'; write(t, y); o = subprocess.run(['ffmpeg', '-nostats', '-i', t, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; os.remove(t)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]), float(re.findall(r'Peak:\s+(-?[\d.inf]+) dBFS', o)[-1]), float(re.findall(r'LRA:\s+([\d.]+) LU', o)[-1])
cache = {}
def snd(sid, pitch=None):
    if (sid, pitch) not in cache:
        try: y = np.asarray(bank.render(sid, pitch=pitch, peak_db=-1.0, checks=False)[0], np.float64)
        except Exception: y = np.asarray(bank.render(sid, peak_db=-1.0, checks=False)[0], np.float64)
        cache[(sid, pitch)] = y.mean(1) if y.ndim == 2 else y
    return cache[(sid, pitch)]
nrm = lambda y: y / (np.abs(y).max() + 1e-9)
band = lambda y, lo, hi: sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), y)
lp = lambda y, f: sosfilt(butter(3, f, 'low', fs=SR, output='sos'), y)
noise = lambda d: R.standard_normal(int(d * SR)); X = lambda d: np.arange(int(d * SR)) / SR
def place(buf, y, t, db=0.0, pan=0.0):
    i = int(round(t * SR)); y = y[-i:] if i < 0 else y; i = max(0, i); j = min(N, i + len(y))
    if j > i: a = (pan * 0.6 + 1) * np.pi / 4; buf[i:j] += (y[: j - i] * 10 ** (db / 20))[:, None] * np.array([np.cos(a), np.sin(a)]) * 2 ** .5
def fade(y, a=0.004, r=0.08): y = y.copy(); n = min(len(y), int(r * SR)); m = int(a * SR); y[:m] *= np.linspace(0, 1, m); y[-n:] *= np.linspace(1, 0, n); return y
def onset(y, db=-30): a = np.abs(y); return y[max(0, int(np.argmax(a > a.max() * 10 ** (db / 20))) - 240):]
EL = {k: onset(nrm(read(f'{VD}/el_sfx/{k}.mp3'))) for k in ['creak', 'doorkick', 'gun', 'pour', 'shout', 'gasp']}
lib = lambda p: onset(nrm(read(LIB + '/' + p)))
def thud(f=70, d=0.4): x = X(d); return nrm(np.sin(2 * np.pi * f * x * (1 + 0.6 * np.exp(-x / 0.03))) * np.exp(-x / 0.09) + 0.35 * band(noise(d), 120, 2200) * np.exp(-x / 0.03))
def wood(f=180, d=0.3): x = X(d); return nrm(np.sin(2 * np.pi * f * x) * np.exp(-x / 0.05) + 0.6 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x / 0.025) + 0.5 * band(noise(d), 400, 4000) * np.exp(-x / 0.012))
def clink(f, d=0.35): x = X(d); return nrm(sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x / q) for k, a, q in [(1, 1, .09), (2.71, .6, .06), (5.15, .35, .03)]))
def coinshower(d, n, seed):
    r = np.random.default_rng(seed); y = np.zeros(int((d + 0.3) * SR))
    for _ in range(n): c = clink(r.uniform(2600, 6200), 0.14) * r.uniform(0.2, 1); i = int(r.uniform(0, d) * SR); y[i:i + len(c)] += c
    return nrm(y)
def swish(d=0.22, lo=500, hi=5000): x = X(d); return nrm(band(noise(d), lo, hi) * np.sin(np.pi * x / d) ** 2)
def splash(d=0.7): x = X(d); return nrm(band(noise(d), 300, 6000) * np.minimum(1, x / 0.02) * np.exp(-x / 0.16) + 0.6 * lp(noise(d), 300) * np.exp(-x / 0.08))
def rumble(d=1.6, f=90): x = X(d); return nrm(lp(noise(d), f * 2) * np.minimum(1, x / 0.03) * np.exp(-x / (d / 3)))
def paper(d=0.3): x = X(d); return nrm(band(noise(d), 1800, 9000) * (0.4 + 0.6 * (np.sin(2 * np.pi * 31 * x) > 0)) * np.sin(np.pi * x / d))
def steps(t0, t1, gap, db, pan=0): [place(fx, fade(band(noise(0.07), 150, 1600) * np.exp(-X(0.07) / 0.018)) , t, db, pan) for t in np.arange(t0, t1, gap)]
fx, mus, amb = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2)); EV = []
whoosh = lambda t, db=-14, pan=0: place(fx, snd('pro_whoosh_big/windy' if db > -13 else 'swish/soft'), t - 0.12, db, pan)
for a, b, v in C['whips']: whoosh(a + (b - a) * 0.45, -12 if v > 12 else -17)
# 1 hook
place(fx, nrm(EL['creak'][: int(.35 * SR)]), 0.02, -14); place(fx, thud(62, .5), E['SLAM'], -1); place(fx, wood(150), E['SLAM'], -5); EV.append(E['SLAM'])
for i, f in enumerate([2400, 3100, 2750, 3900, 3400]): place(fx, clink(f), E['SLAM'] + .04 + i * .05, -13 - i, (-.4, .3)[i % 2])
place(fx, thud(95, .25), E['SLAM'] + .62, -10, -.2); place(fx, swish(.3), E['SCOOP'] - .02, -10); place(fx, thud(80, .35), E['PLOP'], -5); place(fx, nrm(EL['creak'][: int(.3 * SR)]), E['PLOP'] + .03, -13); [place(fx, clink(f), E['PLOP'] + .05 + i * .05, -19) for i, f in enumerate([2900, 3600])]
place(fx, nrm(EL['creak'][: int(.6 * SR)]), E['GRAB'] + .1, -9, .2); place(fx, rumble(1.3, 70), E['BREAK'], -7, .2); place(fx, coinshower(1.0, 90, 3), E['BREAK'] + .12, -12, .3); steps(E['BREAK'], E['BREAK'] + .9, .2, -10); place(fx, EL['gasp'][: int(.9 * SR)], E['PEAK'] - .06, -8); EV.append(E['PEAK'])
# 2 shop, 3 queen, 4 door
place(fx, snd('fit/bell/small_bell'), W['shop'] + .1, -7, .2); place(fx, coinshower(.12, 4, 5), W['shop'] + .24, -15)
place(fx, paper(.55), W['some'], -9); place(fx, paper(.2), W['one'] - .05, -14)
steps(CUT['door'] - .05, E['DOOR'], .1, -13); place(fx, EL['doorkick'][: int(.9 * SR)], E['DOOR'], -2, .3); place(fx, thud(55, .6), E['DOOR'], -4, .3); EV.append(E['DOOR']); [place(fx, thud(120 - 15 * i, .2), E['DOOR'] + .035 * (i + 1) + (.1 if i == 2 else 0), -10, .2) for i in range(3)]; place(fx, wood(420, .12), E['DOOR'] + .5, -16, .3)
# 5 durbar, 6 bank, 7 nawab
place(fx, paper(.25), E['PAPER'], -11); place(fx, paper(.4), E['PAPER'] + .5, -19); [place(fx, swish(.16, 300, 2500), b, -17) for b in E['BOWS']]; [place(fx, snd('pop/2'), b + .16, -15, .3) for b in E['BOWS']]
for i, s in enumerate(E['STAGE']): place(fx, thud(90 - 18 * i, .4 + .15 * i), s + .12, -7 + 1.5 * i); place(fx, rumble(.5 + .3 * i, 110), s, -13 + i)
[place(fx, wood(120, .2), g + .08, -8, -.4 + .2 * i) for i, g in enumerate(E['GUNS'])]
[(place(fx, swish(.4, 400, 4000), g, -8, -.2), place(fx, thud(85, .3), g + E['FLY'], -8, -.6), place(fx, splash(.5), g + E['FLY'] + .02, -11, -.6)) for g in E['THROW']]; place(fx, EL['shout'][: int(.6 * SR)], W['out'], -13, .3)
# 8-12 Plassey
steps(CUT['march'], W['clerk'] + .3, .235, -12); place(fx, rumble(2.2, 60), W['fifty'] - .1, -6); EV.append(W['fifty'])
place(fx, paper(.2), W['secret'], -13); place(fx, snd('fit/bell/small_bell', 'E6'), W['throne'], -11)
g = np.interp(np.arange(0, len(EL['gun']), .55), np.arange(len(EL['gun'])), EL['gun']); place(fx, fade(g[: int(1.9 * SR)], r=.9), E['FIRE'], 0, -.4); place(fx, thud(42, .9), E['FIRE'], -1, -.4); place(fx, rumble(1.8, 60), E['FIRE'], -5, -.2); EV.append(E['FIRE'])
for b in E['BALLS']: place(fx, swish(.3, 700, 3000), b, -13, -.4); place(fx, thud(75, .22), b + .25, -12, .1)
place(fx, EL['shout'][: int(1.5 * SR)], CUT['sat'] + .05, -11, .5); place(fx, clink(3300, .2), W['there'] + .1, -18)
# 13-18
place(fx, swish(.3), E['TOSS'], -12, -.2); place(fx, clink(1900, .5), E['CATCH'], -8, -.4); place(fx, thud(140, .15), E['CATCH'], -13, -.4); place(fx, thud(70, .4), W['boring'], -4); EV.append(W['boring'])
place(fx, paper(.35), W['diwani'] - .04, -9); place(fx, lib('office/stamp_document.wav')[: int(.5 * SR)], W['collect'], -5); place(fx, coinshower(.6, 44, 9), W['taxes2'] - .02, -9)
pen = np.concatenate([paper(.09), np.zeros(1200), paper(.1), np.zeros(900), paper(.12)]); place(fx, pen, W['signed'], -10); place(fx, nrm(EL['creak'][: int(.3 * SR)]), W['chair'], -18)
x = (tt >= CUT['office']) & (tt < CUT['cloth']); river = coinshower(CUT['cloth'] - CUT['office'], 520, 12)[: int(x.sum())]; place(fx, fade(river, .05, .1), CUT['office'], -14); [place(fx, snd('fit/snap/switch_flip'), W['five'] + i * .1, -12, -.4 + .2 * i) for i in range(5)]
place(fx, coinshower(.12, 7, 21), E['GIVE'] + .2, -10, -.1); place(fx, coinshower(.12, 7, 22), E['BACK'] + .24, -10, .2); place(fx, swish(.2, 300, 1800), W['bengals'], -15, -.3)
place(fx, paper(.4), E['PULL'], -7); place(fx, paper(.45), E['PULL'] + .36, -14)
# ---------- a bed per place ----------
def colored(center, width, seed):
    r = np.random.default_rng(seed); b = np.fft.rfft(r.standard_normal((2, N)), axis=1); f = np.fft.rfftfreq(N, 1 / SR); y = np.fft.irfft(b / np.sqrt(np.maximum(f, 20)) * np.exp(-((np.log(np.maximum(f, 1) / center)) ** 2) / width), N, axis=1).T; return y / np.abs(y).max()
def mask(sets):
    m = np.zeros(N); cs = C['cuts'] + [DUR]
    for i, s in enumerate(C['sets']):
        if s in sets: m[int(cs[i] * SR): int(cs[i + 1] * SR)] = 1
    w = int(.06 * SR); return np.convolve(m, np.ones(w) / w, 'same')[:, None]
low, mid, high = colored(90, .6, 1), colored(600, .7, 2), colored(3000, .5, 3); murmur = (band(colored(420, .5, 9)[:, 0], 200, 1500) * (.6 + .4 * np.abs(np.sin(tt * 1.3) * np.sin(tt * 2.17))))[:, None]
birds = np.zeros(N)
for _ in range(150): t0 = R.uniform(0, DUR - .4); d = R.uniform(.06, .16); xx = X(d); f = R.uniform(2600, 4600); y = np.sin(2 * np.pi * (f * xx + R.uniform(-5000, 5000) * xx ** 2)) * np.sin(np.pi * xx / d); i = int(t0 * SR); birds[i:i + len(y)] += y * R.uniform(.2, 1)
amb += (.5 * mid + .25 * birds[:, None]) * mask(['tent']) + (.8 * murmur + .3 * low) * mask(['london']) + (.5 * low + .2 * murmur) * mask(['palace']) + (.4 * mid + .3 * birds[:, None] + .3 * murmur) * mask(['durbar']) + (.5 * high * (.7 + .3 * np.sin(tt * 1.9))[:, None] + .35 * birds[:, None]) * mask(['bank']) + (.9 * low + 1.0 * murmur + .3 * mid) * mask(['field'])
# ---------- music: a plucked figure in D minor, quick and dry; low and bare from "eight years later"; nothing under the last line but three notes ----------
def notes(t0, seq, step, db, sid='mallet/pluck'):
    for k, n in enumerate(seq):
        if n: place(mus, snd(sid, n), t0 + k * step, db, (-.3, .3)[k % 2])
FIG = [['D4', 'A4', 'F4', 'A4', 'D5', 'A4', 'F4', 'E4'], ['C4', 'G4', 'E4', 'G4', 'C5', 'G4', 'E4', 'D4'], ['B3', 'F4', 'D4', 'F4', 'B4', 'F4', 'D4', 'C4'], ['A3', 'E4', 'C4', 'E4', 'A4', 'E4', 'G4', 'E4']]
for b, t0 in enumerate(np.arange(0, CUT['gun'] - .4, 1.76)): notes(t0, FIG[b % 4], .22, -6); notes(t0, [['D3', 'C3', 'B2', 'A2'][b % 4]], 1, -5, 'mallet/marimba')
notes(CUT['crown'], ['D3', None, 'A3', None, 'F3', None, 'E3', None], .55, -4, 'mallet/marimba')
for b, t0 in enumerate(np.arange(CUT['diwani'], CUT['office'] - .3, 1.9)): notes(t0, ['D4', None, 'F4', None, 'E4', None, 'A3', None], .237, -9, 'mallet/celesta')
for b, t0 in enumerate(np.arange(CUT['office'], CUT['closer'] - .6, 1.76)): notes(t0, FIG[b % 4], .22, -8); notes(t0, [['D3', 'C3', 'B2', 'A2'][b % 4]], 1, -5, 'mallet/marimba')
notes(W['receipts'] + .28, ['D5', 'A4', 'D4'], .13, -3, 'mallet/glock')
# ---------- levels ----------
v = read(VD + '/voice.wav', 'highpass=f=70,acompressor=threshold=-24dB:ratio=3:attack=5:release=80:makeup=1'); voice = np.zeros((N, 2)); voice[: min(N, len(v))] = v[:N, None]
voice *= 10 ** ((-14 - lufs(voice)[0]) / 20); fx = np.tanh(fx * 1.2) / 1.2; fx *= 10 ** ((-25 - lufs(fx)[0]) / 20); mus *= 10 ** ((-32 - lufs(mus)[0]) / 20); amb *= 10 ** ((-39 - lufs(amb)[0]) / 20); bed = fx + mus + amb
w = int(.08 * SR); e = np.convolve(np.abs(voice[:, 0]), np.ones(w) / w, 'same'); duck = 1 - .35 * np.clip(e / (e.max() * .25), 0, 1)
for h in EV: duck = np.maximum(duck, np.clip(1 - np.abs(tt - h - .12) / .35, 0, 1))
bed *= duck[:, None]; bed *= 10 ** ((-14 - 15.5 - lufs(bed)[0]) / 20); mix = (voice + bed) * np.clip((DUR - tt) / .2, 0, 1)[:, None]; write(VD + '/mix_prelimit.wav', mix * .7); g = 3.1
for _ in range(6):
    mix = read(VD + '/mix_prelimit.wav', f'acompressor=threshold=-22dB:ratio=1.7:attack=15:release=250:makeup=1,volume={g}dB,aresample=192000,alimiter=limit=0.8:attack=3:release=60:level=false,aresample=48000', 2)[:N]; I = lufs(mix)[0]
    if abs(I + 14) < .15: break
    g += -14 - I
for n, y in [('voice', voice), ('fx', fx), ('music', mus), ('amb', amb), ('bed', bed)]: write(f'{VD}/stems/{n}.wav', y)
write(ROOT + '/public/mix.wav', mix); I, tp, lra = lufs(mix); print(f'mix {I:.1f} LUFS, peak {tp} dBFS, LRA {lra}, {len(mix) / SR:.2f} s; voice minus bed {lufs(voice)[0] - lufs(bed)[0]:.1f} LU')
