# python tools/changed.py <old.mp4> <new.mp4>  -> which frames differ between two versions of a film.
# After a fix, only the shots you meant to touch may be listed. Needs ffmpeg and numpy.
import subprocess, sys
import numpy as np
W, H, LIMIT = 135, 240, 1.5
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', f'scale={W}:{H},format=rgb24', '-f', 'rawvideo', '-'], capture_output=True)
    if r.returncode: sys.exit(r.stderr.decode())
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, H, W, 3).astype(np.int16)
a, b = load(sys.argv[1]), load(sys.argv[2]); n = min(len(a), len(b))
d = np.abs(a[:n] - b[:n]).reshape(n, -1, 24 * 3).mean(axis=2).max(axis=1)   # the worst small patch, so a small change still shows
runs, s = [], None
for i in range(n + 1):
    hit = i < n and d[i] > LIMIT * 4
    if hit and s is None: s = i
    if not hit and s is not None: runs.append((s, i - 1)); s = None
print(f'{len(a)} and {len(b)} frames' + ('' if len(a) == len(b) else '  DIFFERENT LENGTH'))
print('changed: ' + (', '.join(f'{x}-{y}' for x, y in runs) if runs else 'nothing'))
