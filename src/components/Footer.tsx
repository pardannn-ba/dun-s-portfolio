import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";
import { useSocials } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { useShortcuts } from "@/lib/shortcuts";
import { cn } from "@/utils/cn";
import { Kbd, keyClass } from "./Key";
import { Magnetic } from "./Magnetic";

export function Footer() {
  const { enabled, setEnabled } = useShortcuts();
  const { content } = useI18n();
  const socials = useSocials();

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
  };

  return (
    <footer className="container-x relative z-10 mt-28 pb-32 md:mt-40 lg:pb-16">
      <div className="grid gap-x-8 gap-y-10 border-t border-line pt-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="display text-4xl md:text-5xl">{content.footer.thanks}</p>
          <p className="mt-4 max-w-[40ch] text-[0.95rem] text-muted">
            {content.footer.builtBy(profile.name)}
          </p>
          <p className="mt-6">
            <a className="link font-mono text-[0.78rem] text-muted" href="#/admin">
              Admin Login
            </a>
          </p>
        </div>

        <div className="md:col-span-4">
          <h2 className="label text-muted">{content.footer.elsewhere}</h2>
          <ul className="mt-4 space-y-2 text-[0.95rem]">
            <li>
              <a className="link" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </li>
            {socials.map((social) => (
              <li key={social.id}>
                <a className="link" href={social.href} target="_blank" rel="noreferrer">
                  {social.label}
                </a>
                <span className="ml-2 font-mono text-[0.78rem] text-muted">{social.handle}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="label text-muted" id="shortcuts-label">
            {content.footer.shortcuts}
          </h2>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-labelledby="shortcuts-label"
            onClick={() => setEnabled(!enabled)}
            className="mt-4 flex items-center gap-3 rounded-full"
          >
            <span
              className={cn(
                "relative h-7 w-12 rounded-full border border-line transition-colors duration-200",
                enabled ? "bg-accent" : "bg-surface-2"
              )}
            >
              <span
                className={cn(
                  "absolute left-[3px] top-[3px] size-5 rounded-full transition-transform duration-200 ease-soft",
                  enabled ? "translate-x-5 bg-on-accent" : "bg-muted"
                )}
              />
            </span>
            <span className="font-mono text-[0.82rem]">{enabled ? content.footer.on : content.footer.off}</span>
          </button>
          <p className="mt-3 text-[0.85rem] text-muted">
            <Kbd>1</Kbd>–<Kbd>4</Kbd> {content.footer.shortcutsBeforeT}
            <Kbd>T</Kbd> {content.footer.shortcutsAfterT}
          </p>

          <Magnetic className="mt-7">
            <button type="button" onClick={toTop} className={keyClass({ size: "sm" })}>
              {content.footer.backToTop} <ArrowUp className="size-4" aria-hidden="true" />
            </button>
          </Magnetic>
        </div>
      </div>
    </footer>
  );
}
