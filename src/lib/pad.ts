import { ACCENT_HEX, MILK } from "./palette";

/** Configuration for the 3D macro pad on the home page. */

export type PadKeyId = "home" | "about" | "portfolio" | "contact" | "theme" | "swap" | "enter";
export type PadTarget = PadKeyId | "knob";

export interface PadKeyDef {
  id: PadKeyId;
  /** Big legend, top-left of the cap. "enter" draws an arrow instead. */
  legend: string;
  /** Small sub-legend along the bottom. */
  label: string;
  col: number;
  row: number;
  /** Width in key units. */
  w: number;
}

export const PAD_KEYS: PadKeyDef[] = [
  { id: "home", legend: "1", label: "HOME", col: 0, row: 0, w: 1 },
  { id: "about", legend: "2", label: "ABOUT", col: 1, row: 0, w: 1 },
  { id: "portfolio", legend: "3", label: "FOLIO", col: 2, row: 0, w: 1 },
  { id: "contact", legend: "4", label: "HELLO", col: 0, row: 1, w: 1 },
  { id: "theme", legend: "T", label: "THEME", col: 1, row: 1, w: 1 },
  { id: "swap", legend: "S", label: "SWAP", col: 2, row: 1, w: 1 },
  { id: "enter", legend: "", label: "EXPLORE PROJECTS", col: 0, row: 2, w: 2 },
];

export interface Colorway {
  name: string;
  keys: Record<PadKeyId, string>;
  knob: string;
}

const { peach, mint, lilac, butter, sky, rose } = {
  peach: ACCENT_HEX.peach.base,
  mint: ACCENT_HEX.mint.base,
  lilac: ACCENT_HEX.lilac.base,
  butter: ACCENT_HEX.butter.base,
  sky: ACCENT_HEX.sky.base,
  rose: ACCENT_HEX.rose.base,
};

/** Keycap sets. The first matches the page accents; the rest are just for fun. */
export const COLORWAYS: Colorway[] = [
  {
    name: "Milkshake",
    keys: { home: peach, about: mint, portfolio: lilac, contact: butter, theme: sky, swap: MILK, enter: rose },
    knob: MILK,
  },
  {
    name: "Peach Melba",
    keys: {
      home: peach,
      about: "#FBDDCB",
      portfolio: rose,
      contact: "#FBDDCB",
      theme: peach,
      swap: "#FDF0E8",
      enter: mint,
    },
    knob: rose,
  },
  {
    name: "Taro",
    keys: {
      home: lilac,
      about: "#E2D9F8",
      portfolio: "#B6A4EB",
      contact: "#E2D9F8",
      theme: lilac,
      swap: "#F4F0FC",
      enter: butter,
    },
    knob: butter,
  },
  {
    name: "Seafoam",
    keys: {
      home: mint,
      about: sky,
      portfolio: "#D4EFE3",
      contact: "#CFE5F7",
      theme: mint,
      swap: "#F2FAF6",
      enter: peach,
    },
    knob: peach,
  },
];

const PAD_PRESS = "pad:press";

/** Ask the 3D pad (if it's on screen) to visibly press a key — used by keyboard shortcuts. */
export function emitPadPress(id: PadTarget) {
  window.dispatchEvent(new CustomEvent<PadTarget>(PAD_PRESS, { detail: id }));
}

export function onPadPress(handler: (id: PadTarget) => void): () => void {
  const listener = (e: Event) => handler((e as CustomEvent<PadTarget>).detail);
  window.addEventListener(PAD_PRESS, listener);
  return () => window.removeEventListener(PAD_PRESS, listener);
}
