import { ArrowLeft, ArrowUpRight, Play } from "lucide-react";
import { useEffect, useRef } from "react";
import { Drift } from "@/components/demos/Drift";
import { HueShuffle } from "@/components/demos/HueShuffle";
import { Door } from "@/components/Door";
import { GitHubIcon } from "@/components/icons";
import { keyClass } from "@/components/Key";
import { Magnetic } from "@/components/Magnetic";
import { ProjectArt } from "@/components/ProjectArt";
import { Headline, Reveal } from "@/components/Reveal";
import { Tilt } from "@/components/Tilt";
import { useI18n } from "@/lib/i18n";
import { Link } from "@/lib/router";
import { useTheme } from "@/lib/theme";
import { useCmsProject, useCmsProjects } from "@/lib/useCmsProjects";
import { NotFound } from "./NotFound";

interface ProjectDetailProps {
  slug: string;
  /** Arrived via a "live demo" link — scroll straight to the playable part. */
  focusDemo: boolean;
}

export function ProjectDetail({ slug, focusDemo }: ProjectDetailProps) {
  const { projects } = useCmsProjects();
  const { project, loading } = useCmsProject(slug);
  const { content } = useI18n();
  const { theme } = useTheme();
  const demoRef = useRef<HTMLElement>(null);

  const scrollToDemo = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    demoRef.current?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
  };

  useEffect(() => {
    if (!focusDemo) return;
    const id = window.setTimeout(scrollToDemo, 700);
    return () => window.clearTimeout(id);
  }, [focusDemo, slug]);

  if (!project) {
    if (loading) return <div className="container-x pt-20 text-muted">Loading…</div>;
    return <NotFound />;
  }

  const projectIndex = projects.findIndex((item) => item.slug === slug);
  const next = projects.length > 0 ? projects[(Math.max(projectIndex, 0) + 1) % projects.length] : project;
  const copy = content.projectDetail;

  return (
    <article>
      {/* ---------------- Title ---------------- */}
      <header className="container-x pt-8 md:pt-12">
        <Link to="/portfolio" className="link inline-flex items-center gap-2 py-1 font-mono text-[0.82rem]">
          <ArrowLeft className="size-4" aria-hidden="true" />
          {copy.allProjects}
        </Link>

        <div className="mt-8 grid items-end gap-x-10 gap-y-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="label text-muted">
              {project.kindLabel}
              <span className="mx-2 text-accent-deep" aria-hidden="true">
                /
              </span>
              {project.year}
              <span className="mx-2 text-accent-deep" aria-hidden="true">
                /
              </span>
              {project.status}
            </p>
            <Headline
              className="mt-4 text-[clamp(3.25rem,13vw,6rem)] lg:text-[clamp(6rem,8.4vw,8.25rem)]"
              lines={[project.title]}
            />
          </div>
          <Reveal className="lg:col-span-5" delay={0.15}>
            <p className="max-w-[40ch] font-display text-[1.3rem] font-medium leading-[1.3] tracking-tight md:text-[1.5rem]">
              {project.tagline}
            </p>
          </Reveal>
        </div>
      </header>

      {/* ---------------- Artwork ---------------- */}
      <div className="container-x mt-10 md:mt-14">
        <Reveal>
          <Tilt
            max={4}
            className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-accent shadow-[0_12px_0_var(--accent-deep)] sm:aspect-[16/9] lg:aspect-[21/9]"
          >
            {project.thumbnailUrl ? (
              <img
                src={project.thumbnailUrl}
                alt={project.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <ProjectArt id={project.art} fit="contain" className="absolute inset-0 h-full w-full" />
            )}
            <span className="glare" aria-hidden="true" />
          </Tilt>
        </Reveal>
      </div>

      {/* ---------------- Body ---------------- */}
      <div className="container-x mt-16 grid gap-x-10 gap-y-12 md:mt-24 lg:grid-cols-12">
        <aside className="lg:col-span-4" aria-label={copy.factsAria}>
          <Reveal className="space-y-8 lg:sticky lg:top-28">
            <div>
              <h2 className="label text-muted">{copy.builtWith}</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {project.stack.map((item) => (
                  <li key={item} className="chip">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="label text-muted">{copy.links}</h2>
              <div className="mt-4 flex flex-wrap gap-x-3 gap-y-5">
                <Magnetic>
                  <a href={project.repo} target="_blank" rel="noreferrer" className={keyClass({ size: "md" })}>
                    <GitHubIcon className="size-[1.05rem]" />
                    {copy.sourceOnGitHub}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                    <span className="sr-only">{copy.opensNewTab}</span>
                  </a>
                </Magnetic>
                {project.demo && (
                  <Magnetic>
                    <button type="button" onClick={scrollToDemo} className={keyClass({ variant: "accent", size: "md" })}>
                      <Play className="size-4" aria-hidden="true" />
                      {project.live?.label ?? copy.liveDemoFallback}
                    </button>
                  </Magnetic>
                )}
                {!project.demo && project.live && (
                  <Magnetic>
                    <Link to={project.live.to} className={keyClass({ variant: "accent", size: "md" })}>
                      <Play className="size-4" aria-hidden="true" />
                      {project.live.label}
                    </Link>
                  </Magnetic>
                )}
              </div>
              {!project.live && (
                <p className="mt-4 max-w-[34ch] text-[0.88rem] text-muted">
                  {copy.noHostedDemo}
                </p>
              )}
            </div>
          </Reveal>
        </aside>

        <div className="space-y-12 lg:col-span-7 lg:col-start-6">
          <Reveal>
            <p className="max-w-[56ch] text-[1.2rem] leading-relaxed">{project.summary}</p>
          </Reveal>
          {project.sections.map((section) => (
            <Reveal key={section.heading}>
              <section>
                <h2 className="display text-[2.25rem] md:text-[2.75rem]">{section.heading}</h2>
                <p className="mt-4 max-w-[60ch] text-[1.08rem]">{section.body}</p>
              </section>
            </Reveal>
          ))}
        </div>
      </div>

      {/* ---------------- Playable demo ---------------- */}
      {project.demo && (
        <section ref={demoRef} className="container-x mt-20 scroll-mt-8 md:mt-28 lg:scroll-mt-28" aria-labelledby="demo-title">
          <Reveal>
            <p className="label text-muted">{copy.demoEyebrow}</p>
            <h2 id="demo-title" className="display mt-4 text-[clamp(2.75rem,7vw,5.25rem)]">
              {copy.demoTitle}
            </h2>
          </Reveal>
          <Reveal className="mt-8" delay={0.08}>
            {project.demo === "hue-shuffle" ? <HueShuffle /> : <Drift theme={theme} />}
          </Reveal>
        </section>
      )}

      {/* ---------------- Next ---------------- */}
      <section className="container-x mt-24 md:mt-36">
        <Reveal>
          <p className="label text-muted">{copy.nextProject}</p>
          <div className="mt-5 border-b border-line">
            <Door
              to={`/portfolio/${next.slug}`}
              kbd="→"
              title={next.title}
              note={next.tagline}
              accent={next.accent}
            />
          </div>
        </Reveal>
      </section>
    </article>
  );
}
