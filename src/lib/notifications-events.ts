const EVENT_NAME = "krishihaat:notifications-changed";

/**
 * Tiny cross-component sync channel (no global state library): the bell and
 * the notification center page both refresh when either marks items read.
 */
export function emitNotificationsChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(EVENT_NAME));
  }
}

export function subscribeNotificationsChanged(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}
