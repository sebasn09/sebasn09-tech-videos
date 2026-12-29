import { COLORS, FONTS } from "../../brand/theme";
import { AlertBadge, CheckBadge } from "../../components/badges";
import { statusText, type Method, type StatusCode } from "./api";

/** Width of a character of JetBrains Mono, relative to its size. */
const MONO = 0.6;

const pillWidth = (method: Method, size: number) =>
  method.length * size * MONO + size * 0.9;

/** Method of a request. (x, y) is the left end of its center line. */
export const MethodPill: React.FC<{
  readonly x?: number;
  readonly y?: number;
  readonly method: Method;
  readonly size?: number;
  readonly width?: number;
}> = ({ x = 0, y = 0, method, size = 42, width = pillWidth(method, size) }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect
      y={-size * 0.75}
      width={width}
      height={size * 1.5}
      rx={size * 0.36}
      fill={COLORS.brand}
    />
    <text
      x={width / 2}
      y={size * 0.36}
      textAnchor="middle"
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={size}
      fill={COLORS.text}
    >
      {method}
    </text>
  </g>
);

/** Method and URL of a request, on one line. */
export const RequestLine: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly method: Method;
  readonly path: string;
  readonly size?: number;
}> = ({ x, y, method, path, size = 42 }) => (
  <g transform={`translate(${x} ${y})`}>
    <MethodPill method={method} size={size} />
    <text
      x={pillWidth(method, size) + size * 0.5}
      y={size * 0.36}
      fontFamily={FONTS.mono}
      fontWeight={700}
      fontSize={size}
      fill={COLORS.text}
    >
      {path}
    </text>
  </g>
);

export const isError = (code: StatusCode) => code >= 400;

/** Status code with its mark: white when it worked, amber for an error. */
export const StatusLine: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly code: StatusCode;
  readonly size?: number;
  /** Draws the mark, 0-1. */
  readonly progress?: number;
}> = ({ x, y, code, size = 42, progress = 1 }) => {
  const Badge = isError(code) ? AlertBadge : CheckBadge;
  return (
    <g transform={`translate(${x} ${y})`}>
      <Badge x={30} y={0} progress={progress} />
      <text
        x={80}
        y={size * 0.36}
        fontFamily={FONTS.mono}
        fontWeight={700}
        fontSize={size}
        fill={isError(code) ? COLORS.warning : COLORS.text}
      >
        {`${code} ${statusText(code)}`}
      </text>
    </g>
  );
};

/** Lines of JSON: names in grey, values in white. (x, y) is the first baseline. */
export const JsonText: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly lines: readonly string[];
  readonly size?: number;
  readonly lineHeight?: number;
}> = ({ x, y, lines, size = 36, lineHeight = 52 }) => (
  <g>
    {lines.map((line, i) => (
      <text
        key={line}
        x={x}
        y={y + i * lineHeight}
        fontFamily={FONTS.mono}
        fontWeight={500}
        fontSize={size}
        fill={COLORS.text}
        style={{ whiteSpace: "pre" }}
      >
        {line.split(/("[a-z]+":)/).map((part, j) => (
          <tspan key={j} fill={part.endsWith(":") ? COLORS.muted : COLORS.text}>
            {part}
          </tspan>
        ))}
      </text>
    ))}
  </g>
);
