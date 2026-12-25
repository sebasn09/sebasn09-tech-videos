import { AbsoluteFill, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { TraceWaterfall } from "../../../components/TraceWaterfall";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Note } from "../Note";
import { SERVICE, ServiceChain, serviceX } from "../ServiceChain";
import { SPANS, TRACE_MS } from "../telemetry";
import { TRACE_TAG, TraceTag } from "../TraceTag";

/** "seguir el recorrido" */
const REQUEST = 1.7;
const HOP = 0.4;
/** "de una solicitud a través de diferentes servicios" */
const WATERFALL = { start: 2.9, end: 5.1 };

const CHAIN_Y = 452;
const PANEL = { x: 75, y: 640, width: 930, height: 520 };

export const Traces: React.FC = () => {
  const time = useSeconds();
  const { fps } = useVideoConfig();
  const arrives = (i: number) => REQUEST + (i - 1) * HOP + HOP;
  const packets: Packet[] = SPANS.slice(1).map(({ name }, i) => ({
    id: name,
    from: { x: serviceX(i) + SERVICE.width, y: CHAIN_Y + SERVICE.height / 2 },
    to: { x: serviceX(i + 1), y: CHAIN_Y + SERVICE.height / 2 },
    start: (REQUEST + i * HOP) * fps,
    duration: HOP * fps,
    color: COLORS.brand,
    axis: "horizontal",
  }));
  return (
    <AbsoluteFill>
      <Canvas>
        <ServiceChain
          y={CHAIN_Y}
          shown={(i) => progress(time, 0.3 + i * 0.12, 0.6 + i * 0.12)}
          active={(i) =>
            i === 0
              ? progress(time, REQUEST - 0.3, REQUEST)
              : progress(time, arrives(i), arrives(i) + 0.2)
          }
        />
        <TrafficFlow packets={packets} />
        <g opacity={progress(time, 0.9, 1.2)}>
          <rect
            {...PANEL}
            rx={24}
            fill={COLORS.surface}
            stroke={COLORS.line}
            strokeWidth={4}
          />
          <text
            x={PANEL.x + 34}
            y={PANEL.y + 62}
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={42}
            fill={COLORS.text}
          >
            Una solicitud
          </text>
          <TraceTag
            x={PANEL.x + PANEL.width - TRACE_TAG.width - 22}
            y={PANEL.y + 22}
          />
          <TraceWaterfall
            x={PANEL.x + 34}
            y={PANEL.y + 104}
            width={PANEL.width - 68}
            spans={SPANS}
            elapsed={
              TRACE_MS *
              progress(time, WATERFALL.start, WATERFALL.end, (t) => t)
            }
          />
        </g>
        <Note y={1226} opacity={progress(time, 1.2, 1.5)} quiet fontSize={36}>
          Proveedor: servicio externo · Datos simulados
        </Note>
      </Canvas>
      <SceneTitle>Trazas</SceneTitle>
    </AbsoluteFill>
  );
};
