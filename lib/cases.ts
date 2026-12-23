import { FEATURED_PROJECTS } from "@/lib/projects";
import type { Locale } from "@/lib/i18n-paths";
import en from "./locales/cases.en.json";
import es from "./locales/cases.es.json";

export type LayerKind = "interface" | "logic" | "data" | "ai" | "tests";
type CaseFile = typeof es;
type CaseItem = CaseFile["items"][number];
export type CaseCopy = Omit<CaseItem, "layers"> & { layers: Array<{ kind: LayerKind; name: string; text: string }> };

const files: Record<Locale, CaseFile> = { es, en };

export const caseLabels = (locale: Locale) => files[locale].labels;

export const CASE_SLUGS = FEATURED_PROJECTS.map(({ slug }) => slug);

/** Project data joined with its localized case study, or null for an unknown slug. */
export function getCase(slug: string, locale: Locale) {
  const index = FEATURED_PROJECTS.findIndex((project) => project.slug === slug);
  const copy = files[locale].items.find((item) => item.slug === slug) as CaseCopy | undefined;
  if (index < 0 || !copy) return null;
  return { project: FEATURED_PROJECTS[index], copy, next: FEATURED_PROJECTS[(index + 1) % FEATURED_PROJECTS.length] };
}
