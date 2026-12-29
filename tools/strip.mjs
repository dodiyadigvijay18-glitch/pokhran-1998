// node tools/strip.mjs <name> <from> <to>  -> out/strips/<name>.jpg: every second frame of a beat, left to right, top to bottom.
// Movement is judged on these, never on single stills: one strip per hit, fall and big face.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { bundle as __makeBundle } from '@remotion/bundler'; import { rmSync as __rmBundle } from 'node:fs'; const bundle = async (...a) => { const dir = await __makeBundle(...a); if (!a[0]?.outDir) process.on('exit', () => { try { __rmBundle(dir, { recursive: true, force: true }); } catch {} }); return dir; }; /* deletes its temp bundle on exit */
import { selectComposition, renderFrames } from '@remotion/renderer';
const [name, a, b] = process.argv.slice(2), root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'out/strips', `${name}.jpg`);
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') }), inputProps = { noAudio: true, noCaptions: true };
const composition = await selectComposition({ serveUrl, id: process.env.COMP || 'Film', inputProps, chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000 });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'strip-'));
await renderFrames({ serveUrl, composition, inputProps, imageFormat: 'jpeg', jpegQuality: 85, outputDir: tmp, frameRange: [Number(a), Number(b)], everyNthFrame: 2, concurrency: Number(process.env.CONC || 3), chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000, onStart: () => {}, onFrameUpdate: () => {} });
const files = fs.readdirSync(tmp).filter((f) => f.endsWith('.jpeg')).sort(); files.forEach((f, i) => fs.renameSync(path.join(tmp, f), path.join(tmp, `s${String(i).padStart(4, '0')}.jpg`)));
fs.mkdirSync(path.dirname(out), { recursive: true });
const cols = Math.min(8, files.length), rows = Math.ceil(files.length / cols);
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(tmp, 's%04d.jpg'), '-vf', `scale=150:-1,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', out], { encoding: 'utf8' });
fs.rmSync(tmp, { recursive: true, force: true });
if (r.status) { console.error(r.stderr); process.exit(1); }
console.log(`wrote ${out}: ${files.length} frames, ${a} to ${b} step 2, ${cols} per row`);
