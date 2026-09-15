import type { components } from "@/lib/api/generated/schema";

export type Entitlement = components["schemas"]["Entitlement"];
export type EntitlementSnapshot = components["schemas"]["EntitlementSnapshot"];

function findEntitlement(snapshot: EntitlementSnapshot, key: string): Entitlement | undefined {
  return snapshot.entitlements.find((entitlement) => entitlement.key === key);
}

/** Presentation helper only. The server must authorize every action independently. */
export function canUse(snapshot: EntitlementSnapshot, feature: string): boolean {
  return findEntitlement(snapshot, feature)?.enabled ?? false;
}

export function getLimit(snapshot: EntitlementSnapshot, feature: string): number | null {
  return findEntitlement(snapshot, feature)?.limit ?? null;
}

export function getRemaining(snapshot: EntitlementSnapshot, feature: string): number | null {
  const entitlement = findEntitlement(snapshot, feature);
  if (entitlement?.limit === undefined) return null;
  return Math.max(0, entitlement.limit - (entitlement.used ?? 0));
}

export function getActionCost(snapshot: EntitlementSnapshot, actionKey: string): number | null {
  return findEntitlement(snapshot, actionKey)?.actionCost ?? null;
}
