import Image from "next/image";
import { ViewTransition, type CSSProperties } from "react";
import type { CaseCopy } from "@/lib/cases";
import { plateMatrix } from "@/lib/corte";
import type { ProjectImage } from "@/lib/projects";

/**
 * A project opened like the name: its real screen on top and one plate per layer below. It is
 * decorative (the layers are listed as text next to it) and opens with the scroll where CSS
 * scroll-driven animations exist; everywhere else it is simply open.
 */
export function PlateStack({ layers, image, slug, angle = -0.2, sizes, morph = false }: {
  layers: CaseCopy["layers"];
  image: ProjectImage;
  slug: string;
  angle?: number;
  sizes: string;
  /** Shares the screen with the case page through a view transition. */
  morph?: boolean;
}) {
  const { matrix, leanX, leanY } = plateMatrix(angle);
  const lower = layers.slice(1);
  const screen = <Image {...image} alt="" sizes={sizes} />;
  const style = { "--plate-matrix": matrix, "--lean-x": leanX, "--lean-y": leanY, "--levels": lower.length } as CSSProperties;

  return (
    <div className="plates" style={style} aria-hidden="true">
      {lower.toReversed().map(({ kind, name }, index) => (
        <div className="plate" data-kind={kind} key={kind} style={{ "--level": index } as CSSProperties}><span>{name}</span></div>
      ))}
      <div className="plate plate-screen" style={{ "--level": lower.length } as CSSProperties}>
        {morph ? <ViewTransition name={`screen-${slug}`} share="screen-morph" default="none">{screen}</ViewTransition> : screen}
      </div>
    </div>
  );
}
