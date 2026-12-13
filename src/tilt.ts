import type { PointerEvent } from "react";

// Shared 3D tilt for badges and awards. Pointer tilt stays relative to the fixed stage.
export function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  const stage = event.currentTarget;
  const { left, top, width, height } = stage.getBoundingClientRect();
  const x = (event.clientX - left) / width - 0.5;
  const y = (event.clientY - top) / height - 0.5;
  stage.style.setProperty("--tilt", "rotateX(" + -y * 32 + "deg) rotateY(" + x * 44 + "deg)");
}

export function untilt(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty("--tilt");
}
