import { ArrowUpRight } from "lucide-react";
import type { LocalizedProject } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { Link } from "@/lib/router";
import { cn } from "@/utils/cn";
import { GitHubIcon } from "./icons";
import { ProjectArt } from "./ProjectArt";

interface ProjectCardProps {
  project: LocalizedProject;
  className?: string;
}

/**
 * Portfolio card. The whole card links to the project detail page via a
 * stretched pseudo-element on the title link; external links sit above it.
 */
export function ProjectCard({ project, className }: ProjectCardProps) {
  const { content } = useI18n();
  const copy = content.projectCard;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-surface transition-transform duration-300 hover:-translate-y-1",
        className,
      )}
      style={accentVars(project.accent)}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-accent/15">
        {project.thumbnailUrl ? (
          <img
            src={project.thumbnailUrl}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <ProjectArt id={project.art} className="absolute inset-0 h-full w-full" />
        )}
        <span className="label absolute left-4 top-4 rounded-full bg-surface/90 px-3 py-1 text-[0.66rem] text-ink shadow-sm backdrop-blur-sm">
          {project.kindLabel}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <p className="label text-[0.68rem] text-muted">{project.year}</p>
        </div>

        <h3 className="display mt-3 text-[1.6rem] leading-[1.05] sm:text-[1.9rem]">
          <Link
            to={`/portfolio/${project.slug}`}
            data-cursor="view"
            data-cursor-label={copy.cursorLabel}
            className="rounded-md after:absolute after:inset-0 after:content-['']"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{project.tagline}</p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={copy.technologiesAria}>
          {project.stack.map((item) => (
            <li key={item} className="chip">
              {item}
            </li>
          ))}
        </ul>

        <div className="relative z-10 mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4 font-mono text-[0.8rem]">
          <span className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[0.78rem] text-bg transition-opacity group-hover:opacity-90">
            {copy.viewDetail}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
          <a
            href={project.repo}
            target="_blank"
            rel="noreferrer"
            className="link ml-auto inline-flex items-center gap-1.5 py-1"
          >
            <GitHubIcon className="size-4" />
            {copy.source}
            <span className="sr-only">{copy.sourceAria(project.title)}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
