import type { LayerKind } from "@/lib/cases";

/**
 * Where each technology has really been used. "placement" and "site" are localized labels; the
 * rest are project names. Add an entry only when the repository or the work backs it up.
 */
export const SKILLS: ReadonlyArray<{ kind: LayerKind; items: ReadonlyArray<{ name: string; used: readonly string[] }> }> = [
  { kind: "interface", items: [
    { name: "React", used: ["LumaFlow", "RaceFinder", "ECHO", "raw.vives", "placement"] },
    { name: "Next.js", used: ["raw.vives", "site"] },
    { name: "JavaScript", used: ["LumaFlow", "Distrito Gourmet", "placement"] },
    { name: "Tailwind CSS", used: ["LumaFlow", "Sinergia", "raw.vives"] },
    { name: "Three.js, WebGL", used: ["ECHO", "raw.vives", "site"] },
    { name: "Electron", used: ["placement"] },
  ] },
  { kind: "logic", items: [
    { name: "PHP, Laravel", used: ["LumaFlow", "Sinergia", "Distrito Gourmet", "placement"] },
    { name: "Python, FastAPI", used: ["RaceFinder"] },
  ] },
  { kind: "data", items: [
    { name: "MySQL", used: ["Distrito Gourmet", "placement"] },
    { name: "PostgreSQL", used: ["LumaFlow", "Sinergia"] },
    { name: "SQLite", used: ["RaceFinder"] },
  ] },
  { kind: "ai", items: [
    { name: "WebLLM", used: ["LumaFlow", "ECHO"] },
    { name: "OCR, ONNX Runtime", used: ["RaceFinder"] },
    { name: "Codex, Claude Code", used: ["LumaFlow", "RaceFinder", "ECHO", "raw.vives", "site"] },
  ] },
  { kind: "tests", items: [
    { name: "Playwright", used: ["LumaFlow", "RaceFinder", "ECHO", "raw.vives", "site"] },
    { name: "PHPUnit, Vitest", used: ["LumaFlow"] },
    { name: "GitHub Actions", used: ["LumaFlow", "RaceFinder", "ECHO", "raw.vives", "site"] },
    { name: "Docker", used: ["LumaFlow", "Distrito Gourmet"] },
  ] },
];
