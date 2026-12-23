"use client";

import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Building2, SlidersHorizontal, Truck } from "lucide-react";
import { ApiProblemError, adminApi, queryKeys } from "@/lib/api-client";

interface AdminSettingsTabProps {
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
  onInvalidate: () => Promise<void>;
}

export function AdminSettingsTab({
  onNotice,
  onError,
  onInvalidate,
}: AdminSettingsTabProps) {
  const settingsQuery = useQuery({
    queryKey: queryKeys.adminSettings,
    queryFn: adminApi.getSettings,
  });

  const [shippingFeeRupees, setShippingFeeRupees] = useState("49");
  const [freeOverRupees, setFreeOverRupees] = useState("499");
  const [lowThreshold, setLowThreshold] = useState("10");
  const [reservationTtl, setReservationTtl] = useState("15");
  const [sellerStateCode, setSellerStateCode] = useState("27");
  const [sellerGstin, setSellerGstin] = useState("");
  const [sellerFssai, setSellerFssai] = useState("");

  useEffect(() => {
    const cfg = settingsQuery.data;
    if (!cfg) return;
    setShippingFeeRupees(String(cfg.shipping_flat_fee_paise / 100));
    setFreeOverRupees(String(cfg.shipping_free_over_paise / 100));
    setLowThreshold(String(cfg.stock_low_threshold));
    setReservationTtl(String(cfg.reservation_ttl_minutes));
    setSellerStateCode(cfg.seller_state_code);
    setSellerGstin(cfg.seller_gstin);
    setSellerFssai(cfg.seller_fssai);
  }, [settingsQuery.data]);

  const updateMutation = useMutation({
    mutationFn: adminApi.updateSettings,
    onSuccess: async () => {
      onError(null);
      onNotice("Store settings updated and applied immediately to Cart & Checkout.");
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not save store settings.");
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onError(null);
    onNotice(null);
    updateMutation.mutate({
      shipping_flat_fee_paise: Math.round(Number(shippingFeeRupees) * 100),
      shipping_free_over_paise: Math.round(Number(freeOverRupees) * 100),
      stock_low_threshold: Number(lowThreshold),
      reservation_ttl_minutes: Number(reservationTtl),
      seller_state_code: sellerStateCode.trim(),
      seller_gstin: sellerGstin.trim(),
      seller_fssai: sellerFssai.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Store &amp; Commerce Configuration
          </h2>
          <p className="text-xs text-slate-500">
            Live shipping thresholds, checkout hold timers, and seller GST/FSSAI metadata stored in Postgres.
          </p>
        </div>

        <button
          type="submit"
          disabled={updateMutation.isPending || settingsQuery.isLoading}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-5 text-xs font-bold text-white hover:bg-black disabled:opacity-60"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>{updateMutation.isPending ? "Saving..." : "Save Store Settings"}</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Shipping & Inventory Holds */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Truck className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Shipping &amp; Stock Hold Rules
            </h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Flat Shipping Fee (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="1"
                value={shippingFeeRupees}
                onChange={(e) => setShippingFeeRupees(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs font-semibold outline-none focus:border-slate-900"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Applied below the free-delivery subtotal threshold.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Free Delivery Over (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="1"
                value={freeOverRupees}
                onChange={(e) => setFreeOverRupees(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs font-semibold outline-none focus:border-slate-900"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Used by Cart &amp; Checkout progress bars and shipping math.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Checkout Reservation Hold (Minutes) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={120}
                value={reservationTtl}
                onChange={(e) => setReservationTtl(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs font-semibold outline-none focus:border-slate-900"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                How long stock is reserved while awaiting Razorpay payment.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Default Low-Stock Threshold (Units) *
              </label>
              <input
                type="number"
                required
                min={0}
                max={1000}
                value={lowThreshold}
                onChange={(e) => setLowThreshold(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs font-semibold outline-none focus:border-slate-900"
              />
            </div>
          </div>
        </section>

        {/* Seller GST & FSSAI Details */}
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 className="h-4 w-4 text-slate-700" />
            <h3 className="text-sm font-bold text-slate-900">
              Seller GST &amp; FSSAI Compliance
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Seller State Code (2-digit GST) *
              </label>
              <input
                type="text"
                required
                pattern="^[0-9]{2}$"
                value={sellerStateCode}
                onChange={(e) => setSellerStateCode(e.target.value)}
                className="min-h-[40px] w-32 rounded-lg border border-slate-200 px-3 font-mono text-xs outline-none focus:border-slate-900"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Determines intra-state (CGST + SGST) vs inter-state (IGST) invoice split.
              </p>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Seller GSTIN *
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={sellerGstin}
                onChange={(e) => setSellerGstin(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 font-mono text-xs outline-none focus:border-slate-900"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Seller FSSAI Licence Number *
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={sellerFssai}
                onChange={(e) => setSellerFssai(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 font-mono text-xs outline-none focus:border-slate-900"
              />
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
