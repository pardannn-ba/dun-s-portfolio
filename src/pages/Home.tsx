import { ArrowRight, CornerDownLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Door } from "@/components/Door";
import { Kbd, keyClass } from "@/components/Key";
import { MacroPad } from "@/components/MacroPad";
import { Magnetic } from "@/components/Magnetic";
import { ProjectCard } from "@/components/ProjectCard";
import { Headline, Reveal } from "@/components/Reveal";
import { profile } from "@/data/profile";
import { usePages } from "@/i18n/localized";
import { useCmsProjects } from "@/lib/useCmsProjects";
import { useI18n } from "@/lib/i18n";
import { COLORWAYS, emitPadPress, type PadTarget } from "@/lib/pad";
import { Link, useRouter } from "@/lib/router";
import { shouldIgnoreKey, useShortcuts } from "@/lib/shortcuts";
import { useTheme, type Point } from "@/lib/theme";

const INTERACTIVE = 'a, button, input, textarea, select, summary, [role="button"], [role="switch"]';

function scrollToFeatured() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document
    .getElementById("featured")
    ?.scrollIntoView({ behavior: reduce ? "instant" : "smooth", block: "start" });
}

export function Home() {
  const { navigate } = useRouter();
  const { theme, toggle } = useTheme();
  const { enabled: shortcuts } = useShortcuts();
  const { content } = useI18n();
  const pages = usePages();
  const { projects } = useCmsProjects();
  const [colorway, setColorway] = useState(0);

  const featured = projects.filter((project) => project.featured);
  const doors = pages.filter((page) => page.name !== "home");
  const copy = content.home;

  const handlePad = (target: PadTarget, origin?: Point) => {
    switch (target) {
      case "home":
        navigate("/");
        break;
      case "about":
        navigate("/about");
        break;
      case "portfolio":
      case "enter":
        navigate("/portfolio");
        break;
      case "contact":
        navigate("/contact");
        break;
      case "theme":
        toggle(origin);
        break;
      case "swap":
        setColorway((current) => (current + 1) % COLORWAYS.length);
        break;
      case "knob":
        scrollToFeatured();
        break;
    }
  };

  // The pad's two home-only keys also answer to the real keyboard.
  useEffect(() => {
    if (!shortcuts) return;
    const onKey = (e: KeyboardEvent) => {
      if (shouldIgnoreKey(e) || e.shiftKey) return;
      if (e.key.toLowerCase() === "s") {
        emitPadPress("swap");
        setColorway((current) => (current + 1) % COLORWAYS.length);
      } else if (e.key === "Enter" && !document.activeElement?.closest(INTERACTIVE)) {
        emitPadPress("enter");
        navigate("/portfolio");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts, navigate]);

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="container-x pt-9 lg:pt-8">
        <div className="grid items-center gap-x-6 gap-y-6 lg:grid-cols-12">
          <div className="relative z-10 lg:col-span-7">
            <p className="label text-muted">
              {copy.eyebrow}
              <span className="mx-2 text-accent-deep" aria-hidden="true">
                /
              </span>
              {profile.location}
              <span className="mx-2 text-accent-deep" aria-hidden="true">
                /
              </span>
              {copy.learningInPublic}
            </p>
            <Headline
              className="mt-4 text-[clamp(3rem,19vw,7rem)] md:text-[9.5rem] lg:text-[clamp(5rem,min(10.4vw,17.5svh),9.75rem)]"
              lines={[
                copy.headline.line1,
                copy.headline.line2,
                <>
                  {copy.headline.beforeKeyword}
                  <span className="keyword">{copy.headline.keyword}</span>
                  {copy.headline.afterKeyword}
                </>,
              ]}
            />

            <Reveal className="mt-7 lg:mt-8">
              <p className="max-w-[46ch] text-[1.15rem] leading-[1.5] md:text-[1.25rem]">{content.profile.intro}</p>
            </Reveal>
            <Reveal className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-5 sm:gap-x-4" delay={0.1}>
              <Magnetic>
                <Link to="/portfolio" className={keyClass({ variant: "accent", size: "lg", className: "px-5" })}>
                  {copy.exploreProjects}
                  <CornerDownLeft className="size-[1.1rem]" aria-hidden="true" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/about" className={keyClass({ size: "lg", className: "px-5" })}>
                  {copy.aboutMe}
                </Link>
              </Magnetic>
            </Reveal>
          </div>

          <div className="-my-4 lg:col-span-5 lg:my-0 lg:-ml-10">
            <div className="mx-auto aspect-[10/9] w-full max-w-[34rem] lg:max-w-none lg:origin-center lg:scale-[1.12]">
              <MacroPad theme={theme} colorway={colorway} onAction={handlePad} />
            </div>
            <p className="mx-auto max-w-[30rem] text-center font-mono text-[0.78rem] leading-relaxed text-muted lg:mt-4">
              {copy.padHintPrefix}
              {shortcuts && (
                <>
                  {copy.padHintOrType}
                  <Kbd>1</Kbd>&ndash;<Kbd>4</Kbd> <Kbd>T</Kbd> <Kbd>S</Kbd>
                </>
              )}
              .{" "}
              <span className="whitespace-nowrap">
                {copy.colorwayLabel}
                <span className="text-ink">{copy.colorwayNames[colorway % COLORWAYS.length]}</span>
              </span>
            </p>
          </div>
        </div>

      </section>

      {/* ---------------- Now ticker ---------------- */}
      <section aria-label={content.profile.nowAria} className="mt-16 border-y border-line bg-surface md:mt-24">
        <div className="marquee flex items-center overflow-hidden">
          <p className="label relative z-10 shrink-0 self-stretch border-r border-line bg-surface py-4 pl-5 pr-5 sm:pl-8 lg:pl-12">
            {content.profile.nowLabel}
          </p>
          <div className="marquee-track flex shrink-0 items-center whitespace-nowrap py-4">
            {[0, 1].map((item) => (
              <ul key={item} className="flex items-center" aria-hidden={item === 1}>
                {content.profile.nowItems.map((nowItem) => (
                  <li key={nowItem} className="flex items-center gap-7 pl-7 font-display text-[1.15rem] font-semibold tracking-tight">
                    {nowItem}
                    <span className="size-2 rounded-full bg-accent-deep" aria-hidden="true" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Featured projects ---------------- */}
      <section id="featured" className="container-x mt-24 scroll-mt-10 md:mt-36 lg:scroll-mt-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <div>
            <p className="label text-muted">{copy.featuredEyebrow}</p>
            <h2 className="display mt-4 text-[clamp(2.75rem,8vw,6.5rem)]">{copy.featuredTitle}</h2>
          </div>
          <Magnetic className="mb-2">
            <Link to="/portfolio" className={keyClass({ size: "md" })}>
              {copy.allProjects(projects.length)}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Magnetic>
        </Reveal>

        <div className="mt-12 grid gap-x-8 gap-y-16 md:mt-16 md:grid-cols-12">
          {featured[0] && (
            <Reveal className="md:col-span-7">
              <ProjectCard project={featured[0]} />
            </Reveal>
          )}
          {featured[1] && (
            <Reveal className="md:col-span-5 md:mt-28" delay={0.08}>
              <ProjectCard project={featured[1]} />
            </Reveal>
          )}
          {featured[2] && (
            <Reveal className="md:col-span-6 md:col-start-4">
              <ProjectCard project={featured[2]} />
            </Reveal>
          )}
        </div>
      </section>

      {/* ---------------- Where next ---------------- */}
      <section className="container-x mt-24 md:mt-36" aria-labelledby="where-next">
        <Reveal>
          <h2 id="where-next" className="label text-muted">
            {copy.whereNext}
          </h2>
        </Reveal>
        <div className="mt-5 border-b border-line">
          {doors.map((page, i) => (
            <Reveal key={page.to} delay={i * 0.06}>
              <Door to={page.to} kbd={page.kbd} title={page.label} note={page.blurb} accent={page.accent} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
