import { BRANCHES, journey, LEVELS, skillRows, interests } from "@/data/about";
import type { Commit, Interest, Level, Skill, SkillRow } from "@/data/about";
import { socials } from "@/data/profile";
import type { Social } from "@/data/profile";
import { projects } from "@/data/projects";
import type { Project } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { PAGES, type PageDef, type RouteMeta, type Route } from "@/lib/router";
import { routeMeta } from "@/lib/router";
import type { Dictionary } from "./translations";

/** Structural data + copy from the active language, joined in one place. */

export interface LocalizedPage extends PageDef {
  label: string;
  blurb: string;
}

export interface LocalizedProject extends Project {
  status: string;
  tagline: string;
  summary: string;
  kindLabel: string;
  sections: { heading: string; body: string }[];
  live?: { label: string; to: string };
  thumbnailUrl?: string;
}

export interface LocalizedCommit extends Commit {
  message: string;
  body: string;
}

export interface LocalizedSkill extends Skill {
  note: string;
}

export interface LocalizedSkillRow extends Omit<SkillRow, "skills"> {
  label: string;
  skills: LocalizedSkill[];
}

export interface LocalizedInterest extends Interest {
  title: string;
  body: string;
}

export interface LocalizedBranch {
  lane: number;
  name: string;
  note: string;
}

export interface LocalizedLevel {
  label: string;
  blurb: string;
  accent: (typeof LEVELS)[Level]["accent"];
  pips: number;
}

export interface LocalizedSocial extends Social {
  note: string;
}

export function localizePages(content: Dictionary): LocalizedPage[] {
  return PAGES.map((page) => ({ ...page, ...content.nav[page.name] }));
}

export function localizeProjects(content: Dictionary): LocalizedProject[] {
  return projects.map((project) => {
    const copy = (content.projects as Record<string, { status: string; tagline: string; summary: string; liveLabel: string; sections: { heading: string; body: string }[] } | undefined>)[project.slug];
    if (!copy) {
      return {
        ...project,
        status: "",
        tagline: "",
        summary: "",
        kindLabel: content.portfolio.kinds[project.kind],
        sections: [],
        live: project.live ? { label: "Open", to: project.live.to } : undefined,
      };
    }
    return {
      ...project,
      status: copy.status,
      tagline: copy.tagline,
      summary: copy.summary,
      kindLabel: content.portfolio.kinds[project.kind],
      sections: copy.sections,
      live: project.live ? { label: copy.liveLabel, to: project.live.to } : undefined,
    };
  });
}

export function localizeJourney(content: Dictionary): LocalizedCommit[] {
  return journey.map((commit) => ({ ...commit, ...content.about.commits[commit.id] }));
}

export function localizeSkillRows(content: Dictionary): LocalizedSkillRow[] {
  return skillRows.map((row) => ({
    ...row,
    label: content.about.skillRowLabels[row.id],
    skills: row.skills.map((skill) => ({ ...skill, note: content.about.skillNotes[skill.code] })),
  }));
}

export function localizeLevels(content: Dictionary): Record<Level, LocalizedLevel> {
  return Object.fromEntries(
    (Object.keys(LEVELS) as Level[]).map((level) => [level, { ...LEVELS[level], ...content.about.levels[level] }])
  ) as Record<Level, LocalizedLevel>;
}

export function localizeInterests(content: Dictionary): LocalizedInterest[] {
  return interests.map((interest) => ({ ...interest, ...content.about.interests[interest.id] }));
}

export function localizeBranches(content: Dictionary): LocalizedBranch[] {
  return BRANCHES.map((branch) => ({ ...branch, note: content.about.branchNotes[branch.name] }));
}

export function localizeSocials(content: Dictionary): LocalizedSocial[] {
  return socials.map((social) => ({ ...social, note: content.profile.socialNotes[social.id] }));
}

export function localizeMeta(route: Route, content: Dictionary): RouteMeta {
  return routeMeta(route, content);
}

export function usePages() {
  return localizePages(useI18n().content);
}

export function useProjects() {
  return localizeProjects(useI18n().content);
}

export function useProject(slug: string) {
  return useProjects().find((project) => project.slug === slug);
}

export function useJourney() {
  return localizeJourney(useI18n().content);
}

export function useSkillRows() {
  return localizeSkillRows(useI18n().content);
}

export function useLevels() {
  return localizeLevels(useI18n().content);
}

export function useInterests() {
  return localizeInterests(useI18n().content);
}

export function useBranches() {
  return localizeBranches(useI18n().content);
}

export function useSocials() {
  return localizeSocials(useI18n().content);
}
