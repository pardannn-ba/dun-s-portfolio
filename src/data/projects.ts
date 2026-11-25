import type { Accent } from "@/lib/palette";
import { GITHUB_URL } from "./profile";

/**
 * Structural project data. Every piece of copy is in the translation
 * dictionary, keyed by the slug below, so both languages stay in lockstep.
 */

export const SLUGS = [
  "soft-keys",
  "hue-shuffle",
  "drift",
  "commit-garden",
  "pocket-forecast",
  "tab-tidy",
] as const;
export type ProjectSlug = (typeof SLUGS)[number];

export type ProjectKind = "web" | "creative" | "tool";
export const PROJECT_KINDS: ProjectKind[] = ["web", "creative", "tool"];

export type ArtId = "keys" | "swatches" | "flow" | "garden" | "weather" | "tabs";
export type DemoId = "hue-shuffle" | "drift";

export interface Project {
  slug: ProjectSlug;
  title: string;
  kind: ProjectKind;
  year: string;
  accent: Accent;
  art: ArtId;
  stack: string[];
  repo: string;
  /** Internal route to something you can actually use — only set when it exists. */
  live?: { to: string };
  /** Playable demo embedded on the project page. */
  demo?: DemoId;
  featured?: boolean;
}

const repo = (name: string) => `${GITHUB_URL}/${name}`;

export const projects: Project[] = [
  {
    slug: "soft-keys",
    title: "Soft Keys",
    kind: "creative",
    year: "2025",
    accent: "peach",
    art: "keys",
    stack: ["Three.js", "TypeScript", "Canvas textures", "Raycasting"],
    repo: repo("soft-keys"),
    live: { to: "/" },
    featured: true,
  },
  {
    slug: "hue-shuffle",
    title: "Hue Shuffle",
    kind: "tool",
    year: "2025",
    accent: "lilac",
    art: "swatches",
    stack: ["TypeScript", "HSL colour maths", "Clipboard API", "React"],
    repo: repo("hue-shuffle"),
    live: { to: "/portfolio/hue-shuffle/demo" },
    demo: "hue-shuffle",
    featured: true,
  },
  {
    slug: "drift",
    title: "Drift",
    kind: "creative",
    year: "2024",
    accent: "sky",
    art: "flow",
    stack: ["Canvas 2D", "Trigonometry", "requestAnimationFrame", "TypeScript"],
    repo: repo("drift"),
    live: { to: "/portfolio/drift/demo" },
    demo: "drift",
    featured: true,
  },
  {
    slug: "commit-garden",
    title: "Commit Garden",
    kind: "web",
    year: "2025",
    accent: "mint",
    art: "garden",
    stack: ["React", "TypeScript", "SVG", "GitHub REST API"],
    repo: repo("commit-garden"),
  },
  {
    slug: "pocket-forecast",
    title: "Pocket Forecast",
    kind: "web",
    year: "2024",
    accent: "butter",
    art: "weather",
    stack: ["TypeScript", "Open-Meteo API", "Service worker", "CSS"],
    repo: repo("pocket-forecast"),
  },
  {
    slug: "tab-tidy",
    title: "Tab Tidy",
    kind: "tool",
    year: "2024",
    accent: "rose",
    art: "tabs",
    stack: ["WebExtensions API", "TypeScript", "Vite"],
    repo: repo("tab-tidy"),
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
