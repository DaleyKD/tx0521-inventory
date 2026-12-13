export type Permission = "count" | "orders" | "items" | "people" | "admins";

export const ROLES = {
  viewer: { label: "Viewer", help: "Look only", can: [] },
  counter: { label: "Counter", help: "Record counts", can: ["count"] },
  quartermaster: { label: "Quartermaster", help: "Counts, orders and needs", can: ["count", "orders"] },
  admin: { label: "Admin", help: "Also manages items and people", can: ["count", "orders", "items", "people"] },
  system_admin: {
    label: "System Admin",
    help: "Everything, including other admins",
    can: ["count", "orders", "items", "people", "admins"],
  },
} as const satisfies Record<string, { label: string; help: string; can: readonly Permission[] }>;

export type Role = keyof typeof ROLES;

export function isRole(value: string): value is Role {
  return Object.hasOwn(ROLES, value);
}

export function can(role: Role, permission: Permission) {
  return (ROLES[role].can as readonly Permission[]).includes(permission);
}

/** Admins manage everyday roles. Only a System Admin may grant or change an admin role. */
export function canManageRole(actor: Role, target: Role) {
  if (!can(actor, "people")) return false;
  return can(actor, "admins") || (target !== "admin" && target !== "system_admin");
}

export const QUANTITY_FIELDS = {
  onHand: { label: "On Hand", permission: "count" },
  onOrder: { label: "On Order", permission: "orders" },
  needed: { label: "Needed", permission: "orders" },
} as const satisfies Record<string, { label: string; permission: Permission }>;

export type QuantityField = keyof typeof QUANTITY_FIELDS;
