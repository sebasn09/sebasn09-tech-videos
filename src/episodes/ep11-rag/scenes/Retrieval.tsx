import { useId } from "react";
import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { PhaseLabel } from "../Figures";
import {
  QUESTION_TEXT,
  QUESTION_VECTOR,
  RANKED,
  RETRIEVED,
  shortSourceOf,
  vectorText,
} from "../rag";
import { Box, Text } from "../Text";

/** "una pregunta", "busca los fragmentos", "los incorpora al contexto" */
const AT = { question: 0.3, vector: 1.3, search: 2.05, text: 4.1 };

const MAP = { x: 75, y: 644, width: 930, height: 330 } as const;
const point = ([x, y]: readonly [number, number]) => ({
  x: MAP.x + x * MAP.width,
  y: MAP.y + (1 - y) * MAP.height,
});
const ROW = { y: 996, height: 74, step: 84 } as const;

/** The question becomes a vector, and the closest chunks return as text. */
export const Retrieval: React.FC = () => {
  const time = useSeconds();
  const clipId = useId();
  const asked = progress(time, AT.question, AT.question + 0.35);
  const vector = progress(time, AT.vector, AT.vector + 0.35);
  const center = point(QUESTION_VECTOR);
  return (
    <AbsoluteFill>
      <Canvas>
        <PhaseLabel phase={2} opacity={progress(time, 0.15, 0.4)} />
        <g opacity={asked}>
          <Box x={75} y={510} width={930} height={114} color={COLORS.brand} />
          <Text x={105} y={558} size={38}>
            {QUESTION_TEXT}
          </Text>
        </g>
        <g opacity={vector}>
          <Text x={105} y={604} size={34} weight={500} color={COLORS.stable}>
            Embedding de la pregunta
          </Text>
          <Text x={975} y={604} size={36} mono anchor="end">
            {vectorText(QUESTION_VECTOR)}
          </Text>
        </g>
        <g opacity={progress(time, 0.5, 0.8)}>
          <Box {...MAP} color={COLORS.line} />
          <Text
            x={MAP.x + 28}
            y={MAP.y + 48}
            size={34}
            weight={500}
            color={COLORS.stable}
          >
            Vista 2D ilustrativa
          </Text>
          {RANKED.map((chunk, i) => {
            const { x, y } = point(chunk.vector);
            const near = i < RETRIEVED.length;
            const at = AT.search + 0.4 + i * 0.35;
            const chosen = near ? progress(time, at, at + 0.35) : 0;
            return (
              <g key={chunk.text}>
                {near ? (
                  <path
                    d={`M ${center.x} ${center.y} L ${mix(center.x, x, chosen)} ${mix(center.y, y, chosen)}`}
                    stroke={COLORS.brand}
                    strokeWidth={5}
                  />
                ) : null}
                <circle
                  cx={x}
                  cy={y}
                  r={14 + 12 * chosen}
                  fill={chosen > 0.5 ? COLORS.text : COLORS.muted}
                />
                <Text
                  x={x}
                  y={y + 12}
                  size={34}
                  weight={800}
                  color={COLORS.background}
                  anchor="middle"
                  opacity={chosen}
                >
                  {`${i + 1}`}
                </Text>
              </g>
            );
          })}
          <g opacity={vector}>
            <circle cx={center.x} cy={center.y} r={20} fill={COLORS.brand} />
            <clipPath id={clipId}>
              <rect {...MAP} rx={26} />
            </clipPath>
            <circle
              clipPath={`url(#${clipId})`}
              cx={center.x}
              cy={center.y}
              r={20 + 150 * progress(time, AT.search, AT.search + 1.4)}
              fill="none"
              stroke={COLORS.brand}
              strokeWidth={4}
              strokeDasharray="10 12"
              opacity={0.7}
            />
          </g>
          <Text
            x={MAP.x + 28}
            y={MAP.y + MAP.height - 26}
            size={34}
            opacity={progress(time, AT.search, AT.search + 0.3)}
          >
            Más cerca = más similar
          </Text>
        </g>
        {RETRIEVED.map((chunk, i) => {
          const at = AT.text + i * 0.25;
          const p = progress(time, at, at + 0.4);
          return (
            <g
              key={chunk.text}
              transform={`translate(75 ${ROW.y + i * ROW.step + (1 - p) * -40})`}
              opacity={p}
            >
              <Box width={930} height={ROW.height} />
              <circle cx={42} cy={37} r={23} fill={COLORS.text} />
              <Text
                x={42}
                y={49}
                size={34}
                weight={800}
                color={COLORS.background}
                anchor="middle"
              >
                {`${i + 1}`}
              </Text>
              <Text x={84} y={49} size={36}>
                {chunk.text}
              </Text>
              <Text
                x={904}
                y={48}
                size={30}
                weight={500}
                color={COLORS.stable}
                anchor="end"
              >
                {shortSourceOf(chunk)}
              </Text>
            </g>
          );
        })}
      </Canvas>
      <SceneTitle>Recuperación</SceneTitle>
    </AbsoluteFill>
  );
};
