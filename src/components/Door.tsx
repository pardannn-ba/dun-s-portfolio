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
        "group relative flex items-center gap-4 overflow-hidden border-t border-line px-1 py-6 transition-colors duration-[450ms] ease-soft hover:text-on-accent focus-visible:text-on-accent sm:gap-7 sm:px-4 md:py-8",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-[450ms] ease-soft group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
      <span className="key key-accent relative h-11 w-11 shrink-0 text-sm sm:h-14 sm:w-14 sm:text-lg" aria-hidden="true">
        <span className="inline-block transition-transform duration-[450ms] ease-soft group-hover:scale-[1.12] group-focus-visible:scale-[1.12]">{kbd}</span>
      </span>
      <span className="display relative text-[clamp(2.5rem,8.5vw,7rem)] transition-transform duration-[450ms] ease-soft group-hover:translate-x-2.5 group-focus-visible:translate-x-2.5 sm:group-hover:translate-x-3 sm:group-focus-visible:translate-x-3">
        {title}
      </span>
      <span className="relative ml-auto hidden max-w-[26ch] text-right text-[0.95rem] leading-snug text-muted transition-colors duration-[450ms] ease-soft group-hover:text-on-accent group-focus-visible:text-on-accent lg:block">
        {note}
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="relative ml-auto size-8 shrink-0 transition-transform duration-[450ms] ease-soft group-hover:-translate-y-1.5 group-hover:translate-x-1.5 group-focus-visible:-translate-y-1.5 group-focus-visible:translate-x-1.5 sm:size-12 lg:ml-0"
        strokeWidth={1.75}
      />
    </Link>
  );
}
