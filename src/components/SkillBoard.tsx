import { useState } from "react";
import { skillRows, type SkillCode } from "@/data/about";
import { useLevels, useSkillRows } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { cn } from "@/utils/cn";

function Pips({ count, className }: { count: number; className?: string }) {
  return (
    <span className={cn("flex gap-1", className)} aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn("size-1.5 rounded-full bg-current", i > count && "opacity-25")}
        />
      ))}
    </span>
  );
}

/**
 * Skills as a keyboard. Colour and the three pips both encode how comfortable
 * I am with each thing (never colour alone); hovering, focusing or tapping a
 * key shows the detail on the "display" beside it.
 */
export function SkillBoard() {
  const { content } = useI18n();
  const rows = useSkillRows();
  const levels = useLevels();
  const [activeCode, setActiveCode] = useState<SkillCode>(skillRows[0].skills[3].code);
  const active = rows.flatMap((row) => row.skills).find((skill) => skill.code === activeCode) ?? rows[0].skills[3];
  const level = levels[active.level];

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="rounded-[1.75rem] border border-line bg-surface p-4 sm:p-6 lg:col-span-8">
        {rows.map((row, rowIndex) => (
          <div key={row.id} className={cn(rowIndex > 0 && "mt-5")}>
            <h3 className="label text-muted">{row.label}</h3>
            <ul
              className={cn(
                "mt-2.5 flex flex-wrap gap-x-2.5 gap-y-3.5 md:gap-x-3",
                rowIndex === 1 && "md:pl-9",
                rowIndex === 2 && "md:pl-[4.5rem]"
              )}
            >
              {row.skills.map((skill) => {
                const meta = levels[skill.level];
                return (
                  <li key={skill.code}>
                    <button
                      type="button"
                      aria-pressed={skill.code === active.code}
                      aria-label={content.about.skillBoard.keyAria(skill.name, meta.label)}
                      onClick={() => setActiveCode(skill.code)}
                      onMouseEnter={() => setActiveCode(skill.code)}
                      onFocus={() => setActiveCode(skill.code)}
                      style={accentVars(meta.accent)}
                      className="key key-accent h-[4.1rem] min-w-[4.1rem] flex-col items-start justify-between gap-0 px-2.5 py-2 text-[0.85rem] md:h-[5.25rem] md:min-w-[5.25rem] md:px-3.5 md:py-3 md:text-[1rem]"
                    >
                      <span>{skill.code}</span>
                      <Pips count={meta.pips} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 text-[0.85rem]">
          {(Object.keys(levels) as (keyof typeof levels)[]).map((key) => (
            <li key={key} className="flex items-center gap-2" style={accentVars(levels[key].accent)}>
              <span className="grid h-6 w-9 place-items-center rounded-md bg-accent text-on-accent shadow-[0_2px_0_var(--accent-deep)]">
                <Pips count={levels[key].pips} />
              </span>
              <span>
                {levels[key].label}
                <span className="text-muted"> — {levels[key].blurb.toLowerCase()}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="flex min-h-[17rem] flex-col rounded-[1.75rem] bg-ink p-6 text-bg lg:col-span-4"
        style={accentVars(level.accent)}
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="label opacity-60">{content.about.skillBoard.selectedKey}</p>
        <p className="display mt-4 text-[2.75rem] sm:text-[3.25rem]">{active.name}</p>
        <p className="mt-4 inline-flex items-center gap-2.5 self-start rounded-full bg-accent px-3 py-1 font-mono text-[0.78rem] text-on-accent">
          <Pips count={level.pips} />
          {level.label}
        </p>
        <p className="mt-5 text-[1.05rem] leading-snug">{active.note}</p>
        <p className="label mt-auto pt-6 text-[0.66rem] opacity-60">{content.about.skillBoard.hint}</p>
      </div>
    </div>
  );
}
