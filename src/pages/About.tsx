import {
  Accessibility,
  Gamepad2,
  GitPullRequest,
  Keyboard,
  Palette,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Door } from "@/components/Door";
import { GitGraph } from "@/components/GitGraph";
import { Headline, Reveal } from "@/components/Reveal";
import { SkillBoard } from "@/components/SkillBoard";
import { Tilt } from "@/components/Tilt";
import type { InterestIcon } from "@/data/about";
import { profile } from "@/data/profile";
import { useBranches, useInterests } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { cn } from "@/utils/cn";

const ICONS: Record<InterestIcon, LucideIcon> = {
  keyboard: Keyboard,
  sparkles: Sparkles,
  palette: Palette,
  git: GitPullRequest,
  gamepad: Gamepad2,
  a11y: Accessibility,
};

const BRANCH_COLOR = ["var(--ink)", "var(--rose-deep)", "var(--sky-deep)"];

export function About() {
  const { content } = useI18n();
  const branches = useBranches();
  const interests = useInterests();

  return (
    <>
      {/* ---------------- Intro ---------------- */}
      <section className="container-x pt-10 md:pt-16">
        <p className="label text-muted">{content.about.label}</p>
        <Headline
          className="mt-4 text-[clamp(4rem,19vw,9rem)] lg:text-[clamp(9rem,13vw,13.5rem)]"
          lines={[
            content.about.headline.line1,
            <>
              <span className="keyword">{content.about.headline.keyword}</span>
              {content.about.headline.afterKeyword}
            </>,
          ]}
        />

        <div className="mt-12 grid gap-x-10 gap-y-12 lg:mt-16 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Reveal>
              <p className="max-w-[30ch] font-display text-[1.6rem] font-semibold leading-[1.18] tracking-tight md:text-[2.15rem]">
                {content.about.intro(profile.firstName)}
              </p>
            </Reveal>
            <Reveal>
              <p className="max-w-[58ch] text-[1.1rem]">{content.about.paragraph2}</p>
            </Reveal>
            <Reveal>
              <p className="max-w-[58ch] text-[1.1rem]">{content.about.paragraph3}</p>
            </Reveal>
          </div>

          <Reveal className="lg:col-span-5 lg:-mt-52" delay={0.1}>
            <Tilt max={5} className="group relative overflow-hidden rounded-[1.75rem] border border-line bg-surface p-2.5 sm:p-3">
              <figure className="relative overflow-hidden rounded-[1.4rem] bg-surface-2">
                {/*
                  Placeholder portrait. To use a real photo, replace
                  public/images/profile-portrait.jpg (keep it portrait shaped,
                  ideally 3:4) — no code change needed.
                */}
                <img
                  src={profile.photo}
                  alt={content.about.portraitAlt(profile.name)}
                  width={880}
                  height={1184}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/4] w-full object-cover object-center transition-transform duration-700 ease-soft group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <span className="glare" aria-hidden="true" />
                <span
                  className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-ink/10"
                  aria-hidden="true"
                />
              </figure>
            </Tilt>
          </Reveal>
        </div>
      </section>

      {/* ---------------- Journey ---------------- */}
      <section className="container-x mt-28 md:mt-40" aria-labelledby="journey-title">
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal className="lg:sticky lg:top-28">
              <p className="label text-muted">{content.about.journeyLabel}</p>
              <h2 id="journey-title" className="display mt-4 text-[clamp(2.75rem,7vw,5.25rem)]">
                {content.about.journeyTitle}
              </h2>
              <p className="mt-5 max-w-[36ch] text-muted">{content.about.journeyBody}</p>
              <ul className="mt-6 space-y-2 font-mono text-[0.8rem]">
                {branches.map((branch) => (
                  <li key={branch.name} className="flex items-center gap-2.5">
                    <span
                      className="h-[3px] w-6 rounded-full"
                      style={{ background: BRANCH_COLOR[branch.lane] }}
                      aria-hidden="true"
                    />
                    {branch.name}
                    <span className="text-muted">— {branch.note}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <GitGraph />
          </div>
        </div>
      </section>

      {/* ---------------- Skills ---------------- */}
      <section className="container-x mt-24 md:mt-36" aria-labelledby="skills-title">
        <Reveal>
          <p className="label text-muted">{content.about.skillsEyebrow}</p>
          <h2 id="skills-title" className="display mt-4 text-[clamp(2.75rem,7vw,5.25rem)]">
            {content.about.skillsTitle}
          </h2>
          <p className="mt-5 max-w-[52ch] text-muted">{content.about.skillsBody}</p>
        </Reveal>
        <Reveal className="mt-10" delay={0.08}>
          <SkillBoard />
        </Reveal>
      </section>

      {/* ---------------- Interests ---------------- */}
      <section className="container-x mt-24 md:mt-36" aria-labelledby="interests-title">
        <Reveal>
          <p className="label text-muted">{content.about.interestsEyebrow}</p>
          <h2 id="interests-title" className="display mt-4 text-[clamp(2.75rem,7vw,5.25rem)]">
            {content.about.interestsTitle}
          </h2>
        </Reveal>
        <ul className="mt-10 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {interests.map((interest, i) => {
            const Icon = ICONS[interest.icon];
            return (
              <li key={interest.id} style={accentVars(interest.accent)} className={cn(i % 3 === 1 && "lg:mt-10")}>
                <Reveal delay={(i % 3) * 0.07} className="h-full">
                  <Tilt
                    max={6}
                    className="group relative flex h-full min-h-[15rem] flex-col overflow-hidden rounded-[1.75rem] bg-accent p-6 text-on-accent shadow-[0_8px_0_var(--accent-deep)]"
                  >
                    <span className="glare" aria-hidden="true" />
                    <span className="key key-on-accent h-12 w-12" aria-hidden="true">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="display mt-auto pt-8 text-[2rem]">{interest.title}</h3>
                    <p className="mt-3 text-[0.98rem] leading-snug">{interest.body}</p>
                  </Tilt>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ---------------- Next ---------------- */}
      <section className="container-x mt-24 md:mt-36">
        <Reveal>
          <p className="label text-muted">{content.about.nextEyebrow}</p>
          <div className="mt-5 border-b border-line">
            <Door
              to="/portfolio"
              kbd="3"
              title={content.about.nextDoor.title}
              note={content.about.nextDoor.note}
              accent="lilac"
            />
          </div>
        </Reveal>
      </section>
    </>
  );
}
