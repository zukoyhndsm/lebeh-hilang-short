// usage: node scripts/kick-stills.mjs <scale> <frame1> <frame2> ...  (bundle sekali, render banyak still)
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [scaleS, ...idsS] = process.argv.slice(2);
const scale = Number(scaleS);
const chromiumOptions = { gl: process.env.BRIDGE_GL || "swangle" };
const browserExecutable = process.env.CHROME_PATH || "/usr/bin/chromium";
const dir = "out/lebeh/frames"; fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "LebahShort", browserExecutable, chromiumOptions });
for (const id of idsS.map(Number)) {
  const file = `${dir}/l_${String(id).padStart(6, "0")}.jpg`;
  if (fs.existsSync(file)) { console.log(`skip ${id}`); continue; }
  const ts = Date.now();
  await renderStill({ composition, serveUrl, frame: id, output: file, imageFormat: "jpeg", jpegQuality: 94, scale, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000 });
  console.log(`frame ${id} ${((Date.now() - ts) / 1000).toFixed(1)}s`);
}
