// ACTING HELPERS. Rules: references/acting/ACTING.md (quiet beats), references/reactions/REACTIONS.md (physical), references/faces/FACES.md (big faces).
import type { CharSpec } from './draw';
import { clamp } from './cues';
type P = Partial<CharSpec>;
export const within = (t: number, a: number, b: number) => t >= a && t < b;
export const set = (s: CharSpec, d: P) => Object.assign(s, d);
export const ease = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
// ONE ACTION: 0 at rest, a slow wind-up to -0.18 over `wind` s (6-12 frames), then to 1 in `hit` s (3-7 frames), then it holds. No overshoot.
export const act = (t: number, at: number, wind = 0.3, hit = 0.14) => (t < at - wind ? 0 : t < at ? -0.18 * ease((t - (at - wind)) / wind) : -0.18 + 1.18 * (1 - (1 - clamp((t - at) / hit)) ** 3));
// A FACE for a phrase: wear it from a to b. Make each window start exactly where the last one ends.
export const wear = (s: CharSpec, t: number, a: number, b: number, d: P) => { if (within(t, a, b)) set(s, d); };
// two or three quick faces, 0.08 s each, ending exactly on the beat. One per big beat at most
export const flick = (s: CharSpec, t: number, at: number, seq: P[]) => seq.forEach((d, i) => { const a = at - 0.08 * (seq.length - i); if (within(t, a, a + 0.08)) set(s, d); });
// the eyes jump to something and come back. Never slide them
export const glance = (s: CharSpec, t: number, a: number, b: number, look: number) => { if (within(t, a, b)) s.look = look; };
// a speaking, laughing or sobbing mouth: only when the viewer hears that character. A new shape every 2 frames, closed about every 5th
const FLAP: CharSpec['mouth'][] = ['open', 'o', 'teeth', 'smile', 'line'];
export const talk = (s: CharSpec, t: number, seed: number) => { const k = Math.floor(t * 15), h = Math.sin(k * 12.9 + seed * 78.2) * 43758.5; s.mouth = k % 5 === 4 ? 'line' : FLAP[Math.floor((h - Math.floor(h)) * 4)]; };
// A HIT squashes the body for 4-5 frames and lets go. Physical hits and landings only: feelings never change anyone's size
export const squash = (t: number, at: number, k = 0.14) => { const u = t - at; return u < 0 ? 0 : u < 0.04 ? (-k * u) / 0.04 : -k * (1 - clamp((u - 0.04) / 0.12)) ** 3; };
