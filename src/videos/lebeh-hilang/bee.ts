// "Gimana Kalau Lebah Hilang?" — dunia padang bunga.
// Berkas ini menggantikan world.ts (jembatan/kota) untuk film lebah: satu Batch statis berisi padang rumput,
// rumpun bunga besar, peternakan lebah, pagar, kolam, kebun buah, sawi-sawi (gandum), perbukitan + garis pohon
// horizon. Langit/cahaya/awan/tone (LOOK, LIGHTS, shade.ts, ink.ts) dipakai ulang persis dari template.
// Kamera & tabel DOF diambil dari story.ts (camAt), jadi sanggahan tetap satu sumber.
import * as THREE from "three";
import { Batch, lam, prop, V, boxGeo, kitClone, Kit } from "./build";
import { ctex, cloudHD, grassHD, rep, water as waterTex, planks, bed, beam, stone, rng } from "./paint";
import { LOOK, LIGHTS } from "./lights";
import { untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx } from "./cast";
import { stage as beeStage } from "./bees";
import { D0, FPS, SHOTS, camAt, FOREGROUND, C1, C2, HIVE, POND, FIELD, FENCE } from "./story";

const G = D0;
const SM = Number(process.env.BEE_SHADOW || 2048); // resolusi shadow map (2048 di VM 1 CPU; 4096 terlalu berat)

// ---------------- geometri kecil ----------------
/** bidang tanah menghadap ke atas, uv diulang tiap 4 m */
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, G + dy, z0, x0, G + dy, z1, x1, G + dy, z1, x1, G + dy, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 0, v, u, v, u, 0], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
};
/** matahari: piringan + halo (sama seperti world.ts) */
const discTex = () => ctex("sunDisc2", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo2", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.5 * Math.exp(-((u / 0.23) ** 2)) + 0.3 * Math.exp(-((u / 0.58) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
/** batang padi/gandum: 1 bidang bertekstur transparan (alphaTest), diinstansikan lewat Batch */
const stalkTex = () => ctex("wheatStalk", 256, 512, (g) => {
  const p = new PenLite(g);
  for (let i = 0; i < 4; i++) {
    const x = 44 + i * 56 + (i % 2) * 12, bend = i % 2 ? 10 : -8;
    p.stroke([[x, 508], [x + bend * 0.5, 300], [x + bend, 120]], "#b99a46", 9);
    for (let j = 0; j < 6; j++) p.dot(x + bend + (j % 2 ? 13 : -13), 116 + j * 22, 13, "#e8cd6d");
  }
});
/** papan kotak sarang lebah (slat mendatar) */
const hiveSlats = () => ctex("hiveSlats", 512, 512, (g, r) => {
  g.fillStyle = "#f0e0be"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12; i++) {
    const y = i * 42.6;
    g.fillStyle = i % 2 ? "#e8d5ad" : "#f4e7c9"; g.fillRect(0, y, 512, 40);
    g.fillStyle = "rgba(150,118,74,.55)"; g.fillRect(0, y, 512, 3);
    g.fillStyle = "rgba(150,118,74,.35)";
    const x = r() * 400; g.fillRect(x, y + 6, 60 + r() * 70, 2);
  }
});
const stoneBank = () => ctex("pondBankHD", 512, 512, (g, r) => {
  g.fillStyle = "#8a7a5e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 120; i++) {
    const x = r() * 512, y = r() * 512, rad = 14 + r() * 30;
    g.fillStyle = ["#cfc3a8", "#bdb096", "#d6cdb6", "#ab9e83"][i % 4];
    g.beginPath(); g.ellipse(x, y, rad, rad * 0.72, r() * 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(90,76,54,.5)"; g.lineWidth = 3; g.stroke();
  }
});
/** Pen sangat ringan (toon.ts Pen untuk ctex ini butuh INK; cukup untuk batang) */
class PenLite {
  constructor(private g: CanvasRenderingContext2D) {}
  stroke(pts: [number, number][], fill: string, w: number) {
    this.g.strokeStyle = fill; this.g.lineWidth = w; this.g.lineCap = "round";
    this.g.beginPath(); this.g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) this.g.quadraticCurveTo(pts[i][0], pts[i][1], pts[i][0], pts[i][1]);
    this.g.stroke();
  }
  dot(x: number, y: number, r: number, fill: string) { this.g.fillStyle = fill; this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fill(); }
}

// ---------------- sanggahan pohon (tanpa buildTown) ----------------
/** garis pandang semua lensa film: pohon/bukit yang menghalangi dibuang sebelum dibangun */
const sightRays = (): { o: THREE.Vector3; d: THREE.Vector3; len: number }[] => {
  const out: { o: THREE.Vector3; d: THREE.Vector3; len: number }[] = [];
  for (const s of SHOTS) for (let f = s.a - 6; f < s.b + 6; f += 6) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = fw.length(); fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.55, 0], [0.55, 0], [0, 0.5]] as const)
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len });
  }
  return out;
};
const inSlab = (o: THREE.Vector3, d: THREE.Vector3, len: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
  let tmin = 0.6, tmax = len - 3;
  for (const [oo, dd, lo, hi] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]] as const) {
    if (Math.abs(dd) < 1e-7) { if (oo < lo || oo > hi) return false; continue; }
    let t0 = (lo - oo) / dd, t1 = (hi - oo) / dd;
    if (t0 > t1) { const s = t0; t0 = t1; t1 = s; }
    tmin = Math.max(tmin, t0); tmax = Math.min(tmax, t1);
    if (tmax < tmin) return false;
  }
  return true;
};

const SUN_SHOT: Record<number, { az?: number; el?: number }> = { 3: { az: -24, el: 11 }, 5: { az: 40, el: 30 }, 21: { az: 10, el: 10 }, 26: { az: 4, el: 6 } };
const HILLS: [number, number, number, number, string][] = [
  [-230, -210, 120, 34, "#8fbf6f"], [190, -260, 150, 44, "#8bbd6c"], [-290, 140, 140, 38, "#95c274"],
  [220, 240, 170, 50, "#8aba6a"], [-60, -330, 180, 56, "#98c47a"], [330, -90, 160, 46, "#90bf70"],
];
const TREES: [number, number, number, string][] = [[14, 8, 4.6, "tree_detailed"], [-9, 12, 4.2, "tree_fat"], [20, 14, 4.4, "tree_oak"]];
const FLOWERS = ["flower_redA", "flower_yellowA", "flower_purpleA"];

export class BeeWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private fgs: { o: THREE.Object3D; a: number; b: number }[] = [];
  private pondM: THREE.MeshLambertMaterial;
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4();
  private v = new THREE.Vector3();
  private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root;
    const M: Record<string, THREE.Material> = {};
    // ---- langit + cahaya (persis world.ts) ----
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(SM, SM); // padang bunga: 2048 cukup, 4096 terlalu mahal di VM ini
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    // ---- material ----
    M.grass = lam("meadowGrass", () => ({ map: grassHD() }));
    M.soil = lam("bed", () => ({ map: bed() }));
    M.wood = lam("wood", () => ({ map: planks() }));
    M.beam = lam("beam", () => ({ map: beam() }));
    M.hive = lam("hiveSlats", () => ({ map: hiveSlats() }));
    M.roofM = lam("hiveRoof", () => ({ color: "#6b7886" }));
    M.hole = lam("hiveHole", () => ({ color: "#2a2118" }));
    M.bank = lam("pondBankHD", () => ({ map: stoneBank() }));
    M.wheat = lam("wheat", () => ({ map: stalkTex(), side: THREE.DoubleSide, alphaTest: 0.4 }));
    M.hill = lam("meadowHill", () => ({ color: "#8fbf6f" }));
    M.far = lam("farMount", () => ({ color: "#9fb0cf" }));
    M.fruit = lam("fruit", () => ({ color: "#d8513f" }));
    M.mud = lam("mud", () => ({ color: "#7a6a4c" }));
    const rays = sightRays();
    // culling objek statik yang menghalangi lensa (pohon, bukit, bunga/rumput/semak liar).
    // Ini juga yang menjaga bunga liar tidak mendarat 1 m di depan lensa shot macro.
    const blocked = (x: number, z: number, h: number, rad = 0.35 * h + 0.35) => rays.some((r) => inSlab(r.o, r.d, r.len, x - rad, x + rad, G, G + h, z - rad, z + rad));
    const b = new Batch();
    // ---- tanah, petak bunga, kolam ----
    b.add(quadUp(-4000, 4000, -4000, 4000, 2000, 2000), M.grass);
    for (const [x, z, r] of [[C1[0], C1[2], 2.4], [C2[0], C2[2], 1.9], [HIVE[0], HIVE[2], 2.0]] as const) {
      const g = new THREE.CircleGeometry(r, 40); g.rotateX(-Math.PI / 2);
      b.add(g, M.soil, new THREE.Matrix4().makeTranslation(x, G + 0.012, z));
    }
    b.add(quadUp(POND[0] - 11.5, POND[0] + 11.5, POND[2] - 8, POND[2] + 8, 12, 8, 0.004), M.mud);
    // ---- sawah/ladang gandum: bedengan tanah + batang ----
    const F = FIELD, stalk = new THREE.PlaneGeometry(0.6, 1.9); stalk.translate(0, 0.95, 0);
    const rw = rng(23);
    for (let i = 0; i < 8; i++) {
      const x0 = F.x0 + i * 2.9, x1 = x0 + 2.35;
      b.add(quadUp(x0, x1, F.z0, F.z1, 2, 24, 0.016), M.soil);
      for (let k = 0; k < 3; k++) for (let z = F.z0 + 0.7; z < F.z1 - 0.5; z += 0.72) {
        const x = x0 + 0.42 + k * 0.76 + (rw() - 0.5) * 0.22;
        b.add(stalk, M.wheat, new THREE.Matrix4().compose(V(x, G, z + (rw() - 0.5) * 0.2), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), rw() * 1.4 - 0.7), V(1, 0.92 + rw() * 0.2, 1)));
      }
    }
    // pagar kayu di tepi sawah (tempat burung hinggap)
    for (let k = 0; k <= 12; k++) b.add(boxGeo(V(FENCE.x0 + k * 0.83 - 0.06, G, FENCE.z - 0.06), V(FENCE.x0 + k * 0.83 + 0.06, G + 1.0, FENCE.z + 0.06)), M.beam);
    b.add(boxGeo(V(FENCE.x0, G + 0.86, FENCE.z - 0.045), V(FENCE.x0 + 10, G + 0.96, FENCE.z + 0.045)), M.beam);
    b.add(boxGeo(V(FENCE.x0, G + 0.4, FENCE.z - 0.04), V(FENCE.x0 + 10, G + 0.48, FENCE.z + 0.04)), M.beam);
    // ---- peternakan lebah: 3 kotak bertumpuk, papan pendaratan, atap ----
    b.add(boxGeo(V(HIVE[0] - 0.5, G + 0.2, HIVE[2] - 0.5), V(HIVE[0] + 0.5, G + 0.32, HIVE[2] + 0.5)), M.wood);
    for (const s of [-1, 1]) b.add(boxGeo(V(HIVE[0] + s * 0.42 - 0.07, G, HIVE[2] + s * 0.42 - 0.07), V(HIVE[0] + s * 0.42 + 0.07, G + 0.2, HIVE[2] + s * 0.42 + 0.07)), M.wood);
    for (let i = 0; i < 3; i++) b.add(boxGeo(V(HIVE[0] - 0.33, G + 0.32 + i * 0.5, HIVE[2] - 0.31), V(HIVE[0] + 0.33, G + 0.82 + i * 0.5, HIVE[2] + 0.31)), M.hive);
    b.add(boxGeo(V(HIVE[0] - 0.8, G + 1.8, HIVE[2] - 0.85), V(HIVE[0] + 0.8, G + 2.0, HIVE[2] + 0.85)), M.roofM);
    for (const dz of [-0.5, 0.5]) b.add(boxGeo(V(HIVE[0] - 0.8, G + 1.72, HIVE[2] + dz - 0.06), V(HIVE[0] + 0.8, G + 1.9, HIVE[2] + dz + 0.06)), M.roofM);
    b.add(boxGeo(V(HIVE[0] - 0.3, G + 0.5, HIVE[2] + 0.31), V(HIVE[0] + 0.3, G + 0.56, HIVE[2] + 0.64)), M.wood);
    b.add(boxGeo(V(HIVE[0] - 0.17, G + 0.9, HIVE[2] + 0.3), V(HIVE[0] + 0.17, G + 1.02, HIVE[2] + 0.33)), M.hole);
    // ---- perbukitan + garis pohon horizon ----
    for (const [x, z, r, h, col] of HILLS) {
      if (blocked(x, z, h, 0.5 * r)) continue;
      const mm = col === "#8fbf6f" ? M.hill : M.far;
      b.add(new THREE.SphereGeometry(1, 26, 14), mm, new THREE.Matrix4().compose(V(x, G, z), new THREE.Quaternion(), V(r, h, r)));
    }
    const rt = rng(11);
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2 + rt() * 0.14, d = 90 + rt() * 250;
      const x = Math.cos(a) * d, z = Math.sin(a) * d, h = 6 + rt() * 7;
      if (blocked(x, z, h + 2, 0.45 * (h + 2))) continue;
      prop(b, kit, rt() < 0.34 ? "tree_cone" : rt() < 0.66 ? "tree_fat" : "tree_oak", x, G, z, h, rt() * 6.28);
    }
    // ---- kebun buah (buah makin sedikit: beat 10) ----
    for (const [x, z, h, nm] of TREES) {
      prop(b, kit, nm, x, G, z, h, 0.6);
      const fr = rng(Math.round(x * 7 + z * 13));
      for (let i = 0; i < 5; i++) {
        const a = fr() * Math.PI * 2, rr = 0.5 + fr() * 1.1;
        b.add(new THREE.SphereGeometry(0.13, 10, 8), M.fruit, new THREE.Matrix4().makeTranslation(x + rr * Math.cos(a), G + 2.5 + fr() * 1.1, z + 0.4 + rr * Math.sin(a)));
      }
    }
    // ---- rumpun bunga utama (subjek shot 2-4, 6, 8, 12, 23, 24) + bunga kedua + sekitar sarang ----
    const fl = rng(31);
    for (const [x, z, n, hs] of [[C1[0], C1[2], 5, 1.35], [C2[0], C2[2], 4, 1.05], [HIVE[0], HIVE[2], 5, 0.8]] as const) {
      for (let i = 0; i < n; i++) {
        const a = fl() * Math.PI * 2, rr = 0.2 + i * 0.24 + fl() * 0.16;
        prop(b, kit, FLOWERS[i % 3], x + rr * Math.cos(a), G, z + rr * Math.sin(a), hs - fl() * 0.35, fl() * 6.28);
      }
    }
    // ---- sebaran bunga, rumput, semak (jauh dari sawah & kolam, tak menghalangi lensa) ----
    for (let i = 0; i < 130; i++) {
      const x = -95 + fl() * 190, z = -95 + fl() * 190;
      if (x > F.x0 - 4 && x < F.x1 + 4 && z > F.z0 - 6 && z < F.z1 + 6) continue;
      if (Math.hypot(x - POND[0], z - POND[2]) < 14) continue;
      if (Math.hypot(x, z) < 3.4) continue;
      if (blocked(x, z, 0.9, 0.7)) continue;
      prop(b, kit, FLOWERS[(i + (i >> 2)) % 3], x, G, z, 0.45 + fl() * 0.6, fl() * 6.28);
    }
    for (let i = 0; i < 70; i++) {
      const x = -120 + fl() * 240, z = -120 + fl() * 240;
      if (x > F.x0 - 3 && x < F.x1 + 3 && z > F.z0 - 5 && z < F.z1 + 5) continue;
      if (Math.hypot(x - POND[0], z - POND[2]) < 12) continue;
      if (blocked(x, z, 0.9, 0.5)) continue;
      prop(b, kit, fl() < 0.5 ? "grass" : "grass_large", x, G, z, 0.5 + fl() * 0.5, fl() * 6.28);
    }
    for (let i = 0; i < 34; i++) {
      const x = -110 + fl() * 220, z = -110 + fl() * 220;
      if (x > F.x0 - 4 && x < F.x1 + 4 && z > F.z0 - 6 && z < F.z1 + 6) continue;
      if (Math.hypot(x - POND[0], z - POND[2]) < 15 || Math.hypot(x, z) < 4) continue;
      if (blocked(x, z, 1.6, 1.0)) continue;
      prop(b, kit, fl() < 0.5 ? "plant_bush" : "plant_bushLarge", x, G, z, 0.8 + fl() * 0.9, fl() * 6.28);
    }
    // tepi kolam: batu + lili + sampan
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2, x = POND[0] + 10.4 * Math.cos(a), z = POND[2] + 7.1 * Math.sin(a);
      b.add(boxGeo(V(x - 0.55, G - 0.1, z - 0.5), V(x + 0.55, G + 0.16, z + 0.5), 2), M.bank);
    }
    for (let i = 0; i < 9; i++) {
      const a = fl() * Math.PI * 2, rr = 2 + fl() * 6;
      const g = new THREE.CircleGeometry(0.55 + fl() * 0.5, 12); g.rotateX(-Math.PI / 2);
      b.add(g, lam("lilyPad", () => ({ color: "#4f9b52" })), new THREE.Matrix4().makeTranslation(POND[0] + rr * Math.cos(a), G + 0.035, POND[2] + rr * Math.sin(a) * 0.7));
    }
    prop(b, kit, "canoe", POND[0] + 6.5, G + 0.1, POND[2] + 3.4, 0.5, 2.1);
    prop(b, kit, "lily_large", POND[0] - 3.2, G, POND[2] - 2.4, 0.6, 0.4);
    b.build(R);
    // ---- air kolam: mesh sendiri supaya riaknya bisa bergerak ----
    this.pondM = lam("pondWater", () => ({ map: rep(waterTex(), 8, 5) }));
    const pondG = new THREE.CircleGeometry(1, 56); pondG.rotateX(-Math.PI / 2); pondG.scale(10.4, 1, 7.1);
    const pond = new THREE.Mesh(pondG, this.pondM);
    pond.position.set(POND[0], G + 0.02, POND[2]); pond.receiveShadow = true;
    R.add(pond);
    // ---- objek depan lensa (di luar sanggahan, sama seperti world.ts) ----
    for (const fg of FOREGROUND) {
      const o = kitClone(kit, fg.kit, fg.s ?? 1);
      if (!o) continue;
      o.position.set(...fg.pos); o.rotation.y = fg.yaw ?? 0; o.visible = false;
      this.fgs.push({ o, a: fg.a, b: fg.b }); R.add(o);
    }
  }

  /** matahari relatif kamera, dibekukan per shot (sama seperti world.ts) */
  private shotSun(id: number, s: (typeof SHOTS)[number]) {
    let v = this.sunCache.get(id);
    if (v) return v;
    const L = s.light === "golden" ? 1 : 0;
    const az0 = [75, 6][L], el0 = [48, 7][L];
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as { sunAz?: number; sunEl?: number };
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? SUN_SHOT[id]?.az ?? az0), el = THREE.MathUtils.degToRad(ss.sunEl ?? SUN_SHOT[id]?.el ?? el0);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = s.light === "golden" ? LOOK.golden : LOOK.day, LP = s.light === "golden" ? "golden" : "day";
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1600; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    const sunDir = this.shotSun(id, s);
    // light rig (lights.ts nilainya dipakai apa adanya; hemisphere atas/bawah + dua-tone shade.ts)
    const P = s.light === "golden" ? { sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5, sunCol: "#ffab5e", sunI: 5.5, bias: -0.0006, nb: 0.03, fog: "#efb489", fn: 50, ff: 380 } :
      { sky: "#dcecff", ground: "#b49a78", hemiI: 0.55, sunCol: "#fff3e0", sunI: 2.8, bias: -0.00025, nb: 0.015, fog: "#b8d0ec", fn: 25, ff: 300 };
    this.hemi.color.set(P.sky); this.hemi.groundColor.set(P.ground); this.hemi.intensity = P.hemiI;
    this.sun.color.set(P.sunCol); this.sun.intensity = P.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = P.bias; this.sun.shadow.normalBias = P.nb * (Rr / 12);
    this.fill.intensity = 0;
    const su = this.skyMat.uniforms;
    L.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = L.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(P.fog, this.fog.color); this.fog.near = P.fn; this.fog.far = P.ff;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set("#ffcf9e").multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position); // billboard penuh: awan tak pernah terlihat dari samping (garis tipis)
      mat.map = this.cloudMaps[LP][i % 4];
    }
    if (this.pondM.map) { this.pondM.map.offset.x = t * 0.008; this.pondM.map.offset.y = t * 0.004; }
    for (const g of this.fgs) g.o.visible = f >= g.a && f < g.b && g.a < s.b && g.b > s.a;
    // ---- cast: lebah/kupu-kupu/lalat/burung + efek ----
    const st = beeStage(id, t, { pos: cam.position });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 0.5 * sc2, p.z), 1.6 * sc2 + 0.6))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint);
      a.mesh.castShadow = LIGHTS[LP].actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft);
      e2.mesh.visible = false;
      fused.push(e2);
    }
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }
}

export const loadBeeKit = (kit: Kit) => new BeeWorld(kit);
