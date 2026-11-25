import { motion } from "motion/react";
import { ArrowUpRight, Play } from "lucide-react";
import type { LocalizedProject } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { Link } from "@/lib/router";
import { cn } from "@/utils/cn";
import { GitHubIcon } from "./icons";
import { ProjectArt } from "./ProjectArt";
import { useTilt } from "./Tilt";

interface ProjectCardProps {
  project: LocalizedProject;
  className?: string;
}

/**
 * Project card. The whole card is one link to the project page (via a
 * stretched pseudo-element on the title link); GitHub and live links sit above
 * it. The article listens for the pointer, the artwork does the tilting.
 */
export function ProjectCard({ project, className }: ProjectCardProps) {
  const tilt = useTilt<HTMLDivElement>(7);
  const { content } = useI18n();
  const copy = content.projectCard;

  return (
    <article
      className={cn("group relative", className)}
      style={accentVars(project.accent)}
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
    >
      <motion.div
        ref={tilt.ref}
        style={tilt.style}
        className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-accent shadow-[0_10px_0_var(--accent-deep)] transition-shadow duration-300"
      >
        <ProjectArt id={project.art} className="absolute inset-0 h-full w-full" />
        <span className="glare" aria-hidden="true" />
        <span className="label absolute left-4 top-4 rounded-full bg-on-accent px-3 py-1 text-[0.66rem] text-accent">
          {project.kindLabel}
        </span>
      </motion.div>

      <div className="mt-8 flex items-start justify-between gap-4">
        <h3 className="display text-[2rem] sm:text-[2.5rem]">
          <Link
            to={`/portfolio/${project.slug}`}
            data-cursor="view"
            data-cursor-label={copy.cursorLabel}
            className="rounded-md after:absolute after:inset-0 after:content-['']"
          >
            {project.title}
          </Link>
        </h3>
        <span className="label shrink-0 pt-2 text-muted">{project.year}</span>
      </div>

      <p className="mt-2 max-w-[46ch] text-muted">{project.tagline}</p>

      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={copy.technologiesAria}>
        {project.stack.map((item) => (
          <li key={item} className="chip">
            {item}
          </li>
        ))}
      </ul>

      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[0.82rem]">
        <a
          href={project.repo}
          target="_blank"
          rel="noreferrer"
          className="link inline-flex items-center gap-1.5 py-1"
        >
          <GitHubIcon className="size-4" />
          {copy.source}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
          <span className="sr-only">{copy.sourceAria(project.title)}</span>
        </a>
        {project.live && (
          <Link to={project.live.to} className="link inline-flex items-center gap-1.5 py-1">
            <Play className="size-3.5" aria-hidden="true" />
            {project.demo ? copy.liveDemo : copy.tryLive}
            <span className="sr-only">{copy.liveAria(project.title)}</span>
          </Link>
        )}
      </div>
    </article>
  );
}
