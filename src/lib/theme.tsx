import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

export interface Point {
  x: number;
  y: number;
}

interface ThemeValue {
  theme: Theme;
  /** Flip the theme. `origin` is where the circular reveal grows from. */
  toggle: (origin?: Point) => void;
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}
type StartViewTransition = (update: () => void) => ViewTransitionLike;

const THEME_COLOR: Record<Theme, string> = { light: "#EEE9F4", dark: "#252032" };

const ThemeContext = createContext<ThemeValue | null>(null);

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const current = useRef<Theme>(theme);

  const toggle = useCallback((origin?: Point) => {
    const root = document.documentElement;
    const next: Theme = current.current === "dark" ? "light" : "dark";
    current.current = next;

    const apply = () => {
      root.dataset.theme = next;
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[next]);
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* storage unavailable — theme still applies for this visit */
      }
      flushSync(() => setTheme(next));
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }

    const start = (document as unknown as { startViewTransition?: StartViewTransition })
      .startViewTransition;

    if (typeof start !== "function") {
      // No View Transitions: cross-fade every colour instead.
      root.classList.add("theme-fade");
      apply();
      window.setTimeout(() => root.classList.remove("theme-fade"), 480);
      return;
    }

    // No pointer position (keyboard shortcut)? Grow the reveal from the theme key itself.
    const toggleRect = document.querySelector("[data-theme-toggle]")?.getBoundingClientRect();
    const x = origin?.x ?? (toggleRect ? toggleRect.left + toggleRect.width / 2 : window.innerWidth / 2);
    const y = origin?.y ?? (toggleRect ? toggleRect.top + toggleRect.height / 2 : 40);
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.classList.add("theme-switching");
    const transition = start.call(document, apply);
    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 720,
            easing: "cubic-bezier(0.65, 0, 0.35, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => undefined);
    transition.finished
      .catch(() => undefined)
      .then(() => root.classList.remove("theme-switching"));
  }, []);

  const value = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}

/** Centre of the element that triggered an event — used when a click came from the keyboard. */
export function originFromEvent(e: { clientX: number; clientY: number; currentTarget: Element }): Point {
  if (e.clientX || e.clientY) return { x: e.clientX, y: e.clientY };
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
