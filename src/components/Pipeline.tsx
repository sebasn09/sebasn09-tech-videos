import { COLORS, FONTS } from "../brand/theme";

const GAP = 56;

/**
 * Stages that run one after another. `run` counts the finished stages: 1.5
 * means that the second one is halfway. Render inside an <svg>.
 */
export const Pipeline: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly stages: readonly string[];
  readonly run: number;
  /** Stage that stops the pipeline, drawn in amber with a cross. */
  readonly blockedStage?: number;
}> = ({ x, y, width, height, stages, run, blockedStage }) => {
  const box = (width - GAP * (stages.length - 1)) / stages.length;
  return (
    <g transform={`translate(${x} ${y})`}>
      {stages.map((stage, i) => {
        const done = Math.min(1, Math.max(0, run - i));
        const blocked = i === blockedStage;
        const left = i * (box + GAP);
        return (
          <g key={stage} transform={`translate(${left} 0)`}>
            {i > 0 ? (
              <path
                d={`M ${-GAP + 10} ${height / 2} H -12 m -13 -11 l 13 11 l -13 11`}
                fill="none"
                stroke={done > 0 ? COLORS.text : COLORS.muted}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            <rect
              width={box}
              height={height}
              rx={20}
              fill={COLORS.surface}
              stroke={
                blocked ? COLORS.warning : done > 0 ? COLORS.text : COLORS.line
              }
              strokeWidth={4}
            />
            <text
              x={box / 2}
              y={58}
              textAnchor="middle"
              fontFamily={FONTS.sans}
              fontWeight={700}
              fontSize={42}
              fill={COLORS.text}
            >
              {stage}
            </text>
            {blocked ? (
              <path
                d={`M ${box / 2 - 16} ${height - 58} l 32 32 m 0 -32 l -32 32`}
                stroke={COLORS.warning}
                strokeWidth={9}
                strokeLinecap="round"
              />
            ) : done === 1 ? (
              <path
                d={`M ${box / 2 - 20} ${height - 42} l 14 14 l 26 -30`}
                fill="none"
                stroke={COLORS.text}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <>
                <rect
                  x={36}
                  y={height - 46}
                  width={box - 72}
                  height={12}
                  rx={6}
                  fill={COLORS.line}
                />
                <rect
                  x={36}
                  y={height - 46}
                  width={(box - 72) * done}
                  height={12}
                  rx={6}
                  fill={COLORS.text}
                />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};
