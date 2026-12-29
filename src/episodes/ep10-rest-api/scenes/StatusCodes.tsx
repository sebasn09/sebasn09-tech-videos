import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge, CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DELETED_ID, EXCHANGES, ORDERS, statusText } from "../api";
import { isError, RequestLine } from "../Http";

const CARD = { x: 75, width: 930, height: 392 } as const;
const IDS = [...ORDERS.map(({ id }) => id), DELETED_ID];

/** "200", "exitosa", "404", "no fue encontrado" */
const RESULTS = [
  {
    exchange: EXCHANGES.list,
    y: 430,
    at: 1.1,
    explainedAt: 2.6,
    text: "Operación exitosa",
    marked: ORDERS.map(({ id }) => id) as readonly number[],
  },
  {
    exchange: EXCHANGES.missing,
    y: 850,
    at: 5.05,
    explainedAt: 7,
    text: `La orden ${DELETED_ID} ya no existe`,
    marked: [DELETED_ID] as readonly number[],
  },
];

/** The same API answers an existing resource and the deleted order. */
export const StatusCodes: React.FC = () => {
  const time = useSeconds();
  return (
    <AbsoluteFill>
      <Canvas>
        {RESULTS.map(({ exchange, y, at, explainedAt, text, marked }, i) => {
          const { method, path, status } = exchange;
          const error = isError(status);
          const listed = progress(time, 0.25 + i * 0.2, 0.55 + i * 0.2);
          const p = progress(time, at, at + 0.35);
          const explained = progress(time, explainedAt, explainedAt + 0.35);
          const color = error ? COLORS.warning : COLORS.text;
          const Badge = error ? AlertBadge : CheckBadge;
          return (
            <g
              key={path}
              transform={`translate(${CARD.x} ${y})`}
              opacity={listed}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={30}
                fill={COLORS.surface}
                stroke={p > 0.5 ? color : COLORS.line}
                strokeWidth={5}
              />
              <RequestLine x={32} y={58} method={method} path={path} />
              {i === 0 ? (
                <text
                  x={CARD.width - 32}
                  y={70}
                  textAnchor="end"
                  fontFamily={FONTS.sans}
                  fontWeight={500}
                  fontSize={34}
                  fill={COLORS.stable}
                >
                  Respuestas de ejemplo
                </text>
              ) : null}
              <text
                x={32}
                y={224}
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={124}
                fill={color}
                opacity={p}
              >
                {status}
              </text>
              <text
                x={286}
                y={220}
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={64}
                fill={color}
                opacity={p}
              >
                {statusText(status)}
              </text>
              <Badge x={CARD.width - 70} y={184} progress={p} />
              <g opacity={explained}>
                <text
                  x={34}
                  y={292}
                  fontFamily={FONTS.sans}
                  fontWeight={700}
                  fontSize={42}
                  fill={COLORS.text}
                >
                  {text}
                </text>
                {IDS.map((id, n) => {
                  const on = marked.includes(id);
                  const missing = id === DELETED_ID;
                  if (missing && !on) {
                    return null;
                  }
                  return (
                    <g
                      key={id}
                      transform={`translate(${34 + n * 170} 316)`}
                      opacity={on ? 1 : 0.4}
                    >
                      <rect
                        width={150}
                        height={56}
                        rx={14}
                        fill={COLORS.background}
                        stroke={missing ? COLORS.warning : COLORS.stable}
                        strokeWidth={3}
                        strokeDasharray={missing ? "10 9" : undefined}
                      />
                      <text
                        x={75}
                        y={41}
                        textAnchor="middle"
                        fontFamily={FONTS.mono}
                        fontWeight={700}
                        fontSize={36}
                        fill={missing ? COLORS.warning : COLORS.text}
                      >
                        {id}
                      </text>
                    </g>
                  );
                })}
              </g>
            </g>
          );
        })}
      </Canvas>
      <SceneTitle fontSize={92}>Códigos de estado</SceneTitle>
    </AbsoluteFill>
  );
};
