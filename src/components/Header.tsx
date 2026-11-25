import type { CSSProperties } from "react";
import { profile } from "@/data/profile";
import { useI18n } from "@/lib/i18n";
import { accentVars } from "@/lib/palette";
import { Link, useRouter } from "@/lib/router";
import { keyClass } from "./Key";

/** Wordmark plus a terminal-style path showing where you are. */
export function Header() {
  const { path } = useRouter();
  const { content, locale, toggleLocale } = useI18n();
  const languageLabel = locale === "en" ? content.nav.switchLanguageToId : content.nav.switchLanguageToEn;

  return (
    <header className="container-x relative z-10 flex items-center justify-between gap-6 pt-5 md:pt-7">
      <Link to="/" className="group flex items-center gap-3 rounded-xl" aria-label={content.header.homeAria(profile.name)}>
        <span
          className="key key-accent h-10 w-10 font-display text-lg font-extrabold"
          style={{ "--key-depth": "4px" } as CSSProperties}
          aria-hidden="true"
        >
          {profile.initials[0]}
        </span>
        <span className="leading-tight">
          <span className="block font-display text-[1.05rem] font-bold tracking-tight">{profile.name}</span>
          <span className="label block text-[0.66rem] text-muted">{content.profile.role}</span>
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
