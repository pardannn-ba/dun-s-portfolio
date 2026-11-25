import { useEffect, useRef, useState } from "react";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Custom cursor: a dot that tracks the mouse exactly (so precision is never
 * lost) and a ring that trails it and changes shape with context:
 *  - links / buttons  → rounded "keycap" outline
 *  - [data-cursor="view"] → large labelled tile
 *  - text fields      → I-beam
 * Only mounted for mouse users who haven't asked for reduced motion.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduce = usePrefersReducedMotion();
  const enabled = fine && !reduce;

  const wrapRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const wrap = wrapRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!enabled || !wrap || !dot || !ring) return;

    const root = document.documentElement;
    root.classList.add("has-cursor");

    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;
    let raf = 0;
    let seen = false;

    const setMode = (mode: string) => {
      if (wrap.dataset.mode !== mode) wrap.dataset.mode = mode;
    };

    const resolve = (target: EventTarget | null) => {
      const node = target instanceof Element ? target : null;
      const custom = node?.closest<HTMLElement>("[data-cursor]");
      if (custom?.dataset.cursor) {
        setMode(custom.dataset.cursor);
        setLabel(custom.dataset.cursorLabel ?? "");
        return;
      }
      if (node?.closest('input:not([type="radio"]):not([type="checkbox"]), textarea')) {
        setMode("text");
        return;
      }
      if (node?.closest('a, button, label, [role="button"], [role="switch"]')) {
        setMode("key");
        return;
      }
      setMode("default");
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!seen) {
        seen = true;
        rx = x;
        ry = y;
        wrap.dataset.hidden = "false";
      }
      resolve(e.target);
    };
    const onDown = () => {
      wrap.dataset.down = "true";
    };
    const onUp = () => {
      wrap.dataset.down = "false";
    };
    const onLeave = () => {
      wrap.dataset.hidden = "true";
    };
    const onEnter = () => {
      if (seen) wrap.dataset.hidden = "false";
    };

    const loop = () => {
      rx += (x - rx) * 0.22;
      ry += (y - ry) * 0.22;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    root.addEventListener("mouseenter", onEnter);

    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      root.removeEventListener("mouseleave", onLeave);
      root.removeEventListener("mouseenter", onEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={wrapRef} className="cursor" data-mode="default" data-hidden="true" aria-hidden="true">
      <div ref={ringRef} className="cursor-part cursor-ring">
        <i>{label}</i>
      </div>
      <div ref={dotRef} className="cursor-part cursor-dot">
        <i />
      </div>
    </div>
  );
}
