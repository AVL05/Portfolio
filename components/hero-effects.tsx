"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { Translation } from "@/lib/translations";
import { finePointer, relativePoint } from "@/components/pointer-effects";

export function HeroSpotlight({ children }: { children: ReactNode }) {
  const spotlight = useRef<HTMLElement>(null);

  function move(event: PointerEvent<HTMLElement>) {
    if (!finePointer(event)) return;
    const point = relativePoint(event);
    spotlight.current?.style.setProperty("--hero-x", `${point.x}%`);
    spotlight.current?.style.setProperty("--hero-y", `${point.y}%`);
  }

  return <section id="hero" ref={spotlight} className="hero" onPointerMove={move}>{children}</section>;
}

export function MeshPortrait({
  children,
  copy,
}: {
  children: ReactNode;
  copy: Pick<Translation["hero"], "meshHint" | "meshShow" | "meshHide">;
}) {
  const portrait = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!finePointer(event)) return;
    const point = relativePoint(event);
    portrait.current?.style.setProperty("--mesh-x", `${point.x}%`);
    portrait.current?.style.setProperty("--mesh-y", `${point.y}%`);
    portrait.current?.style.setProperty("--mesh-size", "24%");
  }

  function reset() {
    for (const property of ["--mesh-x", "--mesh-y", "--mesh-size"]) {
      portrait.current?.style.removeProperty(property);
    }
  }

  return (
    <figure className="hero-portrait rise">
      <div className="portrait-images" ref={portrait} data-expanded={expanded} onPointerMove={move} onPointerLeave={reset}>
        {children}
      </div>
      <figcaption>
        <span className="mesh-hint">{copy.meshHint}</span>
        <button type="button" className="pill pill-secondary mesh-button" onClick={() => setExpanded(!expanded)} aria-pressed={expanded}>
          {expanded ? copy.meshHide : copy.meshShow}
        </button>
      </figcaption>
    </figure>
  );
}
