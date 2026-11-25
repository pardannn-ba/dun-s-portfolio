import { motion, useScroll, useSpring } from "motion/react";

/** Thin reading-progress bar in the current page's accent. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-accent-deep"
      style={{ scaleX }}
    />
  );
}
