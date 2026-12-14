import type { CSSProperties } from "react";
import { profile } from "@/data/profile";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { Link, useRouter } from "@/lib/router";
import { keyClass } from "./Key";

/** Brand mark plus a terminal-style path showing where you are. */
export function Header() {
  const { path } = useRouter();
  const { content, locale, toggleLocale } = useI18n();
  const languageLabel = locale === "en" ? content.nav.switchLanguageToId : content.nav.switchLanguageToEn;

  return (
    <header className="container-x relative z-10 flex items-center justify-between gap-6 pt-5 md:pt-7">
      <Link to="/" className="group inline-flex rounded-xl" aria-label={content.header.homeAria(profile.name)}>
        <span
          className="key key-accent h-11 w-11 text-[1.7rem] font-extrabold leading-none md:h-12 md:w-12 md:text-[1.9rem]"
          style={{
            "--key-depth": "4px",
            fontFamily: '"Bodoni Moda", ui-serif, Georgia, serif',
          } as CSSProperties}
          aria-hidden="true"
        >
          <span className="block translate-x-[0.02em] -translate-y-[0.01em]">F</span>
        </span>
      </Link>

      {/* The dock's language key moves up here on phones, where space is tight. */}
      <button
        type="button"
        data-language-toggle=""
        onClick={toggleLocale}
        aria-label={languageLabel}
        title={languageLabel}
        className={keyClass({
          variant: "toggle",
          size: "sm",
          className: "h-10 w-12 px-0 font-mono text-[0.78rem] sm:hidden",
        })}
        style={{ ...accentVars("lilac"), "--key-depth": "4px" } as CSSProperties}
      >
        {locale.toUpperCase()}
      </button>

      {/* Hidden at the width where the desktop dock would sit on top of a long path. */}
      <p className="label hidden items-center text-muted sm:flex lg:hidden xl:flex" aria-hidden="true">
        <span className="text-ink">~</span>
        {path}
        <span className="caret" />
      </p>
    </header>
  );
}
