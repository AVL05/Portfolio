import type { CSSProperties } from "react";
import { NAME_FIELD, restingView, topOf, REST } from "@/lib/corte";
import { STRATA } from "@/lib/design";

const { matrix, rise, stepX, stepY } = restingView();

const frame = {
  "--corte-matrix": matrix,
  "--step-x": `${stepX}em`,
  "--step-y": `${stepY}em`,
  "--box-w": `${NAME_FIELD.widthEm}em`,
  "--box-h": `${NAME_FIELD.heightEm}em`,
  "--leading": `${NAME_FIELD.leadingEm}em`,
  "--origin-x": `${NAME_FIELD.originEm}em`,
  // Top of the first line box, so that its baseline matches the distance field.
  "--origin-y": `${(NAME_FIELD.baselineEm - NAME_FIELD.leadingEm / 2 - (NAME_FIELD.ascentEm - NAME_FIELD.descentEm) / 2).toFixed(4)}em`,
} as CSSProperties;

/**
 * The name as four extruded slabs in plain CSS. It is the first paint and the full fallback:
 * the canvas only replaces it once it can draw the same view with shadows and hatching.
 */
export function NameStack() {
  return (
    <span className="corte-name" style={frame} data-corte-name aria-hidden="true">
      {STRATA.map((key, index) => (
        <span
          className="corte-slab" key={key} data-stratum={key}
          style={{ "--lift": `${(-topOf(index, REST.gap) * rise).toFixed(4)}em`, zIndex: STRATA.length - index } as CSSProperties}
        >
          <span>ALEX</span><span>VICENTE</span>
        </span>
      ))}
    </span>
  );
}
