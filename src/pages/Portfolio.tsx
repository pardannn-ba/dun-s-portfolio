import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Door } from "@/components/Door";
import { keyClass } from "@/components/Key";
import { ProjectCard } from "@/components/ProjectCard";
import { Headline, Reveal } from "@/components/Reveal";
import { PROJECT_KINDS, type ProjectKind } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { useCmsProjects } from "@/lib/useCmsProjects";

type Filter = "all" | ProjectKind;
const FILTERS: Filter[] = ["all", ...PROJECT_KINDS];

const EASE = [0.22, 1, 0.36, 1] as const;

export function Portfolio() {
  const { content } = useI18n();
  const { projects: allProjects, loading } = useCmsProjects();
  const [filter, setFilter] = useState<Filter>("all");
  const visible = filter === "all" ? allProjects : allProjects.filter((project) => project.kind === filter);
  const count = (f: Filter) =>
    f === "all" ? allProjects.length : allProjects.filter((p) => p.kind === f).length;
  const label = (f: Filter) => (f === "all" ? content.portfolio.all : content.portfolio.kinds[f]);

  return (
    <>
      <section className="container-x pt-10 md:pt-16">
        <p className="label text-muted">{content.portfolio.label}</p>
        <Headline
          className="mt-4 text-[clamp(3.5rem,16vw,8rem)] lg:text-[clamp(8rem,12vw,12.5rem)]"
          lines={[
            content.portfolio.headline.line1,
            <>
              {content.portfolio.headline.beforeKeyword}
              <span className="keyword">{content.portfolio.headline.keyword}</span>
              {content.portfolio.headline.afterKeyword}
            </>,
          ]}
        />

        <div className="mt-10 grid items-end gap-x-10 gap-y-8 lg:mt-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="max-w-[40ch] font-display text-[1.35rem] font-medium leading-[1.3] tracking-tight md:text-[1.6rem]">
              {content.portfolio.intro}
            </p>
          </Reveal>

          <Reveal className="lg:col-span-6 lg:justify-self-end" delay={0.08}>
            <div role="group" aria-label={content.portfolio.filterAria} className="flex flex-wrap gap-x-2.5 gap-y-4">
              {FILTERS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={filter === option}
                  onClick={() => setFilter(option)}
                  className={keyClass({ variant: "toggle", size: "md" })}
                >
                  {label(option)}
                  <span className="text-[0.72rem] opacity-60">{count(option)}</span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
        <p className="sr-only" role="status">
          {content.portfolio.showing(visible.length, allProjects.length)}
        </p>
      </section>

      <section className="container-x mt-14 md:mt-20" aria-label={content.portfolio.projectsAria}>
        {visible.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((project) => (
                <motion.div
                  key={project.slug}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <Reveal>
                    <ProjectCard project={project} />
                  </Reveal>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          !loading && (
            <div className="rounded-[1.5rem] border border-dashed border-line bg-surface/40 px-6 py-14 text-center sm:px-10">
              <p className="label text-muted">Portfolio</p>
              <h2 className="display mt-4 text-[2rem] sm:text-[2.6rem]">
                {content.portfolio.all === "All" ? "No projects yet." : "Belum ada project."}
              </h2>
              <p className="mx-auto mt-3 max-w-[42ch] text-muted">
                {content.portfolio.all === "All"
                  ? "New projects will appear here once they are published from the CMS."
                  : "Project baru akan muncul di sini setelah dipublikasikan dari CMS."}
              </p>
            </div>
          )
        )}
      </section>

      <section className="container-x mt-24 md:mt-36">
        <Reveal>
          <p className="label text-muted">{content.portfolio.nextEyebrow}</p>
          <div className="mt-5 border-b border-line">
            <Door
              to="/contact"
              kbd="4"
              title={content.portfolio.nextDoor.title}
              note={content.portfolio.nextDoor.note}
              accent="butter"
            />
          </div>
        </Reveal>
      </section>
    </>
  );
}
