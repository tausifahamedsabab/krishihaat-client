import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

import { getApiBaseUrl } from "./api/http";

const additionalUserFields = {
  phone: { type: "string", required: false, input: true, returned: true },
  district: { type: "string", required: false, input: true, returned: true },
  address: { type: "string", required: false, input: true, returned: true },
  farmName: { type: "string", required: false, input: true, returned: true },
  // Signup hint only: the server maps it to a role and never stores it.
  accountType: { type: "string", required: false, input: true, returned: false },
  role: {
    type: ["user", "operator", "admin"] as ["user", "operator", "admin"],
    required: false,
    defaultValue: "user",
    input: false,
    returned: true,
  },
  isVerified: {
    type: "boolean",
    required: false,
    defaultValue: false,
    input: false,
    returned: true,
  },
} as const;

export const authClient = createAuthClient({
  baseURL: getApiBaseUrl(),
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: additionalUserFields,
    }),
  ],
});

export function validatePasswordComplexity(password: string): string | null {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
    return "Password must contain at least one uppercase and one lowercase letter.";
  }
  return null;
}
