// node tools/audit.mjs [from] [to]  -> out/audit.jsonl (one line per frame), summary to stdout
// Picture-based overlap audit: see src/audit.tsx.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { bundle as __makeBundle } from '@remotion/bundler'; import { rmSync as __rmBundle } from 'node:fs'; const bundle = async (...a) => { const dir = await __makeBundle(...a); if (!a[0]?.outDir) process.on('exit', () => { try { __rmBundle(dir, { recursive: true, force: true }); } catch {} }); return dir; }; /* deletes its temp bundle on exit */
import { selectComposition, renderFrames } from '@remotion/renderer';

const root = path.resolve(import.meta.dirname, '..');
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const inputProps = { noAudio: true, noCaptions: true, audit: true };
const composition = await selectComposition({ serveUrl, id: process.env.COMP || 'Film', inputProps, chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000 });
const a = Number(process.argv[2] ?? 0), b = Number(process.argv[3] ?? composition.durationInFrames - 1);
const outFile = path.join(root, process.env.AUDIT_OUT || 'out/audit.jsonl'); fs.mkdirSync(path.dirname(outFile), { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
const rows = new Map();
await renderFrames({
  serveUrl, composition, inputProps, imageFormat: 'jpeg', jpegQuality: 10, outputDir: tmp, frameRange: [a, b],
  concurrency: Number(process.env.CONC || 4), chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 180000,
  onStart: () => {}, onFrameUpdate: () => {},
  onBrowserLog: (l) => { if (l.text.startsWith('AUDIT ')) { const r = JSON.parse(l.text.slice(6)); rows.set(r.f, r); } },
});
fs.rmSync(tmp, { recursive: true, force: true });
const list = [...rows.values()].sort((x, y) => x.f - y.f);
fs.writeFileSync(outFile, list.map((r) => JSON.stringify(r)).join('\n'));
// contacts kept on purpose live in tools/audit_keep.json: [{ "id": "hero_1", "with": "crate", "why": "his hands hold it", "from": 0, "to": 70 }].
// `with` is the object's or the other actor's name as printed below; from/to are optional frames. They are counted apart, never hidden
const keepFile = path.join(root, 'tools/audit_keep.json'), keep = fs.existsSync(keepFile) ? JSON.parse(fs.readFileSync(keepFile, 'utf8')) : [], used = new Map();
const kept = (f, id, other) => { const k = keep.find((x) => f >= (x.from ?? 0) && f <= (x.to ?? 1e9) && ((id.startsWith(x.id) && other.includes(x.with)) || (other.startsWith(x.id) && id.includes(x.with)))); if (k) used.set(k, (used.get(k) ?? 0) + 1); return !!k; };
const open = new Map(); let bad = 0;
for (const r of list) {
  const l = [...r.hits.filter((h) => !kept(r.f, h.id, h.what)).map((h) => `${h.id} x ${h.what}`), ...r.pairs.filter((q) => !kept(r.f, q.a, q.b)).map((q) => `${q.a} x ${q.b}`)];
  if (l.length) bad++; for (const k of l) (open.get(k) ?? open.set(k, []).get(k)).push(r.f);
}
for (const [k, n] of used) console.log(`kept on purpose: ${k.id} x ${k.with}, ${n} frames (${k.why})`);
for (const [k, l] of open) console.log(`FLAG ${k}: frames ${l[0]}-${l[l.length - 1]} (${l.length})`);
const asked = b - a + 1;
console.log(`${list.length} of ${asked} frames audited, ${bad} flagged -> ${outFile}`);
if (bad || list.length < asked) process.exitCode = 1;
