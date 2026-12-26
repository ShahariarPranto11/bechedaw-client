import { cn } from "cn";
import type { ListingStatus } from "@/types/listing";
import type { OrderPaymentStatus, OrderStatus } from "@/types/order";

const LISTING_STATUS_META: Record<
  ListingStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-brand-soft text-brand border-brand/25",
  },
  approved: {
    label: "Approved",
    className: "bg-success-soft text-success border-success/25",
  },
  active: {
    label: "Active",
    className: "bg-success-soft text-success border-success/25",
  },
  sold: {
    label: "Sold",
    className: "bg-ink-soft text-ink border-ink/15",
  },
  rejected: {
    label: "Rejected",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
};

export function ListingStatusBadge({
  status,
  className,
}: {
  status: ListingStatus;
  className?: string;
}) {
  const meta = LISTING_STATUS_META[status] ?? LISTING_STATUS_META.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-muted text-foreground border-border",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-ink-soft text-ink border-ink/15",
  },
  shipped: {
    label: "Shipped",
    className: "bg-brand-soft text-brand border-brand/25",
  },
  delivered: {
    label: "Delivered",
    className: "bg-success-soft text-success border-success/25",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  refunded: {
    label: "Refunded",
    className: "bg-muted text-muted-foreground border-border",
  },
};

const PAYMENT_STATUS_META: Record<
  OrderPaymentStatus,
  { label: string; className: string }
> = {
  unpaid: {
    label: "Unpaid",
    className: "bg-muted text-muted-foreground border-border",
  },
  paid: {
    label: "Paid",
    className: "bg-success-soft text-success border-success/25",
  },
  failed: {
    label: "Failed",
    className: "bg-destructive/10 text-destructive border-destructive/20",
  },
  refunded: {
    label: "Refunded",
    className: "bg-ink-soft text-ink border-ink/15",
  },
};

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const meta = ORDER_STATUS_META[status] ?? ORDER_STATUS_META.pending;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: OrderPaymentStatus;
  className?: string;
}) {
  const meta = PAYMENT_STATUS_META[status] ?? PAYMENT_STATUS_META.unpaid;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}
