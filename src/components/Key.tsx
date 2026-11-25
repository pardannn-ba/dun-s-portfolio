import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

/**
 * The keycap is the site's one button style. It's exposed as a class builder
 * rather than a component so it can dress a <button>, an <a> or a router
 * <Link> without wrappers.
 */

type KeyVariant = "cap" | "accent" | "ink" | "toggle" | "on-accent";
type KeySize = "sm" | "md" | "lg";

const SIZE: Record<KeySize, string> = {
  sm: "h-10 px-4 text-[0.8rem]",
  md: "h-12 px-5 text-[0.9rem]",
  lg: "h-14 px-6 text-base sm:px-7",
};

const VARIANT: Record<KeyVariant, string> = {
  cap: "",
  accent: "key-accent",
  ink: "key-ink",
  toggle: "key-toggle",
  "on-accent": "key-on-accent",
};

interface KeyClassOptions {
  variant?: KeyVariant;
  size?: KeySize;
  className?: string;
}

export function keyClass({ variant = "cap", size = "md", className }: KeyClassOptions = {}): string {
  return cn("key", VARIANT[variant], SIZE[size], className);
}

/** Inline keyboard hint, e.g. <Kbd>T</Kbd>. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cn("kbd", className)}>{children}</kbd>;
}
