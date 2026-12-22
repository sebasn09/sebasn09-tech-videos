import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { CodeCard } from "../../../components/CodeCard";
import { Connection } from "../../../components/Connection";
import {
  GitBranch,
  GitBranchLabel,
  GitChange,
  GitCommit,
  GitLink,
  TimeAxis,
} from "../../../components/GitGraph";
import { progress, pulse } from "../../../components/motion";
import { Person } from "../../../components/Users";
import { GraphNote } from "../GraphNote";

const PEOPLE = [500, 740, 980];
const PERSON_X = 160;

/** "...sobre el mismo proyecto": two people change the same line. */
const CONFLICT = 2.6;
/** "sin interferir": each one moves to a branch. */
const BRANCHES = 3.85;
const MERGE = 4.75;

const FILE = { x: 480, y: 610, width: 440 };
const ARRIVALS = [
  [0.75, 1.9, CONFLICT],
  [1.15, 2.2],
  [0.4, 1.5, CONFLICT],
];

const MAIN_Y = PEOPLE[1];
const FORK_X = 330;
const MERGES = [
  { y: PEOPLE[0], x: 760, at: MERGE },
  { y: PEOPLE[2], x: 890, at: MERGE + 0.4 },
];

/** Branches isolate the work, but the conflict can return when merging. */
export const Hook: React.FC = () => {
  const time = useSeconds();
  const fileGone = progress(time, BRANCHES - 0.15, BRANCHES + 0.1);
  const graph = progress(time, BRANCHES, BRANCHES + 0.3);
  const conflict = progress(time, CONFLICT, CONFLICT + 0.2);
  const dto = (value: string) => ({ text: value, color: COLORS.warning });
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={1 - fileGone}>
          {PEOPLE.map((y, i) => (
            <Connection
              key={y}
              axis="horizontal"
              from={{ x: PERSON_X + 70, y }}
              to={{ x: FILE.x, y: 700 + i * 40 }}
            />
          ))}
          <text
            x={FILE.x + 4}
            y={FILE.y - 28}
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={40}
            fill={COLORS.text}
          >
            pedido.js
          </text>
          <CodeCard
            {...FILE}
            fontSize={44}
            lines={
              conflict > 0
                ? [
                    ["precio = 100"],
                    [dto("dto = 0.1")],
                    [dto("dto = 0.2")],
                    ["envio = 5"],
                  ]
                : [["precio = 100"], ["dto = 0"], ["envio = 5"]]
            }
          />
          {conflict > 0 ? (
            <>
              <rect
                x={FILE.x + 14}
                y={FILE.y + 95}
                width={FILE.width - 28}
                height={136}
                rx={14}
                fill={COLORS.warning}
                fillOpacity={0.12}
                stroke={COLORS.warning}
                strokeWidth={4}
                opacity={conflict}
              />
              <AlertBadge
                x={FILE.x + FILE.width - 10}
                y={FILE.y + 4}
                progress={conflict * 1.3}
              />
            </>
          ) : null}
          <GitChange
            time={time}
            legs={ARRIVALS.flatMap((times, i) =>
              times.map((at) => ({
                from: { x: PERSON_X + 70, y: PEOPLE[i] },
                to: { x: FILE.x, y: 700 + i * 40 },
                start: at - 0.55,
                end: at,
              })),
            )}
          />
        </g>

        <g opacity={graph}>
          <GitBranchLabel
            x={234}
            y={MAIN_Y - 40}
            fontSize={34}
            color={COLORS.brand}
          >
            main
          </GitBranchLabel>
          <GitBranch
            y={MAIN_Y}
            from={250}
            to={970}
            color={COLORS.brand}
            progress={progress(time, BRANCHES, BRANCHES + 0.4)}
          />
          {MERGES.map(({ y, x, at }) => (
            <g key={y}>
              <GitLink
                from={{ x: FORK_X, y: MAIN_Y }}
                to={{ x: FORK_X + 120, y }}
                progress={progress(time, BRANCHES + 0.1, BRANCHES + 0.4)}
              />
              <GitBranch
                y={y}
                from={FORK_X + 120}
                to={x - 130}
                progress={progress(time, BRANCHES + 0.35, at)}
              />
              <GitLink
                from={{ x: x - 130, y }}
                to={{ x, y: MAIN_Y }}
                progress={progress(time, at, at + 0.3)}
                color={y === PEOPLE[2] ? COLORS.warning : COLORS.stable}
              />
              {[0, 1].map((i) => (
                <GitCommit
                  key={i}
                  x={FORK_X + 140 + i * 90}
                  y={y}
                  progress={progress(
                    time,
                    BRANCHES + 0.45 + i * 0.2,
                    BRANCHES + 0.6 + i * 0.2,
                  )}
                />
              ))}
            </g>
          ))}
          {[FORK_X, 540, 650].map((x, i) => (
            <GitCommit
              key={x}
              x={x}
              y={MAIN_Y}
              color={COLORS.brand}
              progress={progress(
                time,
                BRANCHES + i * 0.2,
                BRANCHES + 0.2 + i * 0.2,
              )}
            />
          ))}
          <GitCommit
            x={MERGES[0].x}
            y={MAIN_Y}
            color={COLORS.brand}
            progress={progress(time, MERGE + 0.25, MERGE + 0.4)}
          />
          <AlertBadge
            x={MERGES[1].x}
            y={MAIN_Y}
            progress={progress(time, MERGE + 0.65, MERGE + 0.8) * 1.2}
          />
          <TimeAxis
            from={130}
            to={950}
            y={1130}
            progress={progress(time, BRANCHES, BRANCHES + 0.6)}
          />
        </g>
        {PEOPLE.map((y, i) => (
          <Person
            key={y}
            x={PERSON_X}
            y={y}
            scale={
              1.5 +
              0.15 *
                Math.max(...ARRIVALS[i].map((at) => pulse(time, at - 0.6, 0.4)))
            }
            fill={COLORS.text}
          />
        ))}
        <GraphNote
          time={time}
          notes={[
            { at: CONFLICT, text: "Conflicto en la misma línea" },
            { at: BRANCHES, text: "Cada cambio, en su rama" },
            { at: MERGE + 0.45, text: "Puede haber conflicto al integrar" },
          ]}
        />
      </Canvas>
    </AbsoluteFill>
  );
};
