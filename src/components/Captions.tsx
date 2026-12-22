import type { Caption } from "@remotion/captions";
import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONTS, LAYOUT } from "../brand/theme";

const HOLD_MS = 250;

const paginate = (captions: Caption[]) => {
  const pages: Caption[][] = [[]];
  for (const caption of captions) {
    pages[pages.length - 1].push(caption);
    if (caption.pageBreakAfter) {
      pages.push([]);
    }
  }
  return pages.filter((page) => page.length > 0);
};

/** Caption pages follow `pageBreakAfter`; the spoken word is highlighted. */
export const Captions: React.FC<{ readonly captions: Caption[] }> = ({
  captions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const pages = useMemo(() => paginate(captions), [captions]);
  const page = pages.find((words, i) => {
    const end = words[words.length - 1].endMs + HOLD_MS;
    const next = pages[i + 1]?.[0].startMs ?? Infinity;
    return ms >= words[0].startMs && ms < Math.min(end, next);
  });

  if (!page) {
    return null;
  }

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: LAYOUT.captionsTop,
          left: LAYOUT.marginX,
          right: LAYOUT.marginX,
          height: LAYOUT.captionsHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONTS.sans,
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 1.25,
            textAlign: "center",
            textWrap: "balance",
          }}
        >
          {page.map((word) => (
            <span
              key={word.startMs}
              style={{
                color:
                  ms >= word.startMs && ms < word.endMs
                    ? COLORS.brand
                    : COLORS.text,
                opacity: ms < word.startMs ? 0.62 : 1,
              }}
            >
              {word.text}
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
