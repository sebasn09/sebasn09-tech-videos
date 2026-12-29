import { AbsoluteFill, Interactive } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge, CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { RETRIEVED, shortSourceOf } from "../rag";
import { Box, Text } from "../Text";

/** "no garantiza", "puede ayudar"; then the logo grows. */
const AT = { wrong: 1.1, unknown: 2.9 };
const LEAVES = 5.05;
const NAME = 6.1;

const Label: React.FC<{ y: number; children: string }> = ({ y, children }) => (
  <Text x={34} y={y} size={34} weight={500} color={COLORS.stable}>
    {children}
  </Text>
);

/** RAG can fail with good evidence, and should admit when it has none. */
export const Closing: React.FC = () => {
  const time = useSeconds();
  const wrong = progress(time, AT.wrong, AT.wrong + 0.35);
  const unknown = progress(time, AT.unknown, AT.unknown + 0.35);
  const honest = progress(time, AT.unknown + 0.6, AT.unknown + 0.95);
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{ opacity: 1 - progress(time, LEAVES, LEAVES + 0.25) }}
      >
        <Canvas>
          <g transform="translate(75 440)" opacity={progress(time, 0.2, 0.5)}>
            <Box
              width={930}
              height={370}
              color={wrong > 0.5 ? COLORS.warning : COLORS.stable}
            />
            <Label y={56}>Texto recuperado</Label>
            <Text x={34} y={108} size={42}>
              {RETRIEVED[0].text}
            </Text>
            <Text
              x={896}
              y={56}
              size={32}
              weight={500}
              color={COLORS.stable}
              anchor="end"
            >
              {shortSourceOf(RETRIEVED[0])}
            </Text>
            <path d="M 34 140 H 896" stroke={COLORS.line} strokeWidth={3} />
            <g opacity={wrong}>
              <Label y={192}>Respuesta</Label>
              <Text x={34} y={246} size={42}>
                Pulsa el botón durante 15 segundos
              </Text>
              <AlertBadge x={866} y={232} progress={wrong} />
              <Text x={34} y={326} size={42} color={COLORS.warning}>
                Buen contexto, respuesta incorrecta
              </Text>
            </g>
          </g>
          <g transform="translate(75 840)" opacity={unknown}>
            <Box width={930} height={370} />
            <Label y={56}>Otra pregunta</Label>
            <Text x={34} y={108} size={42}>
              ¿Cuánto cuesta la garantía?
            </Text>
            <path d="M 34 140 H 896" stroke={COLORS.line} strokeWidth={3} />
            <g opacity={honest}>
              <Label y={192}>Sin evidencia suficiente</Label>
              <Text x={34} y={246} size={42}>
                No encontré esa información.
              </Text>
              <Text x={34} y={304} size={42}>
                Consulta con soporte.
              </Text>
              <CheckBadge x={866} y={272} progress={honest} />
            </g>
          </g>
        </Canvas>
        <SceneTitle>No es infalible</SceneTitle>
      </AbsoluteFill>
      <Canvas opacity={progress(time, NAME, NAME + 0.3)}>
        <Box x={75} y={980} width={930} height={190} color={COLORS.brand} />
        <Text x={540} y={1060} size={50} weight={800} anchor="middle">
          Respuestas con fundamento
        </Text>
        <Text
          x={540}
          y={1124}
          size={42}
          weight={500}
          color={COLORS.stable}
          anchor="middle"
        >
          Revisa siempre las fuentes
        </Text>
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
