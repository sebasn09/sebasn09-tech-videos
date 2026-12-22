import { COLORS, FONTS } from "../brand/theme";

/** A piece of code: plain text or highlighted. */
export type CodeToken =
  | string
  | { readonly text: string; readonly color: string };

/** Code snippet, revealed character by character. Render inside an <svg>. */
export const CodeCard: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly lines: readonly (readonly CodeToken[])[];
  readonly fontSize?: number;
  /** 0 hides the code, 1 shows all of it. */
  readonly typed?: number;
}> = ({ x, y, width, lines, fontSize = 34, typed = 1 }) => {
  const lineHeight = fontSize * 1.55;
  const tokens = lines.map((line) =>
    line.map((token) =>
      typeof token === "string" ? { text: token, color: COLORS.stable } : token,
    ),
  );
  const total = tokens.flat().reduce((n, { text }) => n + text.length, 0);
  let left = Math.round(total * typed);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={width}
        height={lines.length * lineHeight + 48}
        rx={20}
        fill={COLORS.surface}
        stroke={COLORS.line}
        strokeWidth={3}
      />
      {tokens.map((line, i) => (
        <text
          key={i}
          x={32}
          y={24 + lineHeight * (i + 0.7)}
          fontFamily={FONTS.mono}
          fontWeight={500}
          fontSize={fontSize}
          style={{ whiteSpace: "pre" }}
        >
          {line.map(({ text, color }, j) => {
            const shown = text.slice(0, Math.max(0, left));
            left -= text.length;
            return (
              <tspan key={j} fill={color}>
                {shown}
              </tspan>
            );
          })}
        </text>
      ))}
    </g>
  );
};
