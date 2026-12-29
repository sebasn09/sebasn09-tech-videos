import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DocumentIcon, PhaseLabel } from "../Figures";
import {
  DOCUMENT_IDS,
  DOCUMENTS,
  RETRIEVED,
  sourceOf,
  vectorText,
} from "../rag";
import { Box, Text } from "../Text";

/** "divide", "los convierte", "embeddings" */
const AT = { split: 1.1, convert: 3.8, store: 6.2 };

const INDEX = { y: 706, height: 484 } as const;
const ROW = { y: 772, height: 122, step: 134 } as const;
const VECTOR = { x: 610, width: 375 } as const;

/** One chunk of each document gets its vector and keeps text and source. */
export const Indexing: React.FC = () => {
  const time = useSeconds();
  const stored = progress(time, AT.store, AT.store + 0.4);
  const converting = progress(time, AT.convert, AT.convert + 0.3);
  return (
    <AbsoluteFill>
      <Canvas>
        <PhaseLabel phase={1} opacity={progress(time, 0.15, 0.4)} />
        {DOCUMENT_IDS.map((id, i) => (
          <g
            key={id}
            transform={`translate(${75 + i * 320} 514)`}
            opacity={progress(time, 0.25 + i * 0.1, 0.55 + i * 0.1)}
          >
            <Box width={290} height={166} />
            <DocumentIcon x={145} y={62} scale={0.75} />
            <Text x={145} y={144} size={36} anchor="middle">
              {DOCUMENTS[id].name}
            </Text>
          </g>
        ))}
        <Box
          x={62}
          y={INDEX.y}
          width={956}
          height={INDEX.height}
          color={COLORS.brand}
          fill={COLORS.background}
          opacity={stored}
        />
        <Text
          x={95}
          y={754}
          size={34}
          weight={500}
          color={COLORS.stable}
          opacity={progress(time, AT.split + 0.6, AT.split + 0.9)}
        >
          Fragmento y fuente
        </Text>
        <Text
          x={VECTOR.x + VECTOR.width}
          y={754}
          size={34}
          weight={500}
          color={COLORS.stable}
          anchor="end"
          opacity={converting}
        >
          Embedding (ilustrativo)
        </Text>
        {RETRIEVED.map((chunk, i) => {
          const start = AT.split + i * 0.35;
          const split = progress(time, start, start + 0.6);
          const vector = progress(
            time,
            AT.convert + 0.2 + i * 0.4,
            AT.convert + 0.7 + i * 0.4,
          );
          const column = DOCUMENT_IDS.indexOf(chunk.document);
          return (
            <g key={chunk.text} opacity={split}>
              <g
                transform={`translate(${mix(75 + column * 320, 75, split)} ${mix(560, ROW.y + i * ROW.step, split)})`}
              >
                <Box
                  width={mix(290, 520 + 410 * vector, split)}
                  height={ROW.height}
                />
                <g opacity={progress(split, 0.7, 1)}>
                  <ChunkText text={chunk.text} />
                  <Text
                    x={24}
                    y={106}
                    size={30}
                    weight={500}
                    color={COLORS.stable}
                  >
                    {sourceOf(chunk)}
                  </Text>
                </g>
              </g>
              <g
                transform={`translate(${VECTOR.x} ${ROW.y + i * ROW.step})`}
                opacity={progress(vector, 0.8, 1)}
              >
                <path
                  d={`M 0 22 V ${ROW.height - 22}`}
                  stroke={COLORS.brand}
                  strokeWidth={5}
                />
                <Text x={VECTOR.width} y={75} size={39} mono anchor="end">
                  {vectorText(chunk.vector)}
                </Text>
              </g>
            </g>
          );
        })}
        <Text x={540} y={1238} size={38} anchor="middle" opacity={stored}>
          Índice vectorial: vector, texto y fuente
        </Text>
      </Canvas>
      <SceneTitle>Indexación</SceneTitle>
    </AbsoluteFill>
  );
};

/** Text of a chunk, in two balanced lines. */
const ChunkText: React.FC<{ text: string }> = ({ text }) => {
  const words = text.split(" ");
  let first = "";
  while (first.length < text.length / 2 - 2) {
    first += `${words.shift()} `;
  }
  return (
    <>
      {[first.trim(), words.join(" ")].map((line, i) => (
        <Text key={line} x={24} y={36 + i * 35} size={33}>
          {line}
        </Text>
      ))}
    </>
  );
};
