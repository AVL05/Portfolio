"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CorteScene } from "@/components/corte/corte-scene";
import { STRATA, type Stratum } from "@/lib/design";

interface StratumCopy { name: string; tools: string }

/**
 * Hero stage: holds the server-rendered wordmark, upgrades it to WebGL when the device allows it,
 * and lets the key below isolate one stratum. The key works with either version.
 */
export function CorteStage({ children, copy, label, strata }: {
  children: ReactNode;
  copy: ReactNode;
  label: string;
  strata: Record<Stratum, StratumCopy>;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CorteScene | null>(null);
  const [live, setLive] = useState(false);
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const focused = hovered ?? pinned;
  const latest = useRef(focused);
  // Runs share one canvas, so each waits for the previous one to finish.
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    latest.current = focused;
    scene.current?.focus(focused);
  }, [focused]);

  useEffect(() => {
    const host = stage.current, surface = canvas.current;
    const name = host?.querySelector<HTMLElement>("[data-corte-name]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!host || !surface || !name || saveData) return;

    let run: AbortController | undefined;

    async function start(signal: AbortSignal) {
      if (signal.aborted) return;
      // Let the CSS entrance finish, then swap in the same view.
      await Promise.allSettled(host!.getAnimations({ subtree: true }).map((animation) => animation.finished));
      if (signal.aborted) return;
      const { createCorteScene } = await import("@/components/corte/corte-scene");
      const created = await createCorteScene(surface!, name!, () => setLive(false)).catch(() => null);
      if (!created) return;
      if (signal.aborted) { created.dispose(); return; }
      scene.current = created;
      created.focus(latest.current);
      setLive(true);

      const scroll = () => created.open(Math.min(1, Math.max(0, window.scrollY / Math.max(1, host!.offsetHeight))));
      window.addEventListener("scroll", scroll, { passive: true, signal });
      host!.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const box = host!.getBoundingClientRect();
        created.orbit((event.clientX - box.left) / box.width * 2 - 1, (event.clientY - box.top) / box.height * 2 - 1);
      }, { passive: true, signal });
      host!.addEventListener("pointerleave", () => created.orbit(0, 0), { signal });
      const observer = new IntersectionObserver(([entry]) => created.pause(!entry.isIntersecting));
      observer.observe(host!);
      const resizer = new ResizeObserver(() => created.resize());
      resizer.observe(host!);
      signal.addEventListener("abort", () => { observer.disconnect(); resizer.disconnect(); });
      scroll();
    }

    function stop() {
      run?.abort();
      scene.current?.dispose();
      scene.current = null;
      setLive(false);
    }

    // The preference can change at any moment, also while the scene is still loading.
    function sync() {
      stop();
      if (still.matches) return;
      const { signal } = run = new AbortController();
      queue.current = queue.current.then(() => start(signal)).catch(() => {});
    }

    still.addEventListener("change", sync);
    sync();
    return () => {
      still.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return (
    <div className="corte-stage" ref={stage} data-live={live || undefined} data-focus={focused === null ? undefined : STRATA[focused]}>
      <canvas ref={canvas} className="corte-canvas" aria-hidden="true" />
      {children}
      <div className="wrap hero-foot">
        {copy}
        <ul className="strata-key" aria-label={label}>
          {STRATA.map((key, index) => (
            <li key={key}>
              <button
                type="button" aria-pressed={pinned === index}
                onClick={() => setPinned(pinned === index ? null : index)}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(index); }}
                onPointerLeave={() => setHovered(null)}
              >
                <span className="slab" data-kind={key} aria-hidden="true" />
                <strong>{strata[key].name}</strong>
                <span>{strata[key].tools}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
