import { COLORS } from "../../brand/theme";
import {
  GitBranch,
  GitCommit,
  GitLink,
  TimeAxis,
} from "../../components/GitGraph";
import { progress } from "../../components/motion";

export const MODEL_GRAPH = { width: 800, height: 260 } as const;

type Stretch = { y: number; from: number; to: number; main?: boolean };
type Curve = { from: [number, number]; to: [number, number] };

const GRAPHS: Record<
  "git-flow" | "trunk",
  { branches: Stretch[]; links: Curve[]; commits: [number, number][] }
> = {
  "git-flow": {
    branches: [
      { y: 20, from: 0, to: 800, main: true },
      { y: 75, from: 660, to: 700 },
      { y: 130, from: 440, to: 510 },
      { y: 185, from: 90, to: 800 },
      { y: 240, from: 180, to: 300 },
    ],
    links: [
      { from: [20, 20], to: [90, 185] },
      { from: [120, 185], to: [180, 240] },
      { from: [300, 240], to: [360, 185] },
      { from: [380, 185], to: [440, 130] },
      { from: [510, 130], to: [580, 20] },
      { from: [510, 130], to: [580, 185] },
      { from: [600, 20], to: [660, 75] },
      { from: [700, 75], to: [760, 20] },
      { from: [700, 75], to: [760, 185] },
    ],
    commits: [
      [20, 20],
      [120, 185],
      [180, 240],
      [240, 240],
      [300, 240],
      [360, 185],
      [440, 130],
      [510, 130],
      [580, 20],
      [580, 185],
      [680, 75],
      [760, 20],
      [760, 185],
    ],
  },
  trunk: {
    branches: [
      { y: 170, from: 0, to: 800, main: true },
      { y: 80, from: 210, to: 260 },
      { y: 80, from: 560, to: 610 },
    ],
    links: [
      { from: [150, 170], to: [210, 80] },
      { from: [260, 80], to: [320, 170] },
      { from: [500, 170], to: [560, 80] },
      { from: [610, 80], to: [670, 170] },
    ],
    commits: [
      [20, 170],
      [85, 170],
      [150, 170],
      [235, 80],
      [320, 170],
      [380, 170],
      [440, 170],
      [500, 170],
      [585, 80],
      [670, 170],
      [730, 170],
      [785, 170],
    ],
  },
};

/** Silhouette of a model. It is drawn from left to right, like time. */
export const ModelGraph: React.FC<{
  readonly model: "git-flow" | "trunk";
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  /** 0 is empty, 1 is complete. */
  readonly drawn: number;
  readonly axis?: boolean;
}> = ({ model, x, y, scale = 1, drawn, axis = false }) => {
  const { branches, links, commits } = GRAPHS[model];
  const head = drawn * MODEL_GRAPH.width;
  const line = (t: number) => t;
  // Thicker strokes keep the small versions readable.
  const width = scale < 0.7 ? 13 : 9;
  const r = scale < 0.7 ? 21 : 15;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {links.map(({ from, to }, i) => (
        <GitLink
          key={i}
          from={{ x: from[0], y: from[1] }}
          to={{ x: to[0], y: to[1] }}
          progress={progress(head, from[0], to[0], line)}
          color={COLORS.muted}
          width={width}
        />
      ))}
      {branches.map(({ main, ...branch }, i) => (
        <GitBranch
          key={i}
          {...branch}
          progress={progress(head, branch.from, branch.to, line)}
          color={main ? COLORS.brand : COLORS.stable}
          width={width}
        />
      ))}
      {commits.map(([cx, cy], i) => (
        <GitCommit
          key={i}
          x={cx}
          y={cy}
          r={r}
          color={cy === branches[0].y ? COLORS.brand : COLORS.stable}
          progress={progress(head, cx - 5, cx + 15, line)}
        />
      ))}
      {axis ? <TimeAxis from={0} to={800} y={300} progress={drawn} /> : null}
    </g>
  );
};
