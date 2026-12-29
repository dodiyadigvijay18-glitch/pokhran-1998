# Shrink the pauses between words of a voice take, breaths included, then optionally speed up.
# python tools/trim.py <in.mp3> <words.json> <out.wav> <tempo> [long_before_idx...]
# Word gaps come from the transcript, but every cut edge is found from the audio level: from the transcript's word end we walk
# forward while the 10 ms level stays above the speech-tail threshold (max 0.15 s), and from the next word's start we walk BACK
# while the level stays above it (max 0.6 s: the transcript can sit 0.45 s late, as on the second "Walls"), so no tail or first consonant is clipped. The rest of the gap shrinks to its target:
# 60 ms inside a sentence, 90 ms after a comma, 140 ms after a sentence end, 280 ms before the turn and the closer. 5 ms fades.
import sys, json, subprocess, wave, numpy as np
SR = 44100
inp, wj, out, tempo = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
long_before = set(int(a) for a in sys.argv[5:])
y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "quiet", "-i", inp, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32).astype(np.float64)
hop = SR // 100
db = np.array([20 * np.log10(np.sqrt(np.mean(y[i:i + hop] ** 2)) + 1e-9) for i in range(0, len(y) - hop, hop)])
TH = -52.0
NOCUT = set(int(a) for a in __import__("os").environ.get("NOCUT","").split(",") if a)
W = json.load(open(wj))
def fr(t): return max(0, min(len(db) - 1, int(round(t * 100))))
cuts = []  # (a, b) sample ranges to remove
for i in range(len(W) - 1):
    e, s = W[i]['e'], W[i + 1]['s']
    a = fr(e); amax = fr(e + 0.15)
    while a < amax and db[a] > TH: a += 1
    b = fr(s); bmin = fr(s - 0.6)
    while b > bmin and db[b - 1] > TH: b -= 1
    if b <= a: continue
    if (i + 1) in NOCUT: continue
    w = W[i]['w']
    tgt = 0.28 if (i + 1) in long_before else 0.14 if w[-1] in '.?!"' else 0.09 if w[-1] in ',;:' else 0.06
    have = (b - a) / 100
    if have <= tgt + 0.02: continue
    keep = tgt / 2
    cuts.append((int((a / 100 + keep) * SR), int((b / 100 - keep) * SR)))
# head and tail
head = max(0, int((W[0]['s'] - 0.05) * SR))
tail = min(len(y), int((W[-1]['e'] + 0.35) * SR))
segs = []; pos = head
for a, b in cuts:
    segs.append((pos, a)); pos = b
segs.append((pos, tail))
fade = int(0.005 * SR)
parts = []; tmap = []; tn = 0.0
for a, b in segs:
    s = y[a:b].copy()
    if len(s) > 2 * fade:
        s[:fade] *= np.linspace(0, 1, fade); s[-fade:] *= np.linspace(1, 0, fade)
    tmap.append((a / SR, b / SR, tn)); tn += (b - a) / SR; parts.append(s)
z = np.concatenate(parts)
tmp = out + ".tmp.wav"
with wave.open(tmp, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(z, -1, 1) * 32767).astype(np.int16).tobytes())
af = f"atempo={tempo}" if abs(tempo - 1) > 1e-3 else "anull"
subprocess.run(["ffmpeg", "-v", "quiet", "-y", "-i", tmp, "-af", af, "-ar", "48000", out], check=True)
json.dump({"segments": tmap, "tempo": tempo}, open(out.rsplit('.', 1)[0] + "_map.json", "w"))
print(f"{len(cuts)} cuts; {len(y)/SR:.2f} -> {tn:.2f} s, after tempo {tn/tempo:.2f} s; {len(W)} words -> {len(W)/(tn/tempo)*60:.0f} wpm")
