/**
 * Builds public/corte/name.webp: a signed distance field of the wordmark that the hero shader
 * extrudes. Run it only when the name, the typeface or the line spacing changes, then copy the
 * printed numbers into lib/corte.ts.
 *
 *   node scripts/build-name-field.mjs path/to/SpecialGothicExpandedOne.woff2
 */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const fontPath = process.argv[2];
if (!fontPath) throw new Error("Pass the path of the display font file.");

const browser = await chromium.launch();
const page = await browser.newPage();
const field = await page.evaluate(async (font) => {
  const WIDTH = 1024, SPREAD = 48, PAD = 52, LEADING = 0.9, SCALE = 2, FAR = 1e10;
  const LINES = ["ALEX", "VICENTE"];
  const face = new FontFace("Display", `url(data:font/woff2;base64,${font})`);
  document.fonts.add(await face.load());

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.font = "1000px Display";
  const metrics = LINES.map((line) => context.measureText(line));
  const ink = Math.max(...metrics.map((m) => m.actualBoundingBoxLeft + m.actualBoundingBoxRight)) / 1000;
  const size = (WIDTH - 2 * PAD) / ink;
  const cap = metrics[0].actualBoundingBoxAscent / 1000 * size;
  const height = Math.ceil(cap + LEADING * size + 2 * PAD);
  const w = canvas.width = WIDTH * SCALE, h = canvas.height = height * SCALE;
  context.font = `${size * SCALE}px Display`;
  const origins = metrics.map((m) => PAD + m.actualBoundingBoxLeft / 1000 * size);
  LINES.forEach((line, i) => context.fillText(line, origins[i] * SCALE, (PAD + cap + LEADING * size * i) * SCALE));
  const alpha = context.getImageData(0, 0, w, h).data;

  // Exact Euclidean distance transform (Felzenszwalb and Huttenlocher), rows then columns.
  const transform = (inside) => {
    const grid = new Float64Array(w * h);
    for (let i = 0; i < grid.length; i++) grid[i] = (alpha[i * 4 + 3] > 127) === inside ? FAR : 0;
    const pass = (n, offset, stride) => {
      const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
      for (let i = 0; i < n; i++) f[i] = grid[offset + i * stride];
      let k = 0; z[0] = -FAR; z[1] = FAR;
      for (let q = 1; q < n; q++) {
        let s;
        do s = (f[q] + q * q - f[v[k]] - v[k] ** 2) / (2 * q - 2 * v[k]); while (s <= z[k] && --k >= 0);
        v[++k] = q; z[k] = s; z[k + 1] = FAR;
      }
      k = 0;
      for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; grid[offset + q * stride] = (q - v[k]) ** 2 + f[v[k]]; }
    };
    for (let x = 0; x < w; x++) pass(h, x, w);
    for (let y = 0; y < h; y++) pass(w, y * w, 1);
    return grid;
  };
  const inner = transform(true), outer = transform(false);

  canvas.width = WIDTH; canvas.height = height;
  const image = context.createImageData(WIDTH, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < WIDTH; x++) {
    let sum = 0;
    for (let v = 0; v < SCALE; v++) for (let u = 0; u < SCALE; u++) {
      const i = (y * SCALE + v) * w + x * SCALE + u;
      sum += Math.sqrt(outer[i]) - Math.sqrt(inner[i]);
    }
    const value = 127.5 + sum / SCALE ** 3 / SPREAD * 127.5;
    image.data.set([value, value, value, 255], (y * WIDTH + x) * 4);
  }
  context.putImageData(image, 0, 0);
  const em = (value) => +(value / size).toFixed(4);
  return {
    webp: canvas.toDataURL("image/webp", 1).split(",")[1],
    geometry: {
      width: WIDTH, height, size: +size.toFixed(3), spread: SPREAD,
      widthEm: em(WIDTH), heightEm: em(height), leadingEm: LEADING,
      baselineEm: em(PAD + cap), originEm: origins.map(em),
      ascentEm: metrics[0].fontBoundingBoxAscent / 1000, descentEm: metrics[0].fontBoundingBoxDescent / 1000,
    },
  };
}, readFileSync(fontPath).toString("base64"));
await browser.close();

writeFileSync(new URL("../public/corte/name.webp", import.meta.url), Buffer.from(field.webp, "base64"));
console.log(field.geometry);
