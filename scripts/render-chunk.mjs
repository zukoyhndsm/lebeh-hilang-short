// usage: node scripts/render-chunk.mjs <from> <to> <scale> <budgetSeconds> [compositionId] [propsJson]
// Renders a resumable range of frames as JPEGs into out/lebeh/frames/ (skips existing files).
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [fromS, toS, scaleS, budgetS, compArg, propsArg] = process.argv.slice(2);
const from = Number(fromS), to = Number(toS), scale = Number(scaleS), budget = Number(budgetS);
const compositionId = compArg || process.env.BRIDGE_COMP || "LebahShort";
const inputProps = propsArg ? JSON.parse(propsArg) : {};
const browserExecutable = process.env.BRIDGE_BROWSER || process.env.CHROME_PATH || undefined;
const chromiumOptions = { gl: process.env.BRIDGE_GL || "swangle" };
const chromeMode = process.env.BRIDGE_CHROME_MODE || "headless-shell";
const hardwareAcceleration = process.env.BRIDGE_HWACCEL || "if-possible";
console.log(`gl=${chromiumOptions.gl} chromeMode=${chromeMode} hwAccel=${hardwareAcceleration} browser=${browserExecutable || "bundled"}`);
const out = "out/lebeh/frames"; fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: compositionId, browserExecutable, chromiumOptions, chromeMode, hardwareAcceleration, inputProps });
const t0 = Date.now(); let n = 0;
for (let f = from; f < to; f++) {
  const file = `${out}/l_${String(f).padStart(6, "0")}.jpg`;
  if (fs.existsSync(file)) continue;
  const ts = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: file, imageFormat: "jpeg", jpegQuality: 94, scale, browserExecutable, chromiumOptions, chromeMode, hardwareAcceleration, inputProps, timeoutInMilliseconds: 300000 });
  n++;
  console.log(`frame ${f} ${((Date.now() - ts) / 1000).toFixed(1)}s`);
  if (budget > 0 && Date.now() - t0 > budget * 1000) { console.log("budget habis"); break; }
}
console.log(`RENDERED=${n} ELAPSED=${((Date.now() - t0) / 1000).toFixed(0)}s`);
let fm = from; while (fm < to && fs.existsSync(`${out}/l_${String(fm).padStart(6, "0")}.jpg`)) fm++;
console.log(`FIRST_MISSING=${fm}`);
