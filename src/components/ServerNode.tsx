import { useId } from "react";
import { AlertBadge, CheckBadge } from "./badges";
import { COLORS, FONTS, VERSION_COLOR, type Version } from "../brand/theme";

export const SERVER_WIDTH = 186;
export const SERVER_HEIGHT = 270;

const Face: React.FC<{ version: Version; activity: number }> = ({
  version,
  activity,
}) => {
  const color = VERSION_COLOR[version];
  return (
    <g>
      <rect
        width={SERVER_WIDTH}
        height={SERVER_HEIGHT}
        rx={20}
        fill={COLORS.surface}
        stroke={color}
        strokeWidth={4}
      />
      {[0, 1, 2].map((row) => (
        <g key={row} transform={`translate(24 ${28 + row * 48})`}>
          <rect width={138} height={34} rx={8} fill={color} opacity={0.16} />
          <circle
            cx={20}
            cy={17}
            r={6}
            fill={color}
            opacity={0.45 + 0.55 * activity}
          />
          <rect x={40} y={14} width={80} height={6} rx={3} fill={color} />
        </g>
      ))}
      <text
        x={SERVER_WIDTH / 2}
        y={236}
        textAnchor="middle"
        fontFamily={FONTS.mono}
        fontWeight={700}
        fontSize={56}
        fill={version === "v2" ? COLORS.text : color}
      >
        {version}
      </text>
    </g>
  );
};

/** Server rack. (x, y) is its top-left corner. Render inside an <svg>. */
export const ServerNode: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly from: Version;
  readonly to?: Version;
  /** 0 shows `from`, 1 shows `to`. */
  readonly swap?: number;
  /** 1 while serving traffic, 0 while out of rotation. */
  readonly online?: number;
  /** Brightness of the LEDs, 0-1. */
  readonly activity?: number;
  /** Draws the health check mark, 0-1. */
  readonly check?: number;
  /** Marks the server as failing, 0-1. */
  readonly alert?: number;
}> = ({
  x,
  y,
  from,
  to = from,
  swap = 0,
  online = 1,
  activity = 0,
  check = 0,
  alert = 0,
}) => {
  const clipId = useId();
  const edge = SERVER_HEIGHT * (1 - swap);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g opacity={0.4 + 0.6 * online}>
        <Face version={from} activity={activity} />
        {swap > 0 ? (
          <>
            <clipPath id={clipId}>
              <rect
                x={-4}
                y={edge - 4}
                width={SERVER_WIDTH + 8}
                height={SERVER_HEIGHT - edge + 8}
              />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              <Face version={to} activity={activity} />
            </g>
          </>
        ) : null}
      </g>
      {swap > 0 && swap < 1 ? (
        <rect
          x={-10}
          y={edge - 3}
          width={SERVER_WIDTH + 20}
          height={6}
          rx={3}
          fill={COLORS.text}
        />
      ) : null}
      {alert > 0 ? (
        <rect
          width={SERVER_WIDTH}
          height={SERVER_HEIGHT}
          rx={20}
          fill="none"
          stroke={COLORS.warning}
          strokeWidth={6}
          opacity={alert}
        />
      ) : null}
      <CheckBadge x={SERVER_WIDTH - 8} y={8} progress={check} />
      <AlertBadge x={SERVER_WIDTH - 8} y={8} progress={alert} />
    </g>
  );
};
