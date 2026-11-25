import type { Accent } from "@/lib/palette";

/**
 * Structural data for the About page. All prose lives in the translation
 * dictionary and is joined back to these records by the ids below.
 */

/* ---------------------------------------------------------------- */
/* Learning journey, told as a git graph                             */
/* ---------------------------------------------------------------- */

export const BRANCH_NAMES = ["main", "creative-coding", "3d"] as const;
export type BranchName = (typeof BRANCH_NAMES)[number];

export const BRANCHES: { lane: number; name: BranchName }[] = [
  { lane: 0, name: "main" },
  { lane: 1, name: "creative-coding" },
  { lane: 2, name: "3d" },
];

export const COMMIT_IDS = [
  "a1f3c0e",
  "b72d914",
  "c08e5aa",
  "d4419bf",
  "e9a07c2",
  "f35b1d8",
  "07cc4e1",
  "HEAD",
] as const;
export type CommitId = (typeof COMMIT_IDS)[number];

export interface Commit {
  id: CommitId;
  hash: string;
  /** Which lane the commit's node sits on. */
  lane: number;
  /** Lanes with a line running from the row above into this row. */
  top: number[];
  /** Lanes with a line continuing out of this row. */
  bottom: number[];
  /** Draw a curve from this lane into the node (a new branch, or a merge). */
  curveFrom?: number;
  /** Lanes that end here with an open tip. */
  tips?: number[];
  branch?: BranchName;
  head?: boolean;
}

export const journey: Commit[] = [
  { id: "a1f3c0e", hash: "a1f3c0e", lane: 0, top: [], bottom: [0], branch: "main" },
  { id: "b72d914", hash: "b72d914", lane: 0, top: [0], bottom: [0] },
  {
    id: "c08e5aa",
    hash: "c08e5aa",
    lane: 1,
    top: [0],
    bottom: [0, 1],
    curveFrom: 0,
    branch: "creative-coding",
  },
  { id: "d4419bf", hash: "d4419bf", lane: 0, top: [0, 1], bottom: [0, 1] },
  {
    id: "e9a07c2",
    hash: "e9a07c2",
    lane: 2,
    top: [0, 1],
    bottom: [0, 1, 2],
    curveFrom: 0,
    branch: "3d",
  },
  { id: "f35b1d8", hash: "f35b1d8", lane: 0, top: [0, 1, 2], bottom: [0, 1, 2] },
  { id: "07cc4e1", hash: "07cc4e1", lane: 0, top: [0, 2], bottom: [0, 2], curveFrom: 1 },
  { id: "HEAD", hash: "HEAD", lane: 0, top: [0, 2], bottom: [], tips: [2], head: true },
];

/* ---------------------------------------------------------------- */
/* Skills, laid out like a keyboard                                  */
/* ---------------------------------------------------------------- */

export type Level = "daily" | "comfortable" | "learning";

export const LEVELS: Record<Level, { accent: Accent; pips: number }> = {
  daily: { accent: "mint", pips: 3 },
  comfortable: { accent: "sky", pips: 2 },
  learning: { accent: "butter", pips: 1 },
};

export const SKILL_CODES = [
  "HTML",
  "CSS",
  "JS",
  "TS",
  "Py",
  "GLSL",
  "Rs",
  "React",
  "Vite",
  "Tw",
  "Three",
  "Motion",
  "Node",
  "Astro",
  "Git",
  "Figma",
  "A11y",
  "Sh",
  "Test",
  "Bl",
] as const;
export type SkillCode = (typeof SKILL_CODES)[number];

export interface Skill {
  /** Short legend printed on the keycap. */
  code: SkillCode;
  name: string;
  level: Level;
}

export const SKILL_ROW_IDS = ["languages", "libraries", "tools"] as const;
export type SkillRowId = (typeof SKILL_ROW_IDS)[number];

export interface SkillRow {
  id: SkillRowId;
  skills: Skill[];
}

export const skillRows: SkillRow[] = [
  {
    id: "languages",
    skills: [
      { code: "HTML", name: "HTML", level: "daily" },
      { code: "CSS", name: "CSS", level: "daily" },
      { code: "JS", name: "JavaScript", level: "daily" },
      { code: "TS", name: "TypeScript", level: "daily" },
      { code: "Py", name: "Python", level: "comfortable" },
      { code: "GLSL", name: "GLSL", level: "learning" },
      { code: "Rs", name: "Rust", level: "learning" },
    ],
  },
  {
    id: "libraries",
    skills: [
      { code: "React", name: "React", level: "daily" },
      { code: "Vite", name: "Vite", level: "daily" },
      { code: "Tw", name: "Tailwind CSS", level: "daily" },
      { code: "Three", name: "Three.js", level: "comfortable" },
      { code: "Motion", name: "Motion", level: "comfortable" },
      { code: "Node", name: "Node.js", level: "comfortable" },
      { code: "Astro", name: "Astro", level: "learning" },
    ],
  },
  {
    id: "tools",
    skills: [
      { code: "Git", name: "Git", level: "daily" },
      { code: "Figma", name: "Figma", level: "comfortable" },
      { code: "A11y", name: "Accessibility", level: "comfortable" },
      { code: "Sh", name: "Terminal", level: "comfortable" },
      { code: "Test", name: "Testing", level: "learning" },
      { code: "Bl", name: "Blender", level: "learning" },
    ],
  },
];

/* ---------------------------------------------------------------- */
/* Interests                                                         */
/* ---------------------------------------------------------------- */

export const INTEREST_IDS = [
  "keyboards",
  "creative",
  "colour",
  "open-source",
  "jams",
  "a11y",
] as const;
export type InterestId = (typeof INTEREST_IDS)[number];
export type InterestIcon = "keyboard" | "sparkles" | "palette" | "git" | "gamepad" | "a11y";

export interface Interest {
  id: InterestId;
  accent: Accent;
  icon: InterestIcon;
}

export const interests: Interest[] = [
  { id: "keyboards", accent: "peach", icon: "keyboard" },
  { id: "creative", accent: "sky", icon: "sparkles" },
  { id: "colour", accent: "lilac", icon: "palette" },
  { id: "open-source", accent: "mint", icon: "git" },
  { id: "jams", accent: "butter", icon: "gamepad" },
  { id: "a11y", accent: "rose", icon: "a11y" },
];
