// WHO DOES WHAT, WHEN. A pure function of t. The test scene is one physical take, so it all lives in hookScene.ts.
import type { CharSpec } from './draw';
import { V3, shotNo } from './cues';
import { hookCast } from './hookScene';
import { filmCast } from './film';
export type Actor = { id: string; spec: CharSpec; pos: V3; facing: 1 | -1; roll?: number; s?: number; pivot?: number; raw?: boolean; noShadow?: boolean; tilt?: number;
  air?: boolean; ground?: boolean; lie?: boolean; seat?: boolean; allow?: string[]; post?: (s: CharSpec) => Partial<CharSpec> };
export const LEADS = ['clive', 'shah', 'queen', 'man0', 'nawab', 'jafar', 'weaver'];
export const CALM: Record<string, string> = { officer_1: 'the Company officer has seen this before: his blank face sells the stunt', shah_13: 'he is in the background of this shot', shah_18: 'background', clive_9: 'seen from behind', man0_5: 'bows, his face stays humble' };
export function castAt(t: number, cam: V3): Actor[] { const n = shotNo(t); return (n === 1 ? hookCast(t, cam) : filmCast(t, cam)).map((a) => ({ ...a, id: `${a.id}_${n}` })); }
