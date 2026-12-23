import { expect, test } from "@playwright/test";
import type { APIRequestContext, Page } from "@playwright/test";

const responsive = { tag: "@responsive" };
const CASES = ["LumaFlow Studio", "RaceFinder", "ECHO: The Awakening", "raw.vives"];
const SLUGS = ["lumaflow-studio", "racefinder", "echo-the-awakening", "raw-vives"];

async function expectNoOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

async function verifyCv(page: Page, request: APIRequestContext, file: string, command: string) {
  const href = `/cv/${file}?v=2026-11-2`;
  const links = page.locator('a[data-track="cv-download"]');
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("download", "");
  }
  const response = await request.get(href);
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("application/pdf");

  await page.keyboard.press("Control+k");
  const search = page.getByRole("combobox");
  await search.fill(command);
  const download = page.waitForEvent("download");
  await search.press("Enter");
  expect((await download).suggestedFilename()).toBe(file);
}

test("visitors go from the cover to a case, switch language and download the CV", responsive, async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Alex Vicente López/ })).toBeVisible();
  await expect(page.getByText("Desarrollador Web Full-Stack Junior", { exact: true }).first()).toBeVisible();
  await verifyCv(page, request, "CV_Alex_Vicente_Lopez.pdf", "Descargar CV");
  await expectNoOverflow(page);

  await page.getByRole("link", { name: "Ver proyectos", exact: true }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  const projects = page.locator("#projects");
  await expect(projects.locator(".spread h3")).toHaveText(CASES);
  await expect(projects.locator("#other li strong")).toHaveText([
    "Rokefort MCP", "Sinergia", "Distrito Gourmet", "Premium Frontend Director", "Claude Dev Agents", "API de gestión hotelera",
  ]);
  await expect(projects.getByRole("link", { name: "Proyecto original: CS2 MCP" })).toHaveAttribute("href", "https://github.com/nachocheesedog/cs2-mcp");
  await expect(projects.getByRole("link", { name: "Demo: Sinergia" })).toHaveAttribute("href", "https://sinergia.aleviclop.dev/");
  await expect(projects.getByRole("link", { name: "Código: Distrito Gourmet" })).toHaveAttribute("href", "https://github.com/AVL05/distrito-gourmet");

  await projects.getByRole("link", { name: "Ver el caso: RaceFinder" }).click();
  await expect(page).toHaveURL(/\/proyectos\/racefinder$/);
  await expect(page.getByRole("heading", { level: 1, name: "RaceFinder" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver código" })).toHaveAttribute("href", "https://github.com/AVL05/RaceFinder");
  await expectNoOverflow(page);

  await page.locator('a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/en\/projects\/racefinder$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL(/\/en#projects$/);
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeInViewport();
  await verifyCv(page, request, "CV_Alex_Vicente_Lopez_EN.pdf", "Download CV");
  await expectNoOverflow(page);
});

test("every case loads its images and leads to the next one", async ({ page }) => {
  for (const [index, slug] of SLUGS.entries()) {
    await page.goto(`/proyectos/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(CASES[index]);
    for (const image of await page.locator(".case-screen img, .case-gallery img").all()) {
      await image.scrollIntoViewIfNeeded();
      const ratio = await image.evaluate(async (element: HTMLImageElement) => {
        await element.decode();
        return element.naturalWidth / element.naturalHeight / (element.width / element.height);
      });
      expect(ratio).toBeCloseTo(1, 1);
    }
    await expect(page.locator(".case-next")).toHaveAttribute("href", `/proyectos/${SLUGS[(index + 1) % SLUGS.length]}`);
  }
});

test("the key isolates one layer of the name, with and without the live version", responsive, async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const stage = page.locator(".corte-stage");
  await expect(stage).not.toHaveAttribute("data-live", /.*/);
  const layer = page.getByRole("button", { name: /^Datos/ });
  await layer.press("Enter");
  await expect(layer).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('.corte-slab[data-stratum="data"]')).toHaveCSS("opacity", "1");
  await expect(page.locator('.corte-slab[data-stratum="interface"]')).toHaveCSS("opacity", "0.14");
  await layer.press("Enter");
  await expect(page.locator('.corte-slab[data-stratum="interface"]')).toHaveCSS("opacity", "1");
});

/** Counts the frames of the live name and fixes the speed it measures, whatever the machine. */
async function watchLiveName(page: Page, renderer: "fast" | "slow" = "fast") {
  // A small canvas keeps the software renderer used in CI responsive.
  await page.setViewportSize({ width: 480, height: 420 });
  await page.addInitScript((speed) => {
    const original = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown;
    const counter = Object.assign(window, { liveFrames: 0 });
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
      const context = original.call(this, type, { ...options, failIfMajorPerformanceCaveat: false });
      if (type === "webgl2" && context && !Object.hasOwn(context, "drawArrays")) {
        const gl = context as WebGL2RenderingContext;
        const draw = gl.drawArrays.bind(gl);
        gl.drawArrays = (...args) => { counter.liveFrames += 1; draw(...args); };
        gl.clientWaitSync = () => speed === "fast" ? gl.CONDITION_SATISFIED : gl.TIMEOUT_EXPIRED;
      }
      return context;
    } as typeof HTMLCanvasElement.prototype.getContext;
  }, renderer);
}

async function expectStillName(page: Page) {
  await expect(page.locator(".corte-stage")).not.toHaveAttribute("data-live", /.*/);
  await expect(page.locator(".corte-name")).toHaveCSS("opacity", "1");
  await expect(page.locator(".corte-canvas")).toHaveCSS("opacity", "0");
  const frames = () => page.evaluate(() => (window as unknown as { liveFrames: number }).liveFrames);
  const before = await frames();
  await page.mouse.move(100, 150);
  await page.mouse.move(400, 300, { steps: 5 });
  await page.evaluate(() => window.scrollTo(0, 120));
  await page.waitForTimeout(400);
  expect(await frames()).toBe(before);
}

test("reduced motion turned on while the live name loads keeps the still version", async ({ page }) => {
  await watchLiveName(page);
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/corte/name.webp", async (route) => { await held; await route.continue(); });
  const requested = page.waitForRequest("**/corte/name.webp");
  await page.goto("/");
  await requested;

  await page.emulateMedia({ reducedMotion: "reduce" });
  const loaded = page.waitForResponse("**/corte/name.webp");
  release();
  await loaded;
  // Leave time for the scene that was already loading to finish.
  await page.waitForTimeout(1500);
  await expectStillName(page);
});

test("the live name follows reduced motion changes during the visit", async ({ page }) => {
  await watchLiveName(page);
  await page.goto("/");
  const stage = page.locator(".corte-stage");
  await expect(stage).toHaveAttribute("data-live", /.*/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectStillName(page);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(stage).toHaveAttribute("data-live", /.*/);
  await expect(page.locator(".corte-canvas")).toHaveCSS("opacity", "1");
});

test("a renderer that cannot keep up keeps the still version", async ({ page }) => {
  await watchLiveName(page, "slow");
  await page.goto("/");
  await page.waitForFunction(() => (window as unknown as { liveFrames: number }).liveFrames > 0);
  await page.waitForTimeout(1000);
  await expectStillName(page);
});

test("the page is complete without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".corte-name")).toBeVisible();
  await expect(page.locator(".spread h3")).toHaveText(CASES);
  await expect(page.locator("#contact").getByRole("link", { name: "LinkedIn" })).toBeVisible();
  await context.close();
});

test("the overview and the palette work with the keyboard and return focus", responsive, async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const triggers = page.getByRole("button", { name: "Resumen en 30 segundos" });
  const brief = page.getByRole("dialog", { name: "Resumen en 30 segundos" });
  await expect(triggers).toHaveCount(2);
  for (const trigger of await triggers.all()) {
    await trigger.click();
    await expect(brief).toBeVisible();
    await expect(brief.getByRole("link", { name: "Descargar CV" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(brief).toBeHidden();
    await expect(trigger).toBeFocused();
  }

  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Paleta de comandos" });
  const search = palette.getByRole("combobox");
  await expect(search).toBeFocused();
  await search.press("ArrowDown");
  await expect(palette.getByRole("option", { selected: true })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();

  await page.keyboard.press("Meta+k");
  await search.fill("Método");
  await search.press("Enter");
  await expect(page).toHaveURL(/#process$/);
  await expect(page.locator("#process")).toBeInViewport();

  await page.keyboard.press("Control+k");
  await search.fill("ECHO");
  await search.press("Enter");
  await expect(page).toHaveURL(/\/proyectos\/echo-the-awakening$/);
});

test("narrow screens keep navigation within reach", responsive, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/proyectos/raw-vives");
  await page.waitForLoadState("networkidle");
  const quick = page.getByRole("navigation", { name: "Accesos rápidos" });
  for (const control of await quick.locator("> *").all()) {
    const box = (await control.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  await quick.getByRole("button", { name: "Paleta de comandos" }).click();
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await quick.getByRole("link", { name: "Contacto" }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact")).toBeInViewport();
});

test("routes, social metadata and indexability stay aligned across languages", async ({ page, request }) => {
  const origin = "https://www.aleviclop.dev";
  const pages = [
    ["/", "/en", "es", "en"],
    ...SLUGS.map((slug) => [`/proyectos/${slug}`, `/en/projects/${slug}`, slug, slug]),
  ];
  const titles = new Set<string>();
  for (const [es, en, esImage, enImage] of pages) {
    for (const [path, lang, image] of [[es, "es", esImage], [en, "en", enImage]]) {
      await page.goto(path);
      const url = (value: string) => origin + (value === "/" ? "" : value);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url(path));
      await expect(page.locator('link[hreflang="es"]')).toHaveAttribute("href", url(es));
      await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", url(en));
      await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", url(es));
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", `${origin}/og/${image}.jpg`);
      expect((await request.get(`/og/${image}.jpg`)).headers()["content-type"]).toContain("image/jpeg");
      for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(json);
      titles.add(await page.title());
    }
  }
  expect(titles.size).toBe(10);

  for (const legal of ["/legal", "/en/legal"]) {
    await page.goto(legal);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }
  expect((await request.get("/proyectos/no-existe")).status()).toBe(404);

  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ background_color: "#e6ebe8", theme_color: "#e6ebe8" });
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toMatch(/^Sitemap: .*\/sitemap\.xml$/m);
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml.match(/<loc>/g)).toHaveLength(10);
  expect(xml).toContain('hreflang="en"');

  for (const [path, target] of [
    ["/es", "/"], ["/es/legal", "/legal"], ["/en/contact", "/en#contact"], ["/proyectos", "/#projects"],
    ["/proyectos/distrito-gourmet", "/#projects"], ["/en/projects/distrito-gourmet", "/en#projects"],
    ["/es/proyectos/raw-vives", "/proyectos/raw-vives"], ["/api/og?lang=en", "/og/en.jpg?lang=en"],
  ]) {
    const oldPage = await request.get(path, { maxRedirects: 0 });
    expect(oldPage.status()).toBe(308);
    expect(oldPage.headers()["location"]).toBe(target);
  }
});
