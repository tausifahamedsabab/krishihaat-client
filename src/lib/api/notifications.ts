export const NOTIFICATION_CATEGORIES = [
  "order",
  "payment",
  "operator",
  "batch",
  "admin",
] as const;

export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

export interface NotificationItem {
  id: string;
  type: string;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  actionUrl: string;
}

export interface NotificationSummary {
  total: number;
  unread: number;
  read: number;
}

export interface NotificationFeed {
  notifications: NotificationItem[];
  summary: NotificationSummary;
}

export interface NotificationQuery {
  limit?: number;
  category?: NotificationCategory;
  unreadOnly?: boolean;
}

export class NotificationApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "NotificationApiError";
    this.status = status;
  }
}

function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
}

/**
 * Only internal application paths are ever accepted for navigation, so API
 * data can never redirect the user to an arbitrary external URL.
 */
export function isInternalPath(path: unknown): path is string {
  return typeof path === "string" && path.startsWith("/") && !path.startsWith("//");
}

function toCategory(value: unknown): NotificationCategory {
  return typeof value === "string" && (NOTIFICATION_CATEGORIES as readonly string[]).includes(value)
    ? (value as NotificationCategory)
    : "order";
}

function toIsoString(value: unknown): string {
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString();
}

function sanitizeNotification(raw: unknown): NotificationItem | null {
  if (typeof raw !== "object" || raw === null) return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.id !== "string" || typeof record.title !== "string") return null;

  return {
    id: record.id,
    type: typeof record.type === "string" ? record.type : "unknown",
    category: toCategory(record.category),
    title: record.title,
    message: typeof record.message === "string" ? record.message : "",
    createdAt: toIsoString(record.createdAt),
    isRead: record.isRead === true,
    actionUrl: isInternalPath(record.actionUrl) ? record.actionUrl : "/dashboard",
  };
}

async function authorizedFetch(
  token: string,
  path: string,
  init?: RequestInit,
): Promise<{ success?: boolean; message?: string; data?: unknown }> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new NotificationApiError(0, "Could not reach the KrishiHaat API. Please try again later.");
  }

  const payload = (await response.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: unknown }
    | null;

  if (response.status === 401) {
    throw new NotificationApiError(401, "Your session expired. Please sign in again.");
  }
  if (!response.ok || !payload?.success) {
    throw new NotificationApiError(
      response.status,
      payload?.message ?? "Notifications could not be loaded right now.",
    );
  }

  return payload;
}

export async function fetchNotifications(
  token: string,
  query: NotificationQuery = {},
): Promise<NotificationFeed> {
  const searchParams = new URLSearchParams();
  searchParams.set("limit", String(query.limit ?? 20));
  if (query.category) searchParams.set("category", query.category);
  if (query.unreadOnly) searchParams.set("unread", "true");

  const payload = await authorizedFetch(token, `/api/notifications/my?${searchParams.toString()}`);
  const data = (typeof payload.data === "object" && payload.data !== null
    ? payload.data
    : {}) as Record<string, unknown>;

  const rawList = Array.isArray(data.notifications) ? data.notifications : [];
  const notifications = rawList
    .map(sanitizeNotification)
    .filter((item): item is NotificationItem => item !== null);

  const summary = (typeof data.summary === "object" && data.summary !== null
    ? data.summary
    : {}) as Record<string, unknown>;

  return {
    notifications,
    summary: {
      total: typeof summary.total === "number" ? summary.total : notifications.length,
      unread: typeof summary.unread === "number" ? summary.unread : notifications.filter((n) => !n.isRead).length,
      read: typeof summary.read === "number" ? summary.read : notifications.filter((n) => n.isRead).length,
    },
  };
}

export interface MarkReadResult {
  unread: number;
  read: number;
  total: number;
  lastReadAt: string | null;
}

export async function markAllNotificationsRead(token: string): Promise<MarkReadResult> {
  const payload = await authorizedFetch(token, "/api/notifications/read", { method: "POST" });
  const data = (typeof payload.data === "object" && payload.data !== null
    ? payload.data
    : {}) as Record<string, unknown>;

  return {
    unread: typeof data.unread === "number" ? data.unread : 0,
    read: typeof data.read === "number" ? data.read : 0,
    total: typeof data.total === "number" ? data.total : 0,
    lastReadAt: typeof data.lastReadAt === "string" ? data.lastReadAt : null,
  };
}
