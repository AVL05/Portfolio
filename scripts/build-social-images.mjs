/**
 * Renders the social images and the icons from the site itself, so they always match it.
 * Start the site first, then:
 *
 *   node scripts/build-social-images.mjs http://127.0.0.1:3100
 */
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://127.0.0.1:3100";
const target = (path) => fileURLToPath(new URL(`../public/${path}`, import.meta.url));
const SLUGS = ["lumaflow-studio", "racefinder", "echo-the-awakening", "raw-vives"];
mkdirSync(target("og"), { recursive: true });

const browser = await chromium.launch();
const open = async (path, width, height) => {
  // Only the wordmark needs scripts. Elsewhere React would undo the changes made below.
  const live = path === "/" || path === "/en";
  const page = await browser.newPage({
    viewport: { width, height }, reducedMotion: live ? "no-preference" : "reduce",
  });
  if (!live) await page.route("**/*.js*", (route) => route.abort());
  await page.goto(base + path);
  await page.evaluate(() => document.fonts.ready);
  return page;
};

for (const [name, path] of [["es", "/"], ["en", "/en"]]) {
  const page = await open(path, 1200, 630);
  await page.addStyleTag({ content: `
    .site-header, .action-row, .hero-availability, .hero-description, .strata-key button > span:last-child, nextjs-portal, .site-header ~ *:not(main) { display: none !important; }
    .corte-stage { height: 630px !important; min-height: 0 !important; }
    .hero-name { font-size: 172px !important; padding: 40px 0 0 !important; }
    .hero-foot { grid-template-columns: 1fr 1fr !important; padding-bottom: 36px !important; }
    .strata-key { order: 0 !important; }
    .hero-role { font-size: 30px !important; }
  ` });
  await page.waitForSelector(".corte-stage[data-live]");
  await page.waitForTimeout(2500);
  await page.screenshot({ path: target(`og/${name}.jpg`), type: "jpeg", quality: 88 });
  await page.close();
}

for (const slug of SLUGS) {
  const page = await open(`/proyectos/${slug}`, 1200, 630);
  await page.evaluate(() => {
    const plates = document.querySelector(".plates");
    const title = document.querySelector("h1");
    const card = document.createElement("div");
    card.className = "social-card";
    const text = document.createElement("div");
    const signature = document.createElement("p");
    signature.textContent = "Alex Vicente López";
    text.append(title, signature);
    card.append(text, plates);
    document.body.replaceChildren(card);
  });
  await page.addStyleTag({ content: `
    .social-card { height: 630px; display: grid; grid-template-columns: 430px 1fr; gap: 20px; align-items: center; padding: 0 30px 0 60px; }
    .social-card > div:first-child { display: grid; gap: 28px; }
    .social-card h1 { font-size: 58px !important; line-height: 1; overflow-wrap: normal; }
    .social-card p { font-size: 26px; font-weight: 600; }
    .social-card .plates { --gap: 40px; }
  ` });
  await page.locator(".plate-screen img").evaluate((image) => { image.loading = "eager"; return image.decode(); });
  await page.waitForTimeout(400);
  await page.screenshot({ path: target(`og/${slug}.jpg`), type: "jpeg", quality: 88 });
  await page.close();
}

for (const [file, size] of [["favicon.png", 192], ["icon-512.png", 512]]) {
  const page = await open("/legal", size, size);
  await page.evaluate((unit) => {
    const layers = ["#ede750", "#114d3d", "#b8b0f6", "#ff5a1f"].map((color, i) =>
      `<b style="position:absolute;left:0;right:0;top:${(0.30 - i * 0.115) * unit}px;text-align:center;font:400 ${0.80 * unit}px/1 var(--font-display);color:${color};-webkit-text-stroke:${unit * 0.022}px #101614;paint-order:stroke">A</b>`);
    document.body.innerHTML = `<div style="position:fixed;inset:0;background:#101614;overflow:hidden">${layers.join("")}</div>`;
  }, size);
  await page.screenshot({ path: target(file) });
  await page.close();
}
await browser.close();
