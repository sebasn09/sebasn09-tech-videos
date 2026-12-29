import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DocumentIcon } from "../Figures";
import { Note } from "../Note";
import { ANSWER, DEVICE } from "../rag";
import { Box, Text } from "../Text";

type FigureProps = { readonly p: number };

/** An employee asks and gets an answer from an internal policy. */
const Chat: React.FC<FigureProps> = ({ p }) => (
  <g>
    <Box
      x={98}
      y={0}
      width={390}
      height={70}
      color={COLORS.brand}
      fill={COLORS.brand}
    />
    <Text x={293} y={46} size={32} anchor="middle">
      ¿Días de vacaciones?
    </Text>
    <g opacity={p}>
      <Box y={88} width={380} height={92} fill={COLORS.background} />
      <Text x={24} y={126} size={32}>
        15 días al año
      </Text>
      <Text x={24} y={164} size={30} weight={500} color={COLORS.stable}>
        Política interna, p. 8
      </Text>
    </g>
  </g>
);

/** The case of the episode, solved step by step. */
const Support: React.FC<FigureProps> = ({ p }) => (
  <g>
    <Box width={488} height={180} fill={COLORS.background} />
    <Text x={24} y={46} size={32} weight={800}>
      {`${DEVICE}: sin Wi-Fi`}
    </Text>
    {ANSWER.slice(0, 2).map(({ text }, i) => (
      <g key={text} transform={`translate(24 ${88 + i * 54})`}>
        <circle
          cx={18}
          cy={0}
          r={17}
          fill="none"
          stroke={COLORS.muted}
          strokeWidth={3}
        />
        <g transform="translate(18 0) scale(0.6)">
          <CheckBadge
            x={0}
            y={0}
            progress={progress(p, i * 0.4, 0.6 + i * 0.4)}
          />
        </g>
        <Text x={48} y={10} size={30} weight={500}>
          {text}
        </Text>
      </g>
    ))}
  </g>
);

/** A search box and the documents that it finds. */
const Search: React.FC<FigureProps> = ({ p }) => (
  <g>
    <rect
      width={488}
      height={66}
      rx={33}
      fill={COLORS.background}
      stroke={COLORS.stable}
      strokeWidth={4}
    />
    <g fill="none" stroke={COLORS.stable} strokeWidth={5} strokeLinecap="round">
      <circle cx={38} cy={30} r={13} />
      <path d="M 48 40 L 58 50" />
    </g>
    <Text x={78} y={45} size={33}>
      contratos 2025
    </Text>
    {[0, 1, 2, 3].map((i) => {
      const hit = i === 1 || i === 2;
      return (
        <g key={i} opacity={hit ? 1 : 1 - 0.65 * p}>
          <DocumentIcon
            x={68 + i * 117}
            y={132}
            scale={0.78}
            color={hit && p > 0.5 ? COLORS.brand : COLORS.stable}
          />
        </g>
      );
    })}
  </g>
);

/** Each one lights up when the voice names it. */
const APPLICATIONS = [
  { lines: ["Asistente", "empresarial"], at: 1.7, Figure: Chat },
  { lines: ["Soporte", "técnico"], at: 3.5, Figure: Support },
  { lines: ["Búsqueda", "documental"], at: 4.9, Figure: Search },
];
const CARD = { y: 440, height: 236, step: 254 } as const;

export const Applications: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        {APPLICATIONS.map(({ lines, at, Figure }, i) => {
          const on = progress(time, at, at + 0.35);
          return (
            <g
              key={lines[1]}
              transform={`translate(75 ${CARD.y + i * CARD.step})`}
              opacity={
                progress(time, 0.2 + i * 0.12, 0.5 + i * 0.12) *
                (0.45 + 0.55 * on)
              }
            >
              <Box
                width={930}
                height={CARD.height}
                color={on > 0.5 ? COLORS.brand : COLORS.line}
              />
              {lines.map((line, n) => (
                <Text key={line} x={36} y={108 + n * 62} size={50} weight={800}>
                  {line}
                </Text>
              ))}
              <g transform="translate(414 28)">
                <Figure p={progress(time, at + 0.3, at + 0.9)} />
              </g>
            </g>
          );
        })}
        <Note y={1240} quiet fontSize={34} opacity={progress(time, 0.6, 0.9)}>
          Ejemplos y datos simulados
        </Note>
      </Canvas>
      <SceneTitle>Aplicaciones</SceneTitle>
    </AbsoluteFill>
  );
};
