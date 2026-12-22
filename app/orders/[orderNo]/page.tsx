"use client";

import { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Package,
  Printer,
  ReceiptText,
  Truck,
  XCircle,
} from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiProblemError, ordersApi, queryKeys } from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";
import { getZukoCartItemVisual } from "@/lib/zuko-catalog";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = use(params);
  const searchParams = useSearchParams();
  const contactHint = searchParams.get("contact") || "";
  const queryClient = useQueryClient();

  const [showInvoice, setShowInvoice] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const orderQuery = useQuery({
    queryKey: queryKeys.orderDetail(orderNo),
    queryFn: async () => {
      try {
        return await ordersApi.getMine(orderNo);
      } catch (err) {
        if (contactHint && err instanceof ApiProblemError && err.status === 401) {
          return await ordersApi.trackGuest({
            order_no: orderNo,
            contact: contactHint,
          });
        }
        throw err;
      }
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancelMine(orderNo),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.orderDetail(orderNo), updated);
      setActionError(null);
    },
    onError: (err) => {
      setActionError(
        err instanceof ApiProblemError ? err.message : "Unable to cancel order."
      );
    },
  });

  const order = orderQuery.data;

  return (
    <ShowcaseShell>
      <div className="flex-1 bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
          {orderQuery.isLoading ? (
            <div className="rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-10 text-center">
              <p className="font-zuko-body text-[16px] font-semibold text-[#615E57]">
                Loading order {orderNo}...
              </p>
            </div>
          ) : !order ? (
            <div className="flex flex-col items-center gap-4 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-10 text-center">
              <h1 className="font-zuko-display text-[28px] font-extrabold uppercase text-[#292723]">
                Order Not Found
              </h1>
              <p className="max-w-md font-zuko-body text-[16px] text-[#615E57]">
                Sign in or use Guest Order Tracking with the email/phone used at checkout.
              </p>
              <Link
                href="/orders/track"
                className="mt-2 inline-flex items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase tracking-[0.6px] text-white"
              >
                Go to Order Tracking
              </Link>
            </div>
          ) : (
            <>
              {/* TOP ORDER HEADER CARD */}
              <section
                aria-label="Order Summary Header"
                className="flex flex-col justify-between gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 lg:flex-row lg:items-center"
              >
                <div className="flex flex-col gap-2">
                  {/* Status Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#292723] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-white">
                      {order.status.replace(/_/g, " ")}
                    </span>
                    <span className="rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#292723]">
                      Payment: {order.payment_status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {/* Order ID */}
                  <h1 className="font-zuko-display text-[28px] font-extrabold leading-[32px] tracking-[-0.4px] text-[#292723] tabular-nums lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
                    Order {order.order_no}
                  </h1>

                  {/* Placed Date & Email */}
                  <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                    Placed on {new Date(order.placed_at).toLocaleString("en-IN")} ·{" "}
                    {order.contact_email}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {order.invoice_available && (
                    <button
                      type="button"
                      onClick={() => setShowInvoice((v) => !v)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#292723] px-6 py-4 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150 hover:bg-[#B93457]"
                    >
                      <ReceiptText className="h-4 w-4" aria-hidden="true" />
                      <span>{showInvoice ? "Hide GST Invoice" : "View GST Invoice"}</span>
                    </button>
                  )}

                  {(order.status === "pending_payment" ||
                    order.status === "payment_failed" ||
                    order.status === "paid") && (
                    <button
                      type="button"
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate()}
                      className="inline-flex items-center gap-2 rounded-full border border-[#B93457] bg-transparent px-6 py-4 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#B93457] transition-colors duration-150 hover:bg-[#F6DDE5] disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{cancelMutation.isPending ? "Cancelling..." : "Cancel Order"}</span>
                    </button>
                  )}
                </div>
              </section>

              {actionError && (
                <div
                  role="alert"
                  className="rounded-[24px] border border-[#B93457]/30 bg-[#F6DDE5] px-6 py-4 text-sm font-medium text-[#BA1A1A]"
                >
                  {actionError}
                </div>
              )}

              {/* Printable GST Tax Invoice */}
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
                      <p>+91 {order.contact_phone}</p>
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

              {/* TWO-COLUMN ORDER DETAILS GRID */}
              <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                {/* LEFT CARD: ITEMS */}
                <section
                  aria-label="Order Items"
                  className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 lg:col-span-7"
                >
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-[#292723]" aria-hidden="true" />
                    <h2 className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723]">
                      Items ({order.item_count})
                    </h2>
                  </div>

                  {/* Line Items */}
                  <div className="flex flex-col gap-4">
                    {order.items.map((item) => {
                      const visual = getZukoCartItemVisual(item);
                      return (
                        <div
                          key={item.sku}
                          className="flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-12 shrink-0 rounded-[8px] p-1 ${visual.thumbBgClass}`}>
                              <Image
                                src={visual.fallbackImage}
                                alt={item.product_name}
                                width={80}
                                height={107}
                                className="aspect-[3/4] w-full rounded-[6px] object-cover"
                              />
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                                {item.product_name} × {item.qty}
                              </span>
                              <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                                {item.variant_label} · {formatINR(item.unit_price_paise)} each
                              </span>
                            </div>
                          </div>
                          <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                            {formatINR(item.line_gross_paise)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Subtotal & Shipping */}
                  <div className="flex flex-col gap-2 border-b border-t border-[#CBC6BD]/40 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                        Subtotal (incl. GST)
                      </span>
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                        {formatINR(order.summary.subtotal_paise)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                        Shipping
                      </span>
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                        {order.summary.shipping_paise === 0
                          ? "FREE"
                          : formatINR(order.summary.shipping_paise)}
                      </span>
                    </div>
                  </div>

                  {/* Order Total */}
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-zuko-display text-[20px] font-bold leading-[26px] text-[#292723]">
                      Order Total
                    </span>
                    <span className="font-zuko-display text-[24px] font-bold leading-[30px] text-[#292723] tabular-nums">
                      {formatINR(order.summary.total_paise)}
                    </span>
                  </div>
                </section>

                {/* RIGHT COLUMN: SHIPMENTS + ORDER TIMELINE */}
                <div className="flex flex-col gap-6 lg:col-span-5">
                  {order.shipments.length > 0 && (
                    <section
                      aria-label="Shipment Tracking"
                      className="flex flex-col gap-4 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
                    >
                      <div className="flex items-center gap-2">
                        <Truck className="h-5 w-5 text-[#292723]" aria-hidden="true" />
                        <h2 className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723]">
                          Shipment Tracking
                        </h2>
                      </div>
                      <div className="flex flex-col gap-3">
                        {order.shipments.map((sh) => (
                          <div
                            key={sh.id}
                            className="rounded-[24px] bg-[#EDE5D8]/60 p-4 text-sm text-[#292723]"
                          >
                            <p className="font-zuko-display font-bold">{sh.carrier}</p>
                            {sh.awb && (
                              <p className="mt-1 font-mono text-xs text-[#615E57]">
                                AWB: {sh.awb}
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
                    </section>
                  )}

                  <section
                    aria-label="Order Timeline"
                    className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-[#292723]" aria-hidden="true" />
                      <h2 className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723]">
                        Order Timeline
                      </h2>
                    </div>

                    <div className="flex flex-col gap-6 border-l-2 border-[#CBC6BD]/60 pl-6">
                      {order.timeline.map((ev, i) => (
                        <div key={`${ev.at}-${i}`} className="flex flex-col gap-1">
                          <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
                            {(ev.status || ev.event_type).replace(/_/g, " ")}
                          </span>
                          {ev.note && (
                            <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                              {ev.note}
                            </p>
                          )}
                          <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57] tabular-nums">
                            {new Date(ev.at).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </ShowcaseShell>
  );
}
