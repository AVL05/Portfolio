import { expect, test } from "@playwright/test";
import es from "../../lib/locales/es.json";
import en from "../../lib/locales/en.json";

const providerFailure = { status: 503, contentType: "application/json", body: JSON.stringify({ ok: false, code: "provider_error" }) };

test("contact validates inline, keeps the draft on failure and confirms success without analytics events", async ({ page }) => {
  const conversions: unknown[] = [];
  await page.exposeFunction("captureConversion", (event: unknown) => conversions.push(event));
  await page.addInitScript(() => {
    Object.assign(window, { va: (type: string, event: unknown) => { if (type === "event") (window as any).captureConversion(event); } });
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#contact");
  // The submit handler only exists after hydration; clicking earlier triggers a native reload.
  await page.waitForLoadState("networkidle");
  const form = page.locator("[data-contact-form]");
  const submit = form.locator('[type="submit"]');

  await submit.click();
  await expect(form.locator('[name="name"]')).toHaveAttribute("aria-invalid", "true");
  await expect(form.locator('[name="name"]')).toBeFocused();
  await expect(page.getByText("Escribe un nombre de al menos 2 caracteres.")).toBeVisible();

  await form.locator('[name="name"]').fill("Prueba Portfolio");
  await form.locator('[name="email"]').fill("portfolio@example.invalid");
  await form.locator('[name="message"]').fill("Mensaje de prueba automatizada con longitud suficiente.");
  await page.route("**/api/contact", route => route.fulfill(providerFailure));
  await submit.click();
  await expect(form.getByRole("alert")).toContainText(es.contact.form_error);
  await expect(form.locator('[name="message"]')).toHaveValue("Mensaje de prueba automatizada con longitud suficiente.");

  await page.unroute("**/api/contact");
  await page.route("**/api/contact", route => route.fulfill({ status: 200, json: { ok: true } }));
  await form.getByRole("button", { name: es.contact.form_retry }).click();
  await expect(form.getByRole("status")).toContainText(es.contact.form_success);
  await expect(form.locator('[name="message"]')).toHaveValue("");
  expect(conversions).toEqual([]);
});

test("contact topics preview localized email and preserve edited drafts", { tag: "@responsive" }, async ({ page }) => {
  await page.goto("/#contact");
  const message = page.getByRole("textbox", { name: es.contact.form_message });
  const [hiring, demo, other] = es.contact.topics;
  const option = (name: string) => page.getByRole("button", { name, exact: true });
  const mail = (label: string) => page.getByRole("link", { name: label, exact: true });
  await expect(message).toHaveValue("");

  await option(hiring.label).click();
  await expect(message).toHaveValue(hiring.body);
  await option(demo.label).click();
  await expect(message).toHaveValue(demo.body);
  await expect(option(demo.label)).toHaveAttribute("aria-pressed", "true");
  const mailto = new URL((await mail(es.contact.mail).getAttribute("href"))!);
  expect(mailto.pathname).toBe("alexviclop@gmail.com");
  expect(mailto.searchParams.get("subject")).toBe(demo.subject);
  expect(mailto.searchParams.get("body")).toBe(demo.body);

  const typed = demo.body + " ¿Qué día te iría bien?";
  await message.fill(typed);
  await option(other.label).click();
  await expect(page.locator("#topic-preview")).toContainText(other.body);
  await expect(message).toHaveValue(typed);
  await page.reload();
  await expect(message).toHaveValue(typed);
  await page.locator('a[hreflang="en"]').click();
  const englishMessage = page.getByRole("textbox", { name: en.contact.form_message });
  await expect(englishMessage).toHaveValue(typed);
  await option(en.contact.topics[0].label).click();
  await expect(englishMessage).toHaveValue(typed);

  await englishMessage.clear();
  await option(en.contact.topics[1].label).click();
  await expect(englishMessage).toHaveValue(en.contact.topics[1].body);
  await expect(mail(en.contact.mail)).toHaveAttribute("href", /subject=Project%20demo/);
});
