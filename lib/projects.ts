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
}

interface FeaturedProject extends Project {
  title: string;
  address: string;
  image: ProjectImage;
}

interface OtherProject extends Project {
  preview?: ProjectImage;
  link: "code" | "live";
}

const artwork = (file: string, width: number, height: number): ProjectImage => ({
  src: `/rediseno/${file}.webp`, width, height,
});

export const FEATURED_PROJECTS: readonly FeaturedProject[] = [
  {
    slug: "lumaflow-studio",
    title: "LumaFlow Studio",
    address: "lumaflow.aleviclop.dev",
    image: artwork("lumaflow", 1280, 800),
    tech: ["React 19", "Laravel", "PostgreSQL / MySQL"],
    code: "https://github.com/AVL05/lumaflow-studio",
    live: "https://lumaflow.aleviclop.dev/demo",
  },
  {
    slug: "racefinder",
    title: "RaceFinder",
    address: "github.com/AVL05/RaceFinder",
    image: artwork("racefinder", 1280, 800),
    tech: ["React", "Python", "FastAPI", "SQLite"],
    code: "https://github.com/AVL05/RaceFinder",
  },
  {
    slug: "sinergia",
    title: "Sinergia",
    address: "sinergia.aleviclop.dev",
    image: artwork("sinergia", 640, 400),
    tech: ["React 19", "Laravel", "PostgreSQL"],
    live: "https://sinergia.aleviclop.dev/",
  },
];

export const OTHER_PROJECTS: readonly OtherProject[] = [
  {
    slug: "premium-frontend-director",
    preview: artwork("director", 1280, 800),
    code: "https://github.com/AVL05/premium-frontend-director",
    live: "https://the-art-of-direction.netlify.app/",
    tech: [],
    link: "code",
  },
  {
    slug: "echo-the-awakening",
    preview: artwork("echo", 1280, 800),
    code: "https://github.com/AVL05/echo-the-awakening",
    live: "https://echo-the-awakening.pages.dev/",
    tech: ["React 19", "Three.js", "Vite", "WebLLM"],
    link: "live",
  },
  {
    slug: "raw-vives",
    preview: artwork("rawvives", 720, 720),
    tech: ["Next.js", "Tailwind CSS", "GSAP"],
    code: "https://github.com/AVL05/alexgallery",
    live: { es: `${RAW_VIVES_URL}/es/archive`, en: `${RAW_VIVES_URL}/en/archive` },
    link: "live",
  },
  {
    slug: "distrito-gourmet",
    preview: artwork("distrito", 1440, 778),
    tech: ["React", "Laravel", "MySQL", "Tailwind CSS", "GSAP", "Docker"],
    code: "https://github.com/AVL05/distrito-gourmet",
    link: "code",
  },
  {
    slug: "api-hotel",
    tech: ["PHP"],
    code: "https://github.com/avl05/API_Hotel",
    link: "code",
  },
];

export function projectLiveUrl(live: Project["live"], locale: Locale) {
  return typeof live === "string" ? live : live?.[locale];
}

export const TECHNOLOGIES = [
  "React", "Next.js", "JavaScript", "Laravel", "PHP", "MySQL",
  "Tailwind CSS", "Electron", "Git", "Docker",
] as const;
