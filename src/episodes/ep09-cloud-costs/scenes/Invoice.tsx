import { AbsoluteFill, Easing } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress, pulse } from "../../../components/motion";
import {
  dollars,
  GROWTH,
  INITIAL,
  mixCosts,
  RESOURCE_IDS,
  RESOURCES,
  totalOf,
} from "../costs";
import { Note } from "../Note";
import { ResourceIcon } from "../ResourceIcon";

const RISES = { start: 0.35, end: 1.5 };
/** "volverse tan costosa" */
const EMPHASIS = 2.75;

const CARD = { x: 75, y: 350, width: 930, height: 850 };
const ROW = { y: 830, step: 92 };
const BAR = { x: 515, width: 290 };
const INCREASE = Math.round((totalOf(GROWTH) / totalOf(INITIAL) - 1) * 100);

export const Invoice: React.FC = () => {
  const time = useSeconds();
  const rise = progress(
    time,
    RISES.start,
    RISES.end,
    Easing.inOut(Easing.cubic),
  );
  const costs = mixCosts(INITIAL, GROWTH, rise);
  const hit = pulse(time, RISES.end - 0.1, 0.5) + pulse(time, EMPHASIS, 0.6);
  const badge = progress(time, RISES.end, RISES.end + 0.25);
  return (
    <AbsoluteFill>
      <Canvas>
        <rect
          {...CARD}
          rx={36}
          fill={COLORS.surface}
          stroke={rise > 0.5 ? COLORS.brand : COLORS.stable}
          strokeWidth={5 + 7 * hit}
        />
        <text
          x={540}
          y={418}
          textAnchor="middle"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={50}
          fill={COLORS.stable}
        >
          Factura mensual
        </text>
        <text
          transform={`translate(540 676) scale(${1 + 0.22 * rise + 0.05 * hit})`}
          textAnchor="middle"
          fontFamily={FONTS.mono}
          fontWeight={700}
          fontSize={200}
          letterSpacing={-10}
          fill={rise > 0.5 ? COLORS.brand : COLORS.text}
        >
          {dollars(totalOf(costs))}
        </text>
        <g transform={`translate(540 756) scale(${badge})`} opacity={badge}>
          <rect
            x={-150}
            y={-32}
            width={300}
            height={64}
            rx={32}
            fill={COLORS.text}
          />
          <text
            y={16}
            textAnchor="middle"
            fontFamily={FONTS.sans}
            fontWeight={800}
            fontSize={44}
            fill={COLORS.background}
          >
            {`+${INCREASE} %`}
          </text>
        </g>
        {RESOURCE_IDS.map((id, i) => (
          <g key={id} transform={`translate(0 ${ROW.y + i * ROW.step})`}>
            <ResourceIcon id={id} x={142} y={24} scale={0.72} />
            <text
              x={186}
              y={38}
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={37}
              fill={COLORS.text}
            >
              {RESOURCES[id].name}
            </text>
            <rect
              x={BAR.x}
              y={8}
              width={(BAR.width * costs[id]) / GROWTH.compute}
              height={34}
              rx={10}
              fill={RESOURCES[id].color}
            />
            <text
              x={CARD.x + CARD.width - 40}
              y={42}
              textAnchor="end"
              fontFamily={FONTS.mono}
              fontWeight={700}
              fontSize={52}
              fill={COLORS.text}
            >
              {dollars(costs[id])}
            </text>
          </g>
        ))}
        <Note y={1246} opacity={1} quiet fontSize={36}>
          Costos simulados, en USD al mes
        </Note>
      </Canvas>
    </AbsoluteFill>
  );
};
