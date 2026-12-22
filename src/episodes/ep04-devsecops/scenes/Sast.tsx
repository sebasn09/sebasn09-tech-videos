import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { CodeCard } from "../../../components/CodeCard";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { ScanLine } from "../../../components/ScanLine";
import { ControlTag } from "../ControlTag";
import { Finding } from "../Finding";

/** "SAST" */
const NAME = 3.2;
/** "examina el código fuente" */
const SCAN = { start: 5, end: 7.3 };
/** "posibles vulnerabilidades" */
const FOUND = 7.4;

const CODE = { x: 90, y: 590, width: 900, fontSize: 36 };
const LINE_HEIGHT = CODE.fontSize * 1.55;
const LINES = [
  "function buscar(titulo) {",
  "  const sql =",
  '    "SELECT * FROM libros " +',
  '    "WHERE titulo = \'" + titulo + "\'";',
  "  return db.query(sql);",
  "}",
];
const RISKY = 3;

/** The source code is inspected without running it. */
export const Sast: React.FC = () => {
  const time = useSeconds();
  const found = progress(time, FOUND, FOUND + 0.25);
  const height = LINES.length * LINE_HEIGHT + 48;
  return (
    <AbsoluteFill>
      <Canvas>
        <ControlTag
          name="SAST"
          nameWidth={170}
          detail="Static Application Security Testing"
          detailWidth={596}
          progress={progress(time, NAME, NAME + 0.35)}
        />
        <g opacity={progress(time, 0.4, 0.7)}>
          <CodeCard
            {...CODE}
            typed={progress(time, 0.6, 3, (t) => t)}
            lines={LINES.map((text, i) => [
              i === RISKY && found > 0 ? { text, color: COLORS.warning } : text,
            ])}
          />
        </g>
        <rect
          x={CODE.x + 14}
          y={CODE.y + 24 + RISKY * LINE_HEIGHT}
          width={CODE.width - 28}
          height={LINE_HEIGHT}
          rx={12}
          fill={COLORS.warning}
          fillOpacity={0.12 + 0.2 * pulse(time, FOUND, 0.8)}
          stroke={COLORS.warning}
          strokeWidth={4}
          opacity={found}
        />
        <ScanLine
          x={CODE.x}
          y={CODE.y}
          width={CODE.width}
          height={height}
          progress={progress(time, SCAN.start, SCAN.end, (t) => t)}
        />
        <text
          x={540}
          y={1120}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={44}
          fill={COLORS.text}
          opacity={
            progress(time, SCAN.start, SCAN.start + 0.3) *
            (1 - progress(time, FOUND - 0.2, FOUND))
          }
        >
          Analiza el código sin ejecutarlo
        </text>
        <Finding
          y={1040}
          title="Posible inyección SQL"
          detail="Línea 4: hallazgo por revisar"
          progress={found}
        />
      </Canvas>
      <SceneTitle delay={0.35} fontSize={92}>
        Análisis estático
      </SceneTitle>
    </AbsoluteFill>
  );
};
