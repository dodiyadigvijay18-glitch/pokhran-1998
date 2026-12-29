// node tools/stills.mjs <prefix> <frame> [frame...]  -> out/stills/<prefix>_<frame>.jpg (bundles once)
import path from 'node:path';
import { bundle as __makeBundle } from '@remotion/bundler'; import { rmSync as __rmBundle } from 'node:fs'; const bundle = async (...a) => { const dir = await __makeBundle(...a); if (!a[0]?.outDir) process.on('exit', () => { try { __rmBundle(dir, { recursive: true, force: true }); } catch {} }); return dir; }; /* deletes its temp bundle on exit */
import { selectComposition, renderStill } from '@remotion/renderer';
const [prefix, ...frames] = process.argv.slice(2), root = path.resolve(import.meta.dirname, '..');
const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts') }), inputProps = { noAudio: true };
const composition = await selectComposition({ serveUrl, id: process.env.COMP || 'Film', inputProps, chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000 });
for (const f of frames) {
  const output = path.join(root, 'out/stills', `${prefix}_${f}.jpg`);
  await renderStill({ serveUrl, composition, frame: Number(f), output, inputProps, imageFormat: 'jpeg', jpegQuality: 88, chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000 });
  console.log('wrote', output);
}
