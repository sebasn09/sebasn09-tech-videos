import { COLORS, FONTS } from "../brand/theme";
import { CheckBadge } from "./badges";
import { MockButton } from "./BrowserWindow";

export const PULL_REQUEST_SIZE = { width: 820, height: 440 } as const;

/** Center of the merge button, relative to the card. */
export const MERGE_BUTTON = { x: 660, y: 380 } as const;

/** Pull Request with its checks. Render inside an <svg>. */
export const PullRequestCard: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly title: string;
  readonly branch: string;
  /** `done` goes from 0 (pending) to 1 (passed). */
  readonly checks: readonly { readonly label: string; readonly done: number }[];
  readonly pressed?: number;
  readonly merged?: boolean;
}> = ({ x, y, title, branch, checks, pressed = 0, merged = false }) => {
  const ready = checks.every(({ done }) => done === 1);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        {...PULL_REQUEST_SIZE}
        rx={24}
        fill={COLORS.surface}
        stroke={merged ? COLORS.text : COLORS.stable}
        strokeWidth={4}
      />
      {/* Pull Request symbol */}
      <g
        fill="none"
        stroke={COLORS.brand}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx={52} cy={40} r={10} />
        <circle cx={52} cy={100} r={10} />
        <circle cx={94} cy={100} r={10} />
        <path d="M 52 50 V 90 M 94 90 V 58 Q 94 42 76 42 M 84 32 L 74 42 L 84 52" />
      </g>
      <text
        x={130}
        y={62}
        fontFamily={FONTS.sans}
        fontWeight={800}
        fontSize={48}
        fill={COLORS.text}
      >
        {title}
      </text>
      <text
        x={130}
        y={112}
        fontFamily={FONTS.mono}
        fontWeight={500}
        fontSize={34}
        fill={COLORS.stable}
      >
        {branch}
      </text>
      <path
        d={`M 0 142 H ${PULL_REQUEST_SIZE.width}`}
        stroke={COLORS.line}
        strokeWidth={4}
      />
      {checks.map(({ label, done }, i) => (
        <g key={label}>
          <circle
            cx={72}
            cy={194 + i * 80}
            r={27}
            fill="none"
            stroke={COLORS.muted}
            strokeWidth={5}
            strokeDasharray="10 9"
          />
          <CheckBadge x={72} y={194 + i * 80} progress={done} />
          <text
            x={130}
            y={208 + i * 80}
            fontFamily={FONTS.sans}
            fontWeight={600}
            fontSize={42}
            fill={COLORS.text}
            opacity={0.65 + 0.35 * done}
          >
            {label}
          </text>
        </g>
      ))}
      <g opacity={ready ? 1 : 0.35}>
        <MockButton
          {...MERGE_BUTTON}
          label={merged ? "Integrado" : "Merge"}
          pressed={pressed}
        />
      </g>
    </g>
  );
};
