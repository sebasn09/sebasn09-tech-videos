import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Bubble, DocumentIcon, ModelIcon } from "../Figures";
import { Note } from "../Note";
import { DEVICE, QUESTION } from "../rag";
import { Box, Text } from "../Text";

/** "documentos", "nunca utilizó" */
const AT = { answer: 0.7, manual: 2.1, never: 4.4 };
const CARD = { y: 850, width: 380, height: 300 } as const;

/** The assistant does not have the manual that answers the question. */
export const Hook: React.FC = () => {
  const time = useSeconds();
  const answer = progress(time, AT.answer, AT.answer + 0.35);
  const manual = progress(time, AT.manual, AT.manual + 0.35);
  const never = progress(time, AT.never, AT.never + 0.35);
  return (
    <AbsoluteFill>
      <Canvas>
        <Bubble y={446} from="user" lines={QUESTION} width={560} size={48} />
        <Bubble
          y={636}
          from="assistant"
          lines={["No tengo información", "sobre ese dispositivo."]}
          width={620}
          size={48}
          color={COLORS.warning}
          opacity={answer}
        />
        <AlertBadge x={756} y={722} progress={answer} />
        <g transform={`translate(75 ${CARD.y})`} opacity={manual}>
          <Box width={CARD.width} height={CARD.height} />
          <DocumentIcon x={190} y={92} />
          <Text x={190} y={204} size={44} weight={800} anchor="middle">
            Manual interno
          </Text>
          <Text
            x={190}
            y={256}
            size={38}
            weight={500}
            color={COLORS.stable}
            anchor="middle"
          >
            {DEVICE}
          </Text>
        </g>
        <g transform={`translate(625 ${CARD.y})`} opacity={manual}>
          <Box width={CARD.width} height={CARD.height} />
          <ModelIcon x={190} y={92} scale={1.1} />
          <Text x={190} y={204} size={44} weight={800} anchor="middle">
            Modelo de IA
          </Text>
          <Text
            x={190}
            y={256}
            size={38}
            weight={500}
            color={COLORS.stable}
            anchor="middle"
          >
            Ya entrenado
          </Text>
        </g>
        <g opacity={never} stroke={COLORS.warning} strokeLinecap="round">
          <path
            d={`M 471 ${CARD.y + 150} H 609`}
            strokeWidth={6}
            strokeDasharray="4 16"
          />
          <path
            d={`M 516 ${CARD.y + 126} l 48 48 m 0 -48 l -48 48`}
            strokeWidth={10}
          />
        </g>
        <Note y={1218} fontSize={42} opacity={never}>
          El manual no estuvo en su entrenamiento
        </Note>
      </Canvas>
      <SceneTitle delay={-1} fontSize={92}>
        ¿Y si la IA no lo sabe?
      </SceneTitle>
    </AbsoluteFill>
  );
};
