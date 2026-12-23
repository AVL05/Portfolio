import type { Locale } from "@/lib/i18n-paths";
import es from "./locales/es.json";
import en from "./locales/en.json";

export type Translation = typeof es;

export const translations: Record<Locale, Translation> = { es, en };

export const contactTemplates = Object.values(translations).flatMap(({ contact }) =>
  contact.topics.map(({ body }) => body),
);
