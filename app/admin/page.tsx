"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { Boxes, Minus, Plus, ShieldCheck } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import {
  ApiAuditLog,
  ApiDashboardSummary,
  ApiProblemError,
  ApiProduct,
  adminApi,
  authApi,
} from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

export default function AdminDashboardPage() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<ApiDashboardSummary | null>(null);
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [auditLogs, setAuditLogs] = useState<ApiAuditLog[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newTagline, setNewTagline] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const me = await authApi.me();
      if (me.role !== "admin") {
        setAuthorized(false);
        setError("Admin privileges are required to view operations.");
        return;
      }
      setAuthorized(true);
      const [sum, prods, audits] = await Promise.all([
        adminApi.summary(),
        adminApi.listProducts(),
        adminApi.auditLogs(),
      ]);
      setSummary(sum);
      setProducts(prods.data);
      setAuditLogs(audits);
    } catch (err) {
      setAuthorized(false);
      setError(
        err instanceof ApiProblemError
          ? err.message
          : "Sign in as an administrator to access this console.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminData();
  }, []);

  const handleAdjustStock = async (variantId: string, delta: number) => {
    setBusyId(variantId);
    setError(null);
    try {
      await adminApi.adjustStock(variantId, {
        delta,
        reason: delta > 0 ? "purchase" : "adjustment",
        note: "Quick adjustment from Admin Console",
      });
      await loadAdminData();
    } catch (err) {
      setError(err instanceof ApiProblemError ? err.message : "Stock update failed.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await adminApi.createProduct({
        name: newName,
        slug: newSlug,
        tagline: newTagline || undefined,
        hsn_code: "22021010",
        gst_rate_bps: 1800,
        status: "draft",
      });
      setNewName("");
      setNewSlug("");
      setNewTagline("");
      await loadAdminData();
    } catch (err) {
      setError(
        err instanceof ApiProblemError ? err.message : "Could not create product.",
      );
    }
  };

  return (
    <ShowcaseShell>
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        {loading ? (
          <div className="rounded-[32px] border border-white/65 bg-white/65 p-10 text-center backdrop-blur-2xl">
            <p className="text-sm font-semibold text-[#0E0E10]/70">
              Checking admin session...
            </p>
          </div>
        ) : !authorized ? (
          <div className="mx-auto max-w-xl rounded-[32px] border border-white/65 bg-white/65 p-8 text-center backdrop-blur-2xl sm:p-12">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0E0E10] text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
              Admin Access Required
            </h1>
            <p className="mt-3 text-sm text-[#0E0E10]/75">{error}</p>
            <div className="mt-7 flex justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center rounded-full bg-[#0E0E10] px-7 py-3 text-sm font-bold text-white"
              >
                Sign In
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-[48px] items-center rounded-full border border-[#0E0E10]/20 bg-white/80 px-7 py-3 text-sm font-bold text-[#0E0E10]"
              >
                Back Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="rounded-[32px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl sm:p-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0E0E10] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-white">
                <Boxes className="h-3.5 w-3.5" />
                ADMIN OPERATIONS CONSOLE
              </span>
              <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10] sm:text-4xl">
                Catalog, Inventory &amp; Audit Overview
              </h1>

              {summary && (
                <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    { label: "Active Products", val: summary.active_products },
                    { label: "Total Variants", val: summary.total_variants },
                    { label: "Low Stock", val: summary.low_stock_variants },
                    { label: "Out of Stock", val: summary.out_of_stock_variants },
                    { label: "Users", val: summary.registered_users },
                    { label: "Metro PINs", val: summary.serviceable_pincodes },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/75 bg-white/80 p-4"
                    >
                      <p className="text-2xl font-extrabold text-[#0E0E10]">{stat.val}</p>
                      <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#0E0E10]/65">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-2xl border border-red-300 bg-red-50/90 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            {/* Create Draft Product */}
            <form
              onSubmit={handleCreateProduct}
              className="grid gap-3 rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl md:grid-cols-4"
            >
              <input
                type="text"
                required
                placeholder="Product Name (e.g. Ginger Zing)"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#0E0E10]/15 bg-white/85 px-3.5 text-sm"
              />
              <input
                type="text"
                required
                pattern="^[a-z0-9]+(-[a-z0-9]+)*$"
                placeholder="slug (e.g. ginger-zing)"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#0E0E10]/15 bg-white/85 px-3.5 text-sm"
              />
              <input
                type="text"
                placeholder="Tagline (optional)"
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                className="min-h-[44px] rounded-xl border border-[#0E0E10]/15 bg-white/85 px-3.5 text-sm"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-full bg-[#0E0E10] px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-black"
              >
                + Add Draft Product
              </button>
            </form>

            {/* Products & Variant Stock Table */}
            <div className="space-y-4">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-[#0E0E10]/10 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0E0E10]">
                        {prod.status} · HSN {prod.hsn_code}
                      </span>
                      <h2 className="mt-1.5 text-xl font-bold text-[#0E0E10]">
                        {prod.name}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {prod.variants.map((variant) => (
                      <div
                        key={variant.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/80 bg-white/80 p-4"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0E0E10]">
                            {variant.label}{" "}
                            <span className="text-xs font-semibold text-[#0E0E10]/55">
                              ({variant.sku})
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-[#0E0E10]/70">
                            Price {formatINR(variant.price_paise)} · MRP{" "}
                            {formatINR(variant.mrp_paise)} · State: {variant.stock_state}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="mr-2 text-sm font-extrabold text-[#0E0E10]">
                            On hand: {variant.stock_on_hand ?? 0}
                          </span>
                          <button
                            type="button"
                            disabled={busyId === variant.id}
                            onClick={() => handleAdjustStock(variant.id, -5)}
                            aria-label={`Decrease stock for ${variant.sku} by 5`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0E0E10]/20 bg-white text-[#0E0E10] hover:bg-[#0E0E10] hover:text-white disabled:opacity-50"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={busyId === variant.id}
                            onClick={() => handleAdjustStock(variant.id, 10)}
                            aria-label={`Increase stock for ${variant.sku} by 10`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#0E0E10] text-white hover:bg-black disabled:opacity-50"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Audit Log */}
            <div className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl">
              <h2 className="text-lg font-bold text-[#0E0E10]">Recent Audit Trail</h2>
              <div className="mt-3 space-y-2 text-xs text-[#0E0E10]/80">
                {auditLogs.length === 0 ? (
                  <p>No admin audit events recorded yet.</p>
                ) : (
                  auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap justify-between gap-2 rounded-xl bg-white/75 px-3.5 py-2.5"
                    >
                      <span className="font-bold text-[#0E0E10]">{log.action}</span>
                      <span>
                        {log.entity_type} · {log.entity_id}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </ShowcaseShell>
  );
}
