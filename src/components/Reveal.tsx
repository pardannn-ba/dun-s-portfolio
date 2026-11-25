import { motion } from "motion/react";
import { Fragment, type ReactNode } from "react";
import { cn } from "@/utils/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Fades and lifts content in the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.75, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

interface HeadlineProps {
  lines: ReactNode[];
  as?: "h1" | "h2";
  className?: string;
  delay?: number;
}

/** Display headline whose lines rise out of a mask, one after another. */
export function Headline({ lines, as: Tag = "h1", className, delay = 0.2 }: HeadlineProps) {
  return (
    <Tag className={cn("display", className)}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          <span className="-mx-[0.06em] -mb-[0.15em] -mt-[0.06em] block overflow-hidden px-[0.06em] pb-[0.15em] pt-[0.06em]">
            <motion.span
              className="block"
              initial={{ y: "118%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.95, ease: EASE, delay: delay + i * 0.09 }}
            >
              {line}
            </motion.span>
          </span>
          {/* Keeps the lines separate words for screen readers and copy-paste. */}
          {i < lines.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
