// Timeline of the bridge short: shots timed to the the voice words (~/bridge-short/voice/words.json),
// story physics (column position, march phase, deck bounce, collapse) and the camera grammar measured in the
// reference study: continuous slow push-ins; symmetric ease-in-out moves ~23 f (10 in / 10 out), peak ~15 px/f at 720p;
// big reframes are cuts; impacts are 7-frame kicks that flip sign every frame; no hand-held float.
export const FPS = 30;
export const TOTAL = 2029; // 26 VO beats, 67.63 s (out/shots-plan.json)
export const D0 = 6.0; // bank top + deck height (m)

// ---- tata letak padang bunga ("Gimana Kalau Lebah Hilang?") - dipakai bee.ts + bees.ts ----
const G = D0; // permukaan padang
export const C1: V3 = [0.5, D0, 1.0];   // rumpun bunga utama (subjek macro)
export const C2: V3 = [-6.0, D0, -4.0];  // rumpun bunga kedua (kupu-kupu)
export const HIVE: V3 = [7.5, D0, -3.5]; // peternakan lebah
export const POND: V3 = [-13.0, D0, -9.0]; // kolam
export const FIELD = { x0: 17, x1: 40, z0: -30, z1: -6 }; // ladang padi/gandum
export const FENCE = { x0: 9.0, x1: 19.0, z: 6.4 };
export const PERCH: V3 = [13.4, D0 + 1.22, 6.42]; // burung hinggap di pagar
export const HALF = 27; // towers at z = +-27, span 54 m
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75]; // swing pivot base (x, ground y, z)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (tau = story time in seconds) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4); // z of the front row, marching toward -z
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1; // 1 Hz cycle = 2 steps/s, footfalls at 0 and 0.5
export const SNAP = 34.62, DROP0 = 36.35, DROP1 = 36.95;
export const amp = (tau: number) =>
  lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau); // "a little harder every step"
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26); // 1 on the near half, 0 at the far tower
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;

export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);

export type Light = "day" | "golden";
export type Crowd = "march" | "fall" | "water" | "bank" | "tourists" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
/** one shot per VO beat (voice/words.json), frames from out/shots-plan.json (+ kick frame per beat).
 *  The template world is still the bridge town, so every shot keeps crowd "none" and the bridge at rest.
 *  Beat -> framing: see SHOT_CAM below; scene changes (3, 7, 12, 15, 17, 21) crossfade.
 */
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 87, light: "day", crowd: "none", tau: (t) => t, towns: true },
  { id: 2, a: 87, b: 171, light: "day", crowd: "none", tau: (t) => t, towns: true },
  { id: 3, a: 171, b: 257, light: "day", crowd: "none", tau: (t) => t },
  { id: 4, a: 257, b: 347, light: "day", crowd: "none", tau: (t) => t },
  { id: 5, a: 347, b: 428, light: "day", crowd: "none", tau: (t) => t },
  { id: 6, a: 428, b: 491, light: "day", crowd: "none", tau: (t) => t },
  { id: 7, a: 491, b: 605, light: "day", crowd: "none", tau: (t) => t },
  { id: 8, a: 605, b: 671, light: "day", crowd: "none", tau: (t) => t },
  { id: 9, a: 671, b: 753, light: "day", crowd: "none", tau: (t) => t },
  { id: 10, a: 753, b: 838, light: "day", crowd: "none", tau: (t) => t },
  { id: 11, a: 838, b: 924, light: "day", crowd: "none", tau: (t) => t },
  { id: 12, a: 924, b: 1004, light: "day", crowd: "none", tau: (t) => t, towns: true },
  { id: 13, a: 1004, b: 1085, light: "day", crowd: "none", tau: (t) => t },
  { id: 14, a: 1085, b: 1159, light: "day", crowd: "none", tau: (t) => t },
  { id: 15, a: 1159, b: 1238, light: "day", crowd: "none", tau: (t) => t, towns: true },
  { id: 16, a: 1238, b: 1318, light: "day", crowd: "none", tau: (t) => t },
  { id: 17, a: 1318, b: 1396, light: "day", crowd: "none", tau: (t) => t },
  { id: 18, a: 1396, b: 1471, light: "day", crowd: "none", tau: (t) => t },
  { id: 19, a: 1471, b: 1539, light: "day", crowd: "none", tau: (t) => t },
  { id: 20, a: 1539, b: 1622, light: "day", crowd: "none", tau: (t) => t },
  { id: 21, a: 1622, b: 1695, light: "golden", crowd: "none", tau: (t) => t, towns: true },
  { id: 22, a: 1695, b: 1777, light: "golden", crowd: "none", tau: (t) => t },
  { id: 23, a: 1777, b: 1864, light: "golden", crowd: "none", tau: (t) => t },
  { id: 24, a: 1864, b: 1939, light: "golden", crowd: "none", tau: (t) => t, towns: true },
  { id: 25, a: 1939, b: 2014, light: "golden", crowd: "none", tau: (t) => t, towns: true },
  { id: 26, a: 2014, b: 2029, light: "golden", crowd: "none", tau: (t) => t, towns: true },
];
/** crossfades (frames) at scene changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 3: 8, 7: 8, 12: 8, 15: 8, 17: 8, 21: 8 };
export const FLASH_AT = 87;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

/** this short has no collapsing structure: the bridge stays at rest for every shot (world.ts poses it via deckY) */
export const bridgeState = (_id: number, _t: number): BridgeState => ({ bounce: 0, drop: 0, snap: 0, collapsed: false });

// ---------------- camera ----------------
// Grammar (motion.md): every move is a symmetric smootherstep glide of 18-40 f (peak speed = 1.875 x distance / dur,
// so dur >= 0.075 x the move in 720p px keeps the peak near the reference 14-25 px/f); a reframe bigger than about
// half a frame width or 40 % zoom is a hard cut on its key frame. Glides are centred on the old key frame (the
// whoosh in the sound mix peaks there), so a glide key starts dur/2 earlier. Holds push in (dolly toward the look
// point or a fov zoom near walls/towers): 0.15-0.35 %/f, ~0.6 %/f for ~35 f on the punch words. Rolls of 4-8 deg
// over >= 18 f on emphasis beats, held tilt <= 0.07 rad.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const Fz = (id: number, f: number) => front(SHOTS[id - 1].tau(T(f)));
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put, for lenses next to towers / houses): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// near-left anchorage where the bolt lives, and the free end of the snapped backstay
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];

export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};

// ---- framings: one key per shot, so every beat change is a hard cut on the beat frame ----
// Versi padang bunga: 26 framing, satu per beat VO. Semua hold masih merayap (pushK), gerak lambat, roll <= 4.5 deg.
type Preset = (f: number, a: number) => Shot;
const gz = (f: number, z0: number, dz: number) => z0 - dz * (f / FPS); // luncuran z terbatas
const meadowWide = (f: number, a: number) => zoom([1.5, G + 5.2, 26], [0.5, G + 1.2, -3], 46, pushK(f, a, 0.0018));
const meadowWide2 = (f: number, a: number) => zoom([6.5, G + 3.6, 20], [-2.0, G + 1.2, -7], 46, pushK(f, a, 0.0016));
const emptyMeadowWide = (f: number, a: number) => zoom([-1.5, G + 3.2, 22], [0.5, G + 1.0, -9], 46, pushK(f, a, 0.0014));
const sunWide = (f: number, a: number) => zoom([2.8, G + 3.6, 21], [1.2, G + 6.0, -60], 44, pushK(f, a, 0.0012));
const flowerMacro = (f: number, a: number) => dolly([2.4, G + 1.55, 5.6], [C1[0], G + 1.25, C1[2]], pushK(f, a, 0.0022), { fov: 34, roll: 0.012 });
const flowerGlide = (f: number, a: number) => { const Z = gz(f - a, 8.6, 0.5); return dolly([2.4, G + 1.5, Z], [0.4, G + 1.2, Z - 5], pushK(f, a, 0.002), { fov: 38 }); };
const emptyFlowerCU = (f: number, a: number) => dolly([2.4, G + 1.5, 4.8], [0.6, G + 1.15, 1.0], pushK(f, a, 0.0016), { fov: 32, roll: -0.02 });
const pollinationMacro = (f: number, a: number) => dolly([2.3, G + 1.45, 5.0], [0.6, G + 1.05, 1.6], pushK(f, a, 0.0014), { fov: 26, roll: 0.02 });
const hiveWide = (f: number, a: number) => zoom([4.4, G + 2.2, 3.2], [HIVE[0], G + 1.1, HIVE[2]], 40, pushK(f, a, 0.0018));
const hiveEmptyCU = (f: number, a: number) => dolly([6.0, G + 1.3, 0.4], [HIVE[0], G + 0.95, HIVE[2]], pushK(f, a, 0.0025), { fov: 34, roll: 0.018 });
const emptyOrchard = (f: number, a: number) => zoom([10.5, G + 2.3, 13.5], [14, G + 3.0, 8.0], 40, pushK(f, a, 0.0016));
const fieldWide = (f: number, a: number) => zoom([8, G + 4.4, 4], [26, G + 1.0, -18], 44, pushK(f, a, 0.0014));
const fieldLow = (f: number, a: number) => dolly([16.5, G + 0.9, 1.5], [30, G + 1.1, -16], pushK(f, a, 0.0022), { fov: 40, roll: -0.03 });
const fieldGlide = (f: number, a: number) => { const Z = gz(f - a, 4, 0.22); return dolly([18, G + 1.3, Z], [34, G + 1.0, Z - 24], pushK(f, a, 0.0018), { fov: 42 }); };
const grainCU = (f: number, a: number) => dolly([21.5, G + 1.15, -6.0], [24.5, G + 1.35, -9.0], pushK(f, a, 0.003), { fov: 32, roll: 0.02 });
const grainMacro = (f: number, a: number) => dolly([24.2, G + 1.25, -7.4], [25.2, G + 1.4, -9.6], pushK(f, a, 0.0035), { fov: 28 });
const birdPerch = (f: number, a: number) => dolly([15.6, G + 2.4, 9.4], [13.3, G + 1.25, 6.3], pushK(f, a, 0.002), { fov: 34 });
const pondLow = (f: number, a: number) => dolly([-7, G + 1.3, -1.5], [-13.5, G + 0.3, -9.5], pushK(f, a, 0.0018), { fov: 42, roll: 0.03 });
const butterflyMacro = (f: number, a: number) => dolly([-4.4, G + 1.45, 0.9], [C2[0] - 0.1, G + 1.05, C2[2] + 1.6], pushK(f, a, 0.0028), { fov: 32 });
const birdGlide = (f: number, a: number) => dolly([-14, G + 3.0, 8], [-2, G + 2.0, -12], pushK(f, a, 0.0016), { fov: 44, roll: -0.025 });
const goldenWide = (f: number, a: number) => zoom([1.5, G + 4.4, 24], [0.5, G + 1.6, -4], 46, pushK(f, a, 0.0016));
const goldenHiveMS = (f: number, a: number) => dolly([4.2, G + 1.9, 2.2], [HIVE[0], G + 1.05, HIVE[2]], pushK(f, a, 0.0022), { fov: 38 });
const goldenFlowerCU = (f: number, a: number) => dolly([2.6, G + 1.4, 5.0], [0.5, G + 0.95, 1.1], pushK(f, a, 0.0014), { fov: 24, roll: -0.015 });
const goldenBeeMacro = (f: number, a: number) => dolly([2.5, G + 1.5, 5.6], [0.6, G + 1.05, 1.3], pushK(f, a, 0.0014), { fov: 22, roll: -0.015 });
const goldenMeadowMS = (f: number, a: number) => zoom([-2.5, G + 2.6, 14], [0.5, G + 1.4, -2], 44, pushK(f, a, 0.0014));
const craneOut = (f: number, a: number) => { const u = glide((f - a) / 90); return { pos: [-2.0 - 6 * u, G + 2.2 + 10 * u, 6 + 30 * u] as V3, look: [0.5, G + 1.6 + 0.6 * u, -8 - 6 * u] as V3, fov: 44 + 8 * u, roll: -0.02 - 0.02 * u }; };
const PRESETS: Record<string, Preset> = { meadowWide, meadowWide2, emptyMeadowWide, sunWide, flowerMacro, flowerGlide, emptyFlowerCU, pollinationMacro, hiveWide, hiveEmptyCU, emptyOrchard, fieldWide, fieldLow, fieldGlide, grainCU, grainMacro, birdPerch, pondLow, butterflyMacro, birdGlide, goldenWide, goldenHiveMS, goldenFlowerCU, goldenBeeMacro, goldenMeadowMS, craneOut };
/** framing name per shot (index + 1 = shot id) */
const SHOT_CAM: string[] = ["meadowWide", "flowerMacro", "sunWide", "flowerGlide", "hiveWide", "emptyFlowerCU", "hiveEmptyCU", "pollinationMacro", "emptyMeadowWide", "emptyOrchard", "fieldWide", "fieldLow", "birdPerch", "meadowWide2", "pondLow", "grainCU", "fieldGlide", "grainMacro", "butterflyMacro", "birdGlide", "goldenWide", "goldenHiveMS", "goldenFlowerCU", "goldenBeeMacro", "goldenMeadowMS", "craneOut"];
export const CAMS: Key[][] = [[] as Key[], ...SHOTS.map((s, i) => [{ f: s.a, dur: 0, cut: true, s: (f: number) => PRESETS[SHOT_CAM[i]](f, s.a) }])];

// impact kicks (reference v14): the image offset flips sign every frame (~3 px at 720p per unit), decays to 0 in
// 7 f, roll +-0.23 deg per unit; they start on the first frame at/after the event. No hand-held float.
const KICKS: [number, number][] = [[2.67, 0.8], [11.33, 0.6], [17.23, 0.7], [27.7, 0.9], [38.4, 0.7], [51.07, 0.6], [61.9, 0.7], [66.9, 0.9]];

export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
/** Lens blur per shot (thin lens). cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp.
 *  Reference: DOF on in ~1/3 of shots; when on, background sigma720 CU 4.2, MS 4.0, FS 2.7, WS 1.9,
 *  foreground objects 4-8 (disc radius at 1080p = 3 x sigma720). Establishing/wide/most full shots stay sharp.
 *  Entries switch on cuts (no dur) or ramp with the camera glide they share f/dur with. focus = world point (else the
 *  camera look point). */
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
// focus = titik dunia yang difokus lensa (else look kamera).
export const DOF: Dof[] = [
  { f: 0, cInf: 0 },                                                        // 1 padang lebar
  { f: 87, cInf: 12, focus: () => [C1[0], G + 1.25, C1[2]] },                // 2 macro bunga + lebah
  { f: 171, cInf: 0 },                                                      // 3 matahari tetap terbit
  { f: 257, cInf: 8, focus: (f: number) => [0.4, G + 1.2, gz(f, 8.6, 0.5) - 5] }, // 4 glide bunga
  { f: 347, cInf: 6, focus: () => [HIVE[0], G + 1.1, HIVE[2]] },             // 5 sarang lebar
  { f: 428, cInf: 12, focus: () => [C1[0], G + 1.2, C1[2]] },                // 6 bunga kosong
  { f: 491, cInf: 10, focus: () => [HIVE[0], G + 0.95, HIVE[2] + 0.3] },     // 7 sarang kosong CU
  { f: 605, cInf: 18, focus: () => [C1[0], G + 1.2, C1[2]] },               // 8 macro penyerbukan
  { f: 671, cInf: 0 },                                                      // 9 padang kosong lebar
  { f: 753, cInf: 7, focus: () => [14, G + 3.0, 8] },                        // 10 kebun buah
  { f: 838, cInf: 0 },                                                      // 11 ladang lebar
  { f: 924, cInf: 6 },                                                      // 12 ladang rendah
  { f: 1004, cInf: 14, focus: () => [PERCH[0], PERCH[1], PERCH[2]] },        // 13 burung di pagar
  { f: 1085, cInf: 0 },                                                     // 14 padang lebar 2
  { f: 1159, cInf: 8 },                                                     // 15 tepi kolam
  { f: 1238, cInf: 12, focus: () => [24.5, G + 1.35, -9.0] },                // 16 bulir padi CU
  { f: 1318, cInf: 0 },                                                     // 17 glide ladang
  { f: 1396, cInf: 18, focus: () => [25.2, G + 1.4, -9.6] },                 // 18 macro bulir
  { f: 1471, cInf: 12, focus: () => [C2[0] - 0.1, G + 1.05, C2[2] + 1.6] },  // 19 macro kupu-kupu
  { f: 1539, cInf: 8 },                                                     // 20 burung melintas
  { f: 1622, cInf: 0 },                                                     // 21 padang keemasan
  { f: 1695, cInf: 8, focus: () => [HIVE[0], G + 1.05, HIVE[2]] },           // 22 sarang keemasan
  { f: 1777, cInf: 12, focus: () => [C1[0], G + 1.2, C1[2]] },               // 23 bunga keemasan CU
  { f: 1864, cInf: 18, focus: () => [C1[0], G + 1.2, C1[2]] },               // 24 macro lebah
  { f: 1939, cInf: 8 },                                                     // 25 padang keemasan MS
  { f: 2014, cInf: 0 },                                                     // 26 crane out + matahari
];

export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts prop() */
// pos = base point (prop()'s x, y, z: the model's base sits on y), s = height in metres (prop()'s h), yaw in radians.
// They sit at 0.3-0.5 x the focus distance and cover 10-25 % of one frame edge, never a face; they are meant to be
// in front of the lens, so build them outside prop()'s sight-line test.
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [
  // range tetap di dalam satu shot; bee.ts menampilkan satu entri hanya di shot-nya.
  // Hanya shot lebar: objek dekat lensa di shot macro/CU menutup seluruh frame (diuji & dibuang).
  { a: 0, b: 87, kit: "flower_yellowA", pos: [3.4, D0, 20.5], s: 1.7, yaw: 0.4 },
  { a: 838, b: 924, kit: "plant_bushDetailed", pos: [12.5, D0, -1.5], s: 1.4, yaw: 0.4 },
  { a: 1004, b: 1085, kit: "plant_bushDetailed", pos: [16.3, D0, 8.3], s: 1.0, yaw: 0.4 },
  { a: 1622, b: 1695, kit: "flower_yellowA", pos: [3.2, D0, 14.5], s: 2.0, yaw: 0.4 },
];

