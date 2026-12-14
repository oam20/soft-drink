"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, PackageSearch, Truck } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiOrderDetail, ApiProblemError, ordersApi } from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

export default function GuestOrderTrackPage() {
  const [orderNo, setOrderNo] = useState("");
  const [contact, setContact] = useState("");
  const [trackedOrder, setTrackedOrder] = useState<ApiOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  const trackMutation = useMutation({
    mutationFn: ordersApi.trackGuest,
    onSuccess: (order) => {
      setTrackedOrder(order);
      setError(null);
    },
    onError: (err) => {
      setTrackedOrder(null);
      setError(
        err instanceof ApiProblemError
          ? err.message
          : "No order matched that order number and email/phone.",
      );
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    trackMutation.mutate({ order_no: orderNo.trim(), contact: contact.trim() });
  };

  return (
    <ShowcaseShell>
      <div className="mx-auto max-w-[820px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="rounded-[32px] border border-white/65 bg-white/70 p-6 shadow-sm backdrop-blur-2xl sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <PackageSearch className="h-3.5 w-3.5" />
            GUEST ORDER TRACKING
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10] sm:text-4xl">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-[#0E0E10]/75">
            Enter your order number (e.g. <code>SD-20261214-000001</code>) and the email or
            10-digit mobile number used at checkout.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-300 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="track-order-no"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
              >
                Order Number
              </label>
              <input
                id="track-order-no"
                type="text"
                required
                value={orderNo}
                onChange={(e) => setOrderNo(e.target.value)}
                placeholder="SD-20261214-000001"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white px-4 font-mono text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="track-contact"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
              >
                Checkout Email or Mobile
              </label>
              <input
                id="track-contact"
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="you@example.com or 9820011223"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white px-4 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={trackMutation.isPending}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#0E0E10] px-7 text-sm font-bold text-white hover:bg-black disabled:opacity-60 sm:col-span-2"
            >
              <span>
                {trackMutation.isPending ? "Checking Status..." : "Track Order"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {trackedOrder && (
            <div className="mt-8 space-y-5 border-t border-[#0E0E10]/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="rounded-full bg-[#0E0E10] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                    {trackedOrder.status.replace(/_/g, " ")}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-[#0E0E10]">
                    {trackedOrder.order_no} · {formatINR(trackedOrder.total_paise)}
                  </h2>
                </div>
                <Link
                  href={`/orders/${trackedOrder.order_no}?contact=${encodeURIComponent(contact.trim())}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#0E0E10]/20 bg-white px-5 text-xs font-bold uppercase tracking-wider text-[#0E0E10] hover:bg-zinc-50"
                >
                  Full Summary →
                </Link>
              </div>

              {trackedOrder.shipments.length > 0 && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 text-sm">
                  <p className="flex items-center gap-2 font-bold text-emerald-950">
                    <Truck className="h-4 w-4" />
                    <span>
                      Carrier: {trackedOrder.shipments[0].carrier}
                      {trackedOrder.shipments[0].awb
                        ? ` · AWB ${trackedOrder.shipments[0].awb}`
                        : ""}
                    </span>
                  </p>
                </div>
              )}

              <ol className="space-y-3 border-l-2 border-[#0E0E10]/15 pl-4 text-sm">
                {trackedOrder.timeline.map((ev, idx) => (
                  <li key={`${ev.at}-${idx}`}>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]">
                      {(ev.status || ev.event_type).replace(/_/g, " ")}
                    </p>
                    {ev.note && (
                      <p className="text-xs text-[#0E0E10]/75">{ev.note}</p>
                    )}
                    <p className="text-[11px] text-[#0E0E10]/50">
                      {new Date(ev.at).toLocaleString("en-IN")}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </ShowcaseShell>
  );
}
