import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { Connection } from "../../../components/Connection";
import { clickTime, Cursor, type CursorStop } from "../../../components/Cursor";
import { GitChange } from "../../../components/GitGraph";
import { progress, pulse } from "../../../components/motion";
import {
  MERGE_BUTTON,
  PullRequestCard,
} from "../../../components/PullRequestCard";
import { SceneTitle } from "../../../components/SceneTitle";
import { ModelGraph } from "../ModelGraph";

const CARD = { x: 130, y: 810 };
const PANELS = [
  { model: "git-flow", name: "Git Flow", x: 130 },
  { model: "trunk", name: "Trunk-Based", x: 555 },
] as const;
const PANEL = { y: 440, width: 395, height: 250 };

const PULL_REQUEST = 2.1; // "Pull Requests"
const REVIEW = 4.1; // "revisiones de código"
const TESTS = 5.3; // "pruebas automatizadas"
const MERGE: CursorStop = {
  x: CARD.x + MERGE_BUTTON.x + 98,
  y: CARD.y + MERGE_BUTTON.y + 14,
  at: 5.85,
  click: true,
};
const CLICK = clickTime(MERGE);

/** The same Pull Request serves both models. */
export const Common: React.FC = () => {
  const time = useSeconds();
  const card = progress(time, PULL_REQUEST - 0.15, PULL_REQUEST + 0.3);
  const arrived = pulse(time, CLICK + 0.35, 1);
  return (
    <AbsoluteFill>
      <Canvas>
        {PANELS.map(({ model, name, x }) => {
          const link = {
            from: { x: x + PANEL.width / 2, y: CARD.y },
            to: { x: x + PANEL.width / 2, y: PANEL.y + PANEL.height },
          };
          return (
            <g key={model}>
              <g opacity={card}>
                <Connection {...link} />
              </g>
              <rect
                x={x}
                y={PANEL.y}
                width={PANEL.width}
                height={PANEL.height}
                rx={24}
                fill={COLORS.surface}
                stroke={arrived > 0.3 ? COLORS.text : COLORS.line}
                strokeWidth={4}
              />
              <text
                x={x + PANEL.width / 2}
                y={PANEL.y + 58}
                textAnchor="middle"
                fontFamily={FONTS.sans}
                fontWeight={700}
                fontSize={42}
                fill={COLORS.text}
              >
                {name}
              </text>
              <ModelGraph
                model={model}
                x={x + 34}
                y={PANEL.y + 95}
                scale={0.41}
                drawn={progress(time, 0.3, 1.5, (t) => t)}
              />
              <GitChange
                time={time}
                legs={[{ ...link, start: CLICK, end: CLICK + 0.4 }]}
              />
            </g>
          );
        })}
        <g opacity={card} transform={`translate(0 ${(1 - card) * 60})`}>
          <PullRequestCard
            {...CARD}
            title="Pull Request"
            branch="feature/pago"
            checks={[
              {
                label: "Revisión de código",
                done: progress(time, REVIEW, REVIEW + 0.35),
              },
              {
                label: "Pruebas automatizadas",
                done: progress(time, TESTS, TESTS + 0.35),
              },
            ]}
            pressed={pulse(time, CLICK, 0.25)}
            merged={time > CLICK + 0.15}
          />
          <Cursor
            time={time}
            stops={[{ x: CARD.x + 700, y: CARD.y + 230, at: 0 }, MERGE]}
          />
        </g>
      </Canvas>
      <SceneTitle>En común</SceneTitle>
    </AbsoluteFill>
  );
};
