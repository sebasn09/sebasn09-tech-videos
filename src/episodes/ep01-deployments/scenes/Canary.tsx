import { AbsoluteFill, Easing, interpolate, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { CheckBadge } from "../../../components/badges";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { MetricChart } from "../../../components/MetricChart";
import { SceneTitle } from "../../../components/SceneTitle";
import { SERVER_WIDTH, ServerNode } from "../../../components/ServerNode";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Person } from "../../../components/Users";

/**
 * Share of users on v2. Every increase needs a passed health check first, and
 * the first step lasts longest because that is when the metrics are observed.
 */
const STEPS = [
  { at: 2.5, share: 0.05 }, // "la nueva versión a un pequeño porcentaje"
  { at: 6.05, share: 0.25 }, // "antes de"
  { at: 6.55, share: 0.5 }, // "extenderla"
  { at: 7.05, share: 1 }, // "al resto"
] as const;
const CHECK_LEAD = 0.3;
const NEW_VERSION_APPEARS = 1.9;

const USER_COUNT = 20;
const COLUMNS = 10;
const BAR = { x: 131, y: 690, width: 818, height: 36 };
const SERVER_Y = 860;
const STABLE_X = 131;
const CANARY_X = 763;

const PACKET_EVERY = 0.1;
const TO_BAR = 0.35;
const TO_SERVER = 0.5;

const shareAt = (time: number) =>
  STEPS.reduce((share, step) => (time >= step.at ? step.share : share), 0);

const userPosition = (user: number) => ({
  x: 144 + (user % COLUMNS) * 88,
  y: 495 + Math.floor(user / COLUMNS) * 92,
});

/** Spreads the exposed users over the grid instead of filling it in order. */
const isExposed = (user: number, share: number) =>
  ((user * 7 + 3) % USER_COUNT) / USER_COUNT < share;

const barCenter = (isCanary: boolean, share: number) =>
  isCanary
    ? BAR.x + BAR.width * (1 - share / 2)
    : BAR.x + (BAR.width * (1 - share)) / 2;

const serverIn = (isCanary: boolean) => ({
  x: (isCanary ? CANARY_X : STABLE_X) + SERVER_WIDTH / 2,
  y: SERVER_Y,
});

/** Users take turns, so v2 receives exactly its share of the requests. */
const createPackets = (duration: number, fps: number) => {
  const packets: Packet[] = [];
  const first = -Math.ceil((TO_BAR + TO_SERVER) / PACKET_EVERY);
  for (let k = first; k * PACKET_EVERY < duration; k++) {
    const spawn = k * PACKET_EVERY;
    const share = shareAt(spawn);
    const user = ((k - first) * 3) % USER_COUNT;
    const canary = isExposed(user, share);
    const color = canary ? COLORS.brand : COLORS.stable;
    const { x, y } = userPosition(user);
    const center = barCenter(canary, share);
    packets.push(
      {
        id: `in-${k}`,
        from: { x, y: y + 24 },
        to: { x: center, y: BAR.y },
        start: spawn * fps,
        duration: TO_BAR * fps,
        color,
      },
      {
        id: `out-${k}`,
        from: { x: center, y: BAR.y + BAR.height },
        to: serverIn(canary),
        start: (spawn + TO_BAR) * fps,
        duration: TO_SERVER * fps,
        color,
      },
    );
  }
  return packets;
};

/** Error rate of v2: small variations, always below the threshold. */
const errorRate = (time: number) =>
  0.24 + 0.05 * Math.sin(time * 5) + 0.03 * Math.sin(time * 11 + 1);

export const Canary: React.FC = () => {
  const time = useSeconds();
  const { fps, durationInFrames } = useVideoConfig();
  const share = shareAt(time);
  // The bar eases to each new share; the routing itself changes at once.
  const shown = STEPS.reduce<number>(
    (value, step) =>
      interpolate(time, [step.at, step.at + 0.25], [value, step.share], {
        ...clamp,
        easing: Easing.out(Easing.cubic),
      }),
    0,
  );
  const appear = interpolate(
    time,
    [NEW_VERSION_APPEARS, NEW_VERSION_APPEARS + 0.4],
    [0, 1],
    { ...clamp, easing: Easing.out(Easing.cubic) },
  );
  const check = STEPS.slice(1).reduce(
    (value, { at }) =>
      Math.max(
        value,
        interpolate(
          time,
          [at - CHECK_LEAD, at - 0.05, at + 0.1, at + 0.18],
          [0, 1, 1, 0],
          clamp,
        ),
      ),
    0,
  );
  const percent = Math.round(shown * 100);

  return (
    <AbsoluteFill>
      <Canvas>
        {new Array(USER_COUNT).fill(0).map((_, user) => (
          <Person
            key={user}
            {...userPosition(user)}
            scale={0.75}
            fill={isExposed(user, share) ? COLORS.brand : COLORS.stable}
          />
        ))}
        <Connection
          from={{ x: barCenter(false, shown), y: BAR.y + BAR.height }}
          to={serverIn(false)}
          active={shown < 1 ? 1 : 0}
        />
        <g opacity={appear}>
          <Connection
            from={{ x: barCenter(true, shown), y: BAR.y + BAR.height }}
            to={serverIn(true)}
            color={COLORS.brand}
            active={shown > 0 ? 1 : 0}
          />
        </g>
        <TrafficFlow packets={createPackets(durationInFrames / fps, fps)} />
        <clipPath id="canary-bar">
          <rect {...BAR} rx={BAR.height / 2} />
        </clipPath>
        <g clipPath="url(#canary-bar)">
          <rect {...BAR} fill={COLORS.stable} />
          <rect
            {...BAR}
            x={BAR.x + BAR.width * (1 - shown)}
            width={BAR.width * shown}
            fill={COLORS.brand}
          />
        </g>
        <ServerNode
          x={STABLE_X}
          y={SERVER_Y}
          from="v1"
          online={shown < 1 ? 1 : 0}
          activity={0.6}
        />
        <g opacity={appear} transform={`translate(0 ${(1 - appear) * 50})`}>
          <ServerNode x={CANARY_X} y={SERVER_Y} from="v2" activity={0.6} />
          <MetricChart
            x={345}
            y={SERVER_Y}
            width={390}
            height={270}
            label="Errores v2"
            value={errorRate}
            threshold={0.6}
            range={[STEPS[0].at, 8]}
            now={time}
          />
          <CheckBadge x={725} y={SERVER_Y + 10} progress={check} />
        </g>
        <g
          fontFamily={FONTS.mono}
          fontWeight={700}
          fontSize={60}
          textAnchor="middle"
        >
          <text
            x={STABLE_X + SERVER_WIDTH / 2}
            y={SERVER_Y + 345}
            fill={COLORS.stable}
          >
            {100 - percent}%
          </text>
          <text
            x={CANARY_X + SERVER_WIDTH / 2}
            y={SERVER_Y + 345}
            fill={COLORS.brand}
            opacity={appear}
          >
            {percent}%
          </text>
        </g>
      </Canvas>
      <SceneTitle>Canary Release</SceneTitle>
    </AbsoluteFill>
  );
};
