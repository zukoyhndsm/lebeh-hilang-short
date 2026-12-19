// usage: node scripts/bench-gl.mjs <framesCSV> <scale> <configsCSV> [compositionId]
// config = <gl>[:<chromeMode>[:<hwAccel>]]  (defaults: chromeMode headless-shell, hwAccel if-possible)
// example: node scripts/bench-gl.mjs 340,1000 1.3333 "swangle:headless-shell,angle-egl:chrome-for-testing,vulkan:chrome-for-testing,angle:chrome-for-testing" LebahShort
import fs from "node:fs";
if (process.env.REMOTION_TMP) {
  fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true });
  process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP;
}
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [framesArg, scaleArg, configsArg, compArg] = process.argv.slice(2);
const frames = String(framesArg || "340,1000").split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
const scale = Number(scaleArg || 1.3333);
const compositionId = compArg || process.env.BRIDGE_COMP || "LebahShort";
const configs = String(configsArg || "swangle:headless-shell").split(",").map((raw) => {
  const [gl, chromeMode, hw] = raw.trim().split(":");
  return { gl: gl || "swangle", chromeMode: chromeMode || "headless-shell", hw: hw || "if-possible", label: raw.trim() };
});
const browserExecutable = process.env.CHROME_PATH || undefined;
const inputProps = {};
const results = [];

console.log(`BENCH-START frames=${frames.join("|")} scale=${scale} comp=${compositionId} node=${process.version}`);
const tBundle = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
console.log(`bundle ${((Date.now() - tBundle) / 1000).toFixed(1)}s`);

for (const cfg of configs) {
  const chromiumOptions = { gl: cfg.gl };
  const common = { serveUrl, browserExecutable, chromiumOptions, chromeMode: cfg.chromeMode, hardwareAcceleration: cfg.hw, inputProps };
  const outDir = `out/bench/${cfg.label.replace(/[^a-zA-Z0-9-]/g, "_")}`;
  fs.mkdirSync(outDir, { recursive: true });
  const times = []; let failed = 0;
  try {
    const tSel = Date.now();
    const composition = await selectComposition({ ...common, id: compositionId });
    console.log(`CFG ${cfg.label} ready ${((Date.now() - tSel) / 1000).toFixed(1)}s`);
    for (const f of frames) {
      const ts = Date.now();
      try {
        await renderStill({ ...common, composition, frame: f, output: `${outDir}/l_${String(f).padStart(6, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 94, scale, timeoutInMilliseconds: 600000 });
        const dt = (Date.now() - ts) / 1000;
        times.push(dt);
        console.log(`CFG ${cfg.label} frame ${f} ${dt.toFixed(1)}s`);
      } catch (e) {
        failed++;
        console.log(`CFG ${cfg.label} frame ${f} FAILED ${String(e && e.message ? e.message : e).split("\n")[0].slice(0, 200)}`);
      }
    }
  } catch (e) {
    failed = frames.length;
    console.log(`CFG ${cfg.label} SETUP-FAILED ${String(e && e.message ? e.message : e).split("\n")[0].slice(0, 200)}`);
  }
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
  const summary = { label: cfg.label, avg, min: times.length ? Math.min(...times) : 0, max: times.length ? Math.max(...times) : 0, ok: times.length, failed };
  results.push(summary);
  console.log(`BENCH|${summary.label}|avg=${summary.avg.toFixed(1)}s|min=${summary.min.toFixed(1)}s|max=${summary.max.toFixed(1)}s|ok=${summary.ok}|fail=${summary.failed}`);
}
console.log("BENCH-JSON " + JSON.stringify({ node: process.version, frames, scale, results }));
