# The script's own words with the recording's times -> src/words.json. The script is ../voice/script.txt: plain text, [tags] are ignored.
# python tools/align.py ../voice/voice_words.json      real times, from transcribe.py. Lists every word that differs from the script and fails if one is missing
# python tools/align.py --guess [words a minute]       made-up times (215), for the test scene before anything is recorded
import json, sys, re, difflib, os
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '../src/words.json')
S = re.sub(r'\[[^\]]*\]', ' ', open(os.path.join(here, '../../voice/script.txt'), encoding='utf-8-sig').read()).split()
norm = lambda x: re.sub(r'[^a-z0-9]', '', x.lower())
S = [w for w in S if norm(w)]
def spread(ws, a, b):   # share a stretch of time between words, by length
    L = sum(len(w) + 2 for w in ws); r = []; span = b - a
    for w in ws: d = span * (len(w) + 2) / L; r.append({'w': w, 's': round(a, 3), 'e': round(a + d, 3)}); a += d
    return r
if sys.argv[1] == '--guess':
    wpm = float(sys.argv[2]) if len(sys.argv) > 2 else 215; R = spread(S, 0, len(S) / wpm * 60); bad = 0
    print(f'{len(S)} words, GUESSED times at {wpm:.0f} words a minute, {R[-1]["e"]:.1f} s. Replace them once the take exists')
else:
    W = json.load(open(sys.argv[1], encoding='utf8')); R = []; bad = 0
    for op, a, b, c, d in difflib.SequenceMatcher(None, [norm(x['w']) for x in W], [norm(x) for x in S], autojunk=False).get_opcodes():
        if op == 'equal': R += [{'w': S[c + k], 's': W[a + k]['s'], 'e': W[a + k]['e']} for k in range(b - a)]; continue
        print(f'{op:8} heard {[x["w"] for x in W[a:b]]}  script {S[c:d]}  at {W[min(a, len(W) - 1)]["s"]:.2f} s')
        if op == 'replace': R += spread(S[c:d], W[a]['s'], W[b - 1]['e'])          # a number or a name written another way: listen to it
        else:
            bad += 1
            if op == 'insert': t = W[a - 1]['e'] if a else 0; R += spread(S[c:d], t, t + 0.02)
    print(f'{len(S)} script words, {len(W)} heard, {bad} missing or extra. ' + ('FIX: transcribe that moment alone before trusting it' if bad else 'Every difference above is a spelling to check by ear' if len(W) != len(S) else 'ok'))
json.dump(R, open(out, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print('wrote src/words.json')
if bad: sys.exit(1)
