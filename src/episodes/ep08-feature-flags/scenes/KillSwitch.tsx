import { AbsoluteFill, interpolate } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { clamp, useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { MetricChart } from "../../../components/MetricChart";
import { progress, pulse } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DeployCounter } from "../DeployCounter";
import { ERRORS, formatPercent, FULL, OFF } from "../flag";
import { FLAG_CARD, FlagCard } from "../FlagCard";
import { Implementations } from "../Implementations";
import { Note } from "../Note";

/** "detectas problemas" */
const FAILS = 0.7;
/** "desactivarlo" */
const DISABLED = 2.3;
/** "sin necesidad de realizar un nuevo despliegue" */
const NO_DEPLOY = 3.4;

const CHART = { x: 75, y: 440, width: 930, height: 182 };
const FLAG_Y = 642;

const errorsAt = (time: number) =>
  interpolate(
    time,
    [FAILS, FAILS + 1.1, DISABLED + 0.3, DISABLED + 1.3],
    [ERRORS.normal, ERRORS.peak, ERRORS.peak, ERRORS.normal],
    clamp,
  ) +
  0.06 * Math.sin(time * 9);

export const KillSwitch: React.FC = () => {
  const time = useSeconds();
  const on = 1 - progress(time, DISABLED, DISABLED + 0.25);
  const errors = errorsAt(time);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.15, 0.4)}>
          <MetricChart
            {...CHART}
            label="Errores de pago (simulados)"
            value={(t) => 0.08 + (0.92 * errorsAt(t)) / ERRORS.max}
            threshold={0.08 + (0.92 * ERRORS.limit) / ERRORS.max}
            range={[0, 6]}
            now={time}
          />
          <text
            x={CHART.x + CHART.width - 24}
            y={CHART.y + 60}
            textAnchor="end"
            fontFamily={FONTS.mono}
            fontWeight={700}
            fontSize={54}
            fill={errors > ERRORS.limit ? COLORS.warning : COLORS.text}
          >
            {formatPercent(errors)}
          </text>
          <FlagCard
            y={FLAG_Y}
            on={on}
            detail={on > 0.5 ? "Regla: 100 % de clientes" : "Desactivada"}
            pulse={pulse(time, DISABLED, 0.8)}
          />
          <Implementations
            time={time}
            from={FLAG_Y + FLAG_CARD.height}
            y={864}
            rulesAt={(t) => (t < DISABLED + 0.1 ? FULL : OFF)}
            newActive={on}
          />
        </g>
        <DeployCounter
          y={1116}
          progress={progress(time, NO_DEPLOY, NO_DEPLOY + 0.35)}
        />
        <Note
          y={1244}
          opacity={progress(time, DISABLED + 0.5, DISABLED + 0.8)}
          quiet
          fontSize={36}
        >
          No revierte cobros ni cambios en la base de datos
        </Note>
      </Canvas>
      <SceneTitle>Kill switch</SceneTitle>
    </AbsoluteFill>
  );
};
