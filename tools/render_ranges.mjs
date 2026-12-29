// node tools/render_ranges.mjs <outPrefix> a-b [a-b...]  -> out/<prefix>_<a>.mp4 per range (muted, no captions)
import path from 'node:path';
import { bundle as __makeBundle } from '@remotion/bundler'; import { rmSync as __rmBundle } from 'node:fs'; const bundle = async (...a) => { const dir = await __makeBundle(...a); if (!a[0]?.outDir) process.on('exit', () => { try { __rmBundle(dir, { recursive: true, force: true }); } catch {} }); return dir; }; /* deletes its temp bundle on exit */
import { selectComposition, renderMedia } from '@remotion/renderer';
const [prefix, ...ranges] = process.argv.slice(2);
const root = path.resolve(import.meta.dirname, '..');
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') });
const inputProps = { noAudio: true, noCaptions: true, look: 'base' };
const composition = await selectComposition({ serveUrl, id: process.env.COMP || 'Film', inputProps, chromiumOptions: { gl: 'angle' } });
for (const r of ranges) {
  const [a, b] = r.split('-').map(Number);
  const outputLocation = path.join(root, 'out', `${prefix}_${a}.mp4`);
  await renderMedia({ serveUrl, composition, codec: 'h264', crf: 17, frameRange: [a, b], outputLocation, inputProps, muted: true, chromiumOptions: { gl: 'angle' }, concurrency: Number(process.env.CONC || 4), timeoutInMilliseconds: 180000 });
  console.log('wrote', outputLocation);
}
