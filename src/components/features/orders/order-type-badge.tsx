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
