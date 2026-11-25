import { Lock, LockOpen, Shuffle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { keyClass } from "@/components/Key";
import { copyText } from "@/lib/clipboard";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/utils/cn";

interface Swatch {
  h: number;
  s: number;
  l: number;
  locked: boolean;
}

/** Hue offsets from a random base — each is a simple harmony rule. */
const SCHEMES = [
  [0, 28, 56, 180, 208],
  [0, 72, 144, 216, 288],
  [0, 18, 36, 150, 195],
  [0, 120, 150, 240, 270],
  [0, 40, 80, 120, 160],
];

const rand = (min: number, max: number) => min + Math.random() * (max - min);

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = lig - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

/** Deal five pastel colours, keeping any that are locked. */
function deal(previous?: Swatch[]): Swatch[] {
  const base = rand(0, 360);
  const scheme = SCHEMES[Math.floor(Math.random() * SCHEMES.length)];
  return scheme.map((offset, i) => {
    const kept = previous?.[i];
    if (kept?.locked) return kept;
    return {
      h: (base + offset + rand(-6, 6) + 360) % 360,
      s: rand(55, 80),
      l: rand(78, 86),
      locked: false,
    };
  });
}

export function HueShuffle() {
  const { content } = useI18n();
  const copy = content.demos.hueShuffle;
  const [swatches, setSwatches] = useState<Swatch[]>(() => deal());
  const [copied, setCopied] = useState<{ index: number; hex: string; ok: boolean } | null>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyColour = async (index: number, hex: string) => {
    const ok = await copyText(hex);
    setCopied({ index, hex, ok });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1400);
  };

  const toggleLock = (index: number) => {
    setSwatches((current) => current.map((s, i) => (i === index ? { ...s, locked: !s.locked } : s)));
  };

  const allLocked = swatches.every((s) => s.locked);

  return (
    <div className="rounded-[1.75rem] border border-line bg-surface p-4 sm:p-6">
      <ul className="grid grid-cols-5 gap-2 sm:gap-3">
        {swatches.map((swatch, i) => {
          const hex = hslToHex(swatch.h, swatch.s, swatch.l);
          const edge = hslToHex(swatch.h, swatch.s * 0.8, swatch.l - 16);
          return (
            <li key={i} className="flex flex-col items-stretch gap-4">
              <button
                type="button"
                onClick={() => copyColour(i, hex)}
                aria-label={copy.copyAria(i, hex)}
                className="flex h-40 items-end justify-center rounded-2xl pb-3 font-mono text-[0.6rem] text-on-accent transition-[background-color,box-shadow,transform] duration-500 ease-soft active:translate-y-1 active:duration-100 sm:h-60 sm:text-[0.85rem]"
                style={{ backgroundColor: hex, boxShadow: `0 7px 0 ${edge}` }}
              >
                {copied?.ok && copied.index === i ? copy.copied : hex}
              </button>
              <button
                type="button"
                aria-pressed={swatch.locked}
                aria-label={copy.lockAria(swatch.locked, i)}
                onClick={() => toggleLock(i)}
                className={cn(keyClass({ variant: "toggle", size: "sm" }), "h-9 px-0")}
              >
                {swatch.locked ? (
                  <Lock className="size-4" aria-hidden="true" />
                ) : (
                  <LockOpen className="size-4 opacity-60" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[40ch] text-[0.9rem] text-muted">
          {copy.hint}
        </p>
        <button
          type="button"
          onClick={() => setSwatches((current) => deal(current))}
          disabled={allLocked}
          className={keyClass({ variant: "accent", size: "md" })}
        >
          <Shuffle className="size-4" aria-hidden="true" />
          {copy.shuffle}
        </button>
      </div>

      <p className="sr-only" role="status">
        {copied ? copy.status(copied.ok, copied.hex) : ""}
      </p>
    </div>
  );
}
