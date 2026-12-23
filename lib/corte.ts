import { STRATA } from "@/lib/design";

/**
 * Shared geometry of the exploded wordmark. The CSS version (first paint, no JavaScript, no GPU)
 * and the WebGL version draw the same axonometric view from these numbers, in ems of the wordmark.
 */

/** Printed by scripts/build-name-field.mjs. */
export const NAME_FIELD = {
  src: "/corte/name.webp",
  width: 1024,
  height: 387,
  size: 174.242,
  spread: 48,
  widthEm: 5.8769,
  heightEm: 2.221,
  leadingEm: 0.9,
  baselineEm: 1.0172,
  originEm: 0.3141,
  ascentEm: 1.005,
  descentEm: 0.295,
} as const;

/** Resting view: rotation and elevation in radians, slab thickness and gap in ems. */
export const REST = { angle: -0.235, elevation: 0.95, thickness: 0.115, gap: 0.21 } as const;

/** Height of the top face of a stratum above the ground, in ems. */
export function topOf(index: number, gap: number) {
  return (STRATA.length - 1 - index) * (REST.thickness + gap) + REST.thickness;
}

const round = (value: number) => Number(value.toFixed(4));

/** CSS custom properties that place each stratum with plain 2D matrices. */
export function restingView() {
  const { angle, elevation, thickness } = REST;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const tilt = Math.sin(elevation), rise = Math.cos(elevation);
  // One step of extrusion, expressed in the plane of the text.
  const step = (rise / tilt) * thickness / 12;
  return {
    matrix: [cos, tilt * sin, -sin, tilt * cos].map(round).join(", "),
    rise: round(rise),
    stepX: round(sin * step),
    stepY: round(cos * step),
  };
}

/** Same projection for flat plates (project screens). A positive angle leans the other way. */
export function plateMatrix(angle: number) {
  const { elevation } = REST;
  const cos = Math.cos(angle), sin = Math.sin(angle), tilt = Math.sin(elevation);
  const lean = Math.cos(elevation) / tilt;
  return {
    matrix: [cos, tilt * sin, -sin, tilt * cos].map(round).join(", "),
    // Direction of the plate's thickness inside its own plane, per pixel of height.
    leanX: round(sin * lean),
    leanY: round(cos * lean),
  };
}
