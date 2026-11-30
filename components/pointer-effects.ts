"use client";

import type { PointerEvent } from "react";

export function finePointer(event: PointerEvent) {
  if (event.pointerType === "touch") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export function relativePoint(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  const left = event.clientX - box.left;
  const top = event.clientY - box.top;
  return { x: left / box.width * 100, y: top / box.height * 100, top };
}
