import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import type { CSSProperties } from "react";
import { localizeMeta, usePages } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { Link, useRouter } from "@/lib/router";
import { originFromEvent, useTheme } from "@/lib/theme";
import { keyClass } from "./Key";
import { Magnetic } from "./Magnetic";

/**
 * Primary navigation: a floating row of keycaps, like the bottom row of a
 * keyboard. The current page's key stays pressed in, in that page's colour.
 * Phones and tablets get it at the bottom, within thumb reach; on desktop it
 * floats at the top where navigation is expected.
 */
export function Dock() {
  const { route } = useRouter();
  const { theme, toggle } = useTheme();
  const { content, locale, toggleLocale } = useI18n();
  const pages = usePages();
  const section = localizeMeta(route, content).section;
  const languageLabel = locale === "en" ? content.nav.switchLanguageToId : content.nav.switchLanguageToEn;

  return (
    <nav
      aria-label={content.nav.primary}
      className="pointer-events-none fixed inset-x-0 bottom-[max(0.85rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-2 lg:bottom-auto lg:top-4"
    >
      <ul
        className="pointer-events-auto flex items-center gap-1.5 rounded-[1.4rem] border border-line bg-surface/90 p-2 pb-[0.8rem] backdrop-blur-md sm:gap-2"
        style={{ boxShadow: "var(--dock-shadow)" }}
      >
        {pages.map((page) => {
          const active = section === page.name;
          return (
            <li key={page.to}>
              <Magnetic strength={0.2}>
                <Link
                  to={page.to}
                  aria-current={active ? "page" : undefined}
                  className={keyClass({
                    variant: "toggle",
                    size: "sm",
                    className: "h-11 flex-col gap-0 px-2 sm:h-12 sm:flex-row sm:gap-2 sm:px-4",
                  })}
                  style={{ ...accentVars(page.accent), "--key-depth": "4px" } as CSSProperties}
                >
                  <span className="text-[0.6rem] leading-none opacity-60 sm:text-[0.7rem]" aria-hidden="true">
                    {page.kbd}
                  </span>
                  <span className="text-[0.7rem] leading-tight sm:text-[0.82rem]">{page.label}</span>
                </Link>
              </Magnetic>
            </li>
          );
        })}

        <li aria-hidden="true" className="mx-0.5 h-7 w-px bg-line" />

        <li>
          <Magnetic strength={0.2}>
            <button
              type="button"
              data-theme-toggle=""
              onClick={(e) => toggle(originFromEvent(e))}
              aria-label={theme === "dark" ? content.nav.switchThemeToLight : content.nav.switchThemeToDark}
              className={keyClass({ variant: "toggle", size: "sm", className: "h-11 w-11 px-0 sm:h-12 sm:w-12" })}
              style={{ ...accentVars("sky"), "--key-depth": "4px" } as CSSProperties}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  className="grid place-items-center"
                  initial={{ rotate: -80, scale: 0.4, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 80, scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  {theme === "dark" ? (
                    <Sun className="size-[1.15rem]" aria-hidden="true" />
                  ) : (
                    <Moon className="size-[1.15rem]" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </Magnetic>
        </li>

        <li className="hidden sm:block">
          <Magnetic strength={0.2}>
            <button
              type="button"
              data-language-toggle=""
              onClick={toggleLocale}
              aria-label={languageLabel}
              title={languageLabel}
              className={keyClass({
                variant: "toggle",
                size: "sm",
                className: "h-11 w-11 px-0 font-mono text-[0.78rem] sm:h-12 sm:w-12",
              })}
              style={{ ...accentVars("lilac"), "--key-depth": "4px" } as CSSProperties}
            >
              {locale.toUpperCase()}
            </button>
          </Magnetic>
        </li>
      </ul>
    </nav>
  );
}
