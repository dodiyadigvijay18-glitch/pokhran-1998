// WHERE THINGS ARE in the five new sets, and the events they animate. Metres, y 0 = the ground, +z = toward the lens, +x = screen right.
// Each set has its own origin and is drawn alone (World.tsx picks it by setAt(t)). The tent's layout is in cues.ts.
import words from './words.json';
export type V3 = [number, number, number];
const WD = words as { w: string; s: number; e: number }[], s = (i: number) => WD[i].s;
const F = 1 / 30, snap = (t: number) => Math.round(t * 30) / 30, cl = (x: number) => Math.min(1, Math.max(0, x)), sm = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); }, lerp = (a: number, b: number, u: number) => a + (b - a) * u;
// word anchors of the rest of the film (W.shop = when James says SHOP)
export const W = { robert: s(24), king: s(30), shop: s(35), in1600: s(36), queen: s(38), gave: s(40), merchants: s(43), one: s(44), paper: s(47), nobody: s(48), trade: s(54), east: s(57),
  but: s(58), india: s(60), nothing: s(65), so2: s(66), century: s(69), bowed: s(71), emperors: s(73), begging: s(74), spot: s(77), build: s(79), wh0: s(81), one1: s(82), bigger: s(86), then2: s(88), cannons: s(91),
  young: s(92), bengal: s(96), noticed: s(97), threw: s(99), out: s(101), so3: s(102), sent: s(106), clerk: s(111), three: s(113), men: s(115), waiting: s(116), fifty: s(119),
  but2: s(121), mir: s(126), secret: s(130), offer: s(131), stand: s(132), still: s(133), throne: s(136), yours: s(138), the8: s(139), fired: s(141), and8: s(142), sat: s(145), there: s(146),
  eight: s(147), clive3: s(150), taken: s(153), crown: s(155), asked: s(157), something: s(159), boring: s(162), the10: s(163), diwani: s(164), right: s(166), collect: s(168), taxes2: s(170),
  the11: s(171), lost: s(175), war: s(177), tent: s(181), chair: s(184), table: s(187), signed: s(189), overnight: s(190), twenty: s(192), paying: s(196), london: s(200), five: s(201), windows: s(202), wide: s(203),
  and13: s(204), buy: s(208), taxes3: s(211), bengals: s(212), cloth: s(213), he14: s(214), never: s(215), crown2: s(218), kept: s(221), receipts: s(223), end: WD[WD.length - 1].e, some: s(41), paper2: s(62), worth: s(64), far: s(160), people2: s(194), could: s(151), he2: s(219) };
export const CUT = { shop: snap(W.robert - 0.05), queen: snap(W.in1600 - 0.06), door: snap(W.nobody - 0.1), durbar: snap(W.but - 0.08), bank: snap(W.one1 - 0.14), nawab: snap(W.young - 0.06), march: snap(W.so3 - 0.06), wait: snap(W.waiting - 0.06),
  jafar: snap(W.but2 - 0.06), gun: snap(W.the8 - 0.06), sat: snap(W.and8 - 0.06), crown: snap(W.eight - 0.08), diwani: snap(W.the10 - 0.06), sign: snap(W.the11 - 0.12), office: snap(W.overnight - 0.04), cloth: snap(W.and13 - 0.08), closer: snap(W.he14 - 0.08), end: snap(W.end + 0.6) };
export type SetName = 'tent' | 'london' | 'palace' | 'durbar' | 'bank' | 'field';
export const setAt = (t: number): SetName => (t < CUT.shop ? 'tent' : t < CUT.queen ? 'london' : t < CUT.durbar ? 'palace' : t < CUT.bank ? 'durbar' : t < CUT.march ? 'bank' : t < CUT.crown ? 'field' : t < CUT.office ? 'tent' : t < CUT.cloth ? 'london' : t < CUT.closer ? 'bank' : 'tent');

// ================= LONDON: Leadenhall Street. Shot "shop" (a bright morning) and shot "office" (blue dusk, 1765) =================
// The Company's house: front wall at z = 0, five windows wide, 9 m wide, four floors, 13 m to the eaves. The street is z 0.4..13.
export const LON = { x0: -4.5, x1: 4.5, h: 13, winX: [-3.5, -1.75, 0, 1.75, 3.5], floors: [4.9, 7.6, 10.2], winW: 0.95, winH: 1.7,      // window centres; floors = the window centre heights of the three upper floors
  door: { x: 0, w: 1.4, h: 2.7 }, steps: 0.3,                                                                                               // two steps, 0.15 each, z 0..0.8
  counter: { x: [1.35, 4.35], z: [1.25, 1.85], h: 0.95 }, awning: { y: 2.85, yWall: 3.35, z: 2.35 }, sign: { x: [-4.3, 4.3], y: [3.5, 4.15] }, arms: { x: [1.5, 3.9], y: [1.05, 2.8] } };
export const LON_CLIVE: V3 = [2.6, 0, 0.72], LON_WIFE: V3 = [3.75, 0, 2.55];
export const dusk = (t: number) => t >= CUT.office && t < CUT.cloth;                  // the evening look
// in "office" the five windows of the first floor light one after the other, left to right, on "five windows wide"; the others are already dark
export const windowLit = (t: number, i: number) => dusk(t) && t >= W.five + i * 0.1;
// the river of coins: it comes down the street from the far right (x 24, z 7), bends and climbs the steps into the door. u 0-1 along it
export const RIVER: V3[] = [[26, 0, 7.4], [16, 0, 7.0], [9, 0, 5.6], [4.6, 0, 4.2], [1.4, 0, 2.6], [0.1, 0.05, 1.3], [0, 0.32, 0.1], [0, 0.3, -1.2]];
export const QUEUE: V3[] = [[1.75, 0, 4.15], [3.0, 0, 5.05], [4.4, 0, 5.75], [6.0, 0, 6.45], [7.8, 0, 7.2], [9.8, 0, 7.9], [12.0, 0, 8.3], [14.4, 0, 8.6], [17.0, 0, 8.8], [19.8, 0, 9.0]];   // the people paying, on the near side of it

// ================= PALACE: the Queen's presence chamber, Whitehall, December 1600. Shots "queen" and "door" =================
// Room x -5..5, z -5..7 (open toward the lens), ceiling 6. A dais at the back: step 1 (y 0.18) x -2.2..2.2, z -5..-1.5; step 2 (y 0.36) x -1.8..1.8, z -5..-1.95.
export const PAL = { x: 5, zb: -5, h: 6, step1: { x: 2.2, z: -1.5, y: 0.18 }, step2: { x: 1.8, z: -1.95, y: 0.36 }, throne: [0, 0.36, -3.9] as V3,
  door: { x: 4.9, z: [-1.7, 0.7], h: 3.3 } };                                        // the door to "THE EAST", in the right wall, two leaves hinged at z -1.7 and 0.7, opening away from the room (+x)
export const PAL_QUEEN: V3 = [0, 0.36, -2.55], PAL_KNEEL: V3[] = [[-1.4, 0, -0.75], [1.3, 0, -0.75], [-2.6, 0, -0.75]];
export const DOOR_SLAM = snap(W.nobody + 0.22);
export const doorOpen = (t: number) => { const u = cl((t - (DOOR_SLAM - 5 * F)) / (5 * F)); return 1.35 * (1 - u * u); };   // rad each leaf stands open; 0 = shut
export const RIVALS: V3[] = [[3.55, 0, -0.95], [3.35, 0, 0.1], [2.55, 0, -0.45]];

// ================= DURBAR: a Mughal audience court. Shot "durbar" =================
// The emperor's marble platform: x 0.9..3.4, z -1.9..0.5, top y 0.8, with a canopy on four slim gilt poles at its corners (x 0.95 / 3.35, z -1.85 / 0.45), cloth from y 3.5.
export const DUR = { plat: { x: [0.9, 3.4], z: [-1.9, 0.5], y: 0.8 }, canopy: { y: 3.5, peak: 4.3 }, arcadeZ: -6.5, seat: [2.15, 0.8, -0.55] as V3, board: { c: [2.15, 0.4, 0.53] as V3, w: 1.15, h: 0.5 } };
export const DUR_MEN: V3[] = [[-0.36, 0, 0.15], [-1.15, 0, -0.35]];
export const BOWS = [snap(W.bowed), snap(W.emperors), snap(W.begging), snap(W.spot)];                              // four bows: each time they come up there is a new emperor and a later year
export const reign = (t: number) => BOWS.filter((b) => t >= b + 0.16).length;                                   // 0..4
export const YEARS = ['1995', '1996', '1997', 'MAY 98', '1998'];                                                  // written on the small board on the platform's front

// ================= BANK: the Company's ground on the Hooghly. Shots "bank", "nawab" and "cloth" =================
// Flat bank: x -3.6..12, z -14..9. The river is everything with x < -3.6 (water at y -0.45) and also runs behind, z < -16. The building site is centred on (1.2, 0, -5).
export const BANK = { edge: -3.6, water: -0.45, site: [1.2, 0, -5] as V3, boat: [-6.6, -0.45, -0.6] as V3, ghat: { x: [-4.6, -3.6], z: [-2.2, 1.2] } };
export const STAGE_AT = [snap(W.one1), snap(W.bigger), snap(W.then2 + 0.2)];                                     // the hut, the brick warehouse, the fort
export const stage = (t: number) => STAGE_AT.filter((a) => t >= a).length;                                      // 0 = bare ground, 1, 2, 3. From "nawab" on it is 3
export const rise = (t: number, k: number) => { const u = cl((t - STAGE_AT[k]) / (5 * F)); return 1 - (1 - u) ** 3; };   // each building shoots out of the ground in 5 frames, no overshoot
export const GUN_AT = [0, 1, 2, 3, 4].map((i) => snap(W.cannons + i * 0.08));                                    // five gun muzzles run out of the fort's parapet, one after the other
export const gunOut = (t: number, i: number) => sm((t - GUN_AT[i]) / 0.1);
export const BANK_MEN: V3[] = [[-1.15, 0, -0.5], [0.1, 0, -0.35]], NAWAB0: V3 = [6.5, 0, 0.2], NAWAB1: V3 = [1.3, 0, 0.0];
export const WEAVER: V3 = [1.0, 0, 0.1], CLERK: V3 = [-0.6, 0, 0.15], CLOTH: V3 = [2.15, 0, -0.5];

// ================= FIELD: Plassey, 23 June 1757. Monsoon green, mud, heavy sky. Shots "march", "wait" (zone A, around x 0) and "jafar", "gun", "sat" (zone B, around x 200) =================
// Zone A: Clive at the origin. His 3,000 stand BEHIND him at z 3..16 (shot "march" looks that way, toward +z, with the mango grove behind them at z 18..40). The enemy fills z -38..-120 and x -70..70 (shot "wait" looks toward -z).
export const ZB = 200;
export const FLD = { own: { z: [3.2, 16], x: 11 }, enemy: { z: [-38, -120], x: 70 }, grove: [18, 42] };
// Zone B: Mir Jafar's post. He stands at [200, 0, 0] on a rug; his folding camp chair is at CHAIR_B; his horsemen and foot wait behind him in ranks, z -5..-40; one great gun stands at GUN_B pointing to screen left (-x).
export const JAFAR: V3 = [200, 0, 0.1], CHAIR_B: V3 = [200, 0, -0.05], GUN_B: V3 = [194.6, 0, -0.4], SPY0: V3 = [197.2, 0, 0.5], SPY1: V3 = [198.75, 0, 0.35], SIRAJ_B: V3 = [202.1, 0, -0.5];
export const FIRE = snap(W.fired);                                                                              // the great gun fires: flash, smoke to the left, recoil to the right (0.5 m in 4 frames, then it stays)
export const gunKick = (t: number) => { const u = cl((t - FIRE) / (4 * F)); return 0.5 * (1 - (1 - u) ** 3); };
export const jafarSits = (t: number) => t >= CUT.sat;                                                           // in "sat" the chair is occupied and his ranks sit on the ground too
export const BALLS = [0.06, 0.3, 0.62, 0.95].map((d) => snap(CUT.sat + d));                                     // cannonballs that bounce past behind him in "sat"
void lerp;
