import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge, CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { mix, progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { dollars, GROWTH, INITIAL, OPTIMIZED, totalOf } from "../costs";
import { Note } from "../Note";

/** "sino encontrar un equilibrio" */
const BALANCED = 4.85;
/** The cheapest option is measured first: "la más barata". */
const CHEAPEST = 1.0;

/** The same growing traffic on two of the architectures of the episode. */
const OPTIONS = [
  { title: "Más barata", costs: INITIAL, servers: "1 servidor" },
  { title: "Equilibrada", costs: OPTIMIZED, servers: "2 o más" },
];
/** Illustrative scores, 0-1. `required` is what the service needs. */
const METERS = [
  { name: "Rendimiento", values: [0.36, 0.8], required: 0.62, at: 6.6 },
  { name: "Disponibilidad", values: [0.28, 0.84], required: 0.7, at: 7.6 },
];
const COST_AT = 8.75;

const TAB = { y: 440, width: 455, height: 132, step: 475 };
const CARD = { x: 75, y: 596, width: 930, height: 172, step: 188 };
const BAR = { x: 34, y: 98, width: 760, height: 44 };

const title = {
  fontFamily: FONTS.sans,
  fontWeight: 800,
  fontSize: 44,
  fill: COLORS.text,
} as const;

export const Balance: React.FC = () => {
  const time = useSeconds();
  const first = progress(time, CHEAPEST, CHEAPEST + 0.6);
  const balanced = progress(time, BALANCED, BALANCED + 0.6);
  const cost = mix(totalOf(INITIAL), totalOf(OPTIMIZED), balanced);
  const failing =
    progress(time, 2.3, 2.6) * (1 - progress(time, BALANCED, BALANCED + 0.2));
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          {OPTIONS.map(({ title: name, costs, servers }, i) => {
            const selected = i === 0 ? 1 - balanced : balanced;
            return (
              <g
                key={name}
                transform={`translate(${75 + i * TAB.step} ${TAB.y})`}
              >
                <rect
                  width={TAB.width}
                  height={TAB.height}
                  rx={24}
                  fill={COLORS.surface}
                  stroke={COLORS.line}
                  strokeWidth={4}
                />
                <rect
                  width={TAB.width}
                  height={TAB.height}
                  rx={24}
                  fill={COLORS.brand}
                  opacity={selected}
                />
                <text {...title} x={TAB.width / 2} y={56} textAnchor="middle">
                  {name}
                </text>
                <text
                  x={TAB.width / 2}
                  y={110}
                  textAnchor="middle"
                  fontFamily={FONTS.mono}
                  fontWeight={700}
                  fontSize={40}
                  fill={COLORS.text}
                >
                  {`${dollars(totalOf(costs))} · ${servers}`}
                </text>
              </g>
            );
          })}
        </g>
        {METERS.map(({ name, values, required, at }, i) => {
          const value = mix(values[0] * first, values[1], balanced);
          return (
            <g
              key={name}
              transform={`translate(${CARD.x} ${CARD.y + i * CARD.step})`}
              opacity={progress(time, 0.4 + i * 0.15, 0.7 + i * 0.15)}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={26}
                fill={COLORS.surface}
                stroke={COLORS.line}
                strokeWidth={4}
              />
              <text {...title} x={34} y={62}>
                {name}
              </text>
              <rect {...BAR} rx={12} fill={COLORS.line} />
              <rect
                {...BAR}
                width={BAR.width * value}
                rx={12}
                fill={value < required ? COLORS.warning : COLORS.text}
              />
              <path
                d={`M ${BAR.x + BAR.width * required} ${BAR.y - 14} V ${BAR.y + BAR.height + 14}`}
                stroke={COLORS.brand}
                strokeWidth={8}
                strokeLinecap="round"
              />
              <text
                x={BAR.x + BAR.width * required}
                y={BAR.y - 26}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={32}
                fill={COLORS.stable}
              >
                Requisito
              </text>
              <AlertBadge x={862} y={106} progress={failing} />
              <CheckBadge
                x={862}
                y={106}
                progress={progress(time, at, at + 0.4)}
              />
            </g>
          );
        })}
        <g
          transform={`translate(${CARD.x} ${CARD.y + 2 * CARD.step})`}
          opacity={progress(time, 0.7, 1)}
        >
          <rect
            width={CARD.width}
            height={CARD.height}
            rx={26}
            fill={COLORS.surface}
            stroke={COLORS.line}
            strokeWidth={4}
          />
          <text {...title} x={34} y={62}>
            Costo mensual
          </text>
          <rect {...BAR} rx={12} fill={COLORS.line} />
          <rect
            {...BAR}
            width={(BAR.width * cost) / totalOf(GROWTH)}
            rx={12}
            fill={COLORS.stable}
          />
          <text
            x={BAR.x + BAR.width}
            y={66}
            textAnchor="end"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={54}
            fill={COLORS.text}
          >
            {dollars(cost)}
          </text>
          <CheckBadge
            x={862}
            y={106}
            progress={progress(time, COST_AT, COST_AT + 0.4)}
          />
        </g>
        <Note y={1200} opacity={progress(time, 2.3, 2.6)} fontSize={38}>
          {balanced > 0.5
            ? "Valida cada ahorro con los requisitos"
            : "Más barata no significa mejor"}
        </Note>
        <Note y={1256} opacity={progress(time, 0.6, 0.9)} quiet fontSize={34}>
          Valores simulados, misma carga
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Equilibrio</SceneTitle>
    </AbsoluteFill>
  );
};
