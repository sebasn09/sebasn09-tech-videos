import { AbsoluteFill, Easing, interpolate, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { MetricChart } from "../../../components/MetricChart";
import { SceneTitle } from "../../../components/SceneTitle";
import { SERVER_WIDTH, ServerNode } from "../../../components/ServerNode";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Users } from "../../../components/Users";

/** Seconds from the start of the scene. */
const FAILURE = 0.5; // "si algo falla"
const TITLE = 1.7; // "rollback"
const TRIGGER = 2.6; // "automático"
const RESTORED = 3.7; // "regresar"
const STABLE = 5.5; // "estable"
const DETECTED = 6.4; // "se detectan problemas"

const CHART = { x: 131, y: 470, width: 818, height: 270 };
const RANGE = [-0.6, 7.9] as const;
const THRESHOLD = 0.55;
const SERVER_Y = 885;
const STABLE_X = 131;
const FAILING_X = 763;
const USERS = { x: 540, y: 1015 };

const PACKET_EVERY = 0.12;
const TRAVEL = 0.45;

const errorRate = (time: number) =>
  interpolate(
    time,
    [FAILURE, FAILURE + 1.1, RESTORED + 0.2, RESTORED + 1.2],
    [0.14, 0.84, 0.84, 0.14],
    { ...clamp, easing: Easing.inOut(Easing.quad) },
  ) +
  0.025 * Math.sin(time * 9);

/** First moment in which the errors exceed the threshold. */
const CROSSING = (() => {
  let time = FAILURE;
  while (errorRate(time) < THRESHOLD) {
    time += 0.01;
  }
  return time;
})();

const link = (toStable: boolean) => ({
  from: { x: USERS.x + (toStable ? -105 : 105), y: USERS.y },
  to: { x: toStable ? STABLE_X + SERVER_WIDTH : FAILING_X, y: USERS.y },
  axis: "horizontal" as const,
});

const createPackets = (duration: number, fps: number) => {
  const packets: Packet[] = [];
  for (let k = -4; k * PACKET_EVERY < duration; k++) {
    const start = k * PACKET_EVERY;
    const toStable = start >= RESTORED;
    // Evenly spread share of failed requests that follows the error rate.
    const failed = !toStable && (k * 0.618 + 10) % 1 < errorRate(start) - 0.12;
    packets.push({
      id: `request-${k}`,
      ...link(toStable),
      start: start * fps,
      duration: TRAVEL * fps,
      color: toStable ? COLORS.stable : failed ? COLORS.warning : COLORS.brand,
    });
  }
  return packets;
};

const Label: React.FC<{ x: number; color: string; children: string }> = ({
  x,
  color,
  children,
}) => (
  <text
    x={x + SERVER_WIDTH / 2}
    y={SERVER_Y + 328}
    textAnchor="middle"
    fontFamily={FONTS.sans}
    fontWeight={700}
    fontSize={40}
    fill={color}
  >
    {children}
  </text>
);

/** Recovery mechanism, not a deployment strategy. */
export const Rollback: React.FC = () => {
  const time = useSeconds();
  const { fps, durationInFrames } = useVideoConfig();
  const alert = interpolate(time, [CROSSING, CROSSING + 0.2], [0, 1], clamp);
  const restored = interpolate(
    time,
    [RESTORED - 0.1, RESTORED + 0.15],
    [0, 1],
    clamp,
  );
  const arrow = interpolate(time, [TRIGGER, RESTORED - 0.1], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const ping = (at: number) => interpolate(time, [at, at + 0.8], [0, 1], clamp);
  const crossingPoint = {
    x: CHART.x + ((CROSSING - RANGE[0]) / (RANGE[1] - RANGE[0])) * CHART.width,
    y: CHART.y + CHART.height * (1 - THRESHOLD),
  };

  return (
    <AbsoluteFill>
      <Canvas>
        <MetricChart
          {...CHART}
          label="Errores"
          value={errorRate}
          threshold={THRESHOLD}
          range={RANGE}
          now={time}
        />
        <text
          x={CHART.x + CHART.width - 24}
          y={crossingPoint.y - 16}
          textAnchor="end"
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={32}
          fill={COLORS.warning}
        >
          Umbral
        </text>
        {[CROSSING, DETECTED, DETECTED + 0.5].map((at) => {
          const p = ping(at);
          return p > 0 && p < 1 ? (
            <circle
              key={at}
              cx={crossingPoint.x}
              cy={crossingPoint.y}
              r={12 + 48 * p}
              fill="none"
              stroke={COLORS.warning}
              strokeWidth={6}
              opacity={1 - p}
            />
          ) : null;
        })}
        {time >= CROSSING ? (
          <circle
            cx={crossingPoint.x}
            cy={crossingPoint.y}
            r={12}
            fill={COLORS.warning}
          />
        ) : null}

        <Connection {...link(true)} active={restored} />
        <Connection
          {...link(false)}
          color={alert > 0.5 ? COLORS.warning : COLORS.brand}
          active={1 - restored}
        />
        <TrafficFlow packets={createPackets(durationInFrames / fps, fps)} />
        <Users center={USERS} />
        <ServerNode
          x={STABLE_X}
          y={SERVER_Y}
          from="v1"
          online={0.35 + 0.65 * restored}
          activity={0.6 * restored}
          check={interpolate(time, [STABLE - 0.1, STABLE + 0.3], [0, 1], clamp)}
        />
        <ServerNode
          x={FAILING_X}
          y={SERVER_Y}
          from="v2"
          online={1 - restored}
          activity={0.6}
          alert={alert}
        />
        <Label x={STABLE_X} color={restored > 0.5 ? COLORS.text : COLORS.muted}>
          Estable
        </Label>
        {alert > 0.5 ? (
          <Label x={FAILING_X} color={COLORS.warning}>
            Con fallos
          </Label>
        ) : null}

        <g
          fill="none"
          stroke={COLORS.text}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {arrow > 0 ? (
            <path
              d="M 820 860 C 780 768 300 768 238 852"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - arrow}
            />
          ) : null}
          <path
            d="M 240 816 L 234 858 L 276 850"
            opacity={arrow > 0.97 ? 1 : 0}
          />
        </g>
      </Canvas>
      <SceneTitle delay={TITLE} fontSize={92}>
        Rollback automático
      </SceneTitle>
    </AbsoluteFill>
  );
};
