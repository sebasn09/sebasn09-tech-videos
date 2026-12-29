import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { COLLECTION, type Method } from "../api";
import { MethodPill } from "../Http";
import { Note } from "../Note";

/** "interfaces", "recursos", "operaciones" */
const AT = { uniform: 1.7, resources: 4.9, methods: 5.6, limits: 6.7 };

const RESOURCES: readonly {
  url: string;
  name: string;
  operations: readonly { method: Method; does: string }[];
}[] = [
  {
    url: COLLECTION,
    name: "Todas las órdenes",
    operations: [
      { method: "GET", does: "consultar" },
      { method: "POST", does: "crear" },
    ],
  },
  {
    url: `${COLLECTION}/{id}`,
    name: "Una orden",
    operations: [
      { method: "GET", does: "consultar" },
      { method: "PUT", does: "reemplazar" },
      { method: "DELETE", does: "eliminar" },
    ],
  },
];
const CARD = { x: 75, y: 594, width: 930, height: 270, step: 290 } as const;
const PILL_WIDTH = 210;

/** Resources with their own URL, and the same operations for all of them. */
export const Design: React.FC = () => {
  const time = useSeconds();
  const uniform = progress(time, AT.uniform, AT.uniform + 0.35);
  const named = progress(time, AT.resources, AT.resources + 0.3);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={uniform}>
          <rect
            x={75}
            y={434}
            width={930}
            height={136}
            rx={28}
            fill={COLORS.surface}
            stroke={COLORS.brand}
            strokeWidth={5}
          />
          <text
            x={540}
            y={496}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={800}
            fontSize={50}
            fill={COLORS.text}
          >
            Interfaz uniforme
          </text>
          <text
            x={540}
            y={546}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={500}
            fontSize={36}
            fill={COLORS.stable}
          >
            Las mismas reglas para cada recurso
          </text>
        </g>
        {RESOURCES.map(({ url, name, operations }, i) => (
          <g
            key={url}
            transform={`translate(${CARD.x} ${CARD.y + i * CARD.step})`}
            opacity={progress(time, 0.4 + i * 0.25, 0.7 + i * 0.25)}
          >
            <rect
              width={CARD.width}
              height={CARD.height}
              rx={28}
              fill={COLORS.surface}
              stroke={named > 0.5 ? COLORS.stable : COLORS.line}
              strokeWidth={5}
            />
            <text
              x={32}
              y={74}
              fontFamily={FONTS.mono}
              fontWeight={700}
              fontSize={52}
              fill={COLORS.text}
            >
              {url}
            </text>
            <text
              x={CARD.width - 32}
              y={72}
              textAnchor="end"
              fontFamily={FONTS.sans}
              fontWeight={500}
              fontSize={38}
              fill={COLORS.stable}
              opacity={named}
            >
              {name}
            </text>
            <path
              d={`M 32 106 H ${CARD.width - 32}`}
              stroke={COLORS.line}
              strokeWidth={3}
            />
            {operations.map(({ method, does }, n) => (
              <g
                key={method}
                transform={`translate(${32 + n * 292} 164)`}
                opacity={
                  0.45 +
                  0.55 *
                    progress(
                      time,
                      AT.methods + n * 0.2,
                      AT.methods + 0.3 + n * 0.2,
                    )
                }
              >
                <MethodPill method={method} width={PILL_WIDTH} size={46} />
                <text
                  x={PILL_WIDTH / 2}
                  y={82}
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontWeight={600}
                  fontSize={40}
                  fill={COLORS.text}
                >
                  {does}
                </text>
              </g>
            ))}
          </g>
        ))}
        <Note
          y={1218}
          fontSize={38}
          opacity={progress(time, AT.limits, AT.limits + 0.3)}
        >
          Usar HTTP y JSON no basta para ser REST
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Recursos y métodos</SceneTitle>
    </AbsoluteFill>
  );
};
