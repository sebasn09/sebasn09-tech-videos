import { COLORS } from "../../brand/theme";
import { mix } from "../../components/motion";

/**
 * Simulated costs of one web application, in USD per month. They are not the
 * prices of any provider. Every scene reads them from here.
 */
export const RESOURCE_IDS = [
  "compute",
  "storage",
  "database",
  "network",
] as const;
export type ResourceId = (typeof RESOURCE_IDS)[number];
export type Costs = Readonly<Record<ResourceId, number>>;

export const RESOURCES: Record<
  ResourceId,
  {
    readonly name: string;
    readonly color: string;
    /** Contracted capacity, or what is used each month. */
    readonly billing: "provisioned" | "usage";
  }
> = {
  compute: { name: "Servidores", color: COLORS.brand, billing: "provisioned" },
  storage: { name: "Almacenamiento", color: COLORS.stable, billing: "usage" },
  database: {
    name: "Base de datos",
    color: COLORS.muted,
    billing: "provisioned",
  },
  network: { name: "Red", color: COLORS.text, billing: "usage" },
};

export const INITIAL: Costs = {
  compute: 20,
  storage: 10,
  database: 15,
  network: 5,
};
export const GROWTH: Costs = {
  compute: 60,
  storage: 15,
  database: 25,
  network: 20,
};

/**
 * What changes between GROWTH and OPTIMIZED, with the same requests:
 * three large servers become two medium ones, and extra capacity is only paid
 * at the peaks.
 */
export const SAVINGS = {
  rightsizing: { resource: "compute", amount: -30 },
  autoscaling: { resource: "compute", amount: 5 },
  /** Old copies that nobody opens. */
  cleanup: { resource: "storage", amount: -5 },
  /** Transfers that a cache avoids. The rest of the network is needed. */
  cache: { resource: "network", amount: -10 },
} as const satisfies Record<
  string,
  { readonly resource: ResourceId; readonly amount: number }
>;

/** GROWTH with some of the changes applied, each one from 0 to 1. */
export const costsAfter = (
  applied: Partial<Record<keyof typeof SAVINGS, number>>,
): Costs => {
  const costs = { ...GROWTH } as Record<ResourceId, number>;
  for (const key of Object.keys(applied) as (keyof typeof SAVINGS)[]) {
    const { resource, amount } = SAVINGS[key];
    costs[resource] += amount * (applied[key] ?? 0);
  }
  return costs;
};
export const OPTIMIZED = costsAfter({
  rightsizing: 1,
  autoscaling: 1,
  cleanup: 1,
  cache: 1,
});

export const mixCosts = (from: Costs, to: Costs, t: number): Costs => ({
  compute: mix(from.compute, to.compute, t),
  storage: mix(from.storage, to.storage, t),
  database: mix(from.database, to.database, t),
  network: mix(from.network, to.network, t),
});
/** Sum of the rounded amounts, so it always matches the rows on screen. */
export const totalOf = (costs: Costs) =>
  RESOURCE_IDS.reduce((sum, id) => sum + Math.round(costs[id]), 0);
export const dollars = (amount: number) => `$${Math.round(amount)}`;

/**
 * Requests per second, and average CPU of each server. The load is the same
 * before and after: 3 large x 30 % = 2 medium x 60 %, as a medium server has
 * 75 % of the capacity (and of the price) of a large one. A single large
 * server would be at 90 %, without room for peaks or failures.
 */
export const REQUESTS = { initial: 100, growth: 300 } as const;
export const CPU = { oversized: 30, rightsized: 60 } as const;
export const SERVER_SIZE = { large: 1, medium: 0.75 } as const;
