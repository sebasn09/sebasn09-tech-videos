/**
 * The simulated RAG system of the episode. Every scene reads its documents,
 * chunks, vectors, search results and answer from here. The device and its
 * documents are fictional, and the positions are not real embeddings: they are
 * chosen by hand, in two dimensions, so that similar texts are close.
 */
export const DEVICE = "Lumo S2";
/** The question, in the lines in which it is shown. */
export const QUESTION = ["¿Cómo reconecto mi", "dispositivo a Wi-Fi?"] as const;
export const QUESTION_TEXT = QUESTION.join(" ");

export type DocumentId = "manual" | "guide" | "notes";
export const DOCUMENTS: Record<
  DocumentId,
  { readonly name: string; readonly kind: string; readonly short: string }
> = {
  manual: { name: "Manual S2", kind: "Manual", short: "Manual" },
  guide: { name: "Guía de fallas", kind: "Solución de fallas", short: "Guía" },
  notes: { name: "Ficha técnica", kind: "Documentación", short: "Ficha" },
};
export const DOCUMENT_IDS = Object.keys(DOCUMENTS) as DocumentId[];

/** Position from 0 to 1 in the illustrative plane. */
type Vector = readonly [number, number];
export type Chunk = {
  readonly document: DocumentId;
  readonly page: number;
  readonly text: string;
  readonly vector: Vector;
};

const CHUNKS: readonly Chunk[] = [
  {
    document: "manual",
    page: 12,
    text: "Pulsa el botón durante 5 segundos",
    vector: [0.78, 0.62],
  },
  {
    document: "guide",
    page: 3,
    text: "Con la luz azul, elige tu red",
    vector: [0.61, 0.8],
  },
  {
    document: "notes",
    page: 2,
    text: "Solo admite redes de 2,4 GHz",
    vector: [0.87, 0.82],
  },
  {
    document: "manual",
    page: 4,
    text: "La batería dura 12 meses",
    vector: [0.2, 0.32],
  },
  {
    document: "guide",
    page: 7,
    text: "Limpia el sensor con un paño seco",
    vector: [0.36, 0.62],
  },
  {
    document: "notes",
    page: 1,
    text: "Mide 6 cm y pesa 80 gramos",
    vector: [0.52, 0.2],
  },
];
export const QUESTION_VECTOR: Vector = [0.72, 0.7];

const distance = (a: Vector, b: Vector) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** All the chunks, the closest to the question first. */
export const RANKED = [...CHUNKS].sort(
  (a, b) =>
    distance(a.vector, QUESTION_VECTOR) - distance(b.vector, QUESTION_VECTOR),
);
/** What the search returns: text and source, not only vectors. */
export const RETRIEVED = RANKED.slice(0, 3);

export const vectorText = ([x, y]: Vector) =>
  `[${x.toFixed(2)}, ${y.toFixed(2)}, …]`;
export const sourceOf = ({ document, page }: Chunk) =>
  `${DOCUMENTS[document].name} · p. ${page}`;
export const shortSourceOf = ({ document, page }: Chunk) =>
  `${DOCUMENTS[document].short}, p. ${page}`;

/** Each step of the answer cites the chunk that supports it. */
export const ANSWER = [
  { text: "Pulsa el botón 5 segundos", source: 1 },
  { text: "Con la luz azul, elige tu red", source: 2 },
  { text: "Usa una red de 2,4 GHz", source: 3 },
] as const;
