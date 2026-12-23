import type { Locale } from "@/lib/i18n-paths";
import { RAW_VIVES_URL } from "@/lib/site";

export interface ProjectImage {
  src: string;
  width: number;
  height: number;
}

type LiveLink = string | Record<Locale, string>;

interface Project {
  slug: string;
  tech: readonly string[];
  code?: string;
  live?: LiveLink;
  /** Project whose code this one adapts, credited next to it. */
  origin?: { name: string; href: string };
}

export interface FeaturedProject extends Project {
  title: string;
  image: ProjectImage;
  /** Same order as the captions in lib/locales/cases.*.json. */
  gallery: readonly ProjectImage[];
}

const capture = (file: string, width = 1440, height = 900): ProjectImage => ({ src: `/work/${file}.webp`, width, height });

/** Projects with a case study, in display order. Slugs are public URLs. */
export const FEATURED_PROJECTS: readonly FeaturedProject[] = [
  {
    slug: "lumaflow-studio",
    title: "LumaFlow Studio",
    image: capture("lumaflow"),
    gallery: [capture("lumaflow-calendar", 1600), capture("lumaflow-quotes", 1600), capture("lumaflow-ai", 1600)],
    tech: ["React 19", "Laravel", "PostgreSQL", "Tailwind CSS", "WebLLM", "Docker"],
    code: "https://github.com/AVL05/lumaflow-studio",
    live: "https://lumaflow.aleviclop.dev/demo",
  },
  {
    slug: "racefinder",
    title: "RaceFinder",
    image: capture("racefinder", 1152, 720),
    gallery: [],
    tech: ["React", "Python", "FastAPI", "SQLite", "ONNX Runtime"],
    code: "https://github.com/AVL05/RaceFinder",
  },
  {
    slug: "echo-the-awakening",
    title: "ECHO: The Awakening",
    image: capture("echo"),
    gallery: [capture("echo-lab"), capture("echo-core")],
    tech: ["React 19", "Three.js", "WebGPU", "WebLLM", "Zustand"],
    code: "https://github.com/AVL05/echo-the-awakening",
    live: "https://echo-the-awakening.pages.dev/",
  },
  {
    slug: "raw-vives",
    title: "raw.vives",
    image: capture("rawvives"),
    gallery: [capture("rawvives-archive"), capture("rawvives-detail")],
    tech: ["Next.js", "Tailwind CSS", "GSAP", "Three.js", "Cloudflare Pages"],
    code: "https://github.com/AVL05/raw.vives",
    live: { es: `${RAW_VIVES_URL}/es`, en: `${RAW_VIVES_URL}/en` },
  },
];

export const OTHER_PROJECTS: readonly Project[] = [
  // The repository is private, so it has no code link.
  { slug: "rokefort-mcp", tech: ["C#", ".NET", "MCP"], origin: { name: "CS2 MCP", href: "https://github.com/nachocheesedog/cs2-mcp" } },
  { slug: "sinergia", tech: ["React", "Laravel", "PostgreSQL"], live: "https://sinergia.aleviclop.dev/" },
  { slug: "distrito-gourmet", tech: ["React", "Laravel", "MySQL", "Docker"], code: "https://github.com/AVL05/distrito-gourmet" },
  { slug: "premium-frontend-director", tech: ["Agent Skills"], code: "https://github.com/AVL05/premium-frontend-director", live: "https://the-art-of-direction.netlify.app/" },
  { slug: "claude-dev-agents", tech: ["Claude Code"], code: "https://github.com/AVL05/claude-dev-agents" },
  { slug: "api-hotel", tech: ["PHP", "MySQL"], code: "https://github.com/AVL05/API_Hotel" },
];

export function projectLiveUrl(live: LiveLink | undefined, locale: Locale) {
  return typeof live === "string" ? live : live?.[locale];
}
