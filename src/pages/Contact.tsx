import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ContactForm } from "@/components/ContactForm";
import { SocialIcon } from "@/components/icons";
import { keyClass } from "@/components/Key";
import { Headline, Reveal } from "@/components/Reveal";
import { profile, type SocialId } from "@/data/profile";
import { useSocials } from "@/i18n/localized";
import { copyText } from "@/lib/clipboard";
import { useI18n } from "@/lib/i18n";
import { accentVars, type Accent } from "@/lib/palette";

const SOCIAL_ACCENT: Record<SocialId, Accent> = {
  github: "lilac",
  instagram: "rose",
  whatsapp: "mint",
};

export function Contact() {
  const { content } = useI18n();
  const socials = useSocials();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    const ok = await copyText(profile.email);
    setCopied(ok);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="container-x pt-10 md:pt-16">
      <p className="label text-muted">{content.contact.label}</p>
      <Headline
        className="mt-4 text-[clamp(4rem,19vw,9rem)] lg:text-[clamp(9rem,13vw,13.5rem)]"
        lines={[
          content.contact.headline.line1,
          <>
            <span className="keyword">{content.contact.headline.keyword}</span>
            {content.contact.headline.afterKeyword}
          </>,
        ]}
      />

      <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-14 lg:mt-16 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <Reveal>
            <p className="max-w-[36ch] font-display text-[1.35rem] font-medium leading-[1.3] tracking-tight md:text-[1.6rem]">
              {content.contact.intro}
            </p>
          </Reveal>
          <Reveal className="mt-9" delay={0.08}>
            <ContactForm />
          </Reveal>
        </div>

        <aside className="min-w-0 lg:col-span-5 lg:-mt-60" aria-labelledby="direct-title">
          <Reveal delay={0.12}>
            <h2 id="direct-title" className="label text-muted">
              {content.contact.directTitle}
            </h2>

            <div className="mt-5 rounded-[1.75rem] bg-accent p-6 text-on-accent shadow-[0_8px_0_var(--accent-deep)] sm:p-7">
              <p className="label opacity-70">{content.contact.emailLabel}</p>
              <p className="mt-2 break-all font-display text-[1.45rem] font-bold leading-tight tracking-tight sm:text-[1.8rem]">
                {profile.email}
              </p>
              <div className="mt-6 flex flex-wrap gap-x-3 gap-y-4">
                <button type="button" onClick={copyEmail} className={keyClass({ variant: "on-accent", size: "sm" })}>
                  {copied ? (
                    <Check className="size-4" aria-hidden="true" />
                  ) : (
                    <Copy className="size-4" aria-hidden="true" />
                  )}
                  {copied ? content.contact.copied : content.contact.copyAddress}
                </button>
                <a href={`mailto:${profile.email}`} className={keyClass({ size: "sm" })}>
                  <Mail className="size-4" aria-hidden="true" />
                  {content.contact.openEmailApp}
                </a>
              </div>
              <p className="sr-only" role="status">
                {copied ? content.contact.copiedStatus : ""}
              </p>
            </div>

            <ul className="mt-9 border-b border-line">
              {socials.map((social) => (
                <li key={social.id} style={accentVars(SOCIAL_ACCENT[social.id])}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative flex items-center gap-4 overflow-hidden border-t border-line px-1 py-4 transition-colors duration-300 hover:text-on-accent focus-visible:text-on-accent sm:px-3"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-500 ease-soft group-hover:scale-y-100 group-focus-visible:scale-y-100"
                    />
                    <span className="key key-accent relative h-11 w-11 shrink-0" aria-hidden="true">
                      <SocialIcon id={social.id} className="size-5" />
                    </span>
                    <span className="relative min-w-0">
                      <span className="block font-display text-[1.35rem] font-bold leading-tight tracking-tight">
                        {social.label}
                      </span>
                      <span className="block truncate font-mono text-[0.76rem] text-muted transition-colors duration-300 group-hover:text-on-accent group-focus-visible:text-on-accent">
                        {social.handle} · {social.note}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="relative ml-auto size-6 shrink-0 transition-transform duration-500 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                    <span className="sr-only">{content.contact.opensNewTab}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </aside>
      </div>
    </section>
  );
}
