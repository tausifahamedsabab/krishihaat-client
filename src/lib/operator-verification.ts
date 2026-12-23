/**
 * Pure decision/update helpers for the admin operator-verification actions.
 * Kept free of React and API imports so they are unit-testable with Node's
 * built-in test runner (no DOM required).
 */

export interface VerifiableUser {
  id: string;
  role: string;
  isVerified: boolean;
  farmName?: string | null;
}

/**
 * A buyer who applied to become an operator: still role "user", unverified,
 * and has provided a farm/group name (the server's pending_operator filter).
 */
export function isPendingOperator(user: VerifiableUser): boolean {
  return user.role === "user" && !user.isVerified && Boolean(user.farmName);
}

export type OperatorVerificationAction = "verify" | "unverify" | "none";

/**
 * Operator rows only. An unverified operator (e.g. after an admin removed
 * verification) must offer "Verify", a verified one "Unverify"; everyone
 * else gets no action.
 */
export function getOperatorVerificationAction(user: VerifiableUser): OperatorVerificationAction {
  if (user.role !== "operator") return "none";
  return user.isVerified ? "unverify" : "verify";
}

/** Replaces one user row in place after a successful admin action. */
export function replaceUser<T extends { id: string }>(users: T[], updated: T): T[] {
  return users.map((user) => (user.id === updated.id ? { ...user, ...updated } : user));
}

export interface VerificationActionResult<T> {
  users: T[];
  updated?: T;
  error?: unknown;
}

/**
 * Runs an admin action and returns the next list state:
 * - success: the target row is updated immediately (no reload required),
 * - failure: the previous list (and therefore the previous verification
 *   status) is returned unchanged together with the error.
 */
export async function runVerificationAction<T extends { id: string }>(
  users: T[],
  target: T,
  action: (id: string) => Promise<T>,
): Promise<VerificationActionResult<T>> {
  try {
    const updated = await action(target.id);
    return { users: replaceUser(users, updated), updated };
  } catch (error) {
    return { users, error };
  }
}
