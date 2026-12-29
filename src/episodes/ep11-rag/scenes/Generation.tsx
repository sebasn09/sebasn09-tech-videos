import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DownArrow, ModelIcon, PhaseLabel } from "../Figures";
import { ANSWER, QUESTION_TEXT, RETRIEVED, shortSourceOf } from "../rag";
import { Box, Text } from "../Text";

/** "esa información", "la inteligencia artificial", "genera" */
const AT = { context: 0.2, model: 1.4, answer: 2 };

/** Question and retrieved text go into the model, which writes the answer. */
export const Generation: React.FC = () => {
  const time = useSeconds();
  const model = progress(time, AT.model, AT.model + 0.3);
  const answer = progress(time, AT.answer, AT.answer + 0.35);
  return (
    <AbsoluteFill>
      <Canvas>
        <PhaseLabel phase={2} opacity={progress(time, 0.1, 0.3)} />
        <g opacity={progress(time, AT.context, AT.context + 0.3)}>
          <Box x={75} y={510} width={930} height={292} color={COLORS.brand} />
          <Text x={105} y={556} size={34} weight={500} color={COLORS.stable}>
            Contexto del LLM: pregunta y texto
          </Text>
          <Text x={105} y={608} size={40} weight={800}>
            {QUESTION_TEXT}
          </Text>
          {RETRIEVED.map((chunk, i) => (
            <g
              key={chunk.text}
              opacity={progress(time, 0.45 + i * 0.2, 0.75 + i * 0.2)}
            >
              <Text x={105} y={664 + i * 50} size={36} weight={500}>
                {`[${i + 1}] ${chunk.text}`}
              </Text>
            </g>
          ))}
        </g>
        <DownArrow x={540} y={810} length={32} progress={model} />
        <g opacity={0.4 + 0.6 * model}>
          <Box
            x={290}
            y={852}
            width={500}
            height={96}
            color={model > 0.5 ? COLORS.brand : COLORS.stable}
          />
          <ModelIcon x={372} y={900} scale={0.75} />
          <Text x={456} y={915} size={42} weight={800}>
            Modelo (LLM)
          </Text>
        </g>
        <DownArrow x={540} y={956} length={32} progress={answer} />
        <g opacity={answer}>
          <Box x={75} y={998} width={930} height={250} />
          {ANSWER.map(({ text, source }, i) => (
            <g
              key={text}
              opacity={progress(
                time,
                AT.answer + 0.2 + i * 0.35,
                AT.answer + 0.5 + i * 0.35,
              )}
            >
              <Text x={105} y={1052 + i * 52} size={42}>
                {`${i + 1}. ${text}`}
              </Text>
              <Text
                x={975}
                y={1051 + i * 52}
                size={32}
                weight={500}
                color={COLORS.stable}
                anchor="end"
              >
                {`[${source}] ${shortSourceOf(RETRIEVED[source - 1])}`}
              </Text>
            </g>
          ))}
          <Text
            x={540}
            y={1222}
            size={32}
            weight={500}
            color={COLORS.stable}
            anchor="middle"
            opacity={progress(time, 3.2, 3.5)}
          >
            Ejemplo: esta aplicación agrega las fuentes
          </Text>
        </g>
      </Canvas>
      <SceneTitle>Generación</SceneTitle>
    </AbsoluteFill>
  );
};
