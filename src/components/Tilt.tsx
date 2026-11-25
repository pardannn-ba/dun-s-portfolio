import { motion, useReducedMotion, useSpring, type MotionStyle } from "motion/react";
import { useRef, type PointerEvent, type ReactNode } from "react";

const SPRING = { stiffness: 220, damping: 20, mass: 0.6 };

/**
 * 3D tilt toward the pointer.
 *
 * Returns a ref + style for the element that rotates and pointer handlers
 * that can live on a *different* (larger) element — a project card listens on
 * the whole article but only tilts its artwork. It also writes --px / --py
 * (−1…1) and --gx / --gy so children can add parallax and a glare.
 */
export function useTilt<T extends HTMLElement>(max = 8) {
  const ref = useRef<T>(null);
  const reduce = useReducedMotion();
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);

  const onPointerMove = (e: PointerEvent) => {
    const el = ref.current;
    if (!el || reduce || e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) - 0.5;
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)) - 0.5;
    rotateY.set(px * max * 2);
    rotateX.set(-py * max * 2);
    el.style.setProperty("--px", (px * 2).toFixed(3));
    el.style.setProperty("--py", (py * 2).toFixed(3));
    el.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
  };

  const onPointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
  };

  const style: MotionStyle = { rotateX, rotateY, transformPerspective: 1000 };

  return { ref, style, onPointerMove, onPointerLeave };
}

interface TiltProps {
  children: ReactNode;
  className?: string;
  max?: number;
}

export function Tilt({ children, className, max }: TiltProps) {
  const tilt = useTilt<HTMLDivElement>(max);
  return (
    <motion.div
      ref={tilt.ref}
      className={className}
      style={tilt.style}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    >
      {children}
    </motion.div>
  );
}
