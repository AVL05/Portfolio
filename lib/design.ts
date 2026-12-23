/** Colour tokens needed outside CSS: WebGL, metadata, manifest and social images. */
export const COLORS = {
  background: "#e6ebe8",
  foreground: "#101614",
  interface: "#ff5a1f",
  logic: "#b8b0f6",
  data: "#114d3d",
  tests: "#ede750",
} as const;

/** The four strata of the wordmark, from top to bottom. */
export const STRATA = ["interface", "logic", "data", "tests"] as const;
export type Stratum = (typeof STRATA)[number];
