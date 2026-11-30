import { expect, test } from "@playwright/test";
import type { APIRequestContext, Page } from "@playwright/test";

const responsive = { tag: "@responsive" };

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

test("visitors can explore projects, switch languages and download the localized CV", responsive, async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Alex Vicente López" })).toBeVisible();
  await verifyCv(page, request, "CV_Alex_Vicente_Lopez.pdf", "Descargar CV");

  await page.getByRole("link", { name: "Ver proyectos", exact: true }).click();
  await expect(page).toHaveURL(/\/#projects$/);
  const projects = page.locator("#projects");
  const tabs = projects.getByRole("tab");
  await expect(tabs.locator("strong")).toHaveText(["LumaFlow Studio", "RaceFinder", "Sinergia"]);
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(projects.getByRole("link", { name: /código.*LumaFlow Studio/i })).toHaveAttribute("href", "https://github.com/AVL05/lumaflow-studio");
  await expect(projects.getByRole("link", { name: /demo.*LumaFlow Studio/i })).toHaveAttribute("href", "https://lumaflow.aleviclop.dev/demo");

  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  const panel = projects.getByRole("tabpanel");
  await expect(panel.getByRole("link")).toHaveCount(1);
  await expect(panel.getByRole("link", { name: /código.*RaceFinder/i })).toHaveAttribute("href", "https://github.com/AVL05/RaceFinder");
  const capture = panel.getByRole("img", { name: /búsqueda por dorsal/ });
  await capture.scrollIntoViewIfNeeded();
  const image = await capture.evaluate(async (element: HTMLImageElement) => {
    await element.decode();
    const { width, height } = element.getBoundingClientRect();
    return { ratio: width / height, source: element.getAttribute("src") };
  });
  expect(image.ratio).toBeCloseTo(16 / 10, 2);
  expect(image.source).toContain("racefinder.webp");

  const stacked = page.viewportSize()!.width <= 760;
  await expect(projects.getByRole("tablist")).toHaveAttribute("aria-orientation", stacked ? "vertical" : "horizontal");
  await tabs.nth(1).press(stacked ? "ArrowDown" : "ArrowRight");
  await expect(tabs.nth(2)).toBeFocused();
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
  await expect(panel.getByRole("link", { name: /demo.*Sinergia/i })).toHaveAttribute("href", "https://sinergia.aleviclop.dev/");
  await tabs.nth(2).press("Home");
  await expect(tabs.nth(0)).toBeFocused();

  const other = projects.locator("#other");
  const otherLinks = other.getByRole("link");
  await expect(otherLinks.locator("strong")).toHaveText([
    "Premium Frontend Director", "ECHO: The Awakening", "raw.vives", "Distrito Gourmet", "API de gestión hotelera",
  ]);
  await expect(otherLinks.nth(1)).toHaveAttribute("href", "https://echo-the-awakening.pages.dev/");
  await expect(otherLinks.nth(2)).toHaveAttribute("href", "https://rawvives.aleviclop.dev/es/archive");
  await expect(otherLinks.nth(3)).toHaveAttribute("href", "https://github.com/AVL05/distrito-gourmet");

  await page.locator('a[hreflang="en"]').click();
  await expect(page).toHaveURL(/\/en#projects$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  await expect(tabs.locator("strong")).toHaveText(["LumaFlow Studio", "RaceFinder", "Sinergia"]);
  await expect(projects.getByRole("link", { name: /live.*LumaFlow Studio/i })).toHaveAttribute("href", "https://lumaflow.aleviclop.dev/demo");
  await tabs.nth(1).click();
  await expect(panel.getByRole("img", { name: /bib number search/ })).toBeVisible();
  await expect(otherLinks.nth(2)).toHaveAttribute("href", "https://rawvives.aleviclop.dev/en/archive");
  await verifyCv(page, request, "CV_Alex_Vicente_Lopez_EN.pdf", "Download CV");
  const switcher = await page.locator('a[hreflang="es"]').boundingBox();
  expect(switcher).not.toBeNull();
  expect(switcher!.x + switcher!.width).toBeLessThanOrEqual((await page.evaluate(() => window.innerWidth)) - 4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
});

test("project architecture responds to nodes and resets their selection on project change", responsive, async ({ page }) => {
  await page.goto("/#projects");
  const panel = page.getByRole("tabpanel");
  await panel.getByRole("button", { name: "Por dentro" }).click();
  await expect(panel.getByRole("button", { name: "Por dentro" })).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByText(/tokens de Sanctum/)).toBeVisible();
  const node = panel.getByRole("button", { name: /IA aparte/ });
  await node.click();
  await expect(node).toHaveAttribute("aria-pressed", "true");
  await expect(panel.getByText(/Se carga solo cuando se pide/)).toBeVisible();

  await page.getByRole("tab", { name: /RaceFinder/ }).click();
  await expect(panel.getByRole("button", { name: /Interfaz.*React y Vite/ })).toHaveAttribute("aria-pressed", "true");
  await panel.getByRole("button", { name: "Captura" }).click();
  await expect(panel.getByRole("img", { name: /búsqueda por dorsal/ })).toBeVisible();
});

test("the overview restores focus to both triggers and the palette supports keyboard navigation", responsive, async ({ page }) => {
  await page.goto("/");
  const headerTrigger = page.getByRole("button", { name: /Resumen en 30 segundos/ });
  const heroTrigger = page.getByRole("button", { name: "¿Solo tienes 30 segundos?" });
  const brief = page.getByRole("dialog", { name: "Resumen en 30 segundos" });
  await headerTrigger.click();
  await expect(brief).toBeVisible();
  await expect(brief.getByRole("button", { name: "Cerrar" })).toBeFocused();
  await expect(brief.getByRole("link", { name: "Descargar CV" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(brief).toBeHidden();
  await expect(headerTrigger).toBeFocused();

  await heroTrigger.click();
  await brief.getByRole("button", { name: "Cerrar" }).click();
  await expect(heroTrigger).toBeFocused();

  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Paleta de comandos" });
  const search = palette.getByRole("combobox");
  await expect(search).toBeFocused();
  await search.press("ArrowDown");
  await expect(palette.getByRole("option", { selected: true })).toContainText("Proyectos");
  await page.keyboard.press("Escape");
  await expect(palette).toBeHidden();
  await expect(heroTrigger).toBeFocused();

  await page.keyboard.press("Meta+k");
  await search.fill("Cómo trabajo");
  await search.press("Enter");
  await expect(page).toHaveURL(/#process$/);
  const audit = page.getByRole("button", { name: "Audita" });
  await audit.click();
  await expect(audit).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("OpenCode")).toBeVisible();
});

test("motion can be paused and the full portrait mesh can be toggled", responsive, async ({ page }) => {
  await page.goto("/");
  const mesh = page.getByRole("button", { name: "Ver malla completa" });
  await mesh.click();
  await expect(page.getByRole("button", { name: "Ocultar malla" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Ocultar malla" }).click();
  await expect(mesh).toHaveAttribute("aria-pressed", "false");

  const pause = page.getByRole("button", { name: "Pausar tecnologías" });
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".tech-track")).toHaveCSS("animation-play-state", "paused");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(pause).toBeHidden();
  await expect(page.locator(".tech-track")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".project-browser")).toHaveCSS("transform", "none");
});

test("a secondary project preview stays open when hovered and closes with Escape", async ({ page }) => {
  await page.goto("/#other");
  const row = page.getByRole("link", { name: /Premium Frontend Director/ });
  const preview = page.locator(".project-float img");
  await row.hover();
  await expect(preview).toBeVisible();
  await preview.hover();
  await expect(preview).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(preview).toBeHidden();
});

test("routes, social metadata and indexability stay aligned across languages", async ({ page, request }) => {
  for (const [path, lang, legal] of [["/", "es", "/legal"], ["/en", "en", "/en/legal"]]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.aleviclop.dev${path === "/" ? "" : path}`);
    await expect(page.locator('link[hreflang="es"]')).toHaveAttribute("href", "https://www.aleviclop.dev");
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", "https://www.aleviclop.dev/en");
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", "https://www.aleviclop.dev");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#090b0c");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`/api/og\\?lang=${lang}`));

    const image = await request.get(`/api/og?lang=${lang}`);
    expect(image.ok()).toBe(true);
    expect(image.headers()["content-type"]).toContain("image/png");
    await page.locator(`footer a[href="${legal}"]`).click();
    await expect(page).toHaveURL(legal);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  }

  const manifest = await request.get("/manifest.webmanifest");
  expect(await manifest.json()).toMatchObject({ background_color: "#090b0c", theme_color: "#090b0c" });

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toMatch(/^Sitemap: .*\/sitemap\.xml$/m);

  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  expect(xml.match(/<loc>/g)).toHaveLength(2);
  expect(xml).toMatch(/\/en<\/loc>/);
  expect(xml).toContain('hreflang="es"');
  expect(xml).toContain('hreflang="en"');
  expect(xml).not.toMatch(/\/(proyectos|projects)\//);

  for (const slug of ["distrito-gourmet", "lumaflow-studio", "raw-vives"]) {
    for (const [path, target] of [["/proyectos", "/#projects"], ["/en/projects", "/en#projects"], ["/es/proyectos", "/#projects"]]) {
      const oldPage = await request.get(`${path}/${slug}`, { maxRedirects: 0 });
      expect(oldPage.status()).toBe(308);
      expect(oldPage.headers()["location"]).toBe(target);
    }
  }

  for (const [path, target] of [["/es", "/"], ["/es/legal", "/legal"], ["/en/contact", "/en#contact"]]) {
    const oldPage = await request.get(path, { maxRedirects: 0 });
    expect(oldPage.status()).toBe(308);
    expect(oldPage.headers()["location"]).toBe(target);
  }
});
