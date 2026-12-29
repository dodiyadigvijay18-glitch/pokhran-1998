// node tools/check.mjs [--audit]  -> out/CHECKS.md: every check, its result and its numbers, in one fixed order.
// A check that was not run is written down as NOT RUN. Paste this table into the delivery note as it is.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const args = process.argv.slice(2);
const run = (cmd, a) => { const r = spawnSync(cmd, a, { encoding: 'utf8', shell: process.platform === 'win32' }); return { code: r.status, out: ((r.stdout ?? '') + (r.stderr ?? '')).trim() }; };
const rows = [], log = [];
const check = (name, cmd, a, last = 1) => { const r = run(cmd, a); rows.push([name, r.code === 0 ? 'PASS' : 'FAIL', r.out.split('\n').slice(-last).join(' / ').slice(0, 300) || 'no errors']); log.push(`### ${name}\n\n${'```'}\n${r.out || '(no output)'}\n${'```'}`); };
fs.mkdirSync('out', { recursive: true });
check('Code (type errors)', 'npx', ['tsc', '--noEmit']);
check('Faces (leaks, flapping mouths, frozen leads)', 'node', ['tools/facecheck.mjs']);
check('Camera speed and who carries each shot', 'npx', ['tsx', 'tools/cam_speed.ts']);
check('Camera outside the set', 'npx', ['tsx', 'tools/cam_check.ts']);
check('Feet, bodies and moving props', 'npx', ['tsx', 'tools/overlap_check.ts']);
if (args.includes('--audit')) check('Picture overlap audit, every frame', 'node', ['tools/audit.mjs']);
else rows.push(['Picture overlap audit, every frame', 'NOT RUN', 'run again with --audit before the final render']);
for (const [n, dir] of [['Movement strips looked at', 'out/strips'], ['Stills looked at', 'out/stills']]) { const k = fs.existsSync(dir) ? fs.readdirSync(dir).length : 0; rows.push([n, k ? 'BY EYE' : 'NOT RUN', k ? `${k} files in ${dir}: say what you saw in each` : `nothing in ${dir}`]); }
rows.push(['Soundtrack', fs.existsSync('public/mix.wav') ? 'BY EAR' : 'NOT RUN', fs.existsSync('public/mix.wav') ? 'public/mix.wav is there: give its loudness and earshot numbers' : 'no public/mix.wav: the film would be silent']);
fs.writeFileSync('out/CHECKS.md', `# Checks, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}\n\n| Check | Result | Numbers |\n|---|---|---|\n${rows.map((r) => `| ${r.map((x) => x.replaceAll('|', '/')).join(' | ')} |`).join('\n')}\n\n${log.join('\n\n')}\n`);
for (const r of rows) console.log(r[1].padEnd(8), r[0], '-', r[2]);
console.log('wrote out/CHECKS.md'); if (rows.some((r) => r[1] === 'FAIL')) process.exitCode = 1;
