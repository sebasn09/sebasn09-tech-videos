import { COLORS, FONTS } from "../brand/theme";
import { AlertBadge } from "./badges";

export const APP_WINDOW_WIDTH = 720;
export const APP_WINDOW_HEIGHT = 480;

/** The application as users see it. Render inside an <svg>. */
export const AppWindow: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly version: string;
  readonly color: string;
  /** Update progress bar, 0-1. Hidden when undefined. */
  readonly updating?: number;
  /** 1 when the application is unavailable. */
  readonly down?: number;
}> = ({ x, y, version, color, updating, down = 0 }) => {
  const border = down > 0.5 ? COLORS.warning : color;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={APP_WINDOW_WIDTH}
        height={APP_WINDOW_HEIGHT}
        rx={28}
        fill={COLORS.surface}
        stroke={border}
        strokeWidth={4}
      />
      <path
        d={`M 0 76 H ${APP_WINDOW_WIDTH}`}
        stroke={border}
        strokeWidth={4}
      />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={42 + i * 34} cy={38} r={9} fill={COLORS.muted} />
      ))}
      <g opacity={1 - down}>
        <text
          x={APP_WINDOW_WIDTH / 2}
          y={272}
          textAnchor="middle"
          fontFamily={FONTS.mono}
          fontWeight={700}
          fontSize={150}
          fill={COLORS.text}
        >
          {version}
        </text>
        {[170, 240, 130].map((width, i) => (
          <rect
            key={i}
            x={[70, 260, 520][i]}
            y={390}
            width={width}
            height={16}
            rx={8}
            fill={color}
            opacity={updating === undefined ? 0.5 : 0}
          />
        ))}
        {updating === undefined ? null : (
          <>
            <rect
              x={70}
              y={386}
              width={580}
              height={24}
              rx={12}
              fill={COLORS.line}
            />
            <rect
              x={70}
              y={386}
              width={Math.max(24, 580 * updating)}
              height={24}
              rx={12}
              fill={COLORS.brand}
            />
          </>
        )}
      </g>
      <g transform={`translate(${APP_WINDOW_WIDTH / 2} 276) scale(3)`}>
        <AlertBadge x={0} y={0} progress={down} />
      </g>
    </g>
  );
};
