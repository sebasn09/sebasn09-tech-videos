import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DocumentIcon, ModelIcon } from "../Figures";
import { Box, Text } from "../Text";

const STAGES = [
  { x: 75, name: "Recuperar", detail: "Busca información", at: 0.3 },
  { x: 585, name: "Generar", detail: "Escribe la respuesta", at: 0.8 },
];
/** Each letter lights up when the voice says its word. */
const LETTERS = [
  { letter: "R", english: "Retrieval", spanish: "Recuperación", at: 4.2 },
  { letter: "A", english: "Augmented", spanish: "Aumentada", at: 3.5 },
  { letter: "G", english: "Generation", spanish: "Generación", at: 2.9 },
];
const ROW = { y: 800, height: 134, step: 150 } as const;

/** Two connected stages, and what the letters mean. */
export const Introduction: React.FC = () => {
  const time = useSeconds();
  const link = progress(time, 1.1, 1.5);
  return (
    <AbsoluteFill>
      <Canvas>
        {STAGES.map(({ x, name, detail, at }, i) => (
          <g
            key={name}
            transform={`translate(${x} 446)`}
            opacity={progress(time, at, at + 0.35)}
          >
            <Box width={420} height={310} color={COLORS.brand} />
            {i === 0 ? (
              <DocumentIcon x={210} y={96} />
            ) : (
              <ModelIcon x={210} y={96} scale={1.15} />
            )}
            <Text x={210} y={220} size={54} weight={800} anchor="middle">
              {name}
            </Text>
            <Text
              x={210}
              y={272}
              size={38}
              weight={500}
              color={COLORS.stable}
              anchor="middle"
            >
              {detail}
            </Text>
          </g>
        ))}
        {link > 0 ? (
          <path
            d={`M 507 601 H ${507 + 62 * link} m -16 -16 l 16 16 l -16 16`}
            fill="none"
            stroke={COLORS.text}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {LETTERS.map(({ letter, english, spanish, at }, i) => {
          const shown = progress(time, 1.6 + i * 0.15, 1.95 + i * 0.15);
          const said = progress(time, at, at + 0.3);
          return (
            <g
              key={letter}
              transform={`translate(75 ${ROW.y + i * ROW.step})`}
              opacity={shown}
            >
              <Box width={930} height={ROW.height} color={COLORS.line} />
              <Box
                width={930}
                height={ROW.height}
                color={COLORS.brand}
                fill="none"
                opacity={said}
              />
              <Text x={36} y={102} size={100} weight={800} color={COLORS.brand}>
                {letter}
              </Text>
              <Text x={150} y={84} size={50} weight={800}>
                {english}
              </Text>
              <Text
                x={894}
                y={84}
                size={46}
                weight={500}
                color={said > 0.5 ? COLORS.text : COLORS.stable}
                anchor="end"
              >
                {spanish}
              </Text>
            </g>
          );
        })}
      </Canvas>
      <SceneTitle fontSize={120}>RAG</SceneTitle>
    </AbsoluteFill>
  );
};
