import { AbsoluteFill, Interactive } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { CodeCard } from "../../../components/CodeCard";
import { progress } from "../../../components/motion";
import { CODE_SIZE, flagCode } from "../code";
import { FlagCard } from "../FlagCard";
import { Note } from "../Note";

/** "las banderas temporales" */
const CODE_REMOVED = 1.5;
/** "deben eliminarse" */
const FLAG_REMOVED = 2.9;
/** The logo grows right after, on "cuando dejan de ser necesarias". */
const LEAVES = 3.85;
const NAME = 4.75;

const CODE = { x: 75, y: 640, width: 930 };
const LINE = CODE_SIZE * 1.55;
/** Characters of the lines that go away; the second one stays. */
const REMOVED = flagCode(["", "", "", ""]).flatMap(([token], i) =>
  i === 1 || typeof token === "string"
    ? []
    : [{ line: i, length: token.text.length }],
);
const STEPS = ["Desplegar", "Activar", "Limpiar"];

export const Cleanup: React.FC = () => {
  const time = useSeconds();
  const removed = progress(time, CODE_REMOVED, CODE_REMOVED + 0.6);
  const flagLeft = 1 - progress(time, FLAG_REMOVED, FLAG_REMOVED + 0.4);
  const gone = removed > 0.5 ? COLORS.muted : COLORS.text;
  return (
    <AbsoluteFill>
      <Canvas>
        <g
          opacity={
            progress(time, 0.2, 0.5) *
            (1 - progress(time, LEAVES, LEAVES + 0.25))
          }
        >
          <text
            x={540}
            y={382}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={800}
            fontSize={80}
            letterSpacing={-1.5}
            fill={COLORS.text}
          >
            {flagLeft > 0.5 ? "Adopción completa" : "Flag eliminada"}
          </text>
          <g
            opacity={flagLeft}
            transform={`translate(${540 * (1 - flagLeft) * 0.15} ${510 * (1 - flagLeft) * 0.15}) scale(${1 - 0.15 * (1 - flagLeft)})`}
          >
            <FlagCard y={444} on={1} detail="Corregida, 100 % estable" />
          </g>
          <CodeCard
            {...CODE}
            fontSize={CODE_SIZE}
            lines={flagCode([gone, COLORS.text, gone, gone])}
          />
          {REMOVED.map(({ line, length }) => (
            <path
              key={line}
              d={`M ${CODE.x + 26} ${CODE.y + 24 + LINE * (line + 0.7) - 14} h ${(length * CODE_SIZE * 0.6 + 12) * removed}`}
              stroke={COLORS.brand}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={removed > 0 ? 1 : 0}
            />
          ))}
          <Note
            y={1040}
            opacity={progress(time, CODE_REMOVED, CODE_REMOVED + 0.3)}
          >
            Limpieza: un cambio de código posterior
          </Note>
          <Note
            y={1100}
            opacity={progress(time, CODE_REMOVED + 0.3, CODE_REMOVED + 0.6)}
            quiet
            fontSize={38}
          >
            Ejemplo: con su propia revisión y despliegue
          </Note>
        </g>
        {STEPS.map((step, i) => {
          const shown = progress(
            time,
            LEAVES + 0.2 + i * 0.12,
            LEAVES + 0.5 + i * 0.12,
          );
          const x = 75 + i * 320;
          return (
            <g key={step} opacity={shown}>
              {i > 0 ? (
                <path
                  d={`M ${x - 30} 1040 H ${x}`}
                  stroke={COLORS.muted}
                  strokeWidth={6}
                />
              ) : null}
              <rect
                x={x}
                y={990}
                width={290}
                height={100}
                rx={24}
                fill={COLORS.surface}
                stroke={COLORS.stable}
                strokeWidth={4}
              />
              <text
                x={x + 145}
                y={1056}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={46}
                fill={COLORS.text}
              >
                {step}
              </text>
            </g>
          );
        })}
      </Canvas>
      <Interactive.Div
        name="Series name"
        style={{
          position: "absolute",
          top: 815,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: "JetBrains Mono",
          fontWeight: 700,
          fontSize: 60,
          color: "#FFFFFF",
          opacity: progress(time, NAME, NAME + 0.3),
        }}
      >
        SebasN09
      </Interactive.Div>
    </AbsoluteFill>
  );
};
