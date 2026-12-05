/**
 * Role-based access control. Pure and edge-safe (used by middleware and
 * server code). Server-side checks are authoritative; UI checks are cosmetic.
 */
export const ROLES = ["SUPER_ADMIN", "OPERATIONS", "LEGAL", "FINANCE", "SUPPORT", "PROVIDER", "CUSTOMER"] as const;
export type Role = (typeof ROLES)[number];

export const STAFF_ROLES: Role[] = ["SUPER_ADMIN", "OPERATIONS", "LEGAL", "FINANCE", "SUPPORT"];

export type Permission =
  | "admin:access"
  | "customers:read"
  | "customers:write"
  | "cases:read"
  | "cases:write"
  | "cases:read_assigned"
  | "documents:review"
  | "documents:read_sensitive"
  | "providers:manage"
  | "providers:verify"
  | "pricing:manage"
  | "payments:read"
  | "payments:refund"
  | "support:respond"
  | "users:manage_roles"
  | "self:read"
  | "self:write";

const matrix: Record<Role, Permission[]> = {
  SUPER_ADMIN: ["admin:access", "customers:read", "customers:write", "cases:read", "cases:write", "documents:review", "documents:read_sensitive", "providers:manage", "providers:verify", "pricing:manage", "payments:read", "payments:refund", "support:respond", "users:manage_roles"],
  OPERATIONS: ["admin:access", "customers:read", "customers:write", "cases:read", "cases:write", "documents:read_sensitive", "providers:manage", "support:respond"],
  LEGAL: ["admin:access", "customers:read", "cases:read", "cases:write", "documents:review", "documents:read_sensitive", "providers:verify"],
  FINANCE: ["admin:access", "customers:read", "payments:read", "payments:refund", "pricing:manage"],
  SUPPORT: ["admin:access", "customers:read", "cases:read", "support:respond"],
  PROVIDER: ["cases:read_assigned"],
  CUSTOMER: ["self:read", "self:write"],
};

export function can(role: Role | undefined | null, permission: Permission) {
  return !!role && matrix[role].includes(permission);
}

export function isStaff(role: Role | undefined | null) {
  return !!role && STAFF_ROLES.includes(role);
}

export function permissionsFor(role: Role) {
  return matrix[role];
}

export const roleLabels: Record<Role, string> = {
  SUPER_ADMIN: "Super admin",
  OPERATIONS: "Operations",
  LEGAL: "Legal",
  FINANCE: "Finance",
  SUPPORT: "Support",
  PROVIDER: "Provider",
  CUSTOMER: "Customer",
};
