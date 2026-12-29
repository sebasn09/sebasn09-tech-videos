import { COLORS } from "../../brand/theme";

export type ClientKind = "web" | "mobile" | "service";

/** Icon of a client, about 110 px wide. (x, y) is its center. In an <svg>. */
export const ClientIcon: React.FC<{
  readonly kind: ClientKind;
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
}> = ({ kind, x, y, scale = 1 }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    fill="none"
    stroke={COLORS.text}
    strokeWidth={6}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {kind === "web" ? (
      <>
        <rect x={-54} y={-40} width={108} height={72} rx={10} />
        <path d="M -54 -20 H 54 M -24 48 H 24" />
      </>
    ) : null}
    {kind === "mobile" ? (
      <>
        <rect x={-30} y={-50} width={60} height={100} rx={12} />
        <path d="M -8 34 H 8" />
      </>
    ) : null}
    {kind === "service" ? (
      <>
        <rect x={-50} y={-44} width={100} height={38} rx={8} />
        <rect x={-50} y={8} width={100} height={38} rx={8} />
        <path d="M -30 -25 H -28 M -30 27 H -28 M 0 -25 H 28 M 0 27 H 28" />
      </>
    ) : null}
  </g>
);
