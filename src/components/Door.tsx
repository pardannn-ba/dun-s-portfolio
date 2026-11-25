import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { accentVars, type Accent } from "@/lib/palette";
import { Link } from "@/lib/router";
import { cn } from "@/utils/cn";

interface DoorProps {
  to: string;
  kbd: ReactNode;
  title: string;
  note: string;
  accent: Accent;
  className?: string;
}

/** A full-width, oversized link row. Hovering floods it with the destination's colour. */
export function Door({ to, kbd, title, note, accent, className }: DoorProps) {
  return (
    <Link
      to={to}
      style={accentVars(accent)}
      className={cn(
        "group relative flex items-center gap-4 overflow-hidden border-t border-line px-1 py-6 transition-colors duration-300 hover:text-on-accent focus-visible:text-on-accent sm:gap-7 sm:px-4 md:py-8",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-bottom scale-y-0 bg-accent transition-transform duration-500 ease-soft group-hover:scale-y-100 group-focus-visible:scale-y-100"
      />
      <span className="key key-accent relative h-11 w-11 shrink-0 text-sm sm:h-14 sm:w-14 sm:text-lg" aria-hidden="true">
        {kbd}
      </span>
      <span className="display relative text-[clamp(2.5rem,8.5vw,7rem)]">{title}</span>
      <span className="relative ml-auto hidden max-w-[26ch] text-right text-[0.95rem] leading-snug text-muted transition-colors duration-300 group-hover:text-on-accent group-focus-visible:text-on-accent lg:block">
        {note}
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="relative ml-auto size-8 shrink-0 transition-transform duration-500 ease-soft group-hover:-translate-y-1 group-hover:translate-x-1 sm:size-12 lg:ml-0"
        strokeWidth={1.75}
      />
    </Link>
  );
}
