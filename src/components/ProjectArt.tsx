import type { CSSProperties, ReactNode } from "react";
import type { ArtId } from "@/data/projects";
import { ACCENT_HEX, INK, MILK } from "@/lib/palette";
import { cn } from "@/utils/cn";

/**
 * Project thumbnails, drawn in code. Every piece uses the same language as the
 * rest of the site — flat pastel shapes with a darker "edge" underneath, like a
 * keycap seen from the front — and is split into layers that drift at different
 * rates when the card tilts (see .art-layer in index.css).
 */

const { peach, mint, butter, sky, rose } = ACCENT_HEX;
const MILK_EDGE = "#C9BEDB";
const MONO = '"DM Mono", ui-monospace, monospace';

function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <g className="art-layer" style={{ "--d": depth } as CSSProperties}>
      {children}
    </g>
  );
}

interface CapProps {
  x: number;
  y: number;
  size: number;
  width?: number;
  fill: string;
  edge: string;
  label?: string;
  rotate?: number;
}

function Cap({ x, y, size, width = size, fill, edge, label, rotate = 0 }: CapProps) {
  const r = size * 0.22;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect y={size * 0.14} width={width} height={size} rx={r} fill={edge} />
      <rect width={width} height={size} rx={r} fill={fill} />
      {label && (
        <text x={size * 0.2} y={size * 0.5} fontFamily={MONO} fontWeight={500} fontSize={size * 0.34} fill={INK}>
          {label}
        </text>
      )}
    </g>
  );
}

function KeysArt() {
  return (
    <>
      <Layer depth={0.5}>
        <Cap x={40} y={150} size={92} fill={butter.base} edge={butter.deep} label="1" rotate={-8} />
        <circle cx={338} cy={64} r={9} fill={MILK} />
        <circle cx={44} cy={70} r={6} fill={INK} opacity={0.5} />
      </Layer>
      <Layer depth={1.1}>
        <Cap x={150} y={50} size={112} fill={MILK} edge={MILK_EDGE} label="2" rotate={5} />
      </Layer>
      <Layer depth={1.9}>
        <Cap x={214} y={160} size={104} width={168} fill={mint.base} edge={mint.deep} rotate={-3} />
        <path
          d="M300 196v20h-44m14-14-14 14 14 14"
          transform="rotate(-3 214 160)"
          fill="none"
          stroke={INK}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Layer>
    </>
  );
}

function SwatchesArt() {
  const cards = [peach, butter, mint, sky, rose];
  return (
    <>
      {cards.map((color, i) => (
        <Layer key={i} depth={0.4 + i * 0.4}>
          <g transform={`rotate(${(i - 2) * 17} 200 330)`}>
            <rect x={158} y={66} width={84} height={196} rx={20} fill={color.deep} />
            <rect x={158} y={58} width={84} height={196} rx={20} fill={color.base} />
            <rect x={174} y={78} width={38} height={7} rx={3.5} fill={INK} opacity={0.7} />
            <rect x={174} y={92} width={24} height={7} rx={3.5} fill={INK} opacity={0.3} />
          </g>
        </Layer>
      ))}
      <Layer depth={2.2}>
        <circle cx={200} cy={236} r={9} fill={INK} />
      </Layer>
    </>
  );
}

function FlowArt() {
  const waves = [
    { y: 52, width: 4, color: MILK, opacity: 0.9 },
    { y: 96, width: 10, color: INK, opacity: 1 },
    { y: 134, width: 3, color: INK, opacity: 0.45 },
    { y: 172, width: 13, color: MILK, opacity: 1 },
    { y: 214, width: 5, color: INK, opacity: 0.85 },
    { y: 252, width: 3, color: MILK, opacity: 0.85 },
  ];
  const dots = [
    { cx: 92, cy: 78, r: 11, fill: butter.base },
    { cx: 262, cy: 150, r: 15, fill: rose.base },
    { cx: 330, cy: 224, r: 9, fill: peach.base },
    { cx: 150, cy: 232, r: 7, fill: MILK },
  ];
  return (
    <>
      {waves.map((wave, i) => (
        <Layer key={i} depth={0.4 + (i % 3) * 0.7}>
          <path
            d={`M-30 ${wave.y}C60 ${wave.y - 56} 130 ${wave.y + 56} 210 ${wave.y}S360 ${wave.y - 52} 440 ${wave.y + 12}`}
            fill="none"
            stroke={wave.color}
            strokeWidth={wave.width}
            strokeLinecap="round"
            opacity={wave.opacity}
          />
        </Layer>
      ))}
      <Layer depth={2.2}>
        {dots.map((dot, i) => (
          <circle key={i} {...dot} />
        ))}
      </Layer>
    </>
  );
}

function GardenArt() {
  const cols = 11;
  const cell = 25;
  const gap = 7;
  const x0 = 28;
  const y0 = 158;
  // Fixed "activity" pattern so the art is identical on every render.
  const activity = [2, 0, 1, 3, 1, 0, 2, 4, 1, 3, 0, 1, 3, 0, 2, 4, 2, 1, 0, 3, 2, 4, 0, 2, 1, 1, 3, 0, 4, 2, 1, 0, 3, 1, 4, 2, 0, 3, 1, 2, 0, 1, 2, 3];
  const plants = [
    { col: 1, height: 74, head: rose.base, r: 17 },
    { col: 4, height: 104, head: butter.base, r: 21 },
    { col: 7, height: 58, head: MILK, r: 14 },
    { col: 9, height: 90, head: peach.base, r: 18 },
  ];
  const cx = (col: number) => x0 + col * (cell + gap) + cell / 2;

  return (
    <>
      <Layer depth={0.4}>
        {activity.map((level, i) => (
          <rect
            key={i}
            x={x0 + (i % cols) * (cell + gap)}
            y={y0 + Math.floor(i / cols) * (cell + gap)}
            width={cell}
            height={cell}
            rx={7}
            fill={level === 0 ? MILK : mint.deep}
            opacity={level === 0 ? 0.5 : 0.3 + level * 0.17}
          />
        ))}
      </Layer>
      <Layer depth={1.1}>
        {plants.map((plant, i) => (
          <g key={i} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round">
            <path d={`M${cx(plant.col)} ${y0 + 8}V${y0 - plant.height}`} />
            <path d={`M${cx(plant.col)} ${y0 - plant.height * 0.4}q14 -4 18 -18`} />
          </g>
        ))}
      </Layer>
      <Layer depth={1.9}>
        {plants.map((plant, i) => (
          <g key={i}>
            <circle cx={cx(plant.col)} cy={y0 - plant.height} r={plant.r} fill={plant.head} />
            <circle cx={cx(plant.col)} cy={y0 - plant.height} r={plant.r * 0.3} fill={INK} />
          </g>
        ))}
      </Layer>
    </>
  );
}

function WeatherArt() {
  return (
    <>
      <Layer depth={0.5}>
        <circle cx={150} cy={128} r={66} fill={peach.deep} />
        <circle cx={150} cy={118} r={66} fill={peach.base} />
      </Layer>
      <Layer depth={1.3}>
        <g transform="translate(150 118)">
          <g fill={MILK_EDGE}>
            <rect y={52} width={204} height={66} rx={33} />
            <circle cx={70} cy={54} r={44} />
            <circle cx={132} cy={64} r={33} />
          </g>
          <g fill={MILK}>
            <rect y={42} width={204} height={66} rx={33} />
            <circle cx={70} cy={44} r={44} />
            <circle cx={132} cy={54} r={33} />
          </g>
        </g>
      </Layer>
      <Layer depth={2.1}>
        {[188, 232, 276, 320].map((x, i) => (
          <rect
            key={x}
            x={x}
            y={248 + (i % 2) * 8}
            width={11}
            height={30}
            rx={5.5}
            fill={sky.deep}
            transform={`rotate(18 ${x} 250)`}
          />
        ))}
      </Layer>
    </>
  );
}

function TabsArt() {
  const windows = [
    { x: 34, y: 44, fill: butter.base, edge: butter.deep, depth: 0.5 },
    { x: 92, y: 86, fill: MILK, edge: MILK_EDGE, depth: 1.2 },
    { x: 150, y: 128, fill: mint.base, edge: mint.deep, depth: 2 },
  ];
  return (
    <>
      {windows.map((win, i) => (
        <Layer key={i} depth={win.depth}>
          <g transform={`translate(${win.x} ${win.y})`}>
            <rect y={9} width={216} height={142} rx={18} fill={win.edge} />
            <rect width={216} height={142} rx={18} fill={win.fill} />
            <circle cx={22} cy={22} r={5} fill={INK} opacity={0.75} />
            <circle cx={38} cy={22} r={5} fill={INK} opacity={0.45} />
            <circle cx={54} cy={22} r={5} fill={INK} opacity={0.25} />
            <rect x={78} y={14} width={76} height={16} rx={8} fill={INK} opacity={0.14} />
            <rect x={22} y={52} width={124} height={9} rx={4.5} fill={INK} opacity={0.6} />
            <rect x={22} y={72} width={168} height={9} rx={4.5} fill={INK} opacity={0.22} />
            <rect x={22} y={92} width={96} height={9} rx={4.5} fill={INK} opacity={0.22} />
          </g>
        </Layer>
      ))}
    </>
  );
}

const ART: Record<ArtId, () => ReactNode> = {
  keys: KeysArt,
  swatches: SwatchesArt,
  flow: FlowArt,
  garden: GardenArt,
  weather: WeatherArt,
  tabs: TabsArt,
};

interface ProjectArtProps {
  id: ArtId;
  className?: string;
  /** "cover" fills the frame (cards); "contain" shows the whole piece (wide banners). */
  fit?: "cover" | "contain";
}

export function ProjectArt({ id, className, fit = "cover" }: ProjectArtProps) {
  const Art = ART[id];
  return (
    <svg
      className={cn("block", className)}
      viewBox="0 0 400 300"
      preserveAspectRatio={fit === "cover" ? "xMidYMid slice" : "xMidYMid meet"}
      aria-hidden="true"
      focusable="false"
    >
      <Art />
    </svg>
  );
}
