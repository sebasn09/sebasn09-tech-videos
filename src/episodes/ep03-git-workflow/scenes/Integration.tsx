import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import {
  GitBranch,
  GitBranchLabel,
  GitCommit,
  GitLink,
  TimeAxis,
} from "../../../components/GitGraph";
import { mix, progress } from "../../../components/motion";
import { Pipeline } from "../../../components/Pipeline";
import { SceneTitle } from "../../../components/SceneTitle";

const MAIN_Y = 700;
const LONG = { from: { x: 290, y: MAIN_Y }, to: { x: 950, y: 500 } };
const SHORT = [310, 540, 770];
const SHORT_Y = 780;

/** "y facilita la integración continua" */
const PIPELINE = 2.75;
/** Every integration triggers the pipeline. */
const RUNS = [3.2, 4.3];
const RUN = 0.95;

export const Integration: React.FC = () => {
  const time = useSeconds();
  const long = progress(time, 0.5, 2.3, (t) => t);
  const run = RUNS.filter((at) => time >= at).at(-1);
  const gap = progress(time, 2.3, 2.6);
  const labels = { fontFamily: FONTS.sans, fontWeight: 700, fontSize: 40 };
  return (
    <AbsoluteFill>
      <Canvas>
        {/* The longer a branch lives apart, the further it is from main. */}
        <path
          d={`M ${LONG.from.x} ${MAIN_Y} L ${mix(LONG.from.x, LONG.to.x, long)} ${mix(MAIN_Y, LONG.to.y, long)} V ${MAIN_Y} Z`}
          fill={COLORS.stable}
          opacity={0.12}
        />
        <path
          d={`M ${LONG.from.x} ${MAIN_Y} L ${mix(LONG.from.x, LONG.to.x, long)} ${mix(MAIN_Y, LONG.to.y, long)}`}
          stroke={COLORS.stable}
          strokeWidth={8}
          strokeLinecap="round"
        />
        {[0.25, 0.5, 0.75, 1].map((t) => (
          <GitCommit
            key={t}
            x={mix(LONG.from.x, LONG.to.x, t)}
            y={mix(MAIN_Y, LONG.to.y, t)}
            progress={progress(long, t - 0.05, t)}
          />
        ))}
        <path
          d={`M 950 ${LONG.to.y + 34} V ${MAIN_Y - 26} m -13 -16 l 13 16 l 13 -16 M 937 ${LONG.to.y + 50} l 13 -16 l 13 16`}
          fill="none"
          stroke={COLORS.text}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={gap}
        />
        <g {...labels} fill={COLORS.text}>
          <text x={290} y={486} opacity={progress(time, 0.6, 0.9)}>
            Rama larga:
            <tspan x={290} dy={48}>
              más divergencia
            </tspan>
          </text>
          <text x={290} y={868} opacity={progress(time, 1, 1.3)}>
            Ramas cortas: menos divergencia
          </text>
        </g>
        {SHORT.map((x, i) => {
          const at = 0.9 + i * 0.5;
          return (
            <g key={x}>
              <GitLink
                from={{ x, y: MAIN_Y }}
                to={{ x: x + 50, y: SHORT_Y }}
                progress={progress(time, at, at + 0.2)}
              />
              <GitBranch
                y={SHORT_Y}
                from={x + 50}
                to={x + 100}
                progress={progress(time, at + 0.2, at + 0.35)}
              />
              <GitLink
                from={{ x: x + 100, y: SHORT_Y }}
                to={{ x: x + 150, y: MAIN_Y }}
                progress={progress(time, at + 0.35, at + 0.55)}
              />
              <GitCommit
                x={x + 75}
                y={SHORT_Y}
                progress={progress(time, at + 0.2, at + 0.35)}
              />
            </g>
          );
        })}
        <GitBranchLabel x={130} y={MAIN_Y} color={COLORS.brand}>
          main
        </GitBranchLabel>
        <GitBranch
          y={MAIN_Y}
          from={260}
          to={970}
          color={COLORS.brand}
          progress={progress(time, 0.1, 0.9)}
        />
        {SHORT.map((x, i) => (
          <GitCommit
            key={x}
            x={x + 150}
            y={MAIN_Y}
            color={COLORS.brand}
            progress={progress(time, 1.4 + i * 0.5, 1.55 + i * 0.5)}
          />
        ))}
        <TimeAxis
          from={130}
          to={970}
          y={940}
          progress={progress(time, 0.3, 1.2)}
        />
        <g opacity={progress(time, PIPELINE, PIPELINE + 0.3)}>
          <text
            {...labels}
            x={540}
            y={1034}
            textAnchor="middle"
            fill={COLORS.text}
          >
            En cada integración
          </text>
          <Pipeline
            x={110}
            y={1070}
            width={860}
            height={150}
            stages={["Integrar", "Compilar", "Probar"]}
            run={
              run === undefined
                ? 0
                : 3 * progress(time, run, run + RUN, (t) => t)
            }
          />
        </g>
      </Canvas>
      <SceneTitle fontSize={88}>Integración continua</SceneTitle>
    </AbsoluteFill>
  );
};
