import { COLORS, FONTS } from "../../brand/theme";
import { progress } from "../../components/motion";

export type Note = { at: number; branch?: string; text: string };

/** One explanation at a time, below the graph. Render inside an <svg>. */
export const GraphNote: React.FC<{
  readonly notes: readonly Note[];
  readonly time: number;
  readonly y?: number;
}> = ({ notes, time, y = 1238 }) => {
  const note = notes.filter(({ at }) => time >= at).at(-1);
  return note ? (
    <text
      x={540}
      y={y}
      textAnchor="middle"
      fontFamily={FONTS.sans}
      fontWeight={700}
      fontSize={44}
      fill={COLORS.text}
      opacity={progress(time, note.at, note.at + 0.2)}
    >
      {note.branch ? (
        <tspan
          fontFamily={FONTS.mono}
          fill={note.branch === "main" ? COLORS.brand : COLORS.text}
        >
          {`${note.branch}: `}
        </tspan>
      ) : null}
      {note.text}
    </text>
  ) : null;
};
