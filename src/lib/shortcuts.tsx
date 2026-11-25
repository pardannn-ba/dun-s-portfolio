import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Single-key shortcuts (1–4, T, S) are fun but must be switchable
 * (WCAG 2.1.4), so the preference lives here and is toggled in the footer.
 */

interface ShortcutsValue {
  enabled: boolean;
  setEnabled: (value: boolean) => void;
}

const STORAGE_KEY = "shortcuts";
const ShortcutsContext = createContext<ShortcutsValue | null>(null);

export function ShortcutsProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  });

  const setEnabled = useCallback((value: boolean) => {
    setEnabledState(value);
    try {
      localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
    } catch {
      /* preference just won't persist */
    }
  }, []);

  const value = useMemo(() => ({ enabled, setEnabled }), [enabled, setEnabled]);
  return <ShortcutsContext.Provider value={value}>{children}</ShortcutsContext.Provider>;
}

export function useShortcuts(): ShortcutsValue {
  const ctx = useContext(ShortcutsContext);
  if (!ctx) throw new Error("useShortcuts must be used inside <ShortcutsProvider>");
  return ctx;
}

/** Should this key event be left alone because the user is typing or using a modifier? */
export function shouldIgnoreKey(e: KeyboardEvent): boolean {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return true;
  const el = e.target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
}
