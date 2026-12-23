import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getOperatorVerificationAction,
  isPendingOperator,
  replaceUser,
  runVerificationAction,
  type VerifiableUser,
} from "../src/lib/operator-verification.ts";

function user(overrides: Partial<VerifiableUser> = {}): VerifiableUser {
  return { id: "u1", role: "operator", isVerified: false, farmName: null, ...overrides };
}

test("pending operator application gets the Verify/Reject actions", () => {
  const pending = user({ role: "user", isVerified: false, farmName: "Nabin Farmers" });
  assert.equal(isPendingOperator(pending), true);
  // Pending applications are handled by their own Verify/Reject branch.
  assert.equal(getOperatorVerificationAction(pending), "none");
});

test("unverified operator shows Verify (the production bug)", () => {
  const unverifiedOperator = user({ role: "operator", isVerified: false });
  assert.equal(isPendingOperator(unverifiedOperator), false);
  assert.equal(getOperatorVerificationAction(unverifiedOperator), "verify");
});

test("verified operator shows Unverify", () => {
  assert.equal(getOperatorVerificationAction(user({ role: "operator", isVerified: true })), "unverify");
});

test("buyer gets no verification action", () => {
  assert.equal(getOperatorVerificationAction(user({ role: "user", isVerified: false })), "none");
  assert.equal(getOperatorVerificationAction(user({ role: "user", isVerified: true })), "none");
});

test("admin gets no verification action", () => {
  assert.equal(getOperatorVerificationAction(user({ role: "admin", isVerified: true })), "none");
  assert.equal(getOperatorVerificationAction(user({ role: "admin", isVerified: false })), "none");
});

test("successful verification updates the status immediately", async () => {
  const users: VerifiableUser[] = [user({ id: "a" }), user({ id: "b", isVerified: true })];
  const result = await runVerificationAction(users, users[0], async (id) =>
    user({ id, isVerified: true, role: "operator" }),
  );

  assert.equal(result.error, undefined);
  assert.equal(result.updated?.isVerified, true);
  assert.equal(result.users.find((u) => u.id === "a")?.isVerified, true);
  // Other rows are untouched.
  assert.equal(result.users.find((u) => u.id === "b")?.isVerified, true);
  assert.equal(users[0].isVerified, false, "input list is not mutated");
});

test("failed API request returns the error and preserves the previous status", async () => {
  const users: VerifiableUser[] = [user({ id: "a", isVerified: true })];
  const result = await runVerificationAction(users, users[0], async () => {
    throw new Error("Operator verification failed.");
  });

  assert.ok(result.error instanceof Error);
  assert.equal(result.updated, undefined);
  assert.equal(result.users, users, "same list state is preserved");
  assert.equal(result.users[0].isVerified, true, "previous status is preserved");
});

test("replaceUser updates exactly one row", () => {
  const users = [user({ id: "a" }), user({ id: "b" })];
  const next = replaceUser(users, user({ id: "b", isVerified: true }));
  assert.equal(next[0].isVerified, false);
  assert.equal(next[1].isVerified, true);
  assert.equal(next.length, 2);
});
