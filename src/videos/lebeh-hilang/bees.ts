// Lebah, kupu-kupu, lalat, burung untuk "Gimana Kalau Lebah Hilang?" —
// semua digambar sebagai kartu 2D datar (Pen) di dalam dunia padang bunga 3D.
// Ruang gambar 600 x 1000 seperti cast.ts: titik (300, 500) = pusat makhluk.
import { Pen, INK } from "./toon";
import type { Place, Stage, FxPlace } from "./cast";
import { D0, SHOTS, C1, HIVE, C2, PERCH } from "./story";

const rad = (d: number) => (d * Math.PI) / 180;
const LIGHT = -2.3; // cahaya dari kiri-atas kanvas
const ep = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 36): [number, number][] => {
  const r = rad(rot), out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    out.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return out;
};
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- lebah ----------------
const AMBER = "#f7b52a", AMBER_D = "#c8840c", FUZZ = "#4b3a22", FUZZ_L = "#6f5634", WING = "#e9f3ff", WINGR = "#c2d3e6";
export const beeCard = (p: Pen, flap: number, pollen: boolean) => {
  const D = FUZZ;
  for (let i = 0; i < 3; i++) { // kaki
    const x = 214 + i * 66, y = 562 + i * 8;
    p.line([[x, y], [x - 18, y + 60], [x - 46, y + 88]], D, 10);
  }
  const wa = -34 + 28 * flap; // sayap belakang badan
  p.poly(ep(258, 448 - 54 * flap, 130, 58, 0, 360, wa), WING, 9);
  p.poly(ep(334, 424 - 66 * flap, 108, 50, 0, 360, wa - 10), WING, 9);
  p.poly([[452, 506], [516, 522], [452, 544]], D, 8); // sengat
  const ab = ep(352, 524, 116, 96);
  p.shadedFill(ab, AMBER, AMBER_D, LIGHT, 96);
  p.clip(ab, () => { for (const dx of [-22, 32, 86]) { const x = 352 + dx; p.poly([[x - 14, 420], [x + 28, 420], [x - 14, 628], [x - 56, 628]], D, 0); } });
  p.ell(352, 524, 116, 96, null, 9);
  p.shadedFill(ep(238, 520, 92, 86), FUZZ, FUZZ_L, LIGHT, 84); // toraks berbulu
  for (let i = 0; i < 22; i++) { const a = rad(i * 16.4), r = 88 + hh(i) * 10; p.stroke([[238 + r * Math.cos(a) * 1.0, 520 + r * Math.sin(a) * 0.94], [238 + (r + 16) * Math.cos(a), 520 + (r + 16) * Math.sin(a) * 0.94]], 7, FUZZ); }
  p.shadedFill(ep(152, 506, 58, 54), AMBER, AMBER_D, LIGHT, 50); // kepala
  p.ell(160, 492, 21, 26, D, 0);
  p.dot(152, 484, 7, "#ffffff");
  p.line([[134, 468], [96, 388], [62, 330]], D, 9);
  p.line([[164, 460], [178, 372], [198, 318]], D, 9);
  p.dot(60, 328, 11, D); p.dot(200, 316, 11, D);
  if (pollen) for (const [x, y] of [[300, 592], [352, 600], [404, 592]] as const) p.dot(x, y, 17, "#ffdb63");
};

// ---------------- kupu-kupu ----------------
const BFLY: [string, string][] = [["#f2a45c", "#d9821f"], ["#e792b4", "#c05f88"], ["#eacb5f", "#c9a02a"], ["#9d90dc", "#6f61b8"]];
export const butterflyCard = (p: Pen, flap: number, i: number) => {
  const [col, colD] = BFLY[i % 4], k = 1 - 0.46 * flap, D = "#3b3346";
  p.line([[300, 372], [262, 300], [242, 252]], D, 8);
  p.line([[300, 372], [338, 300], [358, 252]], D, 8);
  p.dot(240, 250, 10, D); p.dot(360, 250, 10, D);
  for (const s of [-1, 1] as const) {
    p.shadedFill(ep(300 + s * 116 * k, 578, 98 * k, 94, 0, 360, s * -12), colD, D, LIGHT, 90);
    p.ell(300 + s * 150 * k, 586, 26 * k, 24, "#fff3d0", 0);
    p.shadedFill(ep(300 + s * 132 * k, 434, 124 * k, 108, 0, 360, s * 18), col, colD, LIGHT, 112);
    p.ell(300 + s * 156 * k, 424, 34 * k, 30, "#fff3d0", 0);
    p.dot(300 + s * 196 * k, 380, 14 * k, D);
    p.ell(300 + s * 132 * k, 434, 124 * k, 108, null, 9, 0, 360, s * 18);
  }
  p.shadedFill(ep(300, 496, 30, 96), "#4c4258", D, LIGHT, 60);
  p.shadedFill(ep(300, 388, 36, 34), "#584c68", D, LIGHT, 40);
  p.ell(312, 384, 12, 14, D, 0); p.dot(308, 379, 5, "#ffffff");
};

// ---------------- burung ----------------
const BIRD = "#7d9ed0", BIRD_D = "#55739f", BELLY = "#f0e4c8", BEAK = "#f2b23c";
export const birdCard = (p: Pen, flap: number, perched: boolean) => {
  const f = clamp2(flap);
  p.poly([[430, 538], [566, 496], [572, 560], [442, 598]], BIRD_D, 9);
  p.shadedFill(ep(324, 552, 142, 94), BIRD, BIRD_D, LIGHT, 112);
  p.poly(ep(330, 582, 104, 56), BELLY, 0);
  if (perched) {
    p.line([[296, 618], [292, 692]], BEAK, 10); p.line([[356, 618], [360, 692]], BEAK, 10);
    p.poly([[262, 694], [334, 694], [332, 710], [264, 710]], BEAK, 7);
  } else { p.line([[300, 618], [268, 660]], BEAK, 10); p.line([[354, 618], [386, 660]], BEAK, 10); }
  p.shadedFill(ep(184, 448, 62, 58), BIRD, BIRD_D, LIGHT, 52);
  p.poly([[124, 446], [56, 462], [126, 480]], BEAK, 8);
  p.ell(198, 434, 21, 24, "#241726", 0); p.dot(192, 426, 7, "#ffffff");
  p.shadedFill(ep(300, 486 - 46 * f, 138, 60, 0, 360, -16 - 40 * f), BIRD_D, "#3f5c86", LIGHT, 100);
};
const clamp2 = (v: number) => Math.max(0, Math.min(1, v));

// ---------------- lalat ----------------
export const flyCard = (p: Pen, flap: number) => {
  p.poly(ep(300, 424 - 30 * flap, 112, 44, 0, 360, -24 + 18 * flap), "#e7f1fb", 8);
  p.poly(ep(300, 432 - 30 * flap, 86, 36, 0, 360, -8 + 18 * flap), "#d7e5f3", 8);
  p.shadedFill(ep(300, 520, 74, 58), "#4c5866", "#333c47", LIGHT, 62);
  p.ell(342, 492, 30, 30, "#96452f", 8); p.ell(268, 492, 26, 26, "#96452f", 8);
  for (let i = 0; i < 4; i++) p.line([[254 + i * 32, 566], [246 + i * 34, 638]], "#2c333c", 8);
};

// ---------------- penempatan ----------------
const tierC = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1200, 2000, 2.0] : d < 16 ? [600, 1000, 1.0] : [300, 500, 0.5];
const G = D0; // permukaan padang
/** kartu 2D: h = tinggi pusat makhluk di atas tanah (m), sc = skala kartu */
const put = (out: Stage, key: string, draw: (p: Pen) => void, x: number, h: number, z: number, sc: number, mirror: boolean, camDist: number) => {
  const [w, hh2, k] = tierC(camDist / sc);
  out.places.push({ key, draw, x, y: G + h - 1.026 * sc, z, scale: sc, mirror, size: [w, hh2, k] } as Place);
};

/** kehadiran makhluk per shot: lebah hilang di tengah film (beat 6-18), kembali di akhir keemasan */
const beeN = (id: number) => (id <= 5 ? 8 : id >= 21 ? 7 : 0);
const hiveN = (id: number) => (id <= 3 ? 4 : id >= 21 ? 5 : 0);
const butN = (id: number) => (id >= 19 ? 4 : 0);
const flyN = (id: number) => (id >= 19 && id <= 20 ? 2 : 0);

const beeAt = (i: number, t: number): [number, number, number] => {
  const a = t * (0.5 + 0.09 * (i % 4)) + i * 1.83, r = 1.5 + 0.5 * Math.sin(t * 0.8 + i * 1.1);
  return [C1[0] + r * Math.cos(a), 1.2 + 0.42 * Math.sin(t * 2.0 + i * 0.8), C1[2] + r * Math.sin(a)];
};
const hiveAt = (i: number, t: number): [number, number, number] => {
  const a = t * 0.85 + i * 1.25, r = 0.62 + 0.26 * Math.sin(t * 1.3 + i);
  return [HIVE[0] + r * Math.cos(a), 1.18 + 0.3 * Math.sin(t * 2.2 + i), HIVE[2] + 0.72 + r * Math.sin(a) * 0.7];
};
const butAt = (i: number, t: number): [number, number, number] => [
  C2[0] + 1.15 * Math.sin(t * 0.5 + i * 1.6), 1.0 + 0.34 * Math.sin(t * 1.4 + i * 0.9), C2[2] + 1.05 * Math.cos(t * 0.42 + i * 1.3),
];
const flyAt = (i: number, t: number): [number, number, number] => [
  C2[0] - 0.5 + 0.7 * Math.sin(t * 0.9 + i * 2.1), 0.85 + 0.22 * Math.sin(t * 2.4 + i), C2[2] + 0.4 + 0.6 * Math.cos(t * 0.7 + i),
];
/** 0..1 kepakan sayap, kuantisasi 4 fase supaya kanvas bisa dipakai bersama */
const flapOf = (t: number, i: number, rate = 24) => Math.round(((Math.sin(t * rate + i * 1.31) + 1) / 2) * 3) / 3;

export const stage = (id: number, t: number, cam: { pos: { x: number; y: number; z: number } }): Stage => {
  const out: Stage = { places: [], fx: [] };
  const cd = (x: number, z: number, y: number) => Math.hypot(cam.pos.x - x, cam.pos.y - y, cam.pos.z - z);
  for (let i = 0; i < beeN(id); i++) {
    const [x, y, z] = beeAt(i, t), sc = 0.24 + 0.06 * hh(i, 3);
    put(out, `bee|${flapOf(t, i)}|${i % 3 === 0 ? 1 : 0}`, (p) => beeCard(p, flapOf(t, i), i % 3 === 0), x, y, z, sc, i % 2 === 1, cd(x, z, G + y));
  }
  for (let i = 0; i < hiveN(id); i++) {
    const [x, y, z] = hiveAt(i, t), sc = 0.22 + 0.05 * hh(i, 7);
    put(out, `bee|${flapOf(t, i + 9)}|${i % 3 === 0 ? 1 : 0}`, (p) => beeCard(p, flapOf(t, i + 9), i % 3 === 0), x, y, z, sc, i % 2 === 0, cd(x, z, G + y));
  }
  for (let i = 0; i < butN(id); i++) {
    const [x, y, z] = butAt(i, t), sc = 0.3 + 0.05 * hh(i, 11);
    put(out, `btr|${flapOf(t, i, 7)}|${i % 4}`, (p) => butterflyCard(p, flapOf(t, i, 7), i), x, y, z, sc, i % 3 === 0, cd(x, z, G + y));
  }
  for (let i = 0; i < flyN(id); i++) {
    const [x, y, z] = flyAt(i, t), sc = 0.15;
    put(out, `fly|${flapOf(t, i, 33)}`, (p) => flyCard(p, flapOf(t, i, 33)), x, y, z, sc, false, cd(x, z, G + y));
  }
  // burung: hinggap di pagar (beat "hewan lain terdampak") atau melintas rendah
  if (id === 13 || id === 26) {
    const sc = id === 26 ? 0.4 : 0.45;
    put(out, "bird|0|1", (p) => birdCard(p, 0, true), PERCH[0], PERCH[1] - G + 0.02 * Math.sin(t * 1.7), PERCH[2], sc, false, cd(PERCH[0], PERCH[2], G + 1));
  } else if (id === 19 || id === 20) {
    const s = SHOTS[id - 1], u = (t - s.a / 30) / ((s.b - s.a) / 30);
    const x = -10 + 26 * (u + 0.02 * Math.sin(t * 0.6)), y = 2.5 + 0.7 * Math.sin(t * 1.1), z = -6 + 10 * u;
    put(out, `bird|1|0`, (p) => birdCard(p, 1, false), x, y, z, 0.5, false, cd(x, z, G + y));
  }
  return out;
};
