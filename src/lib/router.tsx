import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { projects } from "@/data/projects";
import type { Dictionary } from "@/i18n/translations";
import type { Accent } from "./palette";

/**
 * A tiny hash router. The site builds to a single static HTML file, so the
 * hash is the only part of the URL we can own — it keeps every page and
 * project deep-linkable and the back button working.
 */

export type SectionName = "home" | "about" | "portfolio" | "contact";

export type Route =
  | { name: "home" }
  | { name: "about" }
  | { name: "portfolio" }
  | { name: "project"; slug: string; demo: boolean }
  | { name: "contact" }
  | { name: "admin" }
  | { name: "notfound" };

export interface PageDef {
  to: string;
  name: SectionName;
  kbd: string;
  accent: Accent;
}

export const PAGES: PageDef[] = [
  { to: "/", name: "home", kbd: "1", accent: "peach" },
  { to: "/about", name: "about", kbd: "2", accent: "mint" },
  { to: "/portfolio", name: "portfolio", kbd: "3", accent: "lilac" },
  { to: "/contact", name: "contact", kbd: "4", accent: "butter" },
];

export interface RouteMeta {
  title: string;
  label: string;
  kbd: string;
  accent: Accent;
  section: SectionName | null;
}

export function parsePath(path: string): Route {
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return { name: "home" };
  if (parts.length === 1) {
    if (parts[0] === "about") return { name: "about" };
    if (parts[0] === "portfolio") return { name: "portfolio" };
    if (parts[0] === "contact") return { name: "contact" };
    if (parts[0] === "admin") return { name: "admin" };
  }
  if (parts[0] === "portfolio" && (parts.length === 2 || (parts.length === 3 && parts[2] === "demo"))) {
    // Accept any slug; ProjectDetail resolves existence (supports CMS-added projects).
    return { name: "project", slug: parts[1], demo: parts.length === 3 };
  }
  return { name: "notfound" };
}

export function routeMeta(route: Route, content: Dictionary): RouteMeta {
  if (route.name === "project") {
    const project = projects.find((p) => p.slug === route.slug);
    const label = project?.title ?? content.projectDetail.fallback;
    return {
      title: label,
      label,
      kbd: "3",
      accent: project?.accent ?? "lilac",
      section: "portfolio",
    };
  }
  if (route.name === "admin") {
    return { title: "Admin", label: "Admin", kbd: "A", accent: "mint", section: null };
  }
  if (route.name === "notfound") {
    const label = content.notFound.metaLabel;
    return { title: label, label, kbd: "?", accent: "rose", section: null };
  }
  const page = PAGES.find((p) => p.name === route.name) ?? PAGES[0];
  const label = content.nav[page.name].label;
  return { title: label, label, kbd: page.kbd, accent: page.accent, section: page.name };
}

export interface TransitionState {
  route: Route;
  phase: "cover" | "reveal";
}

export const COVER_MS = 470;
export const REVEAL_MS = 520;

interface RouterValue {
  path: string;
  route: Route;
  navigate: (to: string) => void;
  transition: TransitionState | null;
}

const RouterContext = createContext<RouterValue | null>(null);

function readPath(): string {
  const hash = window.location.hash.slice(1);
  if (hash.startsWith("/")) return hash.replace(/\/+$/, "") || "/";

  // Fallback for direct path access (e.g. /admin) when no hash is present.
  const pathname = window.location.pathname || "/";
  if (pathname !== "/" && !pathname.endsWith(".html")) {
    const clean = pathname.replace(/\/+$/, "") || "/";
    return clean.startsWith("/") ? clean : `/${clean}`;
  }
  return "/";
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState(readPath);
  const [transition, setTransition] = useState<TransitionState | null>(null);
  const pathRef = useRef(path);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    pathRef.current = path;
  }, [path]);

  // Normalize direct-path visits (e.g. /admin) to hash routing.
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith("/") && pathRef.current !== "/") {
      window.history.replaceState(null, "", `/#${pathRef.current}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onHash = () => setPath(readPath());
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
      busy.current = false;
    };
  }, []);

  // Every page starts at the top.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [path]);

  const navigate = useCallback((to: string) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (to === pathRef.current) {
      window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
      return;
    }
    if (busy.current) return;

    const commit = () => {
      pathRef.current = to;
      window.location.hash = to;
      setPath(to);
    };

    if (reduce) {
      commit();
      return;
    }

    busy.current = true;
    setTransition({ route: parsePath(to), phase: "cover" });
    timers.current.push(
      window.setTimeout(() => {
        commit();
        setTransition((t) => (t ? { ...t, phase: "reveal" } : t));
        timers.current.push(
          window.setTimeout(() => {
            setTransition(null);
            busy.current = false;
          }, REVEAL_MS)
        );
      }, COVER_MS)
    );
  }, []);

  const value = useMemo<RouterValue>(
    () => ({ path, route: parsePath(path), navigate, transition }),
    [path, navigate, transition]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error("useRouter must be used inside <RouterProvider>");
  return ctx;
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
}

/** Internal link: a real <a href> (so it can be opened in a new tab) that animates when clicked normally. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={`#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
