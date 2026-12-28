import { COLORS } from "../../brand/theme";

/**
 * Illustrative model of the flag. Every scene evaluates it from here, so the
 * same user always gets the same payment for the same rules.
 */
export const FLAG = "payment_v2";

export type Variant = "current" | "new";
export const VARIANTS: Record<
  Variant,
  { readonly name: string; readonly color: string }
> = {
  current: { name: "Pago actual", color: COLORS.stable },
  new: { name: "Pago nuevo", color: COLORS.brand },
};

export type User = {
  readonly group: "team" | "customer";
  /** 0-99. It belongs to the user and does not change between requests. */
  readonly bucket: number;
};

export type Rules = {
  readonly enabled: boolean;
  readonly team: boolean;
  /** Customers whose bucket is below it get the new payment. */
  readonly percentage: number;
};

export const evaluate = (user: User, rules: Rules): Variant => {
  if (!rules.enabled) {
    return "current";
  }
  const included =
    user.group === "team" ? rules.team : user.bucket < rules.percentage;
  return included ? "new" : "current";
};

export const OFF: Rules = { enabled: false, team: false, percentage: 0 };

/** Order of the rollout. */
export const STAGES = [
  { label: "Equipo", rules: { enabled: true, team: true, percentage: 0 } },
  ...[10, 25, 50, 100].map((percentage) => ({
    label: `${percentage} %`,
    rules: { enabled: true, team: true, percentage },
  })),
] as const satisfies readonly { label: string; rules: Rules }[];
export const FULL = STAGES[STAGES.length - 1].rules;

export const TEAM: readonly User[] = [12, 37, 61, 88].map((bucket) => ({
  group: "team",
  bucket,
}));

const CUSTOMER_COUNT = 20;
/** Evenly spread buckets, so each percentage is exact, in a mixed order. */
export const CUSTOMERS: readonly User[] = new Array(CUSTOMER_COUNT)
  .fill(0)
  .map((_, i) => ({
    group: "customer",
    bucket: ((i * 7 + 3) % CUSTOMER_COUNT) * (100 / CUSTOMER_COUNT),
  }));

/** Payment errors, in percent of the requests. Simulated. */
export const ERRORS = { normal: 0.4, limit: 2, peak: 7.5, max: 15 } as const;
export const formatPercent = (value: number) =>
  `${value.toFixed(1).replace(".", ",")} %`;
