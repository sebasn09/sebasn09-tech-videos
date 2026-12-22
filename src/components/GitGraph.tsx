import { Easing } from "remotion";
import { COLORS, FONTS } from "../brand/theme";
import { linkPath, pointOnLink, type Point } from "./geometry";
import { progress } from "./motion";

/**
 * Pieces of a Git graph in which time always runs from left to right. Render
 * them inside an <svg>. `progress` goes from 0 (hidden) to 1 (complete).
 */

/** Straight stretch of a branch. */
export const GitBranch: React.FC<{
  readonly y: number;
  readonly from: number;
  readonly to: number;
  readonly progress?: number;
  readonly color?: string;
  readonly width?: number;
}> = ({ y, from, to, progress: t = 1, color = COLORS.stable, width = 8 }) =>
  t > 0 ? (
    <path
      d={`M ${from} ${y} H ${from + (to - from) * t}`}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  ) : null;

/** Curve that opens a branch or merges it. */
export const GitLink: React.FC<{
  readonly from: Point;
  readonly to: Point;
  readonly progress?: number;
  readonly color?: string;
  readonly width?: number;
}> = ({ from, to, progress: t = 1, color = COLORS.stable, width = 8 }) =>
  t > 0 ? (
    <path
      d={linkPath(from, to, "horizontal")}
      fill="none"
      stroke={color}
      strokeWidth={width}
      pathLength={1}
      strokeDasharray={t < 1 ? `${t} 2` : undefined}
    />
  ) : null;

export const GitCommit: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly progress?: number;
  readonly color?: string;
  readonly r?: number;
}> = ({ x, y, progress: t = 1, color = COLORS.stable, r = 15 }) =>
  t > 0 ? (
    <circle
      cx={x}
      cy={y}
      r={r * t}
      fill={color}
      stroke={COLORS.background}
      strokeWidth={5}
    />
  ) : null;

/** Name of a branch, vertically centered on `y`. */
export const GitBranchLabel: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly children: string;
  readonly color?: string;
  readonly fontSize?: number;
  readonly opacity?: number;
}> = ({ x, y, children, color = COLORS.text, fontSize = 40, opacity = 1 }) => (
  <text
    x={x}
    y={y + fontSize * 0.34}
    fontFamily={FONTS.mono}
    fontWeight={700}
    fontSize={fontSize}
    fill={color}
    opacity={opacity}
  >
    {children}
  </text>
);

/** Version published from a commit. (x, y) is the commit. */
export const GitTag: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly progress: number;
  readonly children: string;
}> = ({ x, y, progress: t, children }) => {
  const width = children.length * 19 + 24;
  return t > 0 ? (
    <g transform={`translate(${x} ${y - 50 + 14 * (1 - t)})`} opacity={t}>
      <rect
        x={-width / 2}
        y={-23}
        width={width}
        height={46}
        rx={12}
        fill={COLORS.text}
      />
      <text
        y={11}
        textAnchor="middle"
        fontFamily={FONTS.mono}
        fontWeight={700}
        fontSize={31}
        fill={COLORS.background}
      >
        {children}
      </text>
    </g>
  ) : null;
};

/** Arrow that keeps the direction of time in sight. */
export const TimeAxis: React.FC<{
  readonly from: number;
  readonly to: number;
  readonly y: number;
  readonly progress?: number;
}> = ({ from, to, y, progress: t = 1 }) => {
  const head = from + 130 + (to - from - 130) * t;
  return t > 0 ? (
    <g opacity={Math.min(1, t * 3)}>
      <text
        x={from}
        y={y + 12}
        fontFamily={FONTS.sans}
        fontWeight={600}
        fontSize={34}
        fill={COLORS.stable}
      >
        Tiempo
      </text>
      <path
        d={`M ${from + 144} ${y} H ${Math.max(from + 144, head)} m -16 -13 l 16 13 l -16 13`}
        fill="none"
        stroke={COLORS.stable}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  ) : null;
};

export type GitLeg = {
  readonly from: Point;
  readonly to: Point;
  /** Seconds. */
  readonly start: number;
  readonly end: number;
};

/** A change that travels through the graph, one leg after another. */
export const GitChange: React.FC<{
  readonly legs: readonly GitLeg[];
  readonly time: number;
}> = ({ legs, time }) => (
  <>
    {legs.map(({ from, to, start, end }, i) => {
      if (time < start || time >= end) {
        return null;
      }
      const { x, y } = pointOnLink(
        from,
        to,
        progress(time, start, end, Easing.inOut(Easing.quad)),
        "horizontal",
      );
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={34} fill={COLORS.text} opacity={0.25} />
          <circle
            cx={x}
            cy={y}
            r={20}
            fill={COLORS.text}
            stroke={COLORS.background}
            strokeWidth={5}
          />
        </g>
      );
    })}
  </>
);
