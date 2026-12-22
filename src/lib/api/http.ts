export type ApiErrorCode =
  | "MAINTENANCE_MODE"
  | "RATE_LIMITED"
  | "AI_RATE_LIMITED"
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "VALIDATION_ERROR"
  | "DUPLICATE_KEY"
  | "INVALID_JSON"
  | "PAYLOAD_TOO_LARGE"
  | "SERVICE_UNAVAILABLE"
  | "AI_UNAVAILABLE"
  | "AI_TIMEOUT"
  | "AI_BAD_UPSTREAM"
  | "INTERNAL_ERROR"
  | string;

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code?: ApiErrorCode;
  readonly retryAfterSeconds?: number;
  readonly isNetworkError: boolean;

  constructor(
    message: string,
    options: { status: number; code?: ApiErrorCode; retryAfterSeconds?: number; isNetworkError?: boolean },
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = options.status;
    this.code = options.code;
    this.retryAfterSeconds = options.retryAfterSeconds;
    this.isNetworkError = options.isNetworkError ?? false;
  }
}

function isLocalHostname(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return normalized === "localhost" || normalized === "127.0.0.1" || normalized === "::1" || normalized === "[::1]";
}

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  const isProduction = process.env.NODE_ENV === "production";

  if (!configured) {
    if (isProduction) {
      throw new Error("NEXT_PUBLIC_API_URL is required in production builds.");
    }
    return "http://localhost:5000";
  }

  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    throw new Error("NEXT_PUBLIC_API_URL must be a valid http(s) URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_API_URL must be a valid http(s) URL.");
  }

  if (isProduction && isLocalHostname(url.hostname)) {
    throw new Error("NEXT_PUBLIC_API_URL must not point to localhost in production.");
  }

  return configured.replace(/\/+$/, "");
}

export function isApiRequestError(error: unknown): error is ApiRequestError {
  return error instanceof ApiRequestError;
}

function parseRetryAfterSeconds(headerValue: string | null, bodyValue: unknown): number | undefined {
  const fromBody = typeof bodyValue === "number" && Number.isFinite(bodyValue) && bodyValue > 0 ? Math.ceil(bodyValue) : undefined;
  if (fromBody) return fromBody;
  if (!headerValue) return undefined;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds > 0) return Math.ceil(seconds);
  // HTTP-date form
  const asDate = Date.parse(headerValue);
  if (!Number.isNaN(asDate)) {
    const delta = Math.ceil((asDate - Date.now()) / 1000);
    return delta > 0 ? delta : undefined;
  }
  return undefined;
}

function friendlyMessage(status: number, serverMessage: string | undefined, code?: string): string {
  const safe = serverMessage?.trim() ? serverMessage.trim() : undefined;
  if (code === "MAINTENANCE_MODE") return safe ?? "KrishiHaat is under maintenance. Please try again shortly.";
  if (status === 401) return safe ?? "Your session expired. Please sign in again.";
  if (status === 403) return safe ?? "You do not have access to this action.";
  if (status === 404) return safe ?? "The requested resource was not found.";
  if (status === 409) return safe ?? "This action could not be completed because the data changed.";
  if (status === 413) return safe ?? "The upload is too large. Please try a smaller file.";
  if (status === 422) return safe ?? "The request could not be processed.";
  if (status === 429) return safe ?? "Too many requests. Please wait a moment and try again.";
  if (status === 400) return safe ?? "Please check the information and try again.";
  if (status === 502 || status === 503 || status === 504) return safe ?? "The service is temporarily unavailable. Please try again.";
  if (status >= 500) return safe ?? "Something went wrong. Please try again.";
  return safe ?? "Request failed. Please try again.";
}

export interface RequestJsonOptions extends RequestInit {
  token?: string | null;
  timeoutMs?: number;
}

export async function requestJson<T>(path: string, options: RequestJsonOptions = {}): Promise<T> {
  const { token, timeoutMs = 20000, headers, body, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...rest,
      body,
      signal: rest.signal ?? controller.signal,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers ?? {}),
      },
      cache: rest.cache ?? "no-store",
    });
  } catch (error) {
    clearTimeout(timer);
    const aborted = error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
    const message = aborted
      ? "The request took too long. Please try again."
      : "Could not reach the KrishiHaat server. Please check your connection and try again.";
    throw new ApiRequestError(message, { status: 0, isNetworkError: !aborted, code: aborted ? "TIMEOUT" : "NETWORK_ERROR" });
  } finally {
    clearTimeout(timer);
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; code?: string; retryAfterSeconds?: number; data?: unknown }
    | null;

  if (!response.ok || payload?.success === false) {
    const code = typeof payload?.code === "string" ? payload.code : undefined;
    const serverMessage = typeof payload?.message === "string" ? payload.message : undefined;
    const retryAfterSeconds = parseRetryAfterSeconds(response.headers.get("Retry-After"), payload?.retryAfterSeconds);
    throw new ApiRequestError(friendlyMessage(response.status, serverMessage, code), {
      status: response.status,
      code,
      retryAfterSeconds,
    });
  }

  return payload as T;
}
