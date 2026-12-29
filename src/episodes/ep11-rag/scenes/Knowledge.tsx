import { AbsoluteFill } from "remotion";
import { COLORS } from "../../../brand/theme";
import { useSeconds } from "../../../components/animation";
import { Canvas } from "../../../components/Canvas";
import { progress } from "../../../components/motion";
import { SceneTitle } from "../../../components/SceneTitle";
import { DocumentIcon } from "../Figures";
import { Note } from "../Note";
import { DOCUMENT_IDS, DOCUMENTS } from "../rag";
import { Box, Text } from "../Text";

const COLUMNS = 20;
const ROWS = 5;
const CELL = { width: 45, height: 58 } as const;
/** Where the answer is, among all the documents. */
const FOUND = [27, 51, 74];

/** "cientos de documentos técnicos", "una respuesta específica" */
const AT = { many: 1.1, search: 3.4, found: 4.7 };

/** Three kinds of documents, among hundreds. */
export const Knowledge: React.FC = () => {
  const time = useSeconds();
  const filled = progress(time, AT.many, AT.many + 1.6, (t) => t);
  const search = progress(time, AT.search, AT.search + 0.3);
  const found = progress(time, AT.found, AT.found + 0.35);
  return (
    <AbsoluteFill>
      <Canvas>
        {DOCUMENT_IDS.map((id, i) => (
          <g
            key={id}
            transform={`translate(${75 + i * 320} 446)`}
            opacity={progress(time, 0.2 + i * 0.2, 0.5 + i * 0.2)}
          >
            <Box width={290} height={286} />
            <DocumentIcon x={145} y={92} />
            <Text x={145} y={202} size={38} weight={800} anchor="middle">
              {DOCUMENTS[id].name}
            </Text>
            <Text
              x={145}
              y={250}
              size={31}
              weight={500}
              color={COLORS.stable}
              anchor="middle"
            >
              {DOCUMENTS[id].kind}
            </Text>
          </g>
        ))}
        {Array.from({ length: COLUMNS * ROWS }, (_, n) => {
          const on = FOUND.includes(n) ? found : 0;
          return (
            <g
              key={n}
              transform={`translate(${108 + (n % COLUMNS) * CELL.width} ${790 + Math.floor(n / COLUMNS) * CELL.height})`}
              opacity={
                filled * COLUMNS * ROWS > n
                  ? Math.max(1 - 0.65 * search, on)
                  : 0
              }
            >
              <DocumentIcon
                x={0}
                y={0}
                scale={0.34 + 0.12 * on}
                color={on > 0.5 ? COLORS.brand : COLORS.stable}
              />
            </g>
          );
        })}
        <g opacity={search}>
          <Box x={75} y={1086} width={930} height={96} color={COLORS.brand} />
          <Text x={540} y={1149} size={44} weight={800} anchor="middle">
            ¿Dónde está la respuesta?
          </Text>
        </g>
        <Note y={1236} quiet fontSize={34} opacity={progress(time, 0.6, 0.9)}>
          Dispositivo y documentos ficticios
        </Note>
      </Canvas>
      <SceneTitle fontSize={88}>Base de conocimiento</SceneTitle>
    </AbsoluteFill>
  );
};
