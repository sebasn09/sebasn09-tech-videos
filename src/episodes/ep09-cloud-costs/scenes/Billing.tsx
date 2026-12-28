import { AbsoluteFill, interpolateColors } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { BillPanel } from "../BillPanel";
import {
  dollars,
  INITIAL,
  RESOURCE_IDS,
  RESOURCES,
  type Costs,
} from "../costs";
import { Note } from "../Note";
import { ResourceIcon } from "../ResourceIcon";

/** "contratados", "o consumidos" */
const GROUPS = [
  {
    billing: "provisioned",
    title: "Capacidad contratada",
    text: "Se paga aunque no se use",
    at: 0.4,
    named: 3.6,
  },
  {
    billing: "usage",
    title: "Consumo",
    text: "Se paga según el uso del mes",
    at: 0.75,
    named: 4.45,
  },
] as const;
const CARD = { x: 75, y: 440, width: 930, height: 290, step: 306 };
/** Each group enters the invoice: "pagamos según los recursos". */
const ADDED = [1.7, 2.4];

export const Billing: React.FC = () => {
  const time = useSeconds();
  const costs = Object.fromEntries(
    RESOURCE_IDS.map((id) => {
      const group = GROUPS.findIndex(
        ({ billing }) => billing === RESOURCES[id].billing,
      );
      return [
        id,
        INITIAL[id] * progress(time, ADDED[group], ADDED[group] + 0.6),
      ];
    }),
  ) as Costs;
  return (
    <AbsoluteFill>
      <Canvas>
        {GROUPS.map(({ billing, title, text, at, named }, i) => {
          const shown = progress(time, at, at + 0.35);
          const focus = progress(time, named, named + 0.25);
          return (
            <g
              key={billing}
              transform={`translate(${CARD.x} ${CARD.y + i * CARD.step + 30 * (1 - shown)})`}
              opacity={shown}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={28}
                fill={COLORS.surface}
                stroke={interpolateColors(
                  focus,
                  [0, 1],
                  [COLORS.line, COLORS.brand],
                )}
                strokeWidth={4 + 2 * focus}
              />
              <text
                x={34}
                y={62}
                fontFamily={FONTS.sans}
                fontWeight={800}
                fontSize={48}
                fill={COLORS.text}
              >
                {title}
              </text>
              <text
                x={34}
                y={108}
                fontFamily={FONTS.sans}
                fontWeight={500}
                fontSize={36}
                fill={COLORS.stable}
              >
                {text}
              </text>
              {RESOURCE_IDS.filter(
                (id) => RESOURCES[id].billing === billing,
              ).map((id, row) => (
                <g key={id} transform={`translate(0 ${166 + row * 78})`}>
                  <rect
                    x={34}
                    y={-22}
                    width={12}
                    height={56}
                    rx={6}
                    fill={RESOURCES[id].color}
                  />
                  <ResourceIcon id={id} x={96} y={6} scale={0.75} />
                  <text
                    x={150}
                    y={21}
                    fontFamily={FONTS.sans}
                    fontWeight={700}
                    fontSize={42}
                    fill={COLORS.text}
                  >
                    {RESOURCES[id].name}
                  </text>
                  <text
                    x={CARD.width - 34}
                    y={23}
                    textAnchor="end"
                    fontFamily={FONTS.mono}
                    fontWeight={700}
                    fontSize={50}
                    fill={COLORS.text}
                  >
                    {dollars(INITIAL[id])}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
        <g opacity={progress(time, 1.1, 1.4)}>
          <BillPanel y={1056} costs={costs} detail="Suma de los recursos" />
        </g>
        <Note y={1262} opacity={progress(time, 1.1, 1.4)} quiet fontSize={34}>
          Ejemplo simulado: cada servicio cobra distinto
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Cómo se paga</SceneTitle>
    </AbsoluteFill>
  );
};
