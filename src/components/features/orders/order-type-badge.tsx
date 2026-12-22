import { Badge } from "@/components/ui/badge";

export type OrderTypeValue = "normal" | "preorder";

/** Legacy orders without a stored orderType are preorders. */
export function normalizeOrderType(orderType?: string | null): OrderTypeValue {
  return orderType === "normal" ? "normal" : "preorder";
}

/** Label for an order's immutable stored type (never derived from the batch). */
export function OrderTypeBadge({ orderType }: { orderType?: string | null }) {
  const normalized = normalizeOrderType(orderType);
  return (
    <Badge tone={normalized === "normal" ? "green" : "info"} dot>
      {normalized === "normal" ? "Normal Order" : "Preorder"}
    </Badge>
  );
}

/**
 * Preorder queue/allocation state as returned by the server. Renders nothing
 * for normal or legacy orders (no stored queue state).
 */
export function PreorderStateBadge({ preorderState }: { preorderState?: string | null }) {
  switch (preorderState) {
    case "queued":
      return (
        <Badge tone="amber" dot>
          Waiting for stock
        </Badge>
      );
    case "allocated":
      return (
        <Badge tone="green" dot>
          Stock allocated
        </Badge>
      );
    case "expired":
      return (
        <Badge tone="neutral" dot>
          Allocation expired
        </Badge>
      );
    default:
      // "fulfilled" is covered by the paid order status.
      return null;
  }
}

/** Local date+time label for an allocation deadline, or null when absent. */
export function formatAllocationDeadline(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
