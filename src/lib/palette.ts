import type { CSSProperties } from "react";

export type Accent = "peach" | "mint" | "lilac" | "butter" | "sky" | "rose";

/** Hex mirrors of the CSS tokens, for canvas / WebGL code that can't read CSS variables cheaply. */
export const ACCENT_HEX: Record<Accent, { base: string; deep: string }> = {
  peach: { base: "#F7C3A6", deep: "#DD9069" },
  mint: { base: "#B2E3CC", deep: "#6FB998" },
  lilac: { base: "#CABBF2", deep: "#9581D5" },
  butter: { base: "#F4E2A0", deep: "#D0B255" },
  sky: { base: "#ADD2F2", deep: "#70A4D5" },
  rose: { base: "#F4B7CB", deep: "#D67E9D" },
};

export const INK = "#2A2438";
export const MILK = "#FBF9FD";

/** Scope a subtree to one accent colour. */
export function accentVars(accent: Accent): CSSProperties {
  return {
    "--accent": `var(--${accent})`,
    "--accent-deep": `var(--${accent}-deep)`,
  } as CSSProperties;
}
