import { interpolateColors, useVideoConfig } from "remotion";
import { COLORS, FONTS } from "../../brand/theme";
import { Connection } from "../../components/Connection";
import type { Point } from "../../components/geometry";
import { mix } from "../../components/motion";
import { TrafficFlow, type Packet } from "../../components/TrafficFlow";
import { Person } from "../../components/Users";
import { RESOURCES, type ResourceId } from "./costs";
import { ResourceIcon } from "./ResourceIcon";

export const ARCHITECTURE_HEIGHT = 640;
const CLOUD = { x: 60, y: 104, width: 960, height: 536 } as const;
const NODE_HEIGHT = 112;
const NETWORK = { x: 330, y: 134, width: 420 } as const;
const SERVER = { y: 316, width: 272, step: 296 } as const;
const DATA = { y: 498, width: 432 } as const;
const STORAGE_X = 90;
const DATABASE_X = 558;
const USERS_Y = 44;

const Node: React.FC<{
  readonly id: ResourceId;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly name: string;
  readonly detail?: string;
  readonly shown: number;
  readonly active?: number;
}> = ({ id, x, y, width, name, detail, shown, active = 0 }) => {
  const color = interpolateColors(
    active,
    [0, 1],
    [COLORS.stable, COLORS.brand],
  );
  return (
    <g transform={`translate(${x} ${y + 24 * (1 - shown)})`} opacity={shown}>
      <rect
        width={width}
        height={NODE_HEIGHT}
        rx={22}
        fill={COLORS.surface}
        stroke={color}
        strokeWidth={4}
      />
      <rect
        width={width}
        height={NODE_HEIGHT}
        rx={22}
        fill={COLORS.brand}
        opacity={0.16 * active}
      />
      <ResourceIcon
        id={id}
        x={50}
        y={NODE_HEIGHT / 2}
        scale={0.85}
        color={color}
      />
      <text
        x={94}
        y={detail ? 52 : 69}
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={36}
        fill={COLORS.text}
      >
        {name}
      </text>
      {detail ? (
        <text
          x={94}
          y={92}
          fontFamily={FONTS.mono}
          fontWeight={700}
          fontSize={33}
          fill={COLORS.stable}
        >
          {detail}
        </text>
      ) : null}
    </g>
  );
};

/** Cloud where the web application runs. (0, y) is its top. In an <svg>. */
export const Architecture: React.FC<{
  readonly y: number;
  /** 0-1 for each resource. */
  readonly shown: Record<ResourceId, number>;
  readonly active?: Partial<Record<ResourceId, number>>;
  /** 0-1 for the second and the third server. */
  readonly extra?: readonly [number, number];
  readonly details?: Partial<Record<ResourceId, string>>;
  /** Servers that receive requests at a given second. */
  readonly serversAt?: (time: number) => number;
  /** Seconds between requests at a given second. None if it is null. */
  readonly intervalAt?: (time: number) => number | null;
}> = ({
  y,
  shown,
  active = {},
  extra = [0, 0],
  details = {},
  serversAt = () => 1,
  intervalAt = () => null,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  // The servers make room for each new one, always centered.
  const count = 1 + extra[0] + extra[1];
  const left = 540 - (SERVER.width + (count - 1) * SERVER.step) / 2;
  const serverX = (i: number) => left + i * SERVER.step;
  const presence = [1, ...extra];

  const users: Point = { x: 540, y: USERS_Y + 40 };
  const networkIn: Point = { x: 540, y: NETWORK.y };
  const networkOut: Point = { x: 540, y: NETWORK.y + NODE_HEIGHT };
  const serverIn = (i: number): Point => ({
    x: serverX(i) + SERVER.width / 2,
    y: SERVER.y,
  });
  const dataLinks = [
    { id: "storage", x: STORAGE_X + DATA.width / 2 },
    { id: "database", x: DATABASE_X + DATA.width / 2 },
  ] as const;

  const packets: Packet[] = [];
  for (let at = 0, k = 0; at < durationInFrames / fps; k++) {
    const interval = intervalAt(at);
    if (interval === null) {
      at += 0.1;
      continue;
    }
    packets.push(
      {
        id: `users-${k}`,
        from: users,
        to: networkIn,
        start: at * fps,
        duration: 0.2 * fps,
        color: COLORS.text,
      },
      {
        id: `server-${k}`,
        from: networkOut,
        to: serverIn(k % serversAt(at)),
        start: (at + 0.25) * fps,
        duration: 0.4 * fps,
        color: COLORS.brand,
      },
    );
    at += interval;
  }

  return (
    <g transform={`translate(0 ${y})`}>
      <rect
        {...CLOUD}
        rx={36}
        fill="none"
        stroke={COLORS.muted}
        strokeWidth={4}
        strokeDasharray="16 12"
      />
      <text
        x={CLOUD.x + 34}
        y={CLOUD.y + 56}
        fontFamily={FONTS.sans}
        fontWeight={700}
        fontSize={38}
        fill={COLORS.stable}
      >
        Nube
      </text>
      {[-84, 0, 84].map((dx) => (
        <Person
          key={dx}
          x={540 + dx}
          y={USERS_Y}
          scale={1}
          fill={COLORS.text}
        />
      ))}
      <g opacity={shown.network}>
        <Connection from={users} to={networkIn} active={1} />
      </g>
      {presence.map((p, i) => (
        <g key={i} opacity={p * shown.compute * shown.network}>
          <Connection
            from={networkOut}
            to={serverIn(i)}
            active={shown.network}
          />
        </g>
      ))}
      {dataLinks.map(({ id, x }) => (
        <g key={id} opacity={shown[id]}>
          <Connection
            from={{ x: 540, y: SERVER.y + NODE_HEIGHT }}
            to={{ x, y: DATA.y }}
            active={shown.network}
          />
        </g>
      ))}
      <TrafficFlow packets={packets} />
      <Node
        id="network"
        {...NETWORK}
        name={RESOURCES.network.name}
        detail={details.network}
        shown={shown.network}
        active={active.network}
      />
      {presence.map((p, i) => (
        <Node
          key={i}
          id="compute"
          x={mix(540 - SERVER.width / 2, serverX(i), p)}
          y={SERVER.y}
          width={SERVER.width}
          name="Servidor"
          detail={details.compute}
          shown={p * shown.compute}
          active={active.compute}
        />
      ))}
      <Node
        id="storage"
        x={STORAGE_X}
        {...DATA}
        name={RESOURCES.storage.name}
        detail={details.storage}
        shown={shown.storage}
        active={active.storage}
      />
      <Node
        id="database"
        x={DATABASE_X}
        {...DATA}
        name={RESOURCES.database.name}
        detail={details.database}
        shown={shown.database}
        active={active.database}
      />
    </g>
  );
};
