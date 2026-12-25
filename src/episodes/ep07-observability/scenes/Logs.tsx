import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { LOG_HEIGHT, LogEntry } from "../../../components/LogEntry";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { Note } from "../Note";
import { LOGS, TIMEOUT_LOG } from "../telemetry";
import { TRACE_TAG, TraceTag } from "../TraceTag";

/** From "registran eventos individuales". */
const EVENTS = [0.7, 1.2, 1.8, 2.5, 2.9];
/** "aportan detalles" */
const DETAIL = 3.5;

const CONSOLE = { x: 75, y: 448, width: 930, height: 716 };

export const Logs: React.FC = () => {
  const time = useSeconds();
  const detail = progress(time, DETAIL, DETAIL + 0.3);
  return (
    <AbsoluteFill>
      <Canvas>
        <g opacity={progress(time, 0.2, 0.5)}>
          <rect
            {...CONSOLE}
            rx={24}
            fill={COLORS.surface}
            stroke={COLORS.line}
            strokeWidth={4}
          />
          <path
            d={`M ${CONSOLE.x} ${CONSOLE.y + 88} H ${CONSOLE.x + CONSOLE.width}`}
            stroke={COLORS.line}
            strokeWidth={4}
          />
          <text
            x={CONSOLE.x + 34}
            y={CONSOLE.y + 59}
            fontFamily={FONTS.sans}
            fontWeight={700}
            fontSize={42}
            fill={COLORS.text}
          >
            Consola
          </text>
          <TraceTag
            x={CONSOLE.x + CONSOLE.width - TRACE_TAG.width - 22}
            y={CONSOLE.y + 18}
          />
        </g>
        {LOGS.map((log, i) => (
          <g key={log.time} opacity={i === TIMEOUT_LOG ? 1 : 1 - 0.55 * detail}>
            <LogEntry
              x={CONSOLE.x + 18}
              y={CONSOLE.y + 108 + i * LOG_HEIGHT}
              width={CONSOLE.width - 36}
              log={log}
              progress={progress(time, EVENTS[i], EVENTS[i] + 0.25)}
              focus={i === TIMEOUT_LOG ? detail : 0}
            />
          </g>
        ))}
        <Note y={1226} opacity={progress(time, 0.5, 0.8)} quiet fontSize={36}>
          Cada entrada es un evento · Datos simulados
        </Note>
      </Canvas>
      <SceneTitle>Logs</SceneTitle>
    </AbsoluteFill>
  );
};
