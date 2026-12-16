import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, summary";

/**
 * Page-wide pointer effects shared by every portfolio template, mounted once:
 *  1. Writes --mx/--my onto the hovered [data-spotlight] card (CSS draws the light).
 *  2. A trailing ring that eases after the cursor and grows over links/buttons.
 *
 * One passive pointermove listener, throttled to one write per animation frame,
 * transform-only movement. Entirely skipped on touch devices and when the
 * visitor has "Reduce motion" on. The system cursor is never hidden.
 */
const PointerEffects = () => {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduce) return;

    const ring = ringRef.current;
    let targetX = -100, targetY = -100, x = -100, y = -100;
    let pending: PointerEvent | null = null;
    let raf = 0;

    const frame = () => {
      raf = 0;
      if (pending) {
        const e = pending;
        pending = null;
        const card = (e.target as Element | null)?.closest?.("[data-spotlight]") as HTMLElement | null;
        if (card) {
          const r = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - r.left}px`);
          card.style.setProperty("--my", `${e.clientY - r.top}px`);
        }
        if (ring) {
          const hovering = !!(e.target as Element | null)?.closest?.(INTERACTIVE);
          ring.classList.toggle("is-hovering", hovering);
        }
      }
      // ease the ring toward the pointer
      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;
      if (ring) ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (Math.abs(targetX - x) > 0.3 || Math.abs(targetY - y) > 0.3) raf = requestAnimationFrame(frame);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (x < -50) { x = targetX; y = targetY; } // first move: no fly-in from the corner
      pending = e;
      ring?.classList.add("is-visible");
      schedule();
    };
    const onLeave = () => ring?.classList.remove("is-visible");
    const onDown = () => ring?.classList.add("is-pressed");
    const onUp = () => ring?.classList.remove("is-pressed");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return <div ref={ringRef} className="cursor-ring" aria-hidden />;
};

export default PointerEffects;
