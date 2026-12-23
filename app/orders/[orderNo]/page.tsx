"use client";

import { use, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Printer,
  ReceiptText,
  RotateCcw,
  Truck,
  XCircle,
} from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiProblemError, ordersApi, queryKeys } from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";
import { getZukoCartItemVisual } from "@/lib/zuko-catalog";
import { useRequireAuth } from "@/lib/use-auth-guard";
import { useLiveCatalogProducts } from "@/lib/use-live-catalog";
import { useDemoStore } from "@/lib/demo-store";
import { useAddToBagMutation } from "@/lib/use-cart-mutations";

const RETURN_REASONS = [
  { value: "damaged_bottle", label: "Damaged bottle / broken seal" },
  { value: "wrong_item", label: "Wrong flavour or pack received" },
  { value: "missing_item", label: "Missing item from shipment" },
  { value: "quality_issue", label: "Taste or quality issue" },
  { value: "other", label: "Other reason" },
] as const;

type ReturnReasonValue = (typeof RETURN_REASONS)[number]["value"];

function formatOrderDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = use(params);
  const queryClient = useQueryClient();
  const { user, isChecking } = useRequireAuth(`/orders/${orderNo}`);
  const openCart = useDemoStore((s) => s.openCart);
  const catalog = useLiveCatalogProducts({ allowStaticFallback: true });

  const [showInvoice, setShowInvoice] = useState(false);
  const [showRefundTiming, setShowRefundTiming] = useState(false);
  const [showReturnSection, setShowReturnSection] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [reasonCode, setReasonCode] = useState<ReturnReasonValue>("damaged_bottle");
  const [reasonNote, setReasonNote] = useState("");
  const [amountRupees, setAmountRupees] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const orderQuery = useQuery({
    queryKey: queryKeys.orderDetail(orderNo),
    queryFn: () => ordersApi.getMine(orderNo),
    enabled: Boolean(user),
  });

  const addToBagMutation = useAddToBagMutation({
    catalog,
    onOpenCart: openCart,
    onError: (msg) => setActionError(msg),
  });

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancelMine(orderNo),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.orderDetail(orderNo), updated);
      setActionError(null);
      setActionSuccess("Order cancelled.");
    },
    onError: (err) => {
      setActionError(
        err instanceof ApiProblemError ? err.message : "Unable to cancel order."
      );
    },
  });

  const returnMutation = useMutation({
    mutationFn: () => {
      const parsedAmountPaise = amountRupees.trim()
        ? Math.round(Number(amountRupees) * 100)
        : undefined;
      return ordersApi.requestReturn(orderNo, {
        reason_code: reasonCode,
        reason_note: reasonNote.trim() || undefined,
        requested_amount_paise:
          parsedAmountPaise && Number.isFinite(parsedAmountPaise) && parsedAmountPaise > 0
            ? parsedAmountPaise
            : undefined,
      });
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.orderDetail(orderNo), updated);
      setShowReturnForm(false);
      setShowReturnSection(true);
      setReasonNote("");
      setAmountRupees("");
      setActionError(null);
      setActionSuccess("Return / refund request submitted. Our team will review it shortly.");
    },
    onError: (err) => {
      setActionError(
        err instanceof ApiProblemError ? err.message : "Unable to submit return request."
      );
    },
  });

  const order = orderQuery.data;

  const returnSummary = useMemo(() => {
    if (!order) return null;
    const refundedPaise = order.refunded_paise ?? 0;
    const remainingPaise = Math.max(0, order.total_paise - refundedPaise);
    const requests = order.return_requests ?? [];
    const refunds = order.refunds ?? [];
    const openRequest = requests.find((r) => r.status === "requested") ?? null;
    const latestShipment = order.shipments?.[order.shipments.length - 1] ?? null;
    const deliveredDate = formatOrderDate(order.delivered_at || latestShipment?.delivered_at);
    const hasAnyRefund = refundedPaise > 0 || refunds.length > 0;
    const isRefunded = order.status === "refunded" || order.payment_status === "refunded";
    const isPartiallyRefunded = order.payment_status === "partially_refunded";

    let statusHeadline = order.status.replace(/_/g, " ").toUpperCase();
    let statusSubtext = `Order status: ${order.status.replace(/_/g, " ")}`;

    if (isRefunded) {
      statusHeadline = "Refunded";
      statusSubtext = "Your refund has been issued to your original payment method.";
    } else if (isPartiallyRefunded) {
      statusHeadline = "Partially Refunded";
      statusSubtext = `Refund of ${formatINR(refundedPaise)} issued to your original payment method.`;
    } else if (openRequest) {
      statusHeadline = "Return / Refund Requested";
      statusSubtext = `Request submitted for ${openRequest.reason_label}. Under operations review.`;
    } else if (order.status === "delivered") {
      statusHeadline = deliveredDate ? `Delivered ${deliveredDate}` : "Delivered";
      statusSubtext = latestShipment
        ? `Delivered via ${latestShipment.carrier}${latestShipment.awb ? ` · AWB ${latestShipment.awb}` : ""}`
        : "Package was delivered to your address.";
    } else if (order.status === "out_for_delivery") {
      statusHeadline = "Out for Delivery";
      statusSubtext = latestShipment
        ? `With ${latestShipment.carrier} courier partner today.`
        : "Package is out for delivery today.";
    } else if (order.status === "shipped") {
      statusHeadline = "Shipped";
      statusSubtext = latestShipment
        ? `In transit via ${latestShipment.carrier}${latestShipment.awb ? ` · AWB ${latestShipment.awb}` : ""}`
        : "Your chilled ZUKO crate is on the way.";
    } else if (order.status === "cancelled") {
      statusHeadline = "Cancelled";
      statusSubtext = "This order has been cancelled.";
    } else if (order.status === "paid" || order.status === "processing") {
      statusHeadline = order.status === "processing" ? "Preparing Order" : "Order Confirmed";
      statusSubtext = "Payment captured. Chilling and packing your bottles for dispatch.";
    } else if (order.status === "pending_payment") {
      statusHeadline = "Payment Pending";
      statusSubtext = "Awaiting payment confirmation.";
    }

    return {
      refundedPaise,
      remainingPaise,
      requests,
      refunds,
      openRequest,
      latestShipment,
      hasAnyRefund,
      isRefunded,
      isPartiallyRefunded,
      statusHeadline,
      statusSubtext,
    };
  }, [order]);

  return (
    <ShowcaseShell>
      <div className="flex-1 bg-[#FFF9EF] py-10 font-zuko-body text-[#292723] lg:py-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 lg:px-12">
          {/* BREADCRUMB */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 font-zuko-display text-[12px] font-bold uppercase tracking-[0.7px] text-[#615E57]"
          >
            <Link href="/account" className="hover:text-[#292723]">
              Your Account
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href="/orders" className="hover:text-[#292723]">
              Your Orders
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-[#B93457]">Order Details</span>
          </nav>

          {isChecking || orderQuery.isLoading ? (
            <div className="rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-10 text-center">
              <p className="font-zuko-body text-[16px] font-semibold text-[#615E57]">
                {isChecking ? "Verifying your session..." : `Loading order ${orderNo}...`}
              </p>
            </div>
          ) : !order || !returnSummary ? (
            <div className="flex flex-col items-center gap-4 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-10 text-center">
              <h1 className="font-zuko-display text-[28px] font-extrabold uppercase text-[#292723]">
                Order Not Found
              </h1>
              <p className="max-w-md font-zuko-body text-[16px] text-[#615E57]">
                We could not find this order under your account. Check your order history or guest tracking.
              </p>
              <Link
                href="/orders"
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase tracking-[0.6px] text-white"
              >
                Back to Your Orders
              </Link>
            </div>
          ) : (
            <>
              {/* TOP TITLE & INVOICE ROW */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <h1 className="font-zuko-display text-[30px] font-extrabold leading-[36px] tracking-[-0.5px] text-[#292723] lg:text-[40px] lg:leading-[44px]">
                    Order Details
                  </h1>
                  <p className="mt-1.5 font-zuko-body text-[15px] text-[#615E57]">
                    Order placed {formatOrderDate(order.placed_at)}
                    <span className="mx-2 text-[#CBC6BD]">|</span>
                    Order number{" "}
                    <span className="font-mono font-semibold text-[#292723]">
                      {order.order_no}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {order.invoice_available && (
                    <button
                      type="button"
                      onClick={() => setShowInvoice((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-5 py-2.5 font-zuko-display text-[12px] font-bold uppercase tracking-[0.7px] text-[#292723] transition-colors hover:bg-[#EDE5D8]"
                    >
                      <ReceiptText className="h-4 w-4" aria-hidden="true" />
                      <span>{showInvoice ? "Hide Invoice" : "Invoice"}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${showInvoice ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}

                  {(order.status === "pending_payment" ||
                    order.status === "payment_failed" ||
                    order.status === "paid") && (
                    <button
                      type="button"
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate()}
                      className="inline-flex items-center gap-2 rounded-full border border-[#B93457] bg-transparent px-5 py-2.5 font-zuko-display text-[12px] font-bold uppercase tracking-[0.7px] text-[#B93457] transition-colors hover:bg-[#F6DDE5] disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{cancelMutation.isPending ? "Cancelling..." : "Cancel Order"}</span>
                    </button>
                  )}
                </div>
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="rounded-[24px] border border-[#B93457]/30 bg-[#F6DDE5] px-6 py-4 text-sm font-medium text-[#BA1A1A]"
                >
                  {actionError}
                </div>
              )}

              {actionSuccess && (
                <div
                  role="status"
                  className="rounded-[24px] border border-[#292723]/15 bg-[#EDE5D8] px-6 py-4 text-sm font-medium text-[#292723]"
                >
                  {actionSuccess}
                </div>
              )}

              {/* PRINTABLE GST TAX INVOICE (when expanded) */}
              {showInvoice && order.invoice_available && (
                <section className="rounded-[32px] border border-[#CBC6BD]/60 bg-[#FFFDF8] p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#CBC6BD]/40 pb-5">
                    <div>
                      <p className="font-zuko-display text-[12px] font-bold uppercase tracking-widest text-[#615E57]">
                        TAX INVOICE (CONSUMER · GST INCLUDED)
                      </p>
                      <h2 className="mt-1 font-zuko-display text-[24px] font-bold text-[#292723]">
                        {order.invoice_no || `INV-${order.order_no}`}
                      </h2>
                      <p className="mt-1 text-xs text-[#615E57]">
                        Seller GSTIN: {order.seller_gstin} · FSSAI: {order.seller_fssai}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-4 font-zuko-display text-[12px] font-bold uppercase text-[#292723] hover:bg-[#EDE5D8] print:hidden"
                    >
                      <Printer className="h-4 w-4" aria-hidden="true" />
                      <span>Print / Save PDF</span>
                    </button>
                  </div>

                  <div className="mt-5 grid gap-4 text-xs text-[#292723] sm:grid-cols-2">
                    <div>
                      <p className="font-zuko-display font-bold uppercase text-[#615E57]">
                        Billed &amp; Shipped To
                      </p>
                      <p className="mt-1 font-bold text-[#292723]">
                        {order.shipping_address.full_name}
                      </p>
                      <p>{order.shipping_address.line1}</p>
                      {order.shipping_address.line2 && <p>{order.shipping_address.line2}</p>}
                      <p>
                        {order.shipping_address.city}, {order.shipping_address.state} –{" "}
                        {order.shipping_address.pincode}
                      </p>
                      <p>Place of Supply State Code: {order.place_of_supply_state}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="font-zuko-display font-bold uppercase text-[#615E57]">
                        Order Reference
                      </p>
                      <p className="mt-1 font-mono font-bold text-[#292723]">{order.order_no}</p>
                      <p>{order.contact_email}</p>
                      {order.contact_phone && <p>+91 {order.contact_phone}</p>}
                    </div>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-y border-[#CBC6BD]/40 bg-[#EDE5D8]/60 font-bold uppercase text-[#292723]">
                        <tr>
                          <th className="px-3 py-2.5">Item (HSN)</th>
                          <th className="px-3 py-2.5 text-right">Qty</th>
                          <th className="px-3 py-2.5 text-right">Taxable</th>
                          <th className="px-3 py-2.5 text-right">CGST</th>
                          <th className="px-3 py-2.5 text-right">SGST</th>
                          <th className="px-3 py-2.5 text-right">IGST</th>
                          <th className="px-3 py-2.5 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#CBC6BD]/30">
                        {order.items.map((item) => (
                          <tr key={item.sku}>
                            <td className="px-3 py-2.5">
                              <p className="font-bold text-[#292723]">
                                {item.product_name} ({item.variant_label})
                              </p>
                              <p className="text-[11px] text-[#615E57]">
                                SKU: {item.sku} · HSN {item.hsn_code} · GST {item.gst_rate_bps / 100}%
                              </p>
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums">{item.qty}</td>
                            <td className="px-3 py-2.5 text-right tabular-nums">
                              {formatINR(item.taxable_value_paise)}
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums">
                              {formatINR(item.cgst_paise)}
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums">
                              {formatINR(item.sgst_paise)}
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums">
                              {formatINR(item.igst_paise)}
                            </td>
                            <td className="px-3 py-2.5 text-right font-bold text-[#292723] tabular-nums">
                              {formatINR(item.line_gross_paise)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* 3-COLUMN TOP INFO CARD: Ship to | Payment method | Order Summary */}
              <section
                aria-label="Order Overview"
                className="grid grid-cols-1 gap-8 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-7 md:grid-cols-3 md:gap-6 lg:p-8"
              >
                {/* Column 1: Ship to */}
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-zuko-display text-[14px] font-extrabold uppercase tracking-[0.6px] text-[#292723]">
                    Ship to
                  </h2>
                  <p className="font-zuko-body text-[15px] font-semibold text-[#292723]">
                    {order.shipping_address.full_name}
                  </p>
                  <p className="font-zuko-body text-[14px] leading-[21px] text-[#615E57]">
                    {order.shipping_address.line1}
                    {order.shipping_address.line2 ? (
                      <>
                        <br />
                        {order.shipping_address.line2}
                      </>
                    ) : null}
                    <br />
                    {order.shipping_address.city}, {order.shipping_address.state}{" "}
                    {order.shipping_address.pincode}
                    <br />
                    India
                  </p>
                  {order.contact_phone && (
                    <p className="mt-1 font-mono text-[12px] text-[#615E57]">
                      Phone: +91 {order.contact_phone}
                    </p>
                  )}
                </div>

                {/* Column 2: Payment method */}
                <div className="flex flex-col gap-2">
                  <h2 className="font-zuko-display text-[14px] font-extrabold uppercase tracking-[0.6px] text-[#292723]">
                    Payment method
                  </h2>
                  <p className="font-zuko-body text-[15px] font-semibold text-[#292723]">
                    {order.payment_method || "Razorpay"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="rounded-full bg-[#EDE5D8] px-3 py-1 font-zuko-display text-[11px] font-bold uppercase tracking-[0.7px] text-[#292723]">
                      {order.payment_status.replace(/_/g, " ")}
                    </span>
                  </div>
                </div>

                {/* Column 3: Order Summary */}
                <div className="flex flex-col gap-2">
                  <h2 className="font-zuko-display text-[14px] font-extrabold uppercase tracking-[0.6px] text-[#292723]">
                    Order Summary
                  </h2>
                  <div className="flex flex-col gap-1.5 text-[14px]">
                    <div className="flex items-center justify-between text-[#615E57]">
                      <span>Item(s) Subtotal:</span>
                      <span className="tabular-nums text-[#292723]">
                        {formatINR(order.summary.subtotal_paise)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#615E57]">
                      <span>Shipping:</span>
                      <span className="tabular-nums text-[#292723]">
                        {order.summary.shipping_paise === 0
                          ? "₹0.00"
                          : formatINR(order.summary.shipping_paise)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[#615E57]">
                      <span>GST Included:</span>
                      <span className="tabular-nums text-[#292723]">
                        {formatINR(order.summary.tax_included_paise)}
                      </span>
                    </div>
                    {order.summary.discount_paise > 0 && (
                      <div className="flex items-center justify-between text-[#B93457]">
                        <span>Promotion Applied:</span>
                        <span className="tabular-nums">
                          -{formatINR(order.summary.discount_paise)}
                        </span>
                      </div>
                    )}
                    <div className="mt-1 flex items-center justify-between border-t border-[#CBC6BD]/40 pt-2 font-zuko-display text-[15px] font-extrabold text-[#292723]">
                      <span>Grand Total:</span>
                      <span className="tabular-nums">
                        {formatINR(order.summary.total_paise)}
                      </span>
                    </div>
                    {returnSummary.refundedPaise > 0 && (
                      <div className="flex items-center justify-between font-zuko-display text-[15px] font-extrabold text-[#B93457]">
                        <span>Refund Total:</span>
                        <span className="tabular-nums">
                          {formatINR(returnSummary.refundedPaise)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* MAIN FULFILLMENT & ITEMS CARD (Delivered / Refunded / Active Order) */}
              <section
                aria-label="Order Fulfillment and Items"
                className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-7 lg:p-8"
              >
                {/* Status Banner Header */}
                <div className="border-b border-[#CBC6BD]/40 pb-5">
                  <h2 className="font-zuko-display text-[22px] font-extrabold leading-[28px] text-[#292723] sm:text-[26px]">
                    {returnSummary.statusHeadline}
                  </h2>
                  <p className="mt-1 font-zuko-body text-[15px] text-[#615E57]">
                    {returnSummary.statusSubtext}
                  </p>

                  {(returnSummary.hasAnyRefund || returnSummary.openRequest) && (
                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => setShowRefundTiming((v) => !v)}
                        className="inline-flex items-center gap-1 font-zuko-display text-[12px] font-bold uppercase tracking-[0.6px] text-[#B93457] hover:underline"
                      >
                        <span>When will I get my refund?</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${showRefundTiming ? "rotate-180" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                      {showRefundTiming && (
                        <div className="mt-2 rounded-[16px] border border-[#CBC6BD]/40 bg-[#FFF9EF] px-4 py-3 text-[13px] leading-relaxed text-[#615E57]">
                          Once approved and issued via Razorpay, refunds typically credit to your
                          original UPI, card, or bank account within{" "}
                          <strong className="text-[#292723]">5–7 business days</strong> depending
                          on your bank.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Split Body: Left = Line Items + Buy It Again | Right = Action Buttons */}
                <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                  {/* Left: Order Items */}
                  <div className="flex flex-col gap-5 lg:col-span-8">
                    {order.items.map((item) => {
                      const visual = getZukoCartItemVisual(item);
                      return (
                        <div
                          key={item.sku}
                          className="flex flex-col gap-4 rounded-[24px] border border-[#CBC6BD]/30 bg-[#FFF9EF]/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-4">
                            <div
                              className={`w-16 shrink-0 rounded-[12px] p-1.5 ${visual.thumbBgClass}`}
                            >
                              <Image
                                src={visual.fallbackImage}
                                alt={item.product_name}
                                width={96}
                                height={128}
                                className="aspect-[3/4] w-full rounded-[8px] object-cover"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="font-zuko-display text-[17px] font-bold leading-[22px] text-[#292723]">
                                {item.product_name}
                              </span>
                              <span className="font-zuko-body text-[14px] text-[#615E57]">
                                {item.variant_label} · Qty {item.qty}
                              </span>
                              <span className="font-zuko-body text-[12px] text-[#615E57]">
                                Sold by ZUKO Beverages Pvt Ltd ·{" "}
                                {formatINR(item.unit_price_paise)} each
                              </span>
                              <div className="pt-2">
                                <button
                                  type="button"
                                  disabled={addToBagMutation.isPending}
                                  onClick={() =>
                                    addToBagMutation.mutate([{ sku: item.sku, qty: item.qty }])
                                  }
                                  className="inline-flex items-center gap-2 rounded-full bg-[#F4CE45] px-5 py-2 font-zuko-display text-[12px] font-bold uppercase tracking-[0.7px] text-[#292723] transition-all hover:brightness-95 disabled:opacity-50"
                                >
                                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Buy It Again</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="font-zuko-display text-[18px] font-extrabold text-[#292723] tabular-nums">
                              {formatINR(item.line_gross_paise)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right: Action Stack */}
                  <div className="flex flex-col gap-2.5 lg:col-span-4">
                    {order.can_request_return && (
                      <button
                        type="button"
                        onClick={() => setShowReturnForm((v) => !v)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F4CE45] px-5 py-3 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-[#292723] transition-all hover:brightness-95"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {showReturnForm ? "Close Return Form" : "Request Return / Refund"}
                        </span>
                      </button>
                    )}

                    {(returnSummary.requests.length > 0 || returnSummary.refunds.length > 0) && (
                      <button
                        type="button"
                        onClick={() => setShowReturnSection((v) => !v)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#292723] px-5 py-3 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-white transition-colors hover:bg-[#B93457]"
                      >
                        <span>
                          {showReturnSection
                            ? "Hide Return / Refund Status"
                            : "View Return / Refund Status"}
                        </span>
                      </button>
                    )}

                    <Link
                      href={`/contact?topic=order_support&order_no=${encodeURIComponent(order.order_no)}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-5 py-3 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-[#292723] transition-colors hover:bg-[#EDE5D8]"
                    >
                      <HelpCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Get Product Support</span>
                    </Link>

                    <a
                      href="#shipment-tracking"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-5 py-3 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-[#292723] transition-colors hover:bg-[#EDE5D8]"
                    >
                      <Truck className="h-4 w-4" aria-hidden="true" />
                      <span>Track Package</span>
                    </a>
                  </div>
                </div>

                {/* Inline Return / Refund Request Form */}
                {showReturnForm && order.can_request_return && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      returnMutation.mutate();
                    }}
                    className="mt-2 rounded-[24px] border border-[#CBC6BD]/50 bg-[#FFF9EF] p-6"
                  >
                    <h3 className="font-zuko-display text-[18px] font-bold uppercase text-[#292723]">
                      Request a Return or Refund
                    </h3>
                    <p className="mt-1 text-sm text-[#615E57]">
                      Max refundable balance: {formatINR(returnSummary.remainingPaise)}. Opened or
                      consumed bottles qualify for replacement or refund only for seal damage or
                      quality issues.
                    </p>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-[#292723]">
                        Reason
                        <select
                          value={reasonCode}
                          onChange={(e) => setReasonCode(e.target.value as ReturnReasonValue)}
                          className="rounded-xl border border-[#CBC6BD] bg-[#FFFDF8] px-3 py-2.5 text-sm font-normal normal-case text-[#292723] outline-none focus:border-[#292723]"
                        >
                          {RETURN_REASONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-[#292723]">
                        Refund Amount (₹ — optional, defaults to full remaining balance)
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          max={(returnSummary.remainingPaise / 100).toFixed(2)}
                          placeholder={(returnSummary.remainingPaise / 100).toFixed(2)}
                          value={amountRupees}
                          onChange={(e) => setAmountRupees(e.target.value)}
                          className="rounded-xl border border-[#CBC6BD] bg-[#FFFDF8] px-3 py-2.5 text-sm font-normal normal-case text-[#292723] outline-none focus:border-[#292723]"
                        />
                      </label>
                    </div>

                    <label className="mt-4 flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-[#292723]">
                      Details (Optional)
                      <textarea
                        rows={3}
                        maxLength={500}
                        placeholder="Describe what happened with your bottle or pack..."
                        value={reasonNote}
                        onChange={(e) => setReasonNote(e.target.value)}
                        className="rounded-xl border border-[#CBC6BD] bg-[#FFFDF8] px-3 py-2.5 text-sm font-normal normal-case text-[#292723] outline-none focus:border-[#292723]"
                      />
                    </label>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={returnMutation.isPending}
                        className="inline-flex items-center justify-center rounded-full bg-[#292723] px-6 py-3 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-white transition-colors hover:bg-[#B93457] disabled:opacity-50"
                      >
                        {returnMutation.isPending ? "Submitting..." : "Submit Request"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowReturnForm(false)}
                        className="inline-flex items-center justify-center rounded-full border border-[#CBC6BD] px-5 py-3 font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-[#615E57] hover:text-[#292723]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </section>

              {/* RETURN / REFUND STATUS SECTION */}
              {(showReturnSection ||
                returnSummary.requests.length > 0 ||
                returnSummary.refunds.length > 0) && (
                <section
                  aria-label="Return and Refund Status"
                  className="flex flex-col gap-5 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-7 lg:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-zuko-display text-[22px] font-bold uppercase text-[#292723]">
                      Return &amp; Refund Status
                    </h2>
                    {returnSummary.refundedPaise > 0 && (
                      <span className="rounded-full bg-[#F6DDE5] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase tracking-[0.7px] text-[#B93457]">
                        Total Refunded: {formatINR(returnSummary.refundedPaise)}
                      </span>
                    )}
                  </div>

                  {returnSummary.requests.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h3 className="font-zuko-display text-[13px] font-bold uppercase tracking-[0.8px] text-[#615E57]">
                        Return / Refund Requests
                      </h3>
                      {returnSummary.requests.map((rr) => (
                        <div
                          key={rr.id}
                          className="flex flex-col justify-between gap-3 rounded-[20px] border border-[#CBC6BD]/30 bg-[#FFF9EF] p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-zuko-display text-[15px] font-bold text-[#292723]">
                                {rr.reason_label}
                              </span>
                              <span
                                className={`rounded-full px-3 py-0.5 font-zuko-display text-[11px] font-bold uppercase ${
                                  rr.status === "refunded"
                                    ? "bg-[#EDE5D8] text-[#292723]"
                                    : rr.status === "rejected"
                                      ? "bg-[#F6DDE5] text-[#B93457]"
                                      : "bg-[#F4CE45] text-[#292723]"
                                }`}
                              >
                                {rr.status}
                              </span>
                            </div>
                            {rr.reason_note && (
                              <p className="mt-1 text-sm text-[#615E57]">{rr.reason_note}</p>
                            )}
                            {rr.resolution_note && (
                              <p className="mt-1 text-xs font-semibold text-[#292723]">
                                Resolution note: {rr.resolution_note}
                              </p>
                            )}
                            <p className="mt-1 text-xs text-[#615E57]">
                              Submitted {new Date(rr.created_at).toLocaleString("en-IN")}
                            </p>
                          </div>
                          <div className="font-zuko-display text-[16px] font-extrabold text-[#292723] tabular-nums">
                            {formatINR(rr.requested_amount_paise)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {returnSummary.refunds.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <h3 className="font-zuko-display text-[13px] font-bold uppercase tracking-[0.8px] text-[#615E57]">
                        Issued Refunds
                      </h3>
                      {returnSummary.refunds.map((r) => (
                        <div
                          key={r.id}
                          className="flex items-center justify-between rounded-[20px] bg-[#EDE5D8]/60 px-5 py-3.5 text-sm text-[#292723]"
                        >
                          <div>
                            <p className="font-semibold">{r.reason || "Order refund"}</p>
                            <p className="text-xs text-[#615E57]">
                              {new Date(r.created_at).toLocaleString("en-IN")} · {r.status}
                              {r.provider_refund_id ? ` · Ref ${r.provider_refund_id}` : ""}
                            </p>
                          </div>
                          <span className="font-zuko-display text-[16px] font-bold text-[#B93457] tabular-nums">
                            {formatINR(r.amount_paise)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* BOTTOM GRID: SHIPMENT TRACKING + ORDER TIMELINE */}
              <div
                id="shipment-tracking"
                className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
              >
                <section
                  aria-label="Shipment Tracking"
                  className="flex flex-col gap-4 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 lg:col-span-5"
                >
                  <div className="flex items-center gap-2">
                    <Truck className="h-5 w-5 text-[#292723]" aria-hidden="true" />
                    <h2 className="font-zuko-display text-[22px] font-bold leading-[28px] tracking-[-0.2px] text-[#292723]">
                      Shipment Tracking
                    </h2>
                  </div>
                  {order.shipments.length === 0 ? (
                    <p className="text-sm text-[#615E57]">
                      Courier tracking details will appear here as soon as your chilled pack is
                      handed over for dispatch.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {order.shipments.map((sh) => (
                        <div
                          key={sh.id}
                          className="rounded-[24px] bg-[#EDE5D8]/60 p-4 text-sm text-[#292723]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-zuko-display font-bold">{sh.carrier}</p>
                            <span className="rounded-full bg-[#FFFDF8] px-2.5 py-0.5 font-zuko-display text-[11px] font-bold uppercase text-[#292723]">
                              {sh.status.replace(/_/g, " ")}
                            </span>
                          </div>
                          {sh.awb && (
                            <p className="mt-1 font-mono text-xs text-[#615E57]">
                              AWB: {sh.awb}
                            </p>
                          )}
                          {sh.delivered_at && (
                            <p className="mt-1 text-xs font-semibold text-[#292723]">
                              Delivered on {new Date(sh.delivered_at).toLocaleString("en-IN")}
                            </p>
                          )}
                          {sh.tracking_url && (
                            <a
                              href={sh.tracking_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-block font-zuko-display text-xs font-bold uppercase underline hover:text-[#B93457]"
                            >
                              Track Courier ↗
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section
                  aria-label="Order Timeline"
                  className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 lg:col-span-7"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-[#292723]" aria-hidden="true" />
                    <h2 className="font-zuko-display text-[22px] font-bold leading-[28px] tracking-[-0.2px] text-[#292723]">
                      Order Timeline
                    </h2>
                  </div>

                  <div className="flex flex-col gap-5 border-l-2 border-[#CBC6BD]/60 pl-6">
                    {order.timeline.map((ev, i) => (
                      <div key={`${ev.at}-${i}`} className="flex flex-col gap-1">
                        <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
                          {(ev.status || ev.event_type).replace(/_/g, " ")}
                        </span>
                        {ev.note && (
                          <p className="font-zuko-body text-[15px] leading-[22px] text-[#615E57]">
                            {ev.note}
                          </p>
                        )}
                        <span className="font-zuko-body text-[13px] leading-[18px] text-[#615E57] tabular-nums">
                          {new Date(ev.at).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </ShowcaseShell>
  );
}
