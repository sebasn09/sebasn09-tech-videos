import {
  AbsoluteFill,
  Easing,
  interpolate,
  interpolateColors,
  useVideoConfig,
} from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { SceneTitle } from "../../../components/SceneTitle";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Users } from "../../../components/Users";

/** Seconds from the start of the scene. */
const GREEN_APPEARS = 1.6; // "Mantiene dos entornos"
const FIRST_UNIT = 2.2;
const UNIT_EVERY = 0.4;
const GREEN_READY = 3.7;
const SWITCH = 4.2; // "redirige el tráfico"
const CONFIRMED = 6.9; // "cuando está lista"

const PANEL = { width: 390, height: 430, y: 770 };
const BLUE_X = 131;
const GREEN_X = 559;
const TOGGLE = { x: 540, y: 660, width: 190, height: 84, travel: 53 };
const USERS = { x: 540, y: 505 };
const USERS_OUT = { x: 540, y: 545 };
const TOGGLE_IN = { x: 540, y: TOGGLE.y - TOGGLE.height / 2 };

const PACKET_EVERY = 0.13;
const TO_TOGGLE = 0.3;
const TO_PANEL = 0.45;

const route = (side: "blue" | "green") => ({
  from: {
    x: TOGGLE.x + (side === "blue" ? -TOGGLE.travel : TOGGLE.travel),
    y: TOGGLE.y + TOGGLE.height / 2,
  },
  to: {
    x: (side === "blue" ? BLUE_X : GREEN_X) + PANEL.width / 2,
    y: PANEL.y,
  },
});

/** Every request goes to a single environment: all blue, then all green. */
const createPackets = (duration: number, fps: number) => {
  const packets: Packet[] = [];
  const first = -Math.ceil((TO_TOGGLE + TO_PANEL) / PACKET_EVERY);
  for (let k = first; k * PACKET_EVERY < duration; k++) {
    const spawn = k * PACKET_EVERY;
    const leave = spawn + TO_TOGGLE;
    const side = leave < SWITCH ? "blue" : "green";
    packets.push(
      {
        id: `in-${k}`,
        from: USERS_OUT,
        to: TOGGLE_IN,
        start: spawn * fps,
        duration: TO_TOGGLE * fps,
        color: COLORS.text,
      },
      {
        id: `out-${k}`,
        ...route(side),
        start: leave * fps,
        duration: TO_PANEL * fps,
        color: COLORS[side],
      },
    );
  }
  return packets;
};

const Environment: React.FC<{
  readonly x: number;
  readonly name: string;
  readonly version: string;
  readonly color: string;
  readonly status: string;
  /** 1 while it receives the traffic. */
  readonly live: number;
  /** Start-up progress of each instance, 0-1. */
  readonly units: readonly number[];
  readonly check?: number;
}> = ({ x, name, version, color, status, live, units, check = 0 }) => (
  <g transform={`translate(${x} ${PANEL.y})`}>
    <rect
      width={PANEL.width}
      height={PANEL.height}
      rx={28}
      fill={COLORS.surface}
    />
    <rect
      width={PANEL.width}
      height={PANEL.height}
      rx={28}
      fill={color}
      fillOpacity={0.12 * live}
      stroke={color}
      strokeWidth={4}
      strokeOpacity={0.4 + 0.6 * live}
    />
    <text
      x={30}
      y={68}
      fontFamily={FONTS.sans}
      fontWeight={800}
      fontSize={52}
      fill={color}
    >
      {name}
    </text>
    <text
      x={PANEL.width - 30}
      y={68}
      textAnchor="end"
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={48}
      fill={COLORS.text}
    >
      {version}
    </text>
    {units.map((progress, i) => (
      <g key={i} transform={`translate(30 ${104 + i * 76})`}>
        <rect
          width={PANEL.width - 60}
          height={58}
          rx={12}
          fill="none"
          stroke={COLORS.line}
          strokeWidth={3}
          strokeDasharray="8 8"
        />
        <g opacity={progress * (0.55 + 0.45 * live)}>
          <rect
            width={(PANEL.width - 60) * progress}
            height={58}
            rx={12}
            fill={color}
            opacity={0.3}
          />
          <circle cx={32} cy={29} r={9} fill={color} />
          <rect x={62} y={25} width={190} height={8} rx={4} fill={color} />
        </g>
      </g>
    ))}
    <text
      x={PANEL.width / 2}
      y={390}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={38}
      fill={live > 0.5 ? COLORS.text : COLORS.muted}
    >
      {status}
    </text>
    <CheckBadge x={PANEL.width - 10} y={10} progress={check} />
  </g>
);

export const BlueGreen: React.FC = () => {
  const time = useSeconds();
  const { fps, durationInFrames } = useVideoConfig();
  const switched = interpolate(time, [SWITCH - 0.15, SWITCH + 0.15], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const appear = interpolate(
    time,
    [GREEN_APPEARS, GREEN_APPEARS + 0.5],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) },
  );
  const units = [0, 1, 2].map((i) =>
    interpolate(
      time,
      [FIRST_UNIT + i * UNIT_EVERY, FIRST_UNIT + (i + 1) * UNIT_EVERY],
      [0, 1],
      clamp,
    ),
  );
  const halo = interpolate(time, [CONFIRMED, CONFIRMED + 0.7], [0, 1], clamp);
  const blue = route("blue");
  const green = route("green");

  return (
    <AbsoluteFill>
      <Canvas>
        <Connection from={USERS_OUT} to={TOGGLE_IN} />
        <Connection {...blue} color={COLORS.blue} active={1 - switched} />
        <g opacity={appear}>
          <Connection {...green} color={COLORS.green} active={switched} />
        </g>
        <TrafficFlow packets={createPackets(durationInFrames / fps, fps)} />
        <Users center={USERS} />
        <g transform={`translate(${TOGGLE.x} ${TOGGLE.y})`}>
          <rect
            x={-TOGGLE.width / 2}
            y={-TOGGLE.height / 2}
            width={TOGGLE.width}
            height={TOGGLE.height}
            rx={TOGGLE.height / 2}
            fill={COLORS.surface}
            stroke={COLORS.text}
            strokeWidth={4}
          />
          <circle
            cx={(switched * 2 - 1) * TOGGLE.travel}
            r={29}
            fill={interpolateColors(
              switched,
              [0, 1],
              [COLORS.blue, COLORS.green],
            )}
          />
        </g>
        <Environment
          x={BLUE_X}
          name="Blue"
          version="v1"
          color={COLORS.blue}
          status={switched < 0.5 ? "En producción" : "En espera"}
          live={1 - switched}
          units={[1, 1, 1]}
        />
        {halo > 0 && halo < 1 ? (
          <rect
            x={GREEN_X - 26 * halo}
            y={PANEL.y - 26 * halo}
            width={PANEL.width + 52 * halo}
            height={PANEL.height + 52 * halo}
            rx={28 + 20 * halo}
            fill="none"
            stroke={COLORS.green}
            strokeWidth={5}
            opacity={1 - halo}
          />
        ) : null}
        <g opacity={appear} transform={`translate(${(1 - appear) * 120} 0)`}>
          <Environment
            x={GREEN_X}
            name="Green"
            version="v2"
            color={COLORS.green}
            status={
              switched >= 0.5
                ? "En producción"
                : time >= GREEN_READY
                  ? "Lista"
                  : "Preparando"
            }
            live={switched}
            units={units}
            check={interpolate(
              time,
              [GREEN_READY - 0.3, GREEN_READY],
              [0, 1],
              clamp,
            )}
          />
        </g>
      </Canvas>
      <SceneTitle>Blue-Green</SceneTitle>
    </AbsoluteFill>
  );
};
