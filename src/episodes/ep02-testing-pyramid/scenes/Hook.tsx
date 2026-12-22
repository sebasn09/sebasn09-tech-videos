import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { AlertBadge } from "../../../components/badges";
import {
  BROWSER_BAR,
  BrowserWindow,
  MockButton,
} from "../../../components/BrowserWindow";
import { Canvas } from "../../../components/Canvas";
import { Cursor, type CursorStop } from "../../../components/Cursor";
import { progress, pulse } from "../../../components/motion";

const COLUMNS = 8;
const ROWS = 3;
const TILE = { width: 88, height: 72, gap: 14 };
const GRID = { x: 139, y: 900 };
const FIRST_TILES = 8;

/** One test at a time: each one drives the whole interface. */
const RUN_EVERY = 0.42;
/** "...desde la interfaz de usuario?" A button changes and tests break. */
const CHANGE = 3.8;

const BROWSER = { x: 160, y: 400, width: 760, height: 390 };
const BUTTON = { x: 560, y: 250 };

const STOPS: CursorStop[] = new Array(12).fill(0).map((_, i) => ({
  x: BROWSER.x + [250, 250, BUTTON.x][i % 3],
  y: BROWSER.y + BROWSER_BAR + [70, 160, BUTTON.y][i % 3],
  at: i * RUN_EVERY - 0.1,
  click: true,
}));

/** Tests through the interface pile up, run slowly and break together. */
export const Hook: React.FC = () => {
  const time = useSeconds();
  const changed = time >= CHANGE;
  const running = Math.floor(Math.min(time, CHANGE) / RUN_EVERY);
  const shake =
    time > CHANGE
      ? Math.sin((time - CHANGE) * 60) *
        14 *
        (1 - progress(time, CHANGE, CHANGE + 0.4))
      : 0;
  const alert = progress(time, CHANGE + 0.1, CHANGE + 0.3);

  return (
    <AbsoluteFill>
      <Canvas>
        <g transform={`translate(${shake} 0)`}>
          <BrowserWindow
            {...BROWSER}
            url="tienda.app/pedido"
            color={changed ? COLORS.warning : COLORS.stable}
          >
            {[70, 160].map((y, i) => (
              <g key={y}>
                <rect
                  x={50}
                  y={y - 34}
                  width={660}
                  height={68}
                  rx={14}
                  fill="none"
                  stroke={COLORS.line}
                  strokeWidth={4}
                />
                <rect
                  x={76}
                  y={y - 6}
                  width={[260, 380][i]}
                  height={12}
                  rx={6}
                  fill={COLORS.muted}
                />
              </g>
            ))}
            <MockButton
              x={changed ? 200 : BUTTON.x}
              y={BUTTON.y + 12}
              label={changed ? "Pagar" : "Comprar"}
              width={270}
              pressed={changed ? 0 : pulse(time % (RUN_EVERY * 3), 0.74, 0.3)}
            />
          </BrowserWindow>
          <Cursor
            stops={STOPS.filter(({ at }) => at < CHANGE)}
            time={Math.min(time, CHANGE)}
          />
          <AlertBadge
            x={BROWSER.x + BROWSER.width - 6}
            y={BROWSER.y + 6}
            progress={alert * 1.3}
          />
        </g>

        <text
          x={GRID.x}
          y={GRID.y - 32}
          fontFamily={FONTS.sans}
          fontWeight={700}
          fontSize={40}
          fill={COLORS.text}
        >
          Pruebas de interfaz
        </text>
        <g transform={`translate(${GRID.x + 780} ${GRID.y - 46})`}>
          <circle r={25} fill="none" stroke={COLORS.text} strokeWidth={5} />
          <path
            d="M 0 0 V -15"
            stroke={COLORS.text}
            strokeWidth={5}
            strokeLinecap="round"
            transform={`rotate(${time * 220})`}
          />
          <path
            d="M 0 0 V -10"
            stroke={COLORS.text}
            strokeWidth={5}
            strokeLinecap="round"
            transform={`rotate(${time * 30 + 90})`}
          />
        </g>

        {new Array(COLUMNS * ROWS).fill(0).map((_, i) => {
          const appears = i < FIRST_TILES ? -1 : 0.9 + (i - FIRST_TILES) * 0.1;
          const shown = progress(time, appears, appears + 0.2);
          // Most tests depended on the button that changed.
          const breaks = i % 4 !== 1;
          const failed = breaks && time > CHANGE + 0.15 + i * 0.025;
          const done = i < running;
          const isRunning = i === running && !changed;
          const color = failed
            ? COLORS.warning
            : done
              ? COLORS.text
              : COLORS.muted;
          const x = GRID.x + (i % COLUMNS) * (TILE.width + TILE.gap);
          const y = GRID.y + Math.floor(i / COLUMNS) * (TILE.height + TILE.gap);
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={shown}>
              <rect
                width={TILE.width}
                height={TILE.height}
                rx={12}
                fill={COLORS.surface}
                stroke={isRunning ? COLORS.brand : failed ? color : COLORS.line}
                strokeWidth={4}
              />
              {isRunning ? (
                <rect
                  x={12}
                  y={TILE.height / 2 - 5}
                  width={(TILE.width - 24) * ((time % RUN_EVERY) / RUN_EVERY)}
                  height={10}
                  rx={5}
                  fill={COLORS.brand}
                />
              ) : (
                <path
                  d={
                    failed
                      ? "M 33 25 L 55 47 M 55 25 L 33 47"
                      : done
                        ? "M 30 37 L 40 47 L 58 26"
                        : "M 32 36 H 56"
                  }
                  fill="none"
                  stroke={color}
                  strokeWidth={7}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}
      </Canvas>
    </AbsoluteFill>
  );
};
