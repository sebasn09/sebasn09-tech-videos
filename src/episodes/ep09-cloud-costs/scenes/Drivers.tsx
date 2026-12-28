import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { StackedBar } from "../../../components/StackedBar";
import {
  CPU,
  dollars,
  GROWTH,
  OPTIMIZED,
  RESOURCE_IDS,
  totalOf,
  type ResourceId,
} from "../costs";
import { CpuBars, IdleLine, Transfers } from "../Figures";
import { Note } from "../Note";
import { ResourceIcon } from "../ResourceIcon";

/** "no todos los gastos provienen de los usuarios" */
const SPLIT = 1.3;
/** The causes wait in the list until they are named. */
const LISTED = 1.8;
const TOP = { x: 75, y: 440, width: 930, height: 186 };
const CARD = { x: 75, y: 648, width: 930, height: 172, step: 188 };

/** What each resource costs beyond the optimized architecture. */
const excess = (id: ResourceId) => GROWTH[id] - OPTIMIZED[id];
const EXCESS = RESOURCE_IDS.reduce((sum, id) => sum + excess(id), 0);

const text = {
  fontFamily: FONTS.sans,
  fontWeight: 500,
  fontSize: 35,
  fill: COLORS.stable,
} as const;

export const Drivers: React.FC = () => {
  const time = useSeconds();
  const split = progress(time, SPLIT, SPLIT + 0.4);
  /** "servidores sobredimensionados", "recursos olvidados", "transferencias" */
  const cards = [
    {
      id: "compute",
      at: 3.9,
      title: "Servidores grandes",
      detail: `CPU promedio: ${CPU.oversized} %`,
      Figure: CpuBars,
    },
    {
      id: "storage",
      at: 6.0,
      title: "Copias olvidadas",
      detail: "90 días sin lecturas",
      Figure: IdleLine,
    },
    {
      id: "network",
      at: 7.35,
      title: "Datos repetidos",
      detail: `${dollars(excess("network"))} de ${dollars(GROWTH.network)} en red`,
      Figure: Transfers,
    },
  ] as const;
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          <rect
            {...TOP}
            rx={26}
            fill={COLORS.surface}
            stroke={COLORS.stable}
            strokeWidth={4}
          />
          <text
            {...text}
            x={109}
            y={500}
            fontWeight={800}
            fontSize={42}
            fill={COLORS.text}
          >
            {`Factura mensual: ${dollars(totalOf(GROWTH))}`}
          </text>
          <StackedBar
            x={109}
            y={524}
            width={862}
            height={40}
            max={totalOf(GROWTH)}
            parts={[
              {
                id: "needed",
                value: totalOf(GROWTH) - EXCESS,
                color: COLORS.stable,
              },
              {
                id: "excess",
                value: EXCESS,
                color: split > 0.5 ? COLORS.brand : COLORS.stable,
              },
            ]}
          />
          <g opacity={split}>
            <text {...text} x={109} y={606}>
              {`Atender usuarios: ${dollars(totalOf(OPTIMIZED))}`}
            </text>
            <text
              {...text}
              x={971}
              y={606}
              textAnchor="end"
              fontWeight={700}
              fill={COLORS.text}
            >
              {`Por revisar: ${dollars(EXCESS)}`}
            </text>
          </g>
        </g>
        {cards.map(({ id, at, title, detail, Figure }, i) => {
          const listed = progress(
            time,
            LISTED + i * 0.12,
            LISTED + 0.3 + i * 0.12,
          );
          const shown = progress(time, at, at + 0.35);
          return (
            <g
              key={id}
              transform={`translate(${CARD.x} ${CARD.y + i * CARD.step})`}
              opacity={listed * (0.4 + 0.6 * shown)}
            >
              <rect
                width={CARD.width}
                height={CARD.height}
                rx={26}
                fill={COLORS.surface}
                stroke={shown > 0.5 ? COLORS.brand : COLORS.line}
                strokeWidth={4}
              />
              <ResourceIcon id={id} x={76} y={86} scale={1.1} />
              <text
                {...text}
                x={144}
                y={78}
                fontWeight={800}
                fontSize={43}
                fill={COLORS.text}
              >
                {title}
              </text>
              <text {...text} x={144} y={128} fontSize={37}>
                {detail}
              </text>
              <g transform="translate(596 32)">
                <Figure fill={progress(time, at + 0.3, at + 0.9)} />
              </g>
              <text
                x={CARD.width - 34}
                y={106}
                textAnchor="end"
                fontFamily={FONTS.mono}
                fontWeight={700}
                fontSize={60}
                fill={COLORS.text}
                opacity={shown}
              >
                {dollars(excess(id))}
              </text>
            </g>
          );
        })}
        <Note y={1246} opacity={progress(time, 0.6, 0.9)} quiet fontSize={35}>
          Datos simulados · No toda la red sobra
        </Note>
      </Canvas>
      <SceneTitle fontSize={92}>Costos evitables</SceneTitle>
    </AbsoluteFill>
  );
};
