import { sfx, unlock, type SfxName } from "./sfx";
import { syncMusic } from "./music";

const INTERACTIVE = "a, button, summary, [data-sfx]";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Pick a sound from what the element is, so components need no sound code.
// data-sfx="name" overrides it and data-sfx="none" silences an element.
function soundFor(el: Element): SfxName | null {
  const kind = el.getAttribute("data-sfx");
  if (kind === "none") return null;
  if (kind && kind in sfx) return kind as SfxName;
  // Read state before React or the browser toggles it (listener runs in capture phase)
  if (el.matches("summary")) return (el.parentElement as HTMLDetailsElement).open ? "close" : "open";
  if (el.hasAttribute("aria-expanded")) return el.getAttribute("aria-expanded") === "true" ? "close" : "open";
  if (el.hasAttribute("aria-pressed")) return "select";
  if (el.getAttribute("href")?.startsWith("#")) return "whoosh";
  return "click";
}

// Stats count up from zero the first time they scroll into view
function countUp() {
  if (reducedMotion()) return () => {};
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const node = entry.target as HTMLElement;
        const [, prefix, digits, suffix] = node.textContent!.match(/^(\D*)(\d+)(\D*)$/) ?? [];
        if (!digits) continue;
        const target = Number(digits);
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min((now - start) / 900, 1);
          node.textContent = prefix + Math.round(target * (1 - (1 - t) ** 3)) + suffix;
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll(".stats strong").forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}

export function wireInteractions() {
  let lastHovered: Element | null = null;

  // A gesture unlocks audio, so music a visitor turned on last time can start again
  const onGesture = () => {
    unlock();
    syncMusic();
  };

  const onPointerOver = (e: PointerEvent) => {
    const target = e.target as Element;
    const letter = target.closest("[data-note]");
    if (letter) sfx.note(Number(letter.getAttribute("data-note")));
    if (e.pointerType !== "mouse") return;
    const el = target.closest(INTERACTIVE);
    if (el && el !== lastHovered && el.getAttribute("data-sfx") !== "none") sfx.hover();
    lastHovered = el;
  };

  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element).closest(INTERACTIVE);
    const name = el && soundFor(el);
    if (name) sfx[name]();
  };

  const onInput = (e: Event) => {
    if ((e.target as Element).matches("input[type=search]")) sfx.key();
  };

  // Cursor spotlight on cards; CSS reads --mx/--my
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const card = (e.target as Element).closest<HTMLElement>(".project, .credential");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - rect.left + "px");
    card.style.setProperty("--my", e.clientY - rect.top + "px");
  };

  window.addEventListener("pointerdown", onGesture, true);
  window.addEventListener("keydown", onGesture, true);
  document.addEventListener("pointerover", onPointerOver);
  document.addEventListener("click", onClick, true);
  document.addEventListener("input", onInput);
  document.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("visibilitychange", syncMusic);
  const stopCount = countUp();
  return () => {
    window.removeEventListener("pointerdown", onGesture, true);
    window.removeEventListener("keydown", onGesture, true);
    document.removeEventListener("pointerover", onPointerOver);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("input", onInput);
    document.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("visibilitychange", syncMusic);
    stopCount();
  };
}
