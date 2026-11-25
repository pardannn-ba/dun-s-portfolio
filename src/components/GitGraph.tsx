import { motion } from "motion/react";
import { useJourney, type LocalizedCommit } from "@/i18n/localized";
import { useI18n } from "@/lib/i18n";
import { useMediaQuery } from "@/lib/hooks";
import { cn } from "@/utils/cn";

/**
 * The learning journey as a git graph: `main` is the fundamentals, side
 * branches are the interests that forked off (and sometimes merged back).
 * Each row draws its own slice of the graph, so rows can be any height.
 */

const LANE_COLOR = ["var(--ink)", "var(--rose-deep)", "var(--sky-deep)"];
const BRANCH_PILL = [
  "bg-surface-2 text-ink",
  "bg-rose text-on-accent",
  "bg-sky text-on-accent",
];
/** Each row keeps this much lead-in above its node so branch curves have room to bend. */
const NODE_Y = 44;
const EASE = [0.22, 1, 0.36, 1] as const;

const lineTop = {
  hidden: { scaleY: 0 },
  show: { scaleY: 1, transition: { duration: 0.22, ease: "linear" as const } },
};
const lineBottom = {
  hidden: { scaleY: 0 },
  show: { scaleY: 1, transition: { duration: 0.6, ease: EASE, delay: 0.22 } },
};
const node = {
  hidden: { scale: 0 },
  show: { scale: 1, transition: { type: "spring" as const, stiffness: 420, damping: 16, delay: 0.2 } },
};
const curve = {
  hidden: { pathLength: 0 },
  show: { pathLength: 1, transition: { duration: 0.45, ease: EASE } },
};
const content = {
  hidden: { opacity: 0, x: 14 },
  show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE, delay: 0.2 } },
};

interface RowProps {
  commit: LocalizedCommit;
  width: number;
  laneX: (lane: number) => number;
  youAreHere: string;
}

function Row({ commit, width, laneX, youAreHere }: RowProps) {
  const color = LANE_COLOR[commit.lane];

  return (
    <motion.li
      className="relative grid"
      style={{ gridTemplateColumns: `${width}px minmax(0, 1fr)` }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
    >
      <div className="relative" aria-hidden="true">
        {commit.top.map((lane) => (
          <motion.span
            key={`top-${lane}`}
            className="absolute w-[3px] origin-top"
            style={{ left: laneX(lane) - 1.5, top: 0, height: NODE_Y, background: LANE_COLOR[lane] }}
            variants={lineTop}
          />
        ))}
        {commit.bottom.map((lane) => (
          <motion.span
            key={`bottom-${lane}`}
            className="absolute w-[3px] origin-top"
            style={{ left: laneX(lane) - 1.5, top: NODE_Y, bottom: 0, background: LANE_COLOR[lane] }}
            variants={lineBottom}
          />
        ))}

        {commit.curveFrom !== undefined && (
          <svg
            className="absolute left-0 top-0 overflow-visible"
            width={width}
            height={NODE_Y}
            viewBox={`0 0 ${width} ${NODE_Y}`}
            fill="none"
          >
            <motion.path
              d={`M${laneX(commit.curveFrom)} 0C${laneX(commit.curveFrom)} ${NODE_Y * 0.6} ${laneX(commit.lane)} ${NODE_Y * 0.4} ${laneX(commit.lane)} ${NODE_Y}`}
              stroke={LANE_COLOR[Math.max(commit.curveFrom, commit.lane)]}
              strokeWidth={3}
              strokeLinecap="round"
              variants={curve}
            />
          </svg>
        )}

        {commit.tips?.map((lane) => (
          <motion.span
            key={`tip-${lane}`}
            className="absolute size-3 rounded-full border-[3px] bg-bg"
            style={{ left: laneX(lane) - 6, top: NODE_Y - 6, borderColor: LANE_COLOR[lane] }}
            variants={node}
          />
        ))}

        <motion.span
          className={cn("absolute rounded-full", commit.head ? "size-[18px]" : "size-[14px]")}
          style={{
            left: laneX(commit.lane) - (commit.head ? 9 : 7),
            top: NODE_Y - (commit.head ? 9 : 7),
            background: commit.head ? "var(--accent)" : color,
            boxShadow: commit.head
              ? "0 0 0 3px var(--ink), 0 0 0 7px var(--bg)"
              : "0 0 0 4px var(--bg)",
          }}
          variants={node}
        />
      </div>

      <motion.div className="pb-4 pl-2 sm:pl-4" style={{ paddingTop: NODE_Y - 10 }} variants={content}>
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.76rem] text-muted">
          <span>{commit.hash}</span>
          {commit.branch && (
            <span className={cn("rounded-full px-2 py-px", BRANCH_PILL[commit.lane])}>{commit.branch}</span>
          )}
          {commit.head && <span className="rounded-full bg-ink px-2 py-px text-bg">{youAreHere}</span>}
        </p>
        <h3 className="mt-1.5 font-mono text-[1rem] font-medium leading-snug sm:text-[1.1rem]">
          {commit.message}
        </h3>
        <p className="mt-2 max-w-[56ch]">{commit.body}</p>
      </motion.div>
    </motion.li>
  );
}

export function GitGraph() {
  const journey = useJourney();
  const { content } = useI18n();
  const wide = useMediaQuery("(min-width: 640px)");
  const gap = wide ? 26 : 17;
  const laneX = (lane: number) => 12 + lane * gap;
  const width = 12 + 2 * gap + 14;

  return (
    <ol>
      {journey.map((commit) => (
        <Row
          key={commit.hash}
          commit={commit}
          width={width}
          laneX={laneX}
          youAreHere={content.about.gitGraph.youAreHere}
        />
      ))}
    </ol>
  );
}
