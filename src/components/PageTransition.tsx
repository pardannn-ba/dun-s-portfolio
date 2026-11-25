import { motion } from "motion/react";
import { localizeMeta } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { useRouter } from "@/lib/router";

const COLUMNS = [0, 1, 2, 3, 4];
const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * Page change: five columns rise from the centre outward — like a chord being
 * pressed — in the destination page's colour, show where you're headed, then
 * keep travelling up to uncover it. Timings are owned by the router.
 */
export function PageTransition() {
  const { transition } = useRouter();
  const { content } = useI18n();
  if (!transition) return null;

  const { phase } = transition;
  const meta = localizeMeta(transition.route, content);

  return (
    <div className="fixed inset-0 z-[60]" style={accentVars(meta.accent)} aria-hidden="true">
      <div className="absolute inset-0 flex">
        {COLUMNS.map((i) => (
          <motion.span
            key={i}
            className="-mx-px block h-full flex-1 bg-accent"
            initial={{ y: "101%" }}
            animate={{ y: phase === "cover" ? "0%" : "-101%" }}
            transition={{ duration: 0.38, ease: EASE, delay: Math.abs(i - 2) * 0.04 }}
          />
        ))}
      </div>

      <motion.div
        className="absolute inset-0 flex items-center justify-center gap-4 px-6 text-on-accent sm:gap-6"
        initial={{ opacity: 0, y: 24 }}
        animate={phase === "cover" ? { opacity: 1, y: 0 } : { opacity: 0, y: -24 }}
        transition={{ duration: 0.24, delay: phase === "cover" ? 0.2 : 0, ease: "easeOut" }}
      >
        <span className="key key-on-accent h-12 w-12 shrink-0 text-lg sm:h-16 sm:w-16 sm:text-2xl">
          {meta.kbd}
        </span>
        <span className="display text-[clamp(2.75rem,10vw,8rem)]">{meta.label}</span>
      </motion.div>
    </div>
  );
}
