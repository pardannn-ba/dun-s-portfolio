import type { Accent } from "@/lib/palette";

/**
 * Structural project data.
 * Local built-in projects were removed so Portfolio content comes from Supabase CMS.
 * The types/exports are kept for compatibility with the rest of the app.
 */

export const SLUGS = [] as const;
export type ProjectSlug = string;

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

export const projects: Project[] = [];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
