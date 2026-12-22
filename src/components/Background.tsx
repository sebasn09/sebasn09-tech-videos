import { AbsoluteFill } from "remotion";
import { COLORS } from "../brand/theme";

export const Background: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.background }}>
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        maskImage:
          "radial-gradient(ellipse 75% 50% at 50% 42%, black 20%, transparent 100%)",
      }}
    />
  </AbsoluteFill>
);
