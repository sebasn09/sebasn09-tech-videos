import { useId } from "react";
import { COLORS, FONTS } from "../brand/theme";

export const BROWSER_BAR = 64;

/** Browser frame; children use coordinates below its bar. Inside an <svg>. */
export const BrowserWindow: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly url: string;
  readonly color?: string;
  readonly children: React.ReactNode;
}> = ({ x, y, width, height, url, color = COLORS.stable, children }) => {
  const clipId = useId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={height}
        rx={24}
        fill={COLORS.surface}
        stroke={color}
        strokeWidth={4}
      />
      <path
        d={`M 0 ${BROWSER_BAR} H ${width}`}
        stroke={color}
        strokeWidth={4}
      />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={36 + i * 30} cy={32} r={8} fill={COLORS.muted} />
      ))}
      <rect
        x={136}
        y={14}
        width={width - 164}
        height={36}
        rx={18}
        fill={COLORS.line}
        opacity={0.6}
      />
      <text
        x={158}
        y={41}
        fontFamily={FONTS.mono}
        fontWeight={500}
        fontSize={25}
        fill={COLORS.stable}
      >
        {url}
      </text>
      <clipPath id={clipId}>
        <rect
          x={2}
          y={2}
          width={width - 4}
          height={height - BROWSER_BAR - 4}
          rx={18}
        />
      </clipPath>
      <g transform={`translate(0 ${BROWSER_BAR})`} clipPath={`url(#${clipId})`}>
        {children}
      </g>
    </g>
  );
};

/** Button of a mock interface. (x, y) is its center. */
export const MockButton: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width?: number;
  readonly label: string;
  readonly pressed?: number;
}> = ({ x, y, width = 260, label, pressed = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 - 0.07 * pressed})`}>
    <rect
      x={-width / 2}
      y={-36}
      width={width}
      height={72}
      rx={16}
      fill={COLORS.brand}
    />
    <text
      y={13}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={36}
      fill={COLORS.text}
    >
      {label}
    </text>
  </g>
);
