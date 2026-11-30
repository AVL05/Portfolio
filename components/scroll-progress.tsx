"use client";

import { useEffect, useRef } from "react";

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports("animation-timeline", "scroll(root block)")) return;

    const root = document.documentElement;
    const update = () => {
      const distance = root.scrollHeight - root.clientHeight;
      bar.current?.style.setProperty("--progress", String(distance > 0 ? root.scrollTop / distance : 0));
    };
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    update();

    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);

  return <div className="scroll-progress" ref={bar} aria-hidden="true" />;
}
