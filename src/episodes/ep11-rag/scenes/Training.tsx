import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DocumentIcon } from "../Figures";
import { DOCUMENT_IDS, DOCUMENTS } from "../rag";
import { Box, Text } from "../Text";

/** "conocimiento externo", "sin necesidad de volver a entrenar", "modelo" */
const AT = { added: 2.1, weights: 3.8, compare: 4.9 };

/** Illustrative weights. They never depend on the time. */
const WEIGHTS = Array.from(
  { length: 48 },
  (_, i) => 0.2 + 0.8 * Math.abs(Math.sin(i * 12.9898)),
);

const COMPARISON = [
  { name: "RAG", does: "agrega contexto a cada consulta" },
  { name: "Entrenar", does: "ajusta los pesos del modelo" },
];

/** The documents change; the model does not. */
export const Training: React.FC = () => {
  const time = useSeconds();
  const added = progress(time, AT.added, AT.added + 0.5);
  const fixed = progress(time, AT.weights, AT.weights + 0.4);
  return (
    <AbsoluteFill>
      <Canvas>
        <g transform="translate(75 440)" opacity={progress(time, 0.2, 0.5)}>
          <Box
            width={930}
            height={320}
            color={added > 0.5 ? COLORS.brand : COLORS.stable}
          />
          <Text x={34} y={64} size={44} weight={800}>
            Conocimiento externo
          </Text>
          <Text
            x={896}
            y={62}
            size={36}
            color={COLORS.brand}
            anchor="end"
            opacity={added}
          >
            Actualizado
          </Text>
          {[...DOCUMENT_IDS.map((id) => DOCUMENTS[id].name), "Guía nueva"].map(
            (name, i) => {
              const isNew = i === DOCUMENT_IDS.length;
              return (
                <g
                  key={name}
                  transform={`translate(${30 + i * 220} ${96 + (isNew ? (1 - added) * -40 : 0)})`}
                  opacity={isNew ? added : 1}
                >
                  <Box
                    width={210}
                    height={196}
                    color={isNew ? COLORS.brand : COLORS.line}
                    fill={COLORS.background}
                  />
                  <DocumentIcon
                    x={105}
                    y={76}
                    scale={0.85}
                    color={isNew ? COLORS.brand : COLORS.text}
                  />
                  <Text x={105} y={170} size={29} anchor="middle">
                    {name}
                  </Text>
                </g>
              );
            },
          )}
        </g>
        <g transform="translate(75 784)" opacity={progress(time, 0.45, 0.75)}>
          <Box width={930} height={264} />
          <Text x={34} y={64} size={44} weight={800}>
            Pesos del modelo
          </Text>
          <g opacity={fixed}>
            <Text x={826} y={62} size={36} color={COLORS.stable} anchor="end">
              Sin cambios
            </Text>
          </g>
          <CheckBadge x={872} y={50} progress={fixed} />
          {WEIGHTS.map((weight, i) => (
            <rect
              key={i}
              x={36 + (i % 16) * 54}
              y={96 + Math.floor(i / 16) * 50}
              width={46}
              height={40}
              rx={8}
              fill={COLORS.stable}
              opacity={weight}
            />
          ))}
        </g>
        {COMPARISON.map(({ name, does }, i) => (
          <g
            key={name}
            opacity={progress(
              time,
              AT.compare + i * 0.3,
              AT.compare + 0.3 + i * 0.3,
            )}
          >
            <text
              x={540}
              y={1124 + i * 72}
              textAnchor="middle"
              fontFamily="Inter"
              fontSize={42}
              fill={COLORS.text}
            >
              <tspan
                fontWeight={800}
                fill={i === 0 ? COLORS.brand : COLORS.text}
              >
                {name}
              </tspan>
              <tspan fontWeight={500}>{` ${does}`}</tspan>
            </text>
          </g>
        ))}
      </Canvas>
      <SceneTitle fontSize={92}>RAG no es entrenar</SceneTitle>
    </AbsoluteFill>
  );
};
