export const USER_ROLES = ["user", "operator", "admin"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string | null;
  district: string | null;
  address: string | null;
  farmName: string | null;
  role: UserRole;
  isVerified: boolean;
  operatorRejectionReason?: string | null;
}

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}

/** Maps a Better Auth session user record to the app's SessionUser shape. */
export function toSessionUser(raw: unknown): SessionUser | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }

  const record = raw as Record<string, unknown>;
  const id = record.id;
  const name = record.name;
  const email = record.email;

  if (typeof id !== "string" || typeof name !== "string" || typeof email !== "string") {
    return null;
  }

  const roleValue = record.role;
  const role: UserRole =
    typeof roleValue === "string" && (USER_ROLES as readonly string[]).includes(roleValue)
      ? (roleValue as UserRole)
      : "user";

  return {
    id,
    name,
    email,
    image: stringOrNull(record.image),
    phone: stringOrNull(record.phone),
    district: stringOrNull(record.district),
    address: stringOrNull(record.address),
    farmName: stringOrNull(record.farmName),
    role,
    isVerified: record.isVerified === true,
    operatorRejectionReason:
      typeof record.operatorRejectionReason === "string" ? record.operatorRejectionReason : null,
  };
}

/** Actual product-creation page for selling a harvest (verified operators only). */
export const SELL_HARVEST_PATH = "/dashboard/operator/batches/new";

/**
 * Destination for "Sell Your Harvest" buttons.
 * Authenticated users go straight to the selling page (AuthGuard still
 * enforces operator/verification rules there). Unauthenticated users go to
 * login with `next` preserved so they can choose Login or Register and
 * land back on the selling page afterwards.
 */
export function getSellHarvestHref(isAuthenticated: boolean): string {
  return isAuthenticated
    ? SELL_HARVEST_PATH
    : `/login?next=${encodeURIComponent(SELL_HARVEST_PATH)}`;
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "operator":
      return "/dashboard/operator";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/dashboard/user";
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case "operator":
      return "Operator";
    case "admin":
      return "Admin";
    default:
      return "Buyer";
  }
}
