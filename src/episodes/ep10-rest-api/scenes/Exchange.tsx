import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { EXCHANGES } from "../api";
import { ApiServer } from "../ApiServer";
import { JsonText, MethodPill, StatusLine } from "../Http";
import { Note } from "../Note";

const { method, path, requestBody, status, responseBody } = EXCHANGES.create;

/** "procesa", "devuelve una respuesta", "formato JSON", "código de estado" */
const AT = {
  parts: 0.4,
  process: 1.1,
  response: 2.75,
  json: 5.6,
  optional: 6.3,
  status: 7.6,
};

const CARD = { x: 75, width: 930, height: 300 } as const;
const REQUEST_Y = 432;
const SERVER_Y = 750;
const RESPONSE_Y = 872;
/** Column where the values start. */
const VALUE = 236;

const Label: React.FC<{ y: number; children: string }> = ({ y, children }) => (
  <text
    x={30}
    y={y}
    fontFamily={FONTS.sans}
    fontWeight={500}
    fontSize={36}
    fill={COLORS.stable}
  >
    {children}
  </text>
);

const Card: React.FC<{
  y: number;
  color: string;
  children: React.ReactNode;
}> = ({ y, color, children }) => (
  <g transform={`translate(${CARD.x} ${y})`}>
    <rect
      width={CARD.width}
      height={CARD.height}
      rx={24}
      fill={COLORS.surface}
      stroke={color}
      strokeWidth={5}
    />
    {children}
  </g>
);

/** The parts of the exchange that created order 104, one by one. */
export const Exchange: React.FC = () => {
  const time = useSeconds();
  const part = (i: number) =>
    progress(time, AT.parts + i * 0.3, AT.parts + 0.3 + i * 0.3);
  const response = progress(time, AT.response, AT.response + 0.4);
  const busy =
    progress(time, AT.process, AT.process + 0.3) *
    (1 - progress(time, AT.response, AT.response + 0.4));
  const json = progress(time, AT.json, AT.json + 0.3);
  const code = progress(time, AT.status, AT.status + 0.3);
  return (
    <AbsoluteFill>
      <Canvas>
        <Card y={REQUEST_Y} color={COLORS.brand}>
          <g opacity={part(0)}>
            <Label y={66}>Método</Label>
            <MethodPill x={VALUE} y={53} method={method} size={40} />
          </g>
          <g opacity={part(1)}>
            <text
              x={CARD.width - 280}
              y={66}
              textAnchor="end"
              fontFamily={FONTS.sans}
              fontWeight={500}
              fontSize={36}
              fill={COLORS.stable}
            >
              URL
            </text>
            <text
              x={CARD.width - 254}
              y={67}
              fontFamily={FONTS.mono}
              fontWeight={700}
              fontSize={42}
              fill={COLORS.text}
            >
              {path}
            </text>
          </g>
          <g opacity={part(2)}>
            <path
              d={`M 30 100 H ${CARD.width - 30}`}
              stroke={COLORS.line}
              strokeWidth={3}
            />
            <Label y={146}>Cuerpo (opcional)</Label>
            <JsonText
              x={30}
              y={194}
              lines={requestBody}
              size={37}
              lineHeight={43}
            />
          </g>
        </Card>
        <ApiServer
          y={SERVER_Y}
          time={time}
          busy={busy}
          detail={
            time < AT.process
              ? "Recibe"
              : time < AT.response
                ? "Procesa la solicitud"
                : "Responde"
          }
        />
        <g opacity={part(2) * (0.4 + 0.6 * response)}>
          <Card y={RESPONSE_Y} color={COLORS.stable}>
            <rect
              x={12}
              y={12}
              width={CARD.width - 24}
              height={78}
              rx={16}
              fill={COLORS.brand}
              fillOpacity={0.2}
              stroke={COLORS.brand}
              strokeWidth={4}
              opacity={code}
            />
            <Label y={66}>Código de estado</Label>
            <path
              d={`M 30 100 H ${CARD.width - 30}`}
              stroke={COLORS.line}
              strokeWidth={3}
            />
            <Label y={146}>Cuerpo en formato JSON</Label>
            <g opacity={response}>
              <StatusLine x={390} y={52} code={status} />
              <JsonText
                x={30}
                y={194}
                lines={responseBody}
                size={37}
                lineHeight={43}
              />
            </g>
            <rect
              x={12}
              y={110}
              width={CARD.width - 24}
              height={178}
              rx={16}
              fill="none"
              stroke={COLORS.brand}
              strokeWidth={4}
              opacity={json * (1 - code)}
            />
          </Card>
        </g>
        <Note
          y={1232}
          fontSize={42}
          opacity={progress(time, AT.optional, AT.optional + 0.3)}
        >
          JSON es común, pero no obligatorio
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Solicitud y respuesta</SceneTitle>
    </AbsoluteFill>
  );
};
