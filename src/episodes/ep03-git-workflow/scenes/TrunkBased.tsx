import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import {
  GitBranch,
  GitBranchLabel,
  GitChange,
  GitCommit,
  GitLink,
  TimeAxis,
} from "../../../components/GitGraph";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Person } from "../../../components/Users";
import { GraphNote } from "../GraphNote";

const MAIN_Y = 740;
const LANE_Y = 560;
const PEOPLE_Y = 1000;
const PEOPLE = [370, 600, 830];

/** "mantener una rama principal" */
const MAIN = 2.7;
/** Small changes that go straight into main. `at` is when they land. */
const DIRECT = [
  { x: 330, at: 4.75, by: 0 },
  { x: 380, at: 5.15, by: 1 },
  { x: 430, at: 5.55, by: 2 },
  { x: 480, at: 5.95, by: 0 },
  { x: 530, at: 6.35, by: 1 },
  { x: 770, at: 8.95, by: 2 },
  { x: 955, at: 10.6, by: 0 },
];
/** Short branches: "utilizando ramas de corta duración" */
const SHORT = [
  { x: 575, at: 7.2 },
  { x: 770, at: 9.1 },
];
const SHORT_WIDTH = 155;

export const TrunkBased: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        <GitBranchLabel
          x={90}
          y={MAIN_Y}
          color={COLORS.brand}
          opacity={progress(time, MAIN, MAIN + 0.3)}
        >
          main
        </GitBranchLabel>
        {SHORT.map(({ x, at }, i) => {
          // Once merged, the branch is deleted; only a trace remains.
          const merged = progress(time, at + 1.25, at + 1.6);
          const commit = progress(time, at + 0.4, at + 0.55);
          return (
            <g key={x}>
              <g opacity={1 - 0.65 * merged}>
                <GitLink
                  from={{ x, y: MAIN_Y }}
                  to={{ x: x + 55, y: LANE_Y }}
                  progress={progress(time, at, at + 0.35)}
                />
                <GitBranch
                  y={LANE_Y}
                  from={x + 55}
                  to={x + SHORT_WIDTH - 55}
                  progress={progress(time, at + 0.3, at + 0.6)}
                />
                <GitLink
                  from={{ x: x + SHORT_WIDTH - 55, y: LANE_Y }}
                  to={{ x: x + SHORT_WIDTH, y: MAIN_Y }}
                  progress={progress(time, at + 0.75, at + 1.1)}
                />
                <GitCommit
                  x={x + SHORT_WIDTH / 2}
                  y={LANE_Y}
                  progress={commit}
                />
              </g>
              <GitBranchLabel
                x={x - 8}
                y={LANE_Y - 60}
                fontSize={36}
                opacity={progress(time, at + 0.1, at + 0.35) * (1 - merged)}
              >
                {["fix/iva", "feat/pago"][i]}
              </GitBranchLabel>
            </g>
          );
        })}
        <GitBranch
          y={MAIN_Y}
          from={290}
          to={975}
          width={14}
          color={COLORS.brand}
          progress={progress(time, MAIN, MAIN + 1.3)}
        />
        <GitCommit
          x={SHORT[0].x}
          y={MAIN_Y}
          r={20}
          color={COLORS.brand}
          progress={progress(time, 6.7, 6.85)}
        />
        {SHORT.map(({ x, at }) => (
          <GitCommit
            key={x}
            x={x + SHORT_WIDTH}
            y={MAIN_Y}
            r={20}
            color={COLORS.brand}
            progress={progress(time, at + 1.05, at + 1.2)}
          />
        ))}
        {DIRECT.map(({ x, at }) => (
          <GitCommit
            key={x}
            x={x}
            y={MAIN_Y}
            r={20}
            color={COLORS.brand}
            progress={progress(time, at - 0.05, at + 0.1)}
          />
        ))}
        <GitChange
          time={time}
          legs={[...DIRECT, { x: SHORT[0].x, at: 6.75, by: 2 }].map(
            ({ x, at, by }) => ({
              from: { x: PEOPLE[by], y: PEOPLE_Y - 75 },
              to: { x, y: MAIN_Y },
              start: at - 0.5,
              end: at,
            }),
          )}
        />
        <g opacity={progress(time, 1.2, 1.6)}>
          {PEOPLE.map((x, i) => (
            <Person
              key={x}
              x={x}
              y={PEOPLE_Y}
              fill={COLORS.text}
              scale={
                1.5 +
                0.15 *
                  Math.max(
                    ...DIRECT.filter(({ by }) => by === i).map(({ at }) =>
                      pulse(time, at - 0.6, 0.4),
                    ),
                  )
              }
            />
          ))}
        </g>
        <TimeAxis
          from={90}
          to={975}
          y={1130}
          progress={progress(time, 1.4, 2.6)}
        />
        <GraphNote
          time={time}
          notes={[
            { at: MAIN, text: "Una rama principal" },
            { at: 4.5, text: "Cambios pequeños y frecuentes" },
            { at: 7.2, text: "Ramas de corta duración" },
            { at: 9.05, text: "Solo cuando son necesarias" },
          ]}
        />
      </Canvas>
      <SceneTitle delay={0.35} fontSize={72}>
        Trunk-Based Development
      </SceneTitle>
    </AbsoluteFill>
  );
};
