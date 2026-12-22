"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, CircleAlert, X } from "lucide-react";

import { cn } from "@/lib/utils";

export type ToastVariant = "error" | "warning";

export interface ToastInput {
  variant?: ToastVariant;
  title: string;
  description?: string;
  /** Auto-dismiss duration in ms. Set 0 to disable. Defaults to 5000. */
  duration?: number;
}

export interface ToastRecord extends ToastInput {
  id: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toasts: ToastRecord[];
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function createToastId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `toast-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const clear = useCallback(() => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();
    setToasts([]);
  }, []);

  const toast = useCallback(
    (input: ToastInput): string => {
      const id = createToastId();
      const record: ToastRecord = { ...input, id, variant: input.variant ?? "error" };
      setToasts((current) => [...current, record]);

      const duration = input.duration ?? 5000;
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration);
        timers.current.set(id, timer);
      }
      return id;
    },
    [dismiss],
  );

  useEffect(() => {
    const timersMap = timers.current;
    return () => {
      for (const timer of timersMap.values()) clearTimeout(timer);
      timersMap.clear();
    };
  }, []);

  const value = useMemo(() => ({ toasts, toast, dismiss, clear }), [toasts, toast, dismiss, clear]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

const toastStyles: Record<
  ToastVariant,
  { container: string; iconWrap: string; icon: typeof CircleAlert; role: "alert" | "status"; live: "assertive" | "polite" }
> = {
  error: {
    container: "border-danger/25",
    iconWrap: "bg-danger-tint text-on-danger-tint",
    icon: CircleAlert,
    role: "alert",
    live: "assertive",
  },
  warning: {
    container: "border-accent/40",
    iconWrap: "bg-accent-tint text-on-accent-tint",
    icon: AlertTriangle,
    role: "status",
    live: "polite",
  },
};

export interface ToastProps {
  record: ToastRecord;
  onDismiss: (id: string) => void;
}

/** Single toast card (matches KrishiHaat inline toast design). */
export function Toast({ record, onDismiss }: ToastProps) {
  const styles = toastStyles[record.variant];
  const Icon = styles.icon;

  return (
    <div
      role={styles.role}
      aria-live={styles.live}
      aria-atomic="true"
      className={cn(
        "pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-md border bg-surface p-4 shadow-card",
        styles.container,
      )}
    >
      <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", styles.iconWrap)}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="font-label text-label-lg text-on-surface">{record.title}</p>
        {record.description ? (
          <p className="font-body text-body-sm text-on-surface-muted">{record.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(record.id)}
        className="rounded-full p-1 text-on-surface-muted transition-colors duration-state-change hover:bg-cream hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Toast viewport. Mount once inside <ToastProvider> (e.g. app layout in a later milestone).
 */
export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-3 px-4 py-4 sm:items-end sm:px-6"
    >
      {toasts.map((record) => (
        <Toast key={record.id} record={record} onDismiss={dismiss} />
      ))}
    </div>
  );
}
