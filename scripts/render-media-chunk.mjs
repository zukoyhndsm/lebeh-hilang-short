// usage: node scripts/render-media-chunk.mjs <from> <to> <scale> <concurrency> <out.mp4> [comp] [propsJson]
import fs from "node:fs";
if (process.env.REMOTION_TMP) { fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true }); process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP; }
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [fromS, toS, scaleS, concS, outFile, compArg, propsArg] = process.argv.slice(2);
const from = Number(fromS), to = Number(toS), scale = Number(scaleS), concurrency = Number(concS);
const compositionId = compArg || "LebahShort";
const inputProps = propsArg ? JSON.parse(propsArg) : {};
const browserExecutable = process.env.CHROME_PATH || "/usr/bin/chromium";
const chromiumOptions = { gl: process.env.BRIDGE_GL || "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: compositionId, browserExecutable, chromiumOptions, inputProps });
const t0 = Date.now();
await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: outFile, range: { type: "frames", from, to },
  scale, concurrency, browserExecutable, chromiumOptions, inputProps, crf: 18, pixelFormat: "yuv420p",
  onProgress: ({ renderedFrames }) => { if (renderedFrames % 5 === 0) process.stdout.write(`p${renderedFrames} `); } });
console.log(`\nMEDIA_RENDERED=${to - from} ELAPSED=${((Date.now() - t0) / 1000).toFixed(0)}s`);
