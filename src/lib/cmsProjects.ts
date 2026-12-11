import { localizeProjects, type LocalizedProject } from "@/i18n/localized";
import type { Dictionary } from "@/i18n/translations";
import type { Locale } from "@/lib/i18n";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Accent } from "@/lib/palette";
import type { ArtId, DemoId, Project, ProjectKind } from "@/data/projects";

export type ProjectStatus = "draft" | "published";

export interface ProjectSection {
  heading: string;
  body: string;
}

export interface CmsProjectRow {
  id: string;
  slug: string;
  title: string;
  kind: ProjectKind;
  year: string;
  accent: Accent;
  art: ArtId;
  stack: string[];
  repo_url: string;
  live_url: string | null;
  demo: DemoId | null;
  featured: boolean;
  status: ProjectStatus;
  sort_order: number;
  thumbnail_url: string | null;
  tagline_en: string;
  tagline_id: string;
  summary_en: string;
  summary_id: string;
  status_label_en: string;
  status_label_id: string;
  live_label_en: string;
  live_label_id: string;
  sections_en: ProjectSection[];
  sections_id: ProjectSection[];
  created_at?: string;
  updated_at?: string;
}

export type CmsProjectInput = Omit<CmsProjectRow, "id" | "created_at" | "updated_at">;

const pick = (lang: Locale, en: string, id: string) => (lang === "id" ? id : en);
const pickSections = (lang: Locale, en: ProjectSection[], id: ProjectSection[]) =>
  lang === "id" ? id : en;

export function rowToLocalizedProject(row: CmsProjectRow, content: Dictionary, lang: Locale): LocalizedProject {
  const base: Project = {
    slug: row.slug as Project["slug"],
    title: row.title,
    kind: row.kind,
    year: row.year,
    accent: row.accent,
    art: row.art,
    stack: row.stack ?? [],
    repo: row.repo_url,
    live: row.live_url ? { to: row.live_url } : undefined,
    demo: row.demo ?? undefined,
    featured: row.featured,
  };

  const kindLabel = content.portfolio.kinds[row.kind] ?? row.kind;
  const liveLabel = pick(lang, row.live_label_en, row.live_label_id) || "Open live project";

  return {
    ...base,
    thumbnailUrl: row.thumbnail_url ?? undefined,
    status: pick(lang, row.status_label_en, row.status_label_id) || (row.status === "published" ? "Published" : "Draft"),
    tagline: pick(lang, row.tagline_en, row.tagline_id),
    summary: pick(lang, row.summary_en, row.summary_id),
    kindLabel,
    sections: pickSections(lang, row.sections_en ?? [], row.sections_id ?? []),
    live: row.live_url ? { label: liveLabel, to: row.live_url } : undefined,
  };
}

export async function fetchPublishedProjects(content: Dictionary, lang: Locale): Promise<LocalizedProject[]> {
  if (!isSupabaseConfigured || !supabase) return localizeProjects(content);
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.error("Failed to load projects from Supabase, falling back to local data:", error);
    return localizeProjects(content);
  }
  return (data as CmsProjectRow[]).map((row) => rowToLocalizedProject(row, content, lang));
}

export async function fetchProjectBySlug(slug: string, content: Dictionary, lang: Locale): Promise<LocalizedProject | undefined> {
  if (!isSupabaseConfigured || !supabase) {
    return localizeProjects(content).find((p) => p.slug === slug);
  }
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error || !data) {
    // fallback to local (also covers the case where seeded local-only project is requested)
    return localizeProjects(content).find((p) => p.slug === slug);
  }
  return rowToLocalizedProject(data as CmsProjectRow, content, lang);
}

export async function fetchAllProjectsAdmin(): Promise<CmsProjectRow[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data as CmsProjectRow[]) ?? [];
}

export async function upsertProject(input: CmsProjectInput & { id?: string }): Promise<void> {
  if (!isSupabaseConfigured || !supabase) throw new Error("Supabase is not configured");
  const { id, ...rest } = input;
  const payload = { ...rest };
  const query = id
    ? supabase.from("projects").update(payload).eq("id", id)
    : supabase.from("projects").insert(payload);
  const { error } = await query;
  if (error) throw error;
}

export async function deleteProject(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) throw new Error("Supabase is not configured");
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadProjectThumbnail(file: File, slug: string): Promise<string> {
  if (!isSupabaseConfigured || !supabase) throw new Error("Supabase is not configured");
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${slug}/${Date.now()}.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("project-thumbnails")
    .upload(path, file, { upsert: true, cacheControl: "3600" });
  if (uploadError) throw uploadError;
  const { data } = supabase.storage.from("project-thumbnails").getPublicUrl(path);
  return data.publicUrl;
}
