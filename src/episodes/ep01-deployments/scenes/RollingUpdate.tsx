import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS, FONTS, VERSION_COLOR } from "../../../brand/theme";
import { clamp } from "../../../components/animation";
import { Connection } from "../../../components/Connection";
import {
  LOAD_BALANCER_RADIUS,
  LoadBalancer,
} from "../../../components/LoadBalancer";
import { SceneTitle } from "../../../components/SceneTitle";
import {
  SERVER_HEIGHT,
  SERVER_WIDTH,
  ServerNode,
} from "../../../components/ServerNode";
import { TrafficFlow, type Packet } from "../../../components/TrafficFlow";
import { Users } from "../../../components/Users";

const SERVERS = [0, 1, 2, 3];
const GAP = 26;
const ROW_WIDTH = SERVERS.length * SERVER_WIDTH + (SERVERS.length - 1) * GAP;
const SERVER_Y = 890;
const USERS = { x: 540, y: 510 };
const ROUTER = { x: 540, y: 690 };
const USERS_OUT = { x: 540, y: 552 };
const ROUTER_IN = { x: 540, y: ROUTER.y - LOAD_BALANCER_RADIUS };
const ROUTER_OUT = { x: 540, y: ROUTER.y + LOAD_BALANCER_RADIUS };

const serverX = (i: number) =>
  (1080 - ROW_WIDTH) / 2 + i * (SERVER_WIDTH + GAP);
const serverIn = (i: number) => ({
  x: serverX(i) + SERVER_WIDTH / 2,
  y: SERVER_Y,
});

/** Seconds from the start of the scene. "Reemplaza" is spoken at 1.6s. */
const FIRST_UPDATE = 1.8;
const STEP = 1.6;
/** Each server: stop new traffic, replace the version, check it, rejoin. */
const DRAIN = 0.75;
const REPLACE = 0.45;
const CHECK = 0.35;

const PACKET_EVERY = 5 / 30;
const TO_ROUTER = 14 / 30;
/** Shorter than DRAIN, so requests in flight always finish. */
const TO_SERVER = 20 / 30;

const updateTimes = (i: number) => {
  const drain = FIRST_UPDATE + i * STEP;
  const replace = drain + DRAIN;
  const check = replace + REPLACE;
  return { drain, replace, check, rejoin: check + CHECK };
};

const acceptsTraffic = (i: number, time: number) => {
  const { drain, rejoin } = updateTimes(i);
  return time < drain || time >= rejoin;
};

/** Deterministic round-robin between the servers that accept traffic. */
const createPackets = (duration: number, fps: number) => {
  const toRouter: Packet[] = [];
  const toServers: (Packet & { server: number })[] = [];
  // Starts before the scene so that traffic is already flowing.
  const first = -Math.ceil((TO_ROUTER + TO_SERVER) / PACKET_EVERY);
  const last = Math.ceil(duration / PACKET_EVERY);
  for (let k = first; k <= last; k++) {
    const spawn = k * PACKET_EVERY;
    const leave = spawn + TO_ROUTER;
    const available = SERVERS.filter((i) => acceptsTraffic(i, leave));
    const server = available[(k - first) % available.length];
    const updated = leave >= updateTimes(server).rejoin;
    toRouter.push({
      id: `users-${k}`,
      from: USERS_OUT,
      to: ROUTER_IN,
      start: spawn * fps,
      duration: TO_ROUTER * fps,
      color: COLORS.text,
    });
    toServers.push({
      id: `server-${k}`,
      server,
      from: ROUTER_OUT,
      to: serverIn(server),
      start: leave * fps,
      duration: TO_SERVER * fps,
      color: VERSION_COLOR[updated ? "v2" : "v1"],
    });
  }
  return { toRouter, toServers };
};

const Diagram: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const time = frame / fps;
  const { toRouter, toServers } = createPackets(durationInFrames / fps, fps);
  const online = SERVERS.filter(
    (i) => time < updateTimes(i).replace || time >= updateTimes(i).rejoin,
  );

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], clamp),
      }}
    >
      <Connection from={USERS_OUT} to={ROUTER_IN} />
      {SERVERS.map((i) => {
        const { drain, rejoin } = updateTimes(i);
        return (
          <Connection
            key={i}
            from={ROUTER_OUT}
            to={serverIn(i)}
            color={time >= rejoin ? COLORS.brand : COLORS.muted}
            active={interpolate(
              time,
              [drain, drain + 0.2, rejoin - 0.1, rejoin + 0.1],
              [1, 0, 0, 1],
              clamp,
            )}
          />
        );
      })}
      <TrafficFlow packets={toRouter} />
      <TrafficFlow packets={toServers} />
      <Users center={USERS} />
      <LoadBalancer center={ROUTER} />
      {SERVERS.map((i) => {
        const { replace, check, rejoin } = updateTimes(i);
        const sinceHit = Math.min(
          ...toServers
            .filter((p) => p.server === i)
            .map((p) => frame - p.start - p.duration)
            .filter((age) => age >= 0),
          fps,
        );
        return (
          <ServerNode
            key={i}
            x={serverX(i)}
            y={SERVER_Y}
            from="v1"
            to="v2"
            swap={interpolate(time, [replace, check], [0, 1], {
              ...clamp,
              easing: Easing.inOut(Easing.cubic),
            })}
            online={interpolate(
              time,
              [replace - 0.1, replace + 0.1, rejoin - 0.1, rejoin + 0.1],
              [1, 0, 0, 1],
              clamp,
            )}
            activity={interpolate(sinceHit, [0, 0.3 * fps], [1, 0], clamp)}
            check={interpolate(
              time,
              [check, rejoin, rejoin + 0.7, rejoin + 0.9],
              [0, 1, 1, 0],
              clamp,
            )}
          />
        );
      })}
      <ServiceStatus online={online} />
    </svg>
  );
};

const ServiceStatus: React.FC<{ readonly online: number[] }> = ({ online }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = (frame % fps) / fps;
  const y = SERVER_Y + SERVER_HEIGHT + 62;
  return (
    <g>
      <circle
        cx={serverX(0) + 14}
        cy={y}
        r={10 + 16 * pulse}
        fill={COLORS.text}
        opacity={0.35 * (1 - pulse)}
      />
      <circle cx={serverX(0) + 14} cy={y} r={10} fill={COLORS.text} />
      <text
        x={serverX(0) + 46}
        y={y + 13}
        fontFamily={FONTS.sans}
        fontWeight={700}
        fontSize={38}
        fill={COLORS.text}
      >
        Servicio activo
      </text>
      <text
        x={serverX(3) + SERVER_WIDTH}
        y={y + 13}
        textAnchor="end"
        fontFamily={FONTS.mono}
        fontWeight={700}
        fontSize={38}
        fill={COLORS.muted}
      >
        {online.length}/{SERVERS.length}
      </text>
    </g>
  );
};

export const RollingUpdate: React.FC = () => (
  <AbsoluteFill>
    <Diagram />
    <SceneTitle>Rolling Update</SceneTitle>
  </AbsoluteFill>
);
