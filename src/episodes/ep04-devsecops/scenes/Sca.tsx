import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { linkPath } from "../../../components/geometry";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ScanLine } from "../../../components/ScanLine";
import { ControlTag } from "../ControlTag";
import { Finding } from "../Finding";

/** "SCA" */
const NAME = 2.95;
/** "identifica" */
const SCAN = { start: 4.1, end: 5.3 };
/** "riesgos" */
const FOUND = 5.2;
/** "las librerías": the risk reaches the direct one, and then the app. */
const PATH = 5.95;
/** "dependencias externas" */
const TRANSITIVE = 6.6;

const NODE = { width: 260, height: 84 };
const COLUMNS = [60, 410, 760];
const HEADERS = ["Tu aplicación", "Directas", "Transitivas"];

type Dependency = {
  readonly name: string;
  readonly column: 0 | 1 | 2;
  readonly y: number;
  readonly parent?: string;
  readonly at: number;
};
/** Fictional packages. */
const NODES: readonly Dependency[] = [
  { name: "tienda", column: 0, y: 830, at: 0.5 },
  { name: "lib-web", column: 1, y: 720, parent: "tienda", at: 1 },
  { name: "lib-datos", column: 1, y: 850, parent: "tienda", at: 1.15 },
  { name: "lib-ui", column: 1, y: 970, parent: "tienda", at: 1.3 },
  { name: "lib-rutas", column: 2, y: 670, parent: "lib-web", at: 1.7 },
  { name: "lib-texto", column: 2, y: 770, parent: "lib-web", at: 1.8 },
  { name: "lib-ejemplo", column: 2, y: 870, parent: "lib-datos", at: 1.9 },
  { name: "lib-iconos", column: 2, y: 970, parent: "lib-ui", at: 2 },
];
/** Second in which each node of the affected path is reached. */
const AFFECTED: Record<string, number> = {
  "lib-ejemplo": FOUND,
  "lib-datos": PATH,
  tienda: PATH + 0.45,
};

/** The risk comes from a package that the application never asked for. */
export const Sca: React.FC = () => {
  const time = useSeconds();
  const transitive = progress(time, TRANSITIVE, TRANSITIVE + 0.25);
  return (
    <AbsoluteFill>
      <Canvas>
        <ControlTag
          name="SCA"
          nameWidth={140}
          detail="Software Composition Analysis"
          detailWidth={516}
          progress={progress(time, NAME, NAME + 0.35)}
        />
        {HEADERS.map((header, i) => (
          <text
            key={header}
            x={COLUMNS[i] + NODE.width / 2}
            y={598}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={36}
            fill={i === 2 && transitive > 0.5 ? COLORS.warning : COLORS.text}
            opacity={progress(time, [0.5, 1, 1.7][i], [0.8, 1.3, 2][i])}
          >
            {header}
          </text>
        ))}
        {NODES.map(({ name, column, y, parent, at }) => {
          const from = NODES.find((node) => node.name === parent);
          if (!from) {
            return null;
          }
          const d = linkPath(
            { x: COLUMNS[from.column] + NODE.width, y: from.y },
            { x: COLUMNS[column], y },
            "horizontal",
          );
          const reached = AFFECTED[from.name];
          const risk =
            AFFECTED[name] === undefined || reached === undefined
              ? 0
              : progress(time, reached - 0.35, reached);
          return (
            <g key={name} fill="none" strokeLinecap="round">
              <path
                d={d}
                stroke={COLORS.muted}
                strokeWidth={4}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - progress(time, at - 0.2, at + 0.1)}
                opacity={time < at - 0.2 ? 0 : 0.6}
              />
              {risk > 0 ? (
                <path
                  d={d}
                  stroke={COLORS.warning}
                  strokeWidth={7}
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset={risk - 1}
                />
              ) : null}
            </g>
          );
        })}
        {NODES.map(({ name, column, y, at }) => {
          const reached = AFFECTED[name];
          const risky = reached !== undefined && time >= reached;
          return (
            <g
              key={name}
              transform={`translate(${COLUMNS[column]} ${y - NODE.height / 2})`}
              opacity={progress(time, at, at + 0.3)}
            >
              <rect
                {...NODE}
                rx={18}
                fill={COLORS.surface}
                stroke={
                  risky
                    ? COLORS.warning
                    : column === 0
                      ? COLORS.brand
                      : COLORS.stable
                }
                strokeWidth={4}
              />
              {name === "lib-ejemplo" ? (
                <rect
                  {...NODE}
                  rx={18}
                  fill={COLORS.warning}
                  opacity={
                    0.2 * progress(time, FOUND, FOUND + 0.25) +
                    0.25 * pulse(time, FOUND, 0.8) +
                    0.25 * pulse(time, TRANSITIVE, 0.8)
                  }
                />
              ) : null}
              <text
                x={NODE.width / 2}
                y={NODE.height / 2 + 12}
                textAnchor="middle"
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={34}
                fill={
                  name === "lib-ejemplo" && risky ? COLORS.warning : COLORS.text
                }
              >
                {name}
              </text>
            </g>
          );
        })}
        <ScanLine
          x={60}
          y={625}
          width={960}
          height={400}
          direction="right"
          progress={progress(time, SCAN.start, SCAN.end, (t) => t)}
        />
        <Finding
          y={1070}
          title="Riesgo conocido en lib-ejemplo"
          detail="Dependencia transitiva: llega por lib-datos"
          progress={progress(time, FOUND, FOUND + 0.25)}
          detailProgress={progress(time, PATH, PATH + 0.25)}
        />
      </Canvas>
      <SceneTitle delay={0.35} fontSize={78}>
        Análisis de composición
      </SceneTitle>
    </AbsoluteFill>
  );
};
