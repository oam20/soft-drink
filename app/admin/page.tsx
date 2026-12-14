"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Boxes,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Minus,
  PackagePlus,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { AdminShell, type AdminTabId } from "@/components/admin/AdminShell";
import {
  ApiProblemError,
  ApiProduct,
  adminApi,
  authApi,
  queryKeys,
} from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTabId>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Operator login state (used only when unauthenticated at /admin)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Create Product form state
  const [showCreateProduct, setShowCreateProduct] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newTagline, setNewTagline] = useState("");
  const [newStatus, setNewStatus] = useState<"draft" | "active">("draft");

  // Add Variant modal/inline state
  const [variantProductId, setVariantProductId] = useState<string | null>(null);
  const [varSku, setVarSku] = useState("");
  const [varLabel, setVarLabel] = useState("250 ml Slim Can");
  const [varSizeMl, setVarSizeMl] = useState("250");
  const [varPackQty, setVarPackQty] = useState("1");
  const [varMrpRupees, setVarMrpRupees] = useState("60");
  const [varPriceRupees, setVarPriceRupees] = useState("55");
  const [varStock, setVarStock] = useState("50");

  // Custom Stock Adjustment state
  const [customDeltaByVariant, setCustomDeltaByVariant] = useState<Record<string, string>>({});
  const [reasonByVariant, setReasonByVariant] = useState<
    Record<string, "purchase" | "adjustment" | "return" | "damage">
  >({});
  const [noteByVariant, setNoteByVariant] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Admin Orders state
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("");
  const [selectedOrderNo, setSelectedOrderNo] = useState<string | null>(null);
  const [shipCarrier, setShipCarrier] = useState("BlueDart Cold");
  const [shipAwb, setShipAwb] = useState("");

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
  });

  const user = meQuery.data ?? null;
  const isAdmin = user?.role === "admin";

  const summaryQuery = useQuery({
    queryKey: queryKeys.adminSummary,
    queryFn: adminApi.summary,
    enabled: isAdmin,
  });

  const productsQuery = useQuery({
    queryKey: queryKeys.adminProducts,
    queryFn: adminApi.listProducts,
    enabled: isAdmin,
  });

  const auditQuery = useQuery({
    queryKey: queryKeys.adminAudit,
    queryFn: adminApi.auditLogs,
    enabled: isAdmin,
  });

  const ordersQuery = useQuery({
    queryKey: queryKeys.adminOrders(orderStatusFilter || undefined, searchQuery || undefined),
    queryFn: () =>
      adminApi.listOrders({
        status: orderStatusFilter || undefined,
        q: searchQuery || undefined,
      }),
    enabled: isAdmin,
  });

  const orderDetailQuery = useQuery({
    queryKey: queryKeys.adminOrderDetail(selectedOrderNo || ""),
    queryFn: () => adminApi.getOrder(selectedOrderNo!),
    enabled: Boolean(isAdmin && selectedOrderNo),
  });

  const invalidateAdmin = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSummary }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminProducts }),
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "order"] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminAudit }),
    ]);
  };

  const orderStatusMutation = useMutation({
    mutationFn: ({ orderNo, to_status }: { orderNo: string; to_status: string }) =>
      adminApi.transitionOrderStatus(orderNo, { to_status }),
    onSuccess: async (updated) => {
      setNotice(`Order ${updated.order_no} moved to ${updated.status}.`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Status update failed.");
    },
  });

  const shipmentMutation = useMutation({
    mutationFn: ({
      orderNo,
      carrier,
      awb,
    }: {
      orderNo: string;
      carrier: string;
      awb?: string;
    }) => adminApi.createShipment(orderNo, { carrier, awb: awb || undefined }),
    onSuccess: async (sh) => {
      setShipAwb("");
      setNotice(`Shipment dispatched via ${sh.carrier}${sh.awb ? ` (${sh.awb})` : ""}.`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Could not record shipment.");
    },
  });

  const refundMutation = useMutation({
    mutationFn: ({ orderNo, amount_paise }: { orderNo: string; amount_paise: number }) =>
      adminApi.issueRefund(orderNo, {
        amount_paise,
        reason: "Admin initiated refund",
      }),
    onSuccess: async (res) => {
      setNotice(`Refund of ${formatINR(res.amount_paise)} processed.`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Refund failed.");
    },
  });

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (signedInUser) => {
      queryClient.setQueryData(queryKeys.me, signedInUser);
      setError(null);
      setLoginPassword("");
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Invalid operator credentials.",
      );
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: ["auth"] });
      queryClient.removeQueries({ queryKey: ["admin"] });
      setNotice(null);
      setError(null);
    },
  });

  const createProductMutation = useMutation({
    mutationFn: adminApi.createProduct,
    onSuccess: async (created) => {
      setNewName("");
      setNewSlug("");
      setNewTagline("");
      setShowCreateProduct(false);
      setError(null);
      setNotice(`Created product "${created.name}" (${created.status}).`);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Could not create product.",
      );
    },
  });

  const toggleProductStatusMutation = useMutation({
    mutationFn: ({
      product,
      nextStatus,
    }: {
      product: ApiProduct;
      nextStatus: "draft" | "active" | "archived";
    }) =>
      adminApi.updateProduct(product.id, {
        slug: product.slug,
        name: product.name,
        tagline: product.tagline,
        hsn_code: product.hsn_code,
        gst_rate_bps: product.gst_rate_bps,
        status: nextStatus,
      }),
    onSuccess: async (updated) => {
      setNotice(`Updated "${updated.name}" status to ${updated.status}.`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Failed to update status.",
      );
    },
  });

  const archiveMutation = useMutation({
    mutationFn: adminApi.archiveProduct,
    onSuccess: async () => {
      setNotice("Product archived.");
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Failed to archive product.",
      );
    },
  });

  const createVariantMutation = useMutation({
    mutationFn: ({
      productId,
      payload,
    }: {
      productId: string;
      payload: Parameters<typeof adminApi.createVariant>[1];
    }) => adminApi.createVariant(productId, payload),
    onSuccess: async (created) => {
      setVariantProductId(null);
      setVarSku("");
      setNotice(`Added variant SKU ${created.sku}.`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Could not create variant.",
      );
    },
  });

  const stockMutation = useMutation({
    mutationFn: ({
      variantId,
      delta,
      reason,
      note,
    }: {
      variantId: string;
      delta: number;
      reason: "purchase" | "adjustment" | "return" | "damage";
      note?: string;
    }) => adminApi.adjustStock(variantId, { delta, reason, note }),
    onMutate: ({ variantId }) => {
      setBusyId(variantId);
      setError(null);
      setNotice(null);
    },
    onSuccess: async (res) => {
      setNotice(`SKU ${res.sku} updated → Stock on hand: ${res.stock_on_hand}`);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Stock update failed.");
    },
    onSettled: () => {
      setBusyId(null);
    },
  });

  const products = useMemo(() => productsQuery.data?.data ?? [], [productsQuery.data]);
  const summary = summaryQuery.data ?? null;
  const auditLogs = auditQuery.data ?? [];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.variants.some(
          (v) =>
            v.sku.toLowerCase().includes(q) || v.label.toLowerCase().includes(q),
        ),
    );
  }, [products, searchQuery]);

  const flatVariants = useMemo(
    () =>
      filteredProducts.flatMap((prod) =>
        prod.variants.map((variant) => ({ product: prod, variant })),
      ),
    [filteredProducts],
  );

  const lowStockWatchlist = useMemo(
    () =>
      products.flatMap((prod) =>
        prod.variants
          .filter((v) => v.stock_state !== "in_stock")
          .map((variant) => ({ product: prod, variant })),
      ),
    [products],
  );

  // 1. Checking session state
  if (meQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0D12] p-6 text-slate-200">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-slate-400">
            Initializing SOLARA Ops...
          </p>
        </div>
      </div>
    );
  }

  // 2. Standalone Dark Operator Login (completely distinct from consumer storefront)
  if (!user) {
    const handleOperatorLogin = (e: FormEvent) => {
      e.preventDefault();
      setError(null);
      loginMutation.mutate({ email: loginEmail, password: loginPassword });
    };

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D12] px-4 py-12 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121620] p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                SOLARA BACK-OFFICE
              </p>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Admin Operations Sign In
              </h1>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Restricted internal portal for catalog pricing, inventory ledger adjustments,
            and audit review.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleOperatorLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="ops-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
              >
                Operator Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="ops-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@solara.example"
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0B0D12] pl-10 pr-4 text-sm text-white placeholder-slate-600 outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="ops-password"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="ops-password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="min-h-[44px] w-full rounded-xl border border-white/10 bg-[#0B0D12] pl-10 pr-4 text-sm text-white placeholder-slate-600 outline-none focus:border-emerald-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
            >
              <span>
                {loginMutation.isPending ? "Signing In..." : "Enter Operations Console"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-slate-400 hover:text-white"
            >
              ← Return to Public Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated non-admin RBAC gate
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0D12] px-4 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121620] p-8 text-center shadow-2xl">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-white">
            403 · Admin Privileges Required
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Signed in as <strong className="text-slate-200">{user.email}</strong> (
            {user.role}). Only accounts with role <code className="text-emerald-400">admin</code>{" "}
            can access Operations.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => logoutMutation.mutate()}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-white px-5 text-xs font-bold text-slate-950 hover:bg-slate-200"
            >
              Switch Account
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-white/15 px-5 text-xs font-semibold text-slate-300 hover:bg-white/5"
            >
              Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleCreateProduct = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    createProductMutation.mutate({
      name: newName,
      slug: newSlug,
      tagline: newTagline || undefined,
      hsn_code: "22021010",
      gst_rate_bps: 1800,
      status: newStatus,
    });
  };

  const handleCreateVariant = (e: FormEvent, productId: string) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    createVariantMutation.mutate({
      productId,
      payload: {
        sku: varSku.trim(),
        label: varLabel.trim(),
        size_ml: Number(varSizeMl),
        pack_qty: Number(varPackQty),
        mrp_paise: Math.round(Number(varMrpRupees) * 100),
        price_paise: Math.round(Number(varPriceRupees) * 100),
        stock_on_hand: Number(varStock),
      },
    });
  };

  const handleQuickStock = (
    variantId: string,
    delta: number,
    customReason?: "purchase" | "adjustment" | "return" | "damage",
    customNote?: string,
  ) => {
    if (!Number.isFinite(delta) || delta === 0) {
      setError("Enter a non-zero integer delta.");
      return;
    }
    stockMutation.mutate({
      variantId,
      delta,
      reason: customReason ?? (delta > 0 ? "purchase" : "adjustment"),
      note: customNote?.trim() || "Admin Console stock adjustment",
    });
  };

  return (
    <AdminShell
      user={user}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onRefresh={() => void invalidateAdmin()}
      isRefreshing={
        summaryQuery.isFetching || productsQuery.isFetching || auditQuery.isFetching
      }
      onLogout={() => logoutMutation.mutate()}
    >
      {/* Inline Operational Feedback Banners */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-600 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-emerald-700 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {summary && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                { label: "Active Products", value: summary.active_products, tone: "slate" },
                { label: "Total SKUs", value: summary.total_variants, tone: "slate" },
                { label: "Low Stock SKUs", value: summary.low_stock_variants, tone: "amber" },
                { label: "Out of Stock", value: summary.out_of_stock_variants, tone: "rose" },
                { label: "Registered Users", value: summary.registered_users, tone: "emerald" },
                { label: "Metro PINs", value: summary.serviceable_pincodes, tone: "slate" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {kpi.label}
                  </p>
                  <p
                    className={`mt-2 text-2xl font-bold tracking-tight ${
                      kpi.tone === "amber" && kpi.value > 0
                        ? "text-amber-600"
                        : kpi.tone === "rose" && kpi.value > 0
                          ? "text-rose-600"
                          : kpi.tone === "emerald"
                            ? "text-emerald-600"
                            : "text-slate-900"
                    }`}
                  >
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Low Stock Alerts */}
            <section className="rounded-xl border border-slate-200 bg-white shadow-2xs lg:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Stock Alerts &amp; Threshold Watchlist
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("inventory")}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Manage All SKUs →
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {lowStockWatchlist.length === 0 ? (
                  <p className="p-5 text-xs text-slate-500">
                    All active SKUs are above low-stock thresholds.
                  </p>
                ) : (
                  lowStockWatchlist.map(({ product, variant }) => (
                    <div
                      key={variant.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {product.name} · {variant.label}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {variant.sku}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                            variant.stock_state === "out_of_stock"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {variant.stock_on_hand ?? 0} left
                        </span>
                        <button
                          type="button"
                          disabled={busyId === variant.id}
                          onClick={() => handleQuickStock(variant.id, 25, "purchase", "Low-stock restock")}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-900 px-3 text-[11px] font-bold text-white hover:bg-black disabled:opacity-50"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Restock +25</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Recent Audit Events */}
            <section className="rounded-xl border border-slate-200 bg-white shadow-2xs lg:col-span-5">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-bold text-slate-900">Recent Admin Events</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("audit")}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Full Log →
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {auditLogs.slice(0, 6).map((log) => (
                  <div key={log.id} className="flex items-center justify-between gap-2 px-5 py-3 text-xs">
                    <div>
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                        {log.action}
                      </span>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {log.entity_type} · {log.entity_id.slice(0, 8)}...
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {new Date(log.created_at).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                ))}
                {auditLogs.length === 0 && (
                  <p className="p-5 text-xs text-slate-500">No audit events yet.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: CATALOG & SKUs */}
      {activeTab === "catalog" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Products &amp; Formats ({filteredProducts.length})
              </h2>
              <p className="text-xs text-slate-500">
                Manage product status, GST/HSN fields, and SKUs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateProduct((v) => !v)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-black"
            >
              <PackagePlus className="h-4 w-4" />
              <span>{showCreateProduct ? "Close Form" : "New Product"}</span>
            </button>
          </div>

          {showCreateProduct && (
            <form
              onSubmit={handleCreateProduct}
              className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs md:grid-cols-5"
            >
              <input
                type="text"
                required
                placeholder="Product Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-200 px-3 text-xs font-medium outline-none focus:border-slate-900"
              />
              <input
                type="text"
                required
                pattern="^[a-z0-9]+(-[a-z0-9]+)*$"
                placeholder="slug (e.g. ginger-zing)"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-200 px-3 font-mono text-xs outline-none focus:border-slate-900"
              />
              <input
                type="text"
                placeholder="Tagline (optional)"
                value={newTagline}
                onChange={(e) => setNewTagline(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
              />
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as "draft" | "active")}
                className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-slate-900"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
              </select>
              <button
                type="submit"
                disabled={createProductMutation.isPending}
                className="min-h-[42px] rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {createProductMutation.isPending ? "Saving..." : "Create Product"}
              </button>
            </form>
          )}

          <div className="space-y-4">
            {filteredProducts.map((prod) => (
              <div
                key={prod.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          prod.status === "active"
                            ? "bg-emerald-100 text-emerald-800"
                            : prod.status === "archived"
                              ? "bg-slate-200 text-slate-600"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {prod.status}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        /{prod.slug} · HSN {prod.hsn_code} · GST {prod.gst_rate_bps / 100}%
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-bold text-slate-900">
                      {prod.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        toggleProductStatusMutation.mutate({
                          product: prod,
                          nextStatus: prod.status === "active" ? "draft" : "active",
                        })
                      }
                      className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {prod.status === "active" ? "Move to Draft" : "Publish Active"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setVariantProductId(
                          variantProductId === prod.id ? null : prod.id,
                        )
                      }
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-black"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add SKU</span>
                    </button>

                    {prod.status !== "archived" && (
                      <button
                        type="button"
                        aria-label={`Archive ${prod.name}`}
                        onClick={() => archiveMutation.mutate(prod.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        <span>Archive</span>
                      </button>
                    )}
                  </div>
                </div>

                {variantProductId === prod.id && (
                  <form
                    onSubmit={(e) => handleCreateVariant(e, prod.id)}
                    className="grid gap-3 border-b border-slate-100 bg-slate-50 p-5 sm:grid-cols-3 lg:grid-cols-7"
                  >
                    <input
                      type="text"
                      required
                      placeholder="SKU (SOL-...)"
                      value={varSku}
                      onChange={(e) => setVarSku(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Label"
                      value={varLabel}
                      onChange={(e) => setVarLabel(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="ml"
                      value={varSizeMl}
                      onChange={(e) => setVarSizeMl(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="Pack qty"
                      value={varPackQty}
                      onChange={(e) => setVarPackQty(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="MRP ₹"
                      value={varMrpRupees}
                      onChange={(e) => setVarMrpRupees(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                    />
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder="Price ₹"
                      value={varPriceRupees}
                      onChange={(e) => setVarPriceRupees(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        required
                        min={0}
                        placeholder="Stock"
                        value={varStock}
                        onChange={(e) => setVarStock(e.target.value)}
                        className="min-h-[40px] w-20 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={createVariantMutation.isPending}
                        className="min-h-[40px] flex-1 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-3">SKU</th>
                        <th className="px-5 py-3">Format</th>
                        <th className="px-5 py-3">Price / MRP</th>
                        <th className="px-5 py-3">State</th>
                        <th className="px-5 py-3 text-right">Stock On Hand</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {prod.variants.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                            {v.sku}
                          </td>
                          <td className="px-5 py-3 font-medium text-slate-700">
                            {v.label}
                          </td>
                          <td className="px-5 py-3 text-slate-700">
                            <span className="font-bold text-slate-900">
                              {formatINR(v.price_paise)}
                            </span>{" "}
                            <span className="text-slate-400 line-through">
                              {formatINR(v.mrp_paise)}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                v.stock_state === "in_stock"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : v.stock_state === "low_stock"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {v.stock_state.replace(/_/g, " ")}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right font-bold text-slate-900">
                            {v.stock_on_hand ?? 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INVENTORY STOCK LEDGER CONTROLS */}
      {activeTab === "inventory" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <Boxes className="h-4 w-4 text-slate-700" />
              <h2 className="text-sm font-bold text-slate-900">
                SKU Inventory Adjustments ({flatVariants.length})
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              Every adjustment writes an immutable stock movement + audit entry.
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {flatVariants.map(({ product, variant }) => {
              const deltaVal = customDeltaByVariant[variant.id] ?? "10";
              const reasonVal = reasonByVariant[variant.id] ?? "purchase";
              const noteVal = noteByVariant[variant.id] ?? "";
              return (
                <div
                  key={variant.id}
                  className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">
                        {variant.sku}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          variant.stock_state === "in_stock"
                            ? "bg-emerald-100 text-emerald-800"
                            : variant.stock_state === "low_stock"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {variant.stock_on_hand ?? 0} in stock
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-600">
                      {product.name} — {variant.label}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === variant.id}
                      onClick={() => handleQuickStock(variant.id, -5)}
                      aria-label={`Decrease ${variant.sku} by 5`}
                      className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                      <span>5</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyId === variant.id}
                      onClick={() => handleQuickStock(variant.id, 10)}
                      aria-label={`Increase ${variant.sku} by 10`}
                      className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>10</span>
                    </button>

                    <input
                      type="number"
                      aria-label={`Custom stock delta for ${variant.sku}`}
                      value={deltaVal}
                      onChange={(e) =>
                        setCustomDeltaByVariant((prev) => ({
                          ...prev,
                          [variant.id]: e.target.value,
                        }))
                      }
                      className="h-10 w-20 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold"
                    />

                    <select
                      aria-label={`Reason for ${variant.sku}`}
                      value={reasonVal}
                      onChange={(e) =>
                        setReasonByVariant((prev) => ({
                          ...prev,
                          [variant.id]: e.target.value as
                            | "purchase"
                            | "adjustment"
                            | "return"
                            | "damage",
                        }))
                      }
                      className="h-10 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold"
                    >
                      <option value="purchase">Purchase</option>
                      <option value="adjustment">Adjustment</option>
                      <option value="return">Return</option>
                      <option value="damage">Damage</option>
                    </select>

                    <input
                      type="text"
                      placeholder="Reason note..."
                      value={noteVal}
                      onChange={(e) =>
                        setNoteByVariant((prev) => ({
                          ...prev,
                          [variant.id]: e.target.value,
                        }))
                      }
                      className="h-10 w-40 rounded-lg border border-slate-200 px-3 text-xs"
                    />

                    <button
                      type="button"
                      disabled={busyId === variant.id}
                      onClick={() =>
                        handleQuickStock(
                          variant.id,
                          Number.parseInt(deltaVal, 10),
                          reasonVal,
                          noteVal,
                        )
                      }
                      className="h-10 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-black disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3B: ORDERS & FULFILLMENT */}
      {activeTab === "orders" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white shadow-2xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-slate-700" />
                <h2 className="text-sm font-bold text-slate-900">
                  Orders ({ordersQuery.data?.data.length ?? 0})
                </h2>
              </div>
              <select
                aria-label="Filter orders by status"
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold"
              >
                <option value="">All Statuses</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="paid">Paid</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            <div className="divide-y divide-slate-100">
              {(ordersQuery.data?.data ?? []).length === 0 ? (
                <p className="p-6 text-xs text-slate-500">
                  No orders matched current filter.
                </p>
              ) : (
                (ordersQuery.data?.data ?? []).map((ord) => {
                  const selected = selectedOrderNo === ord.order_no;
                  return (
                    <button
                      key={ord.order_no}
                      type="button"
                      onClick={() => setSelectedOrderNo(ord.order_no)}
                      className={`flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors ${
                        selected ? "bg-slate-50" : "hover:bg-slate-50/70"
                      }`}
                    >
                      <div>
                        <p className="font-mono text-xs font-bold text-slate-900">
                          {ord.order_no}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {new Date(ord.placed_at).toLocaleString("en-IN")} ·{" "}
                          {ord.item_count} item(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-800">
                          {ord.status.replace(/_/g, " ")}
                        </span>
                        <span className="text-xs font-bold text-slate-900">
                          {formatINR(ord.total_paise)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Order Fulfillment Detail Panel */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
            {!selectedOrderNo || !orderDetailQuery.data ? (
              <p className="py-10 text-center text-xs text-slate-500">
                Select an order from the list to inspect items, change status, or record a shipment.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <p className="font-mono text-sm font-bold text-slate-900">
                    {orderDetailQuery.data.order_no}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {orderDetailQuery.data.shipping_address.full_name} · +91{" "}
                    {orderDetailQuery.data.contact_phone} ·{" "}
                    {orderDetailQuery.data.shipping_address.city}{" "}
                    {orderDetailQuery.data.shipping_address.pincode}
                  </p>
                </div>

                <ul className="space-y-1.5 text-xs">
                  {orderDetailQuery.data.items.map((it) => (
                    <li key={it.sku} className="flex justify-between">
                      <span className="text-slate-700">
                        {it.product_name} ({it.variant_label}) × {it.qty}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatINR(it.line_gross_paise)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Quick Transition Controls */}
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {orderDetailQuery.data.status === "paid" && (
                    <button
                      type="button"
                      onClick={() =>
                        orderStatusMutation.mutate({
                          orderNo: orderDetailQuery.data!.order_no,
                          to_status: "processing",
                        })
                      }
                      className="min-h-[36px] rounded-lg bg-slate-900 px-3 text-xs font-bold text-white"
                    >
                      Mark Processing
                    </button>
                  )}
                  {orderDetailQuery.data.status === "shipped" && (
                    <button
                      type="button"
                      onClick={() =>
                        orderStatusMutation.mutate({
                          orderNo: orderDetailQuery.data!.order_no,
                          to_status: "delivered",
                        })
                      }
                      className="min-h-[36px] rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white"
                    >
                      Mark Delivered
                    </button>
                  )}
                  {orderDetailQuery.data.payment_status === "paid" &&
                    orderDetailQuery.data.status !== "refunded" && (
                      <button
                        type="button"
                        onClick={() =>
                          refundMutation.mutate({
                            orderNo: orderDetailQuery.data!.order_no,
                            amount_paise: orderDetailQuery.data!.total_paise,
                          })
                        }
                        className="min-h-[36px] rounded-lg border border-rose-200 px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        Issue Full Refund
                      </button>
                    )}
                </div>

                {/* Shipment Dispatch Form */}
                {(orderDetailQuery.data.status === "paid" ||
                  orderDetailQuery.data.status === "processing") && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      shipmentMutation.mutate({
                        orderNo: orderDetailQuery.data!.order_no,
                        carrier: shipCarrier,
                        awb: shipAwb,
                      });
                    }}
                    className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Truck className="h-3.5 w-3.5" />
                      <span>Record Shipment</span>
                    </p>
                    <input
                      type="text"
                      required
                      value={shipCarrier}
                      onChange={(e) => setShipCarrier(e.target.value)}
                      placeholder="Courier Carrier"
                      className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                    />
                    <input
                      type="text"
                      value={shipAwb}
                      onChange={(e) => setShipAwb(e.target.value)}
                      placeholder="AWB / Tracking No."
                      className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                    />
                    <button
                      type="submit"
                      disabled={shipmentMutation.isPending}
                      className="min-h-[38px] w-full rounded-lg bg-slate-900 text-xs font-bold text-white"
                    >
                      {shipmentMutation.isPending ? "Dispatching..." : "Dispatch & Notify"}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: IMMUTABLE AUDIT LOG */}
      {activeTab === "audit" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Admin Operations Audit Trail
              </h2>
            </div>
            <span className="text-xs text-slate-500">Latest {auditLogs.length} events</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">Before</th>
                  <th className="px-5 py-3">After</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                      {new Date(log.created_at).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-3">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-600">
                      {log.entity_type} · {log.entity_id}
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-500">
                      {log.before ? JSON.stringify(log.before) : "—"}
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-800">
                      {log.after ? JSON.stringify(log.after) : "—"}
                    </td>
                  </tr>
                ))}
                {auditLogs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      No audit records logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
