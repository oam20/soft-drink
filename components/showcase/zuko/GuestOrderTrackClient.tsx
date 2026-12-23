"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, PackageSearch, Truck } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiOrderDetail, ApiProblemError, ordersApi } from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";
import { useRequireAuth } from "@/lib/use-auth-guard";

export function GuestOrderTrackClient() {
  const { isChecking } = useRequireAuth();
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
          : "No order matched that order number and email/phone."
      );
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    trackMutation.mutate({ order_no: orderNo.trim(), contact: contact.trim() });
  };

  if (isChecking) {
    return (
      <ShowcaseShell>
        <div className="flex-1 bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
          <div className="mx-auto max-w-3xl px-5 lg:px-16">
            <div className="rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 text-center">
              <p className="font-zuko-body text-[16px] font-semibold text-[#615E57]">
                Verifying your session...
              </p>
            </div>
          </div>
        </div>
      </ShowcaseShell>
    );
  }

  return (
    <ShowcaseShell>
      <div className="flex-1 bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
        <div className="mx-auto max-w-3xl px-5 lg:px-16">
          <div className="rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
              <PackageSearch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ORDER TRACKING</span>
            </span>
            <h1 className="mt-4 font-zuko-display text-[30px] font-extrabold uppercase leading-[34px] tracking-[-0.5px] text-[#292723] lg:text-[44px] lg:leading-[48px]">
              TRACK YOUR ORDER.
            </h1>
            <p className="mt-2 font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
              Enter your order number and the email or 10-digit mobile number used at checkout.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-[24px] border border-[#B93457]/30 bg-[#F6DDE5] px-5 py-3 text-sm font-medium text-[#BA1A1A]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="track-order-no"
                  className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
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
                  className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-5 font-mono text-sm text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="track-contact"
                  className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                >
                  Checkout Email or Mobile
                </label>
                <input
                  id="track-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="you@domain.com or 9820011223"
                  className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-5 text-sm text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                />
              </div>

              <button
                type="submit"
                disabled={trackMutation.isPending}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 disabled:opacity-60 sm:col-span-2"
              >
                <span>{trackMutation.isPending ? "Checking Status..." : "Track Order"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {trackedOrder && (
              <div className="mt-8 space-y-5 border-t border-[#CBC6BD]/40 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-[#292723] px-3 py-1 font-zuko-display text-[12px] font-bold uppercase tracking-wider text-white">
                      {trackedOrder.status.replace(/_/g, " ")}
                    </span>
                    <h2 className="mt-2 font-zuko-display text-[24px] font-bold text-[#292723] tabular-nums">
                      {trackedOrder.order_no} · {formatINR(trackedOrder.total_paise)}
                    </h2>
                  </div>
                  <Link
                    href={`/orders/${trackedOrder.order_no}?contact=${encodeURIComponent(contact.trim())}`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[#292723] bg-[#FFF9EF] px-5 font-zuko-display text-xs font-bold uppercase tracking-wider text-[#292723] hover:bg-[#292723] hover:text-white"
                  >
                    Full Summary →
                  </Link>
                </div>

                {trackedOrder.shipments.length > 0 && (
                  <div className="rounded-[24px] bg-[#EDE5D8]/60 p-4 text-sm text-[#292723]">
                    <p className="flex items-center gap-2 font-bold">
                      <Truck className="h-4 w-4" aria-hidden="true" />
                      <span>
                        Carrier: {trackedOrder.shipments[0].carrier}
                        {trackedOrder.shipments[0].awb
                          ? ` · AWB ${trackedOrder.shipments[0].awb}`
                          : ""}
                      </span>
                    </p>
                  </div>
                )}

                <ol className="space-y-3 border-l-2 border-[#CBC6BD]/60 pl-5 text-sm">
                  {trackedOrder.timeline.map((ev, idx) => (
                    <li key={`${ev.at}-${idx}`}>
                      <p className="font-zuko-display text-xs font-bold uppercase tracking-wider text-[#292723]">
                        {(ev.status || ev.event_type).replace(/_/g, " ")}
                      </p>
                      {ev.note && <p className="text-xs text-[#615E57]">{ev.note}</p>}
                      <p className="text-[11px] text-[#615E57] tabular-nums">
                        {new Date(ev.at).toLocaleString("en-IN")}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
}
