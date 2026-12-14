"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Package,
  Printer,
  Truck,
  XCircle,
} from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import {
  ApiProblemError,
  ordersApi,
  queryKeys,
} from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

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
        err instanceof ApiProblemError ? err.message : "Unable to cancel order.",
      );
    },
  });

  const order = orderQuery.data;

  return (
    <ShowcaseShell>
      <div className="mx-auto max-w-[1120px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/account"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/65 bg-white/60 px-5 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10] backdrop-blur-xl hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Account</span>
          </Link>

          <Link
            href="/orders/track"
            className="inline-flex min-h-[44px] items-center rounded-full border border-white/65 bg-white/60 px-5 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10] backdrop-blur-xl hover:bg-white"
          >
            Track Another Order
          </Link>
        </div>

        {orderQuery.isLoading ? (
          <div className="mt-6 rounded-[32px] border border-white/65 bg-white/65 p-10 text-center backdrop-blur-2xl">
            <p className="text-sm font-semibold text-[#0E0E10]/70">
              Loading order {orderNo}...
            </p>
          </div>
        ) : !order ? (
          <div className="mt-6 rounded-[32px] border border-white/65 bg-white/65 p-10 text-center backdrop-blur-2xl">
            <h1 className="text-2xl font-bold text-[#0E0E10]">Order Not Found</h1>
            <p className="mt-2 text-sm text-[#0E0E10]/70">
              Sign in or use Guest Order Tracking with the email/phone used at checkout.
            </p>
            <Link
              href="/orders/track"
              className="mt-6 inline-flex min-h-[46px] items-center rounded-full bg-[#0E0E10] px-6 text-xs font-bold uppercase tracking-wider text-white"
            >
              Go to Order Tracking
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {/* Header Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-white/65 bg-white/70 p-6 shadow-sm backdrop-blur-2xl sm:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#0E0E10] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                    {order.status.replace(/_/g, " ")}
                  </span>
                  <span className="rounded-full border border-[#0E0E10]/20 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0E0E10]">
                    Payment: {order.payment_status.replace(/_/g, " ")}
                  </span>
                </div>
                <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
                  Order {order.order_no}
                </h1>
                <p className="mt-1 text-xs text-[#0E0E10]/65">
                  Placed on {new Date(order.placed_at).toLocaleString("en-IN")} ·{" "}
                  {order.contact_email}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {order.invoice_available && (
                  <button
                    type="button"
                    onClick={() => setShowInvoice((v) => !v)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0E0E10] px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-black"
                  >
                    <FileText className="h-4 w-4" />
                    <span>{showInvoice ? "Hide Tax Invoice" : "View GST Invoice"}</span>
                  </button>
                )}

                {(order.status === "pending_payment" ||
                  order.status === "payment_failed" ||
                  order.status === "paid") && (
                  <button
                    type="button"
                    disabled={cancelMutation.isPending}
                    onClick={() => cancelMutation.mutate()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-red-300 bg-white px-5 text-xs font-bold uppercase tracking-wider text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>{cancelMutation.isPending ? "Cancelling..." : "Cancel Order"}</span>
                  </button>
                )}
              </div>
            </div>

            {actionError && (
              <div className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {actionError}
              </div>
            )}

            {/* Printable GST Tax Invoice */}
            {showInvoice && order.invoice_available && (
              <div className="rounded-[28px] border border-[#0E0E10]/15 bg-white p-6 shadow-md sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-5">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-widest text-zinc-500">
                      TAX INVOICE (CONSUMER · GST INCLUDED)
                    </p>
                    <h2 className="mt-1 text-2xl font-black text-zinc-900">
                      {order.invoice_no || `INV-${order.order_no}`}
                    </h2>
                    <p className="mt-1 text-xs text-zinc-600">
                      Seller GSTIN: {order.seller_gstin} · FSSAI: {order.seller_fssai}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-zinc-300 px-4 text-xs font-bold text-zinc-800 hover:bg-zinc-50 print:hidden"
                  >
                    <Printer className="h-4 w-4" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>

                <div className="mt-5 grid gap-4 text-xs text-zinc-700 sm:grid-cols-2">
                  <div>
                    <p className="font-bold uppercase text-zinc-500">Billed &amp; Shipped To</p>
                    <p className="mt-1 font-bold text-zinc-900">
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
                    <p className="font-bold uppercase text-zinc-500">Order Reference</p>
                    <p className="mt-1 font-mono font-bold text-zinc-900">{order.order_no}</p>
                    <p>{order.contact_email}</p>
                    <p>+91 {order.contact_phone}</p>
                  </div>
                </div>

                <div className="mt-6 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-y border-zinc-200 bg-zinc-50 font-bold uppercase text-zinc-600">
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
                    <tbody className="divide-y divide-zinc-100">
                      {order.items.map((item) => (
                        <tr key={item.sku}>
                          <td className="px-3 py-2.5">
                            <p className="font-bold text-zinc-900">
                              {item.product_name} ({item.variant_label})
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              SKU: {item.sku} · HSN {item.hsn_code} · GST {item.gst_rate_bps / 100}%
                            </p>
                          </td>
                          <td className="px-3 py-2.5 text-right">{item.qty}</td>
                          <td className="px-3 py-2.5 text-right">
                            {formatINR(item.taxable_value_paise)}
                          </td>
                          <td className="px-3 py-2.5 text-right">{formatINR(item.cgst_paise)}</td>
                          <td className="px-3 py-2.5 text-right">{formatINR(item.sgst_paise)}</td>
                          <td className="px-3 py-2.5 text-right">{formatINR(item.igst_paise)}</td>
                          <td className="px-3 py-2.5 text-right font-bold text-zinc-900">
                            {formatINR(item.line_gross_paise)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Items & Totals */}
              <div className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl lg:col-span-7">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0E0E10]">
                  <Package className="h-5 w-5" />
                  <span>Items ({order.item_count})</span>
                </h2>

                <ul className="mt-4 divide-y divide-[#0E0E10]/10">
                  {order.items.map((item) => (
                    <li
                      key={item.sku}
                      className="flex items-center justify-between gap-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-[#0E0E10]">
                          {item.product_name} × {item.qty}
                        </p>
                        <p className="text-xs text-[#0E0E10]/65">
                          {item.variant_label} · {formatINR(item.unit_price_paise)} each
                        </p>
                      </div>
                      <span className="font-bold text-[#0E0E10]">
                        {formatINR(item.line_gross_paise)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-[#0E0E10]/10 pt-4 text-sm">
                  <div className="flex justify-between text-[#0E0E10]/75">
                    <dt>Subtotal (incl. GST)</dt>
                    <dd className="font-semibold text-[#0E0E10]">
                      {formatINR(order.summary.subtotal_paise)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#0E0E10]/75">
                    <dt>Shipping</dt>
                    <dd className="font-semibold text-[#0E0E10]">
                      {order.summary.shipping_paise === 0
                        ? "FREE"
                        : formatINR(order.summary.shipping_paise)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#0E0E10]/10 pt-2 text-base font-black text-[#0E0E10]">
                    <dt>Order Total</dt>
                    <dd>{formatINR(order.summary.total_paise)}</dd>
                  </div>
                </dl>
              </div>

              {/* Timeline & Shipments */}
              <div className="space-y-6 lg:col-span-5">
                {order.shipments.length > 0 && (
                  <div className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-[#0E0E10]">
                      <Truck className="h-5 w-5" />
                      <span>Shipment Tracking</span>
                    </h2>
                    <div className="mt-4 space-y-3 text-sm">
                      {order.shipments.map((sh) => (
                        <div key={sh.id} className="rounded-2xl bg-white/80 p-4">
                          <p className="font-bold text-[#0E0E10]">{sh.carrier}</p>
                          {sh.awb && (
                            <p className="mt-1 font-mono text-xs text-[#0E0E10]/75">
                              AWB: {sh.awb}
                            </p>
                          )}
                          {sh.tracking_url && (
                            <a
                              href={sh.tracking_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-block text-xs font-bold underline"
                            >
                              Track Courier ↗
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-[#0E0E10]">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Order Timeline</span>
                  </h2>
                  <ol className="mt-4 space-y-3 border-l-2 border-[#0E0E10]/15 pl-4 text-sm">
                    {order.timeline.map((ev, i) => (
                      <li key={`${ev.at}-${i}`}>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]">
                          {(ev.status || ev.event_type).replace(/_/g, " ")}
                        </p>
                        {ev.note && (
                          <p className="mt-0.5 text-xs text-[#0E0E10]/75">{ev.note}</p>
                        )}
                        <p className="mt-0.5 text-[11px] text-[#0E0E10]/50">
                          {new Date(ev.at).toLocaleString("en-IN")}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ShowcaseShell>
  );
}
