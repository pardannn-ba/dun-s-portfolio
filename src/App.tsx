import { MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Cursor } from "@/components/Cursor";
import { Dock } from "@/components/Dock";
import { DotField } from "@/components/DotField";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { keyClass } from "@/components/Key";
import { PageTransition } from "@/components/PageTransition";
import { ScrollProgress } from "@/components/ScrollProgress";
import { profile } from "@/data/profile";
import { localizeMeta } from "@/i18n/localized";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { emitPadPress } from "@/lib/pad";
import { PAGES, RouterProvider, useRouter, type Route } from "@/lib/router";
import { ShortcutsProvider, shouldIgnoreKey, useShortcuts } from "@/lib/shortcuts";
import { ThemeProvider, useTheme } from "@/lib/theme";
import { About } from "@/pages/About";
import { Admin } from "@/pages/Admin";
import { Contact } from "@/pages/Contact";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/NotFound";
import { Portfolio } from "@/pages/Portfolio";
import { ProjectDetail } from "@/pages/ProjectDetail";

function Page({ route }: { route: Route }) {
  switch (route.name) {
    case "home":
      return <Home />;
    case "about":
      return <About />;
    case "portfolio":
      return <Portfolio />;
    case "project":
      return <ProjectDetail slug={route.slug} focusDemo={route.demo} />;
    case "contact":
      return <Contact />;
    case "admin":
      return <Admin />;
    default:
      return <NotFound />;
  }
}

function Shell() {
  const { route, path, navigate } = useRouter();
  const { theme, toggle } = useTheme();
  const { enabled: shortcuts } = useShortcuts();
  const { content } = useI18n();
  const meta = localizeMeta(route, content);
  const mainRef = useRef<HTMLElement>(null);
  const isFirstPage = useRef(true);
  const [announcement, setAnnouncement] = useState("");

  // Each page owns one accent; everything that says "accent" follows it.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", `var(--${meta.accent})`);
    root.style.setProperty("--accent-deep", `var(--${meta.accent}-deep)`);
  }, [meta.accent]);

  // Title and screen-reader announcement follow both the page and the language.
  useEffect(() => {
    document.title =
      route.name === "home"
        ? `${profile.name} — ${content.meta.homeTitle}`
        : `${meta.title} — ${profile.name}`;
    setAnnouncement(content.meta.pageAnnouncement(meta.title));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, content, meta.title]);

  // Focus moves on navigation only, never when just switching language.
  useEffect(() => {
    if (isFirstPage.current) {
      isFirstPage.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [path]);

  // Global single-key shortcuts: 1–4 for pages, T for theme.
  useEffect(() => {
    if (!shortcuts) return;
    const onKey = (e: KeyboardEvent) => {
      if (shouldIgnoreKey(e) || e.shiftKey) return;
      const page = PAGES.find((p) => p.kbd === e.key);
      if (page) {
        emitPadPress(page.name);
        navigate(page.to);
      } else if (e.key.toLowerCase() === "t") {
        emitPadPress("theme");
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts, navigate, toggle]);

  return (
    <div className="relative isolate min-h-svh">
      <button
        type="button"
        className={keyClass({ variant: "ink", size: "sm", className: "skip-link" })}
        onClick={() => mainRef.current?.focus()}
      >
        {content.skipToContent}
      </button>

      <DotField theme={theme} accent={meta.accent} />
      <ScrollProgress />
      <Header />

      <main ref={mainRef} id="main" tabIndex={-1} className="relative z-10 outline-none">
        <motion.div
          key={path}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <Page route={route} />
        </motion.div>
      </main>

      <Footer />
      <Dock />
      <PageTransition />
      <Cursor />

      <p className="sr-only" role="status">
        {announcement}
      </p>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <I18nProvider>
        <ThemeProvider>
          <ShortcutsProvider>
            <RouterProvider>
              <Shell />
            </RouterProvider>
          </ShortcutsProvider>
        </ThemeProvider>
      </I18nProvider>
    </MotionConfig>
  );
}
