/**
 * The simulated API of the episode. Every scene reads its orders, requests and
 * responses from here, so the state of the orders is always the same. The
 * status codes are examples: each method has other valid answers.
 */
export type Status = "pendiente" | "en curso" | "completada";

/** What a client can write. The server assigns the id. */
export type WritableOrder = {
  readonly cliente: string;
  readonly servicio: string;
  readonly estado: Status;
};
export type Order = WritableOrder & { readonly id: number };

const STATUS_TEXT = {
  200: "OK",
  201: "Created",
  204: "No Content",
  404: "Not Found",
} as const;
export type StatusCode = keyof typeof STATUS_TEXT;
export const statusText = (code: StatusCode) => STATUS_TEXT[code];

export type Method = "GET" | "POST" | "PUT" | "DELETE";
export type HttpExchange = {
  readonly method: Method;
  readonly path: string;
  /** Lines of JSON. Undefined when the message has no body. */
  readonly requestBody?: readonly string[];
  readonly status: StatusCode;
  readonly responseBody?: readonly string[];
  /** Orders that the server keeps before and after the request. */
  readonly before: readonly Order[];
  readonly after: readonly Order[];
};

const ORDER_ID = 104;
export const COLLECTION = "/orders";
const ITEM = `${COLLECTION}/${ORDER_ID}`;

export const ORDERS: readonly Order[] = [
  {
    id: 101,
    cliente: "Clínica Norte",
    servicio: "Instalar router",
    estado: "completada",
  },
  {
    id: 102,
    cliente: "Hotel Brisa",
    servicio: "Revisar cámara",
    estado: "en curso",
  },
  {
    id: 103,
    cliente: "Café Lumbre",
    servicio: "Cambiar sensor",
    estado: "pendiente",
  },
];

const NEW_ORDER: WritableOrder = {
  cliente: "Taller Sol",
  servicio: "Reparar panel",
  estado: "pendiente",
};
/** PUT sends every writable field, also the ones that stay the same. */
const REPLACEMENT: WritableOrder = {
  cliente: "Taller Sol",
  servicio: "Cambiar panel",
  estado: "en curso",
};

/** Valid JSON in three lines, short enough for a phone. */
const toJson = (order: WritableOrder & { readonly id?: number }) => [
  `{ ${order.id ? `"id": ${order.id}, ` : ""}"cliente": "${order.cliente}",`,
  `  "servicio": "${order.servicio}",`,
  `  "estado": "${order.estado}" }`,
];

const created: Order = { id: ORDER_ID, ...NEW_ORDER };
const replaced: Order = { id: ORDER_ID, ...REPLACEMENT };
const withCreated = [...ORDERS, created];
const withReplaced = [...ORDERS, replaced];

export const EXCHANGES = {
  list: {
    method: "GET",
    path: COLLECTION,
    status: 200,
    // Shortened: "…" stands for the other fields of each order.
    responseBody: ORDERS.map(
      ({ id }, i) =>
        `${i === 0 ? "[" : " "} { "id": ${id}, … }${i === ORDERS.length - 1 ? " ]" : ","}`,
    ),
    before: ORDERS,
    after: ORDERS,
  },
  create: {
    method: "POST",
    path: COLLECTION,
    requestBody: toJson(NEW_ORDER),
    status: 201,
    responseBody: toJson(created),
    before: ORDERS,
    after: withCreated,
  },
  replace: {
    method: "PUT",
    path: ITEM,
    requestBody: toJson(REPLACEMENT),
    status: 200,
    responseBody: toJson(replaced),
    before: withCreated,
    after: withReplaced,
  },
  remove: {
    method: "DELETE",
    path: ITEM,
    status: 204,
    before: withReplaced,
    after: ORDERS,
  },
  missing: {
    method: "GET",
    path: ITEM,
    status: 404,
    before: ORDERS,
    after: ORDERS,
  },
} as const satisfies Record<string, HttpExchange>;
export const DELETED_ID = ORDER_ID;
