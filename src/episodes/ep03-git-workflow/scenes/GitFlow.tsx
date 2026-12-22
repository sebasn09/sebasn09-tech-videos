import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import type { Point } from "../../../components/geometry";
import {
  GitBranch,
  GitBranchLabel,
  GitChange,
  GitCommit,
  GitLink,
  GitTag,
  TimeAxis,
  type GitLeg,
} from "../../../components/GitGraph";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { GraphNote, type Note } from "../GraphNote";

const START = 300;
const END = 975;

type BranchId = "main" | "hotfix" | "release" | "develop" | "feature";

/** From top to bottom. `named` is the second in which the voice says it. */
const BRANCHES: Record<
  BranchId,
  { y: number; from: number; to: number; named: number; commits: number[] }
> = {
  main: { y: 510, from: START, to: END, named: 5.4, commits: [320] },
  hotfix: { y: 645, from: 850, to: 890, named: 8.95, commits: [870] },
  release: { y: 780, from: 700, to: 750, named: 8, commits: [700, 750] },
  develop: { y: 915, from: 380, to: END, named: 6.1, commits: [400, 645] },
  feature: { y: 1050, from: 455, to: 575, named: 7, commits: [455, 515, 575] },
};
const IDS = Object.keys(BRANCHES) as BranchId[];
const on = (id: BranchId, x: number): Point => ({ x, y: BRANCHES[id].y });

/** Where each branch is born. */
const FORKS: Partial<Record<BranchId, Point>> = {
  develop: on("main", 320),
  feature: on("develop", 400),
  release: on("develop", 645),
  hotfix: on("main", 800),
};

/** "Cada una cumple una función dentro del ciclo de desarrollo." */
const CYCLE = 10.25;
const leg = (from: Point, to: Point, start: number, end: number): GitLeg => ({
  from,
  to,
  start: CYCLE + start,
  end: CYCLE + end,
});
const MERGES = {
  feature: leg(on("feature", 575), on("develop", 645), 0.45, 0.8),
  releaseToMain: leg(on("release", 750), on("main", 800), 1.6, 2.05),
  releaseToDevelop: leg(on("release", 750), on("develop", 810), 1.6, 2.05),
  hotfixToMain: leg(on("hotfix", 890), on("main", 935), 2.9, 3.35),
  hotfixToDevelop: leg(on("hotfix", 890), on("develop", 940), 2.9, 3.35),
};
const TRIP: GitLeg[] = [
  leg(on("feature", 455), on("feature", 575), 0, 0.45),
  MERGES.feature,
  leg(on("develop", 645), on("release", 700), 0.8, 1.2),
  leg(on("release", 700), on("release", 750), 1.2, 1.6),
  MERGES.releaseToMain,
  MERGES.releaseToDevelop,
  leg(on("main", 800), on("hotfix", 850), 2.3, 2.6),
  leg(on("hotfix", 850), on("hotfix", 890), 2.6, 2.9),
  MERGES.hotfixToMain,
  MERGES.hotfixToDevelop,
];

/** Branches that matter at each moment; the others are dimmed. */
const FOCUS: { at: number; ids: BranchId[] }[] = [
  ...(["main", "develop", "feature", "release", "hotfix"] as const).map(
    (id) => ({ at: BRANCHES[id].named, ids: [id] }),
  ),
  { at: CYCLE, ids: ["feature", "develop"] },
  { at: CYCLE + 0.8, ids: ["develop", "release"] },
  { at: CYCLE + 1.6, ids: ["release", "main", "develop"] },
  { at: CYCLE + 2.3, ids: ["main", "hotfix"] },
  { at: CYCLE + 2.9, ids: ["hotfix", "main", "develop"] },
  { at: CYCLE + 3.45, ids: IDS },
];

const NOTES: Note[] = [
  { at: 5.4, branch: "main", text: "producción" },
  { at: 6.1, branch: "develop", text: "próxima versión" },
  { at: 7, branch: "feature", text: "funcionalidad nueva" },
  { at: 8, branch: "release", text: "preparar versión" },
  { at: 8.95, branch: "hotfix", text: "corrección urgente" },
];

export const GitFlow: React.FC = () => {
  const time = useSeconds();
  const emphasis = (id: BranchId) => {
    const step = FOCUS.filter(({ at }) => time >= at).length - 1;
    const level = (i: number) => (FOCUS[i]?.ids.includes(id) ? 1 : 0.55);
    return step < 0
      ? 1
      : mix(
          level(step - 1),
          level(step),
          progress(time, FOCUS[step].at, FOCUS[step].at + 0.25),
        );
  };
  const color = (id: BranchId) =>
    id === "main" ? COLORS.brand : COLORS.stable;
  const mergeLink = (
    { from, to, start, end }: GitLeg,
    id: BranchId,
    target: BranchId,
  ) => (
    <g opacity={Math.max(0.55, emphasis(id))}>
      <GitLink from={from} to={to} progress={progress(time, start, end)} />
      <GitCommit
        {...to}
        color={color(target)}
        progress={progress(time, end - 0.05, end + 0.12)}
      />
    </g>
  );

  return (
    <AbsoluteFill>
      <Canvas>
        {/* Empty lanes first: the graph is built one branch at a time. */}
        {IDS.map((id, i) => (
          <path
            key={id}
            d={`M ${START} ${BRANCHES[id].y} H ${END}`}
            stroke={COLORS.line}
            strokeWidth={4}
            strokeDasharray="4 16"
            strokeLinecap="round"
            opacity={progress(time, 0.9 + i * 0.45, 1.4 + i * 0.45)}
          />
        ))}
        {IDS.map((id) => {
          const { y, from, to, named, commits } = BRANCHES[id];
          const fork = FORKS[id];
          const lineAt = named + (fork ? 0.3 : 0);
          return (
            <g key={id} opacity={emphasis(id)}>
              <GitBranchLabel
                x={90}
                y={y}
                color={color(id)}
                opacity={progress(time, named - 0.1, named + 0.15)}
              >
                {id}
              </GitBranchLabel>
              {fork ? (
                <GitLink
                  from={fork}
                  to={{ x: from, y }}
                  progress={progress(time, named, named + 0.35)}
                />
              ) : null}
              <GitBranch
                y={y}
                from={from}
                to={to}
                color={color(id)}
                progress={progress(time, lineAt, lineAt + 0.45)}
              />
              {commits.map((x, i) => (
                <GitCommit
                  key={x}
                  x={x}
                  y={y}
                  color={color(id)}
                  progress={progress(
                    time,
                    lineAt + 0.1 + i * 0.12,
                    lineAt + 0.3 + i * 0.12,
                  )}
                />
              ))}
              {fork && (id === "hotfix" || id === "develop") ? (
                <GitCommit
                  {...fork}
                  color={COLORS.brand}
                  progress={progress(time, named - 0.1, named + 0.1)}
                />
              ) : null}
            </g>
          );
        })}
        {mergeLink(MERGES.feature, "feature", "develop")}
        {mergeLink(MERGES.releaseToMain, "release", "main")}
        {mergeLink(MERGES.releaseToDevelop, "release", "develop")}
        {mergeLink(MERGES.hotfixToMain, "hotfix", "main")}
        {mergeLink(MERGES.hotfixToDevelop, "hotfix", "develop")}
        <GitChange legs={TRIP} time={time} />
        <GitTag
          {...on("main", 800)}
          progress={progress(time, CYCLE + 2.05, CYCLE + 2.3)}
        >
          v1.1
        </GitTag>
        <GitTag
          {...on("main", 935)}
          progress={progress(time, CYCLE + 3.35, CYCLE + 3.6)}
        >
          v1.1.1
        </GitTag>
        <TimeAxis
          from={90}
          to={END}
          y={1155}
          progress={progress(time, 0.5, 1.6)}
        />
        <g opacity={1 - progress(time, CYCLE - 0.35, CYCLE - 0.15)}>
          <GraphNote notes={NOTES} time={time} />
        </g>
        <GraphNote
          time={time}
          notes={[
            { at: CYCLE, text: "La funcionalidad llega a develop" },
            { at: CYCLE + 0.9, text: "Se prepara y publica la versión" },
            { at: CYCLE + 2.3, text: "Lo urgente parte de main" },
          ]}
        />
      </Canvas>
      <SceneTitle delay={0.35}>Git Flow</SceneTitle>
    </AbsoluteFill>
  );
};
