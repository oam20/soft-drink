"use client";

import { FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Eye,
  ImagePlus,
  KeyRound,
  Link2,
  Lock,
  Mail,
  Minus,
  PackagePlus,
  Pencil,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { AdminShell, type AdminTabId } from "@/components/admin/AdminShell";
import { AdminLogsTab } from "@/components/admin/AdminLogsTab";
import { AdminMessagesTab } from "@/components/admin/AdminMessagesTab";
import { AdminPincodesTab } from "@/components/admin/AdminPincodesTab";
import { AdminSettingsTab } from "@/components/admin/AdminSettingsTab";
import { AdminUsersTab } from "@/components/admin/AdminUsersTab";
import {
  ApiProblemError,
  ApiProduct,
  ApiVariant,
  adminApi,
  authApi,
  queryKeys,
} from "@/lib/api-client";
import { slugifyProductName } from "@/config/brand";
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
  const [slugTouched, setSlugTouched] = useState(false);
  const [newTagline, setNewTagline] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newThemeColor, setNewThemeColor] = useState("#F4CE45");
  const [newStatus, setNewStatus] = useState<"draft" | "active">("draft");
  const [newImageFile, setNewImageFile] = useState<File | null>(null);

  // Edit Product form state
  const [editProductId, setEditProductId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editTagline, setEditTagline] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIngredients, setEditIngredients] = useState("");
  const [editThemeColor, setEditThemeColor] = useState("#F4CE45");
  const [editHsnCode, setEditHsnCode] = useState("22021010");
  const [editGstPercent, setEditGstPercent] = useState("18");
  const [editStatus, setEditStatus] = useState<"draft" | "active" | "archived">("active");
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);
  const [catalogStatusFilter, setCatalogStatusFilter] = useState<string>("");
  const [confirmDeleteProductId, setConfirmDeleteProductId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    alt: string;
    productName: string;
  } | null>(null);
  const [urlMediaProductId, setUrlMediaProductId] = useState<string | null>(null);
  const [urlMediaInput, setUrlMediaInput] = useState("");
  const [urlMediaAlt, setUrlMediaAlt] = useState("");
  const [brokenMediaUrls, setBrokenMediaUrls] = useState<Record<string, boolean>>({});

  // Add / Edit Variant modal/inline state
  const [variantProductId, setVariantProductId] = useState<string | null>(null);
  const [varSku, setVarSku] = useState("");
  const [varLabel, setVarLabel] = useState("Single Bottle 300ml");
  const [varSizeMl, setVarSizeMl] = useState("300");
  const [varPackQty, setVarPackQty] = useState("1");
  const [varMrpRupees, setVarMrpRupees] = useState("150");
  const [varPriceRupees, setVarPriceRupees] = useState("120");
  const [varStock, setVarStock] = useState("50");
  const [editVariantId, setEditVariantId] = useState<string | null>(null);
  const [editVarSku, setEditVarSku] = useState("");
  const [editVarLabel, setEditVarLabel] = useState("");
  const [editVarSizeMl, setEditVarSizeMl] = useState("300");
  const [editVarPackQty, setEditVarPackQty] = useState("1");
  const [editVarMrpRupees, setEditVarMrpRupees] = useState("150");
  const [editVarPriceRupees, setEditVarPriceRupees] = useState("120");
  const [editVarActive, setEditVarActive] = useState(true);
  const [confirmDeleteVariantId, setConfirmDeleteVariantId] = useState<string | null>(null);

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
  const [refundAmountRupees, setRefundAmountRupees] = useState("");
  const [refundReason, setRefundReason] = useState("Admin initiated refund");
  const [restockOnCancel, setRestockOnCancel] = useState(true);

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
  });

  const user = meQuery.data ?? null;
  const isAdmin = user?.role === "admin";
  const canAccessConsole = user?.role === "admin" || user?.role === "ops_staff";

  const capabilitiesQuery = useQuery({
    queryKey: queryKeys.adminCapabilities,
    queryFn: adminApi.capabilities,
    enabled: canAccessConsole,
  });

  const visibleTabs = useMemo<AdminTabId[]>(() => {
    const serverNav = capabilitiesQuery.data?.navigation?.map(
      (n) => n.id as AdminTabId,
    );
    if (serverNav && serverNav.length > 0) return serverNav;
    return isAdmin
      ? [
          "overview",
          "orders",
          "catalog",
          "inventory",
          "users",
          "messages",
          "pincodes",
          "settings",
          "logs",
          "audit",
        ]
      : ["overview", "orders", "inventory", "messages"];
  }, [capabilitiesQuery.data, isAdmin]);

  const summaryQuery = useQuery({
    queryKey: queryKeys.adminSummary,
    queryFn: adminApi.summary,
    enabled: canAccessConsole,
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

  const inventoryMovementsQuery = useQuery({
    queryKey: queryKeys.adminInventoryMovements(searchQuery || undefined),
    queryFn: () => adminApi.listInventoryMovements(searchQuery || undefined),
    enabled: canAccessConsole && activeTab === "inventory",
  });

  const ordersQuery = useQuery({
    queryKey: queryKeys.adminOrders(orderStatusFilter || undefined, searchQuery || undefined),
    queryFn: () =>
      adminApi.listOrders({
        status: orderStatusFilter || undefined,
        q: searchQuery || undefined,
      }),
    enabled: canAccessConsole,
  });

  const orderDetailQuery = useQuery({
    queryKey: queryKeys.adminOrderDetail(selectedOrderNo || ""),
    queryFn: () => adminApi.getOrder(selectedOrderNo!),
    enabled: Boolean(canAccessConsole && selectedOrderNo),
  });

  const invalidateAdmin = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSummary }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminProducts }),
      queryClient.invalidateQueries({ queryKey: queryKeys.catalogProducts }),
      queryClient.invalidateQueries({ queryKey: ["catalog", "product"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "order"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "user"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "inventory-movements"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "contact-messages"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "contact-topics"] }),
      queryClient.invalidateQueries({ queryKey: ["admin", "pincodes"] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSettings }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminPaymentLogs }),
      queryClient.invalidateQueries({ queryKey: ["admin", "email-logs"] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminAudit }),
    ]);
  };

  const orderStatusMutation = useMutation({
    mutationFn: ({
      orderNo,
      to_status,
      restock,
    }: {
      orderNo: string;
      to_status: string;
      restock?: boolean;
    }) => adminApi.transitionOrderStatus(orderNo, { to_status, restock }),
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
    mutationFn: ({
      orderNo,
      amount_paise,
      reason,
    }: {
      orderNo: string;
      amount_paise: number;
      reason?: string;
    }) =>
      adminApi.issueRefund(orderNo, {
        amount_paise,
        reason: reason?.trim() || "Admin initiated refund",
      }),
    onSuccess: async (res) => {
      setRefundAmountRupees("");
      setNotice(`Refund of ${formatINR(res.amount_paise)} processed.`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Refund failed.");
    },
  });

  const resolveReturnMutation = useMutation({
    mutationFn: ({
      requestId,
      action,
      restock,
      resolution_note,
    }: {
      requestId: string;
      action: "approve_and_refund" | "reject";
      restock?: boolean;
      resolution_note?: string;
    }) =>
      adminApi.resolveReturn(requestId, {
        action,
        restock: Boolean(restock),
        resolution_note,
      }),
    onSuccess: async (_updated, vars) => {
      setNotice(
        vars.action === "approve_and_refund"
          ? "Return request approved and refund processed."
          : "Return request rejected."
      );
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Return resolution failed.");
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
    mutationFn: async ({
      payload,
      imageFile,
    }: {
      payload: Parameters<typeof adminApi.createProduct>[0];
      imageFile: File | null;
    }) => {
      const created = await adminApi.createProduct(payload);
      if (imageFile) {
        try {
          const withImage = await adminApi.uploadProductImage(
            created.id,
            imageFile,
            { alt: created.name, replacePrimary: true },
          );
          return { product: withImage, uploadError: null as string | null };
        } catch (uploadErr) {
          return {
            product: created,
            uploadError:
              uploadErr instanceof ApiProblemError
                ? uploadErr.message
                : "Product created, but image upload failed.",
          };
        }
      }
      return { product: created, uploadError: null as string | null };
    },
    onSuccess: async ({ product: created, uploadError }) => {
      setNewName("");
      setNewSlug("");
      setSlugTouched(false);
      setNewTagline("");
      setNewDescription("");
      setNewThemeColor("#F4CE45");
      setNewImageFile(null);
      setShowCreateProduct(false);
      if (uploadError) {
        setError(uploadError);
        setNotice(`Created product "${created.name}" (${created.status}) without image.`);
      } else {
        setError(null);
        setNotice(
          created.media?.length
            ? `Created product "${created.name}" and uploaded image to products bucket.`
            : `Created product "${created.name}" (${created.status}).`,
        );
      }
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Could not create product.",
      );
    },
  });

  const updateProductDetailsMutation = useMutation({
    mutationFn: ({
      productId,
      payload,
    }: {
      productId: string;
      payload: Parameters<typeof adminApi.updateProduct>[1];
    }) => adminApi.updateProduct(productId, payload),
    onSuccess: async (updated) => {
      setEditProductId(null);
      setNotice(`Saved details for "${updated.name}".`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Could not update product.",
      );
    },
  });

  const uploadProductImageMutation = useMutation({
    mutationFn: ({
      productId,
      file,
      alt,
      replacePrimary,
    }: {
      productId: string;
      file: File;
      alt?: string;
      replacePrimary: boolean;
    }) => {
      setUploadingProductId(productId);
      return adminApi.uploadProductImage(productId, file, {
        alt,
        replacePrimary,
      });
    },
    onSuccess: async (updated) => {
      setUploadingProductId(null);
      setError(null);
      const uploadedUrl = updated.media?.[updated.media.length - 1]?.url || "";
      const filename = uploadedUrl.split("/").pop() || "image";
      setNotice(
        `Uploaded "${filename}" to Supabase products bucket for ${updated.name}.`,
      );
      await invalidateAdmin();
    },
    onError: (err) => {
      setUploadingProductId(null);
      setError(
        err instanceof ApiProblemError ? err.message : "Image upload failed.",
      );
    },
  });

  const deleteMediaMutation = useMutation({
    mutationFn: ({
      productId,
      mediaId,
    }: {
      productId: string;
      mediaId: string;
    }) => adminApi.deleteProductMedia(productId, mediaId),
    onSuccess: async (updated) => {
      setError(null);
      setNotice(`Removed image from "${updated.name}".`);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Could not remove image.",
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

  const deleteProductMutation = useMutation({
    mutationFn: adminApi.deleteProductPermanent,
    onSuccess: async () => {
      setConfirmDeleteProductId(null);
      setNotice("Product permanently deleted.");
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setConfirmDeleteProductId(null);
      setError(
        err instanceof ApiProblemError
          ? err.message
          : "Could not permanently delete product.",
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

  const updateVariantMutation = useMutation({
    mutationFn: ({
      variantId,
      payload,
    }: {
      variantId: string;
      payload: Parameters<typeof adminApi.updateVariant>[1];
    }) => adminApi.updateVariant(variantId, payload),
    onSuccess: async (updated) => {
      setEditVariantId(null);
      setNotice(`Updated SKU ${updated.sku}.`);
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Could not update variant.",
      );
    },
  });

  const deleteVariantMutation = useMutation({
    mutationFn: adminApi.deleteVariant,
    onSuccess: async () => {
      setConfirmDeleteVariantId(null);
      setNotice("SKU variant deleted.");
      setError(null);
      await invalidateAdmin();
    },
    onError: (err) => {
      setConfirmDeleteVariantId(null);
      setError(
        err instanceof ApiProblemError ? err.message : "Could not delete variant.",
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
    return products.filter((p) => {
      if (catalogStatusFilter && p.status !== catalogStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.variants.some(
          (v) =>
            v.sku.toLowerCase().includes(q) || v.label.toLowerCase().includes(q),
        )
      );
    });
  }, [products, searchQuery, catalogStatusFilter]);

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
            Initializing ZUKO Ops...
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
                ZUKO BACK-OFFICE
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
                  placeholder="admin@zuko.com"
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

  // 3. Authenticated non-operator RBAC gate
  if (!canAccessConsole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0D12] px-4 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121620] p-8 text-center shadow-2xl">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-white">
            403 · Operator Access Required
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Signed in as <strong className="text-slate-200">{user.email}</strong> (
            {user.role}). Only <code className="text-emerald-400">admin</code> or{" "}
            <code className="text-emerald-400">ops_staff</code> accounts can access Operations.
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
      payload: {
        name: newName.trim(),
        slug: newSlug.trim(),
        tagline: newTagline.trim() || undefined,
        description: newDescription.trim() || undefined,
        theme_color: newThemeColor || undefined,
        hsn_code: "22021010",
        gst_rate_bps: 1800,
        status: newStatus,
      },
      imageFile: newImageFile,
    });
  };

  const openEditProduct = (prod: ApiProduct) => {
    if (editProductId === prod.id) {
      setEditProductId(null);
      return;
    }
    setVariantProductId(null);
    setEditVariantId(null);
    setEditProductId(prod.id);
    setEditName(prod.name);
    setEditSlug(prod.slug);
    setEditTagline(prod.tagline || "");
    setEditDescription(prod.description || "");
    setEditIngredients(prod.ingredients || "");
    setEditThemeColor(prod.theme_color || "#F4CE45");
    setEditHsnCode(prod.hsn_code || "22021010");
    setEditGstPercent(String((prod.gst_rate_bps ?? 1800) / 100));
    setEditStatus(prod.status);
  };

  const handleSaveProductEdit = (e: FormEvent, prod: ApiProduct) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    updateProductDetailsMutation.mutate({
      productId: prod.id,
      payload: {
        name: editName.trim(),
        slug: editSlug.trim(),
        tagline: editTagline.trim() || null,
        description: editDescription.trim() || null,
        ingredients: editIngredients.trim() || null,
        theme_color: editThemeColor || null,
        hsn_code: editHsnCode.trim() || prod.hsn_code,
        gst_rate_bps: Math.round(Number(editGstPercent || 18) * 100),
        status: editStatus,
      },
    });
  };

  const handleAddImageByUrl = (e: FormEvent, prod: ApiProduct) => {
    e.preventDefault();
    const cleanUrl = urlMediaInput.trim();
    if (!cleanUrl) return;
    setError(null);
    setNotice(null);
    const existing = (prod.media ?? []).map((m) => ({
      kind: m.kind,
      url: m.url,
      alt: m.alt,
    }));
    updateProductDetailsMutation.mutate(
      {
        productId: prod.id,
        payload: {
          name: prod.name,
          slug: prod.slug,
          tagline: prod.tagline,
          description: prod.description,
          ingredients: prod.ingredients,
          theme_color: prod.theme_color,
          hsn_code: prod.hsn_code,
          gst_rate_bps: prod.gst_rate_bps,
          status: prod.status,
          media: [
            ...existing,
            {
              kind: "image",
              url: cleanUrl,
              alt: urlMediaAlt.trim() || prod.name,
            },
          ],
        },
      },
      {
        onSuccess: () => {
          setUrlMediaProductId(null);
          setUrlMediaInput("");
          setUrlMediaAlt("");
          setNotice(`Added image URL to "${prod.name}".`);
        },
      },
    );
  };

  const openEditVariant = (variant: ApiVariant) => {
    if (editVariantId === variant.id) {
      setEditVariantId(null);
      return;
    }
    setEditVariantId(variant.id);
    setEditVarSku(variant.sku);
    setEditVarLabel(variant.label);
    setEditVarSizeMl(String(variant.size_ml));
    setEditVarPackQty(String(variant.pack_qty));
    setEditVarMrpRupees(String(variant.mrp_paise / 100));
    setEditVarPriceRupees(String(variant.price_paise / 100));
    setEditVarActive(variant.is_active);
    setConfirmDeleteVariantId(null);
  };

  const handleSaveVariant = (e: FormEvent, variantId: string) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    updateVariantMutation.mutate({
      variantId,
      payload: {
        sku: editVarSku.trim(),
        label: editVarLabel.trim(),
        size_ml: Number(editVarSizeMl),
        pack_qty: Number(editVarPackQty),
        mrp_paise: Math.round(Number(editVarMrpRupees) * 100),
        price_paise: Math.round(Number(editVarPriceRupees) * 100),
        is_active: editVarActive,
      },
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
      visibleTabs={visibleTabs}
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
            <div className="flex flex-wrap items-center gap-2">
              {(["", "active", "draft", "archived"] as const).map((st) => (
                <button
                  key={st || "all"}
                  type="button"
                  onClick={() => setCatalogStatusFilter(st)}
                  className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold capitalize ${
                    catalogStatusFilter === st
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {st || "All"}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowCreateProduct((v) => !v)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-black"
              >
                <PackagePlus className="h-4 w-4" />
                <span>{showCreateProduct ? "Close Form" : "New Product"}</span>
              </button>
            </div>
          </div>

          {showCreateProduct && (
            <form
              onSubmit={handleCreateProduct}
              className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Create New Product
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateProduct(false)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Close</span>
                </button>
              </div>

              <div className="grid gap-3 md:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ZUKO Lemon & Ginger"
                    value={newName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewName(val);
                      if (!slugTouched) {
                        setNewSlug(slugifyProductName(val));
                      }
                    }}
                    className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs font-medium outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    pattern="^[a-z0-9]+(-[a-z0-9]+)*$"
                    placeholder="e.g. zuko-lemon-ginger"
                    value={newSlug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setNewSlug(e.target.value);
                    }}
                    className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 font-mono text-xs outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Tagline
                  </label>
                  <input
                    type="text"
                    placeholder="Short product tagline"
                    value={newTagline}
                    onChange={(e) => setNewTagline(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Status &amp; Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as "draft" | "active")}
                      className="min-h-[40px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-slate-900"
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                    </select>
                    <input
                      type="color"
                      aria-label="Theme accent color"
                      value={newThemeColor}
                      onChange={(e) => setNewThemeColor(e.target.value)}
                      className="h-[40px] w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Description
                  </label>
                  <input
                    type="text"
                    placeholder="Product description (optional)"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Primary Image (optional)
                  </label>
                  <label className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100">
                    <span className="inline-flex items-center gap-2 truncate">
                      <ImagePlus className="h-4 w-4 shrink-0 text-slate-500" />
                      {newImageFile ? newImageFile.name : "Choose PNG / JPG / WebP"}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="sr-only"
                      onChange={(e) => setNewImageFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="text-[11px] text-slate-500">
                  Uploaded image is saved to the <code className="font-mono font-semibold text-slate-700">products</code> bucket as{" "}
                  <code className="font-mono font-semibold text-slate-700">
                    {slugifyProductName(newName || "product")}.
                    {newImageFile?.name.split(".").pop()?.toLowerCase() || "png"}
                  </code>
                  .
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateProduct(false)}
                    className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createProductMutation.isPending}
                    className="min-h-[40px] rounded-lg bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {createProductMutation.isPending ? "Saving..." : "Create Product"}
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {filteredProducts.map((prod) => {
              const mediaList = prod.media ?? [];
              const primaryMedia = mediaList[0];
              const isUploading = uploadingProductId === prod.id;
              const expectedPrefix = slugifyProductName(prod.name);
              return (
              <div
                key={prod.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      disabled={!primaryMedia}
                      onClick={() =>
                        primaryMedia &&
                        setPreviewImage({
                          url: primaryMedia.url,
                          alt: primaryMedia.alt || prod.name,
                          productName: prod.name,
                        })
                      }
                      aria-label={primaryMedia ? `Preview ${prod.name} image` : `No image for ${prod.name}`}
                      className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-slate-400 disabled:cursor-default"
                      style={
                        prod.theme_color
                          ? { backgroundColor: `${prod.theme_color}18` }
                          : undefined
                      }
                    >
                      {primaryMedia && !brokenMediaUrls[primaryMedia.url] ? (
                        <Image
                          src={primaryMedia.url}
                          alt={primaryMedia.alt || prod.name}
                          width={56}
                          height={56}
                          unoptimized
                          onError={() =>
                            setBrokenMediaUrls((prev) => ({
                              ...prev,
                              [primaryMedia.url]: true,
                            }))
                          }
                          className="h-12 w-12 object-contain"
                        />
                      ) : (
                        <ImagePlus className="h-5 w-5 text-slate-300" />
                      )}
                    </button>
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
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditProduct(prod)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{editProductId === prod.id ? "Close Edit" : "Edit"}</span>
                    </button>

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
                      onClick={() => {
                        setEditProductId(null);
                        setEditVariantId(null);
                        setVariantProductId(
                          variantProductId === prod.id ? null : prod.id,
                        );
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-black"
                    >
                      {variantProductId === prod.id ? (
                        <>
                          <X className="h-3.5 w-3.5" />
                          <span>Close Add SKU</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add SKU</span>
                        </>
                      )}
                    </button>

                    {prod.status !== "archived" ? (
                      <button
                        type="button"
                        aria-label={`Archive ${prod.name}`}
                        onClick={() => archiveMutation.mutate(prod.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        <span>Archive</span>
                      </button>
                    ) : confirmDeleteProductId === prod.id ? (
                      <button
                        type="button"
                        disabled={deleteProductMutation.isPending}
                        onClick={() => deleteProductMutation.mutate(prod.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Confirm Delete</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Permanently delete ${prod.name}`}
                        onClick={() => setConfirmDeleteProductId(prod.id)}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete Permanently</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Product Images Bar */}
                <div className="space-y-3 border-b border-slate-100 bg-white px-5 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {mediaList.length === 0 ? (
                        <span className="text-xs text-slate-400">
                          No image attached yet — expected filename{" "}
                          <code className="font-mono text-slate-600">
                            products/{expectedPrefix}.png
                          </code>
                        </span>
                      ) : (
                        mediaList.map((m, idx) => {
                          const fileName = m.url.split("/").pop()?.split("?")[0] || "image";
                          const sourceLabel = m.url.includes("/object/public/products/")
                            ? "Supabase · products"
                            : m.url.includes("/object/public/brand/")
                              ? "Supabase · brand"
                              : m.url.startsWith("/")
                                ? "Static · public"
                                : "Image URL";
                          const isBroken = Boolean(brokenMediaUrls[m.url]);
                          return (
                            <div
                              key={m.id || `${m.url}-${idx}`}
                              className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImage({
                                    url: m.url,
                                    alt: m.alt || prod.name,
                                    productName: prod.name,
                                  })
                                }
                                title="Click to preview full image"
                                className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white hover:border-slate-400"
                              >
                                {isBroken ? (
                                  <span className="text-[9px] font-bold text-rose-600">
                                    Error
                                  </span>
                                ) : (
                                  <Image
                                    src={m.url}
                                    alt={m.alt || prod.name}
                                    width={48}
                                    height={48}
                                    unoptimized
                                    onError={() =>
                                      setBrokenMediaUrls((prev) => ({
                                        ...prev,
                                        [m.url]: true,
                                      }))
                                    }
                                    className="h-11 w-11 object-contain"
                                  />
                                )}
                              </button>
                              <div className="min-w-0 text-[11px] leading-tight">
                                <p className="max-w-[150px] truncate font-mono font-semibold text-slate-800">
                                  {fileName}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {idx === 0 ? "Primary" : `Gallery #${idx + 1}`} · {sourceLabel}
                                </p>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`View image ${fileName}`}
                                  onClick={() =>
                                    setPreviewImage({
                                      url: m.url,
                                      alt: m.alt || prod.name,
                                      productName: prod.name,
                                    })
                                  }
                                  className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-500 hover:bg-white hover:text-slate-900"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                {m.id && (
                                  <button
                                    type="button"
                                    aria-label={`Delete image ${fileName}`}
                                    onClick={() =>
                                      deleteMediaMutation.mutate({
                                        productId: prod.id,
                                        mediaId: m.id!,
                                      })
                                    }
                                    className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-700 hover:bg-slate-50">
                        <Upload className="h-3.5 w-3.5 text-slate-500" />
                        <span>
                          {isUploading
                            ? "Uploading..."
                            : primaryMedia
                              ? "Replace Primary Image"
                              : "Upload Primary Image"}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          disabled={isUploading}
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              uploadProductImageMutation.mutate({
                                productId: prod.id,
                                file: f,
                                alt: prod.name,
                                replacePrimary: true,
                              });
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>

                      {mediaList.length > 0 && (
                        <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                          <ImagePlus className="h-3.5 w-3.5 text-slate-500" />
                          <span>Add Gallery</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            disabled={isUploading}
                            className="sr-only"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                uploadProductImageMutation.mutate({
                                  productId: prod.id,
                                  file: f,
                                  alt: `${prod.name} view`,
                                  replacePrimary: false,
                                });
                              }
                              e.target.value = "";
                            }}
                          />
                        </label>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setUrlMediaProductId(
                            urlMediaProductId === prod.id ? null : prod.id,
                          );
                          setUrlMediaInput("");
                          setUrlMediaAlt(prod.name);
                        }}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Link2 className="h-3.5 w-3.5 text-slate-500" />
                        <span>{urlMediaProductId === prod.id ? "Close URL" : "Add Image URL"}</span>
                      </button>
                    </div>
                  </div>

                  {urlMediaProductId === prod.id && (
                    <form
                      onSubmit={(e) => handleAddImageByUrl(e, prod)}
                      className="grid gap-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-6"
                    >
                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Image Path or HTTPS URL *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="https://ntezwobrqzxivwyrufof.supabase.co/storage/v1/object/public/products/..."
                          value={urlMediaInput}
                          onChange={(e) => setUrlMediaInput(e.target.value)}
                          className="min-h-[36px] w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Alt Text
                        </label>
                        <input
                          type="text"
                          placeholder={prod.name}
                          value={urlMediaAlt}
                          onChange={(e) => setUrlMediaAlt(e.target.value)}
                          className="min-h-[36px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <button
                          type="submit"
                          disabled={updateProductDetailsMutation.isPending}
                          className="min-h-[36px] flex-1 rounded-lg bg-slate-900 px-3 text-xs font-bold text-white hover:bg-black"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setUrlMediaProductId(null)}
                          className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {editProductId === prod.id && (
                  <form
                    onSubmit={(e) => handleSaveProductEdit(e, prod)}
                    className="space-y-4 border-b border-slate-100 bg-slate-50 p-5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/70 pb-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Edit Product — {prod.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setEditProductId(null)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        <X className="h-3 w-3" />
                        <span>Close</span>
                      </button>
                    </div>

                    <div className="grid gap-3 md:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Product Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Product Name"
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          URL Slug *
                        </label>
                        <input
                          type="text"
                          required
                          pattern="^[a-z0-9]+(-[a-z0-9]+)*$"
                          value={editSlug}
                          onChange={(e) => setEditSlug(e.target.value)}
                          placeholder="Slug"
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          HSN Code * &amp; GST (%) *
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            pattern="^[0-9]{4,8}$"
                            value={editHsnCode}
                            onChange={(e) => setEditHsnCode(e.target.value)}
                            placeholder="HSN"
                            className="min-h-[40px] w-28 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs"
                          />
                          <input
                            type="number"
                            required
                            min={0}
                            max={100}
                            step="0.5"
                            value={editGstPercent}
                            onChange={(e) => setEditGstPercent(e.target.value)}
                            placeholder="GST %"
                            className="min-h-[40px] w-20 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Status &amp; Accent Color
                        </label>
                        <div className="flex items-center gap-2">
                          <select
                            value={editStatus}
                            onChange={(e) =>
                              setEditStatus(
                                e.target.value as "draft" | "active" | "archived",
                              )
                            }
                            className="min-h-[40px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold"
                          >
                            <option value="draft">Draft</option>
                            <option value="active">Active</option>
                            <option value="archived">Archived</option>
                          </select>
                          <input
                            type="color"
                            aria-label="Theme color"
                            value={editThemeColor}
                            onChange={(e) => setEditThemeColor(e.target.value)}
                            className="h-[40px] w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Tagline
                      </label>
                      <input
                        type="text"
                        value={editTagline}
                        onChange={(e) => setEditTagline(e.target.value)}
                        placeholder="Short headline shown under product name"
                        className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                      />
                    </div>

                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="md:col-span-2">
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Full product description"
                          className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Ingredients
                        </label>
                        <textarea
                          rows={2}
                          value={editIngredients}
                          onChange={(e) => setEditIngredients(e.target.value)}
                          placeholder="Comma-separated ingredients list"
                          className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditProductId(null)}
                        className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={updateProductDetailsMutation.isPending}
                        className="min-h-[38px] rounded-lg bg-slate-900 px-5 text-xs font-bold text-white hover:bg-black disabled:opacity-60"
                      >
                        {updateProductDetailsMutation.isPending ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </form>
                )}

                {variantProductId === prod.id && (
                  <form
                    onSubmit={(e) => handleCreateVariant(e, prod.id)}
                    className="space-y-3 border-b border-slate-100 bg-slate-50 p-5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Add New SKU — {prod.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setVariantProductId(null)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        <X className="h-3 w-3" />
                        <span>Close</span>
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          SKU Code *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="ZUK-LEM-300-06"
                          value={varSku}
                          onChange={(e) => setVarSku(e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Format Label *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Single Bottle 300ml"
                          value={varLabel}
                          onChange={(e) => setVarLabel(e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Size (ml) *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={varSizeMl}
                          onChange={(e) => setVarSizeMl(e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Pack Qty *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={varPackQty}
                          onChange={(e) => setVarPackQty(e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          MRP (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={varMrpRupees}
                          onChange={(e) => setVarMrpRupees(e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Selling Price (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min={1}
                          value={varPriceRupees}
                          onChange={(e) => setVarPriceRupees(e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Initial Stock *
                        </label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={varStock}
                          onChange={(e) => setVarStock(e.target.value)}
                          className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setVariantProductId(null)}
                        className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={createVariantMutation.isPending}
                        className="min-h-[38px] rounded-lg bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {createVariantMutation.isPending ? "Saving..." : "Save SKU"}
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
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {prod.variants.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50/60">
                          <td className="px-5 py-3 font-mono font-semibold text-slate-900">
                            {v.sku}
                            {!v.is_active && (
                              <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 font-sans text-[10px] font-bold uppercase text-slate-600">
                                Inactive
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3 font-medium text-slate-700">
                            {v.label} ({v.size_ml}ml × {v.pack_qty})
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
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditVariant(v)}
                                className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <Pencil className="h-3 w-3" />
                                <span>{editVariantId === v.id ? "Close" : "Edit"}</span>
                              </button>
                              {confirmDeleteVariantId === v.id ? (
                                <button
                                  type="button"
                                  disabled={deleteVariantMutation.isPending}
                                  onClick={() => deleteVariantMutation.mutate(v.id)}
                                  className="inline-flex h-8 items-center gap-1 rounded-md bg-rose-600 px-2.5 text-[11px] font-bold text-white hover:bg-rose-700"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`Delete SKU ${v.sku}`}
                                  onClick={() => setConfirmDeleteVariantId(v.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {editVariantId &&
                  prod.variants.some((v) => v.id === editVariantId) && (
                    <form
                      onSubmit={(e) => handleSaveVariant(e, editVariantId)}
                      className="space-y-3 border-t border-slate-100 bg-amber-50/40 p-5"
                    >
                      <div className="flex items-center justify-between border-b border-amber-200/70 pb-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          Edit SKU — {editVarSku}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setEditVariantId(null)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          <X className="h-3 w-3" />
                          <span>Close</span>
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-7">
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            SKU Code *
                          </label>
                          <input
                            type="text"
                            required
                            value={editVarSku}
                            onChange={(e) => setEditVarSku(e.target.value)}
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs"
                          />
                        </div>
                        <div className="lg:col-span-2">
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Format Label *
                          </label>
                          <input
                            type="text"
                            required
                            value={editVarLabel}
                            onChange={(e) => setEditVarLabel(e.target.value)}
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Size (ml) *
                          </label>
                          <input
                            type="number"
                            required
                            min={1}
                            value={editVarSizeMl}
                            onChange={(e) => setEditVarSizeMl(e.target.value)}
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Pack Qty *
                          </label>
                          <input
                            type="number"
                            required
                            min={1}
                            value={editVarPackQty}
                            onChange={(e) => setEditVarPackQty(e.target.value)}
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            MRP (₹) *
                          </label>
                          <input
                            type="number"
                            required
                            min={1}
                            value={editVarMrpRupees}
                            onChange={(e) => setEditVarMrpRupees(e.target.value)}
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Selling Price (₹) *
                          </label>
                          <input
                            type="number"
                            required
                            min={1}
                            value={editVarPriceRupees}
                            onChange={(e) => setEditVarPriceRupees(e.target.value)}
                            className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                          <input
                            type="checkbox"
                            checked={editVarActive}
                            onChange={(e) => setEditVarActive(e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300"
                          />
                          <span>Active (visible in storefront)</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditVariantId(null)}
                            className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={updateVariantMutation.isPending}
                            className="min-h-[38px] rounded-lg bg-slate-900 px-5 text-xs font-bold text-white hover:bg-black disabled:opacity-60"
                          >
                            {updateVariantMutation.isPending ? "Saving..." : "Save SKU"}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: INVENTORY STOCK LEDGER CONTROLS */}
      {activeTab === "inventory" && (
        <div className="space-y-6">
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

          {/* Stock Movement Ledger & Active Reservations */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs lg:col-span-8">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <h3 className="text-sm font-bold text-slate-900">
                  Recent Stock Movements ({inventoryMovementsQuery.data?.movements.length ?? 0})
                </h3>
                <span className="text-xs text-slate-400">Latest 40 entries</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Time</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Reason</th>
                      <th className="px-4 py-3 text-right">Delta</th>
                      <th className="px-4 py-3 text-right">Balance</th>
                      <th className="px-4 py-3">Note / Actor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(inventoryMovementsQuery.data?.movements ?? []).map((mv) => (
                      <tr key={mv.id} className="hover:bg-slate-50/70">
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-500">
                          {new Date(mv.created_at).toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-2.5 font-mono font-semibold text-slate-900">
                          {mv.sku}
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                            {mv.reason}
                          </span>
                        </td>
                        <td
                          className={`px-4 py-2.5 text-right font-mono font-bold tabular-nums ${
                            mv.delta >= 0 ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {mv.delta > 0 ? `+${mv.delta}` : mv.delta}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {mv.balance_after}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">
                          {mv.note || "—"}
                          {mv.actor_email ? (
                            <span className="ml-1 text-[11px] text-slate-400">
                              ({mv.actor_email})
                            </span>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                    {(inventoryMovementsQuery.data?.movements ?? []).length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                          {inventoryMovementsQuery.isLoading
                            ? "Loading stock movements..."
                            : "No stock movements recorded yet."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-4">
              <h3 className="text-sm font-bold text-slate-900">
                Active Checkout Holds ({inventoryMovementsQuery.data?.active_reservations.length ?? 0})
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Units temporarily held while awaiting payment completion.
              </p>
              <div className="mt-4 space-y-2.5">
                {(inventoryMovementsQuery.data?.active_reservations ?? []).map((res) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-mono font-bold text-slate-900">{res.sku}</p>
                      <p className="text-[11px] text-slate-500">
                        Expires {new Date(res.expires_at).toLocaleTimeString("en-IN")}
                      </p>
                    </div>
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                      × {res.qty}
                    </span>
                  </div>
                ))}
                {(inventoryMovementsQuery.data?.active_reservations ?? []).length === 0 && (
                  <p className="text-xs text-slate-400">No active checkout reservations.</p>
                )}
              </div>
            </div>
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
                          to_status: "out_for_delivery",
                        })
                      }
                      className="min-h-[36px] rounded-lg bg-indigo-600 px-3 text-xs font-bold text-white"
                    >
                      Out for Delivery
                    </button>
                  )}
                  {(orderDetailQuery.data.status === "shipped" ||
                    orderDetailQuery.data.status === "out_for_delivery") && (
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
                  {(orderDetailQuery.data.status === "paid" ||
                    orderDetailQuery.data.status === "processing") && (
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={restockOnCancel}
                          onChange={(e) => setRestockOnCancel(e.target.checked)}
                          className="h-3.5 w-3.5 rounded border-slate-300"
                        />
                        <span>Restock on cancel</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          orderStatusMutation.mutate({
                            orderNo: orderDetailQuery.data!.order_no,
                            to_status: "cancelled",
                            restock: restockOnCancel,
                          })
                        }
                        className="min-h-[36px] rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Cancel Order
                      </button>
                    </div>
                  )}
                </div>

                {/* Customer Return / Refund Requests */}
                {(orderDetailQuery.data.return_requests?.length ?? 0) > 0 && (
                  <div className="space-y-2 rounded-lg border border-amber-200 bg-amber-50/50 p-3.5 text-xs">
                    <p className="font-bold text-amber-950">
                      Customer Return / Refund Requests (
                      {orderDetailQuery.data.return_requests!.length})
                    </p>
                    {orderDetailQuery.data.return_requests!.map((rr) => (
                      <div
                        key={rr.id}
                        className="space-y-2 rounded-lg border border-amber-200/80 bg-white p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-slate-900">
                              {rr.reason_label} · {formatINR(rr.requested_amount_paise)}
                            </p>
                            {rr.reason_note && (
                              <p className="mt-0.5 text-[11px] text-slate-600">{rr.reason_note}</p>
                            )}
                            <p className="mt-0.5 text-[10px] text-slate-400">
                              Submitted {new Date(rr.created_at).toLocaleString("en-IN")}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              rr.status === "refunded"
                                ? "bg-emerald-100 text-emerald-800"
                                : rr.status === "rejected"
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {rr.status}
                          </span>
                        </div>

                        {rr.status === "requested" && (
                          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2">
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  disabled={resolveReturnMutation.isPending}
                                  onClick={() =>
                                    resolveReturnMutation.mutate({
                                      requestId: rr.id,
                                      action: "approve_and_refund",
                                      restock: false,
                                      resolution_note: `Approved (${rr.reason_label})`,
                                    })
                                  }
                                  className="min-h-[32px] rounded-lg bg-emerald-700 px-3 text-[11px] font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                                >
                                  Approve &amp; Refund
                                </button>
                                <button
                                  type="button"
                                  disabled={resolveReturnMutation.isPending}
                                  onClick={() =>
                                    resolveReturnMutation.mutate({
                                      requestId: rr.id,
                                      action: "approve_and_refund",
                                      restock: true,
                                      resolution_note: `Approved & restocked (${rr.reason_label})`,
                                    })
                                  }
                                  className="min-h-[32px] rounded-lg border border-emerald-300 bg-emerald-50 px-3 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50"
                                >
                                  Approve, Refund &amp; Restock
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              disabled={resolveReturnMutation.isPending}
                              onClick={() =>
                                resolveReturnMutation.mutate({
                                  requestId: rr.id,
                                  action: "reject",
                                  resolution_note: "Rejected after order review",
                                })
                              }
                              className="min-h-[32px] rounded-lg border border-rose-200 bg-white px-3 text-[11px] font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Existing Refunds Summary */}
                {(orderDetailQuery.data.refunds?.length ?? 0) > 0 && (
                  <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                    <p className="font-bold text-slate-800">
                      Refunded so far:{" "}
                      {formatINR(orderDetailQuery.data.refunded_paise ?? 0)}
                    </p>
                    {orderDetailQuery.data.refunds!.map((r) => (
                      <div key={r.id} className="flex justify-between text-[11px] text-slate-600">
                        <span>{r.reason || r.provider_refund_id || "Refund"}</span>
                        <span className="font-mono font-semibold text-rose-700">
                          −{formatINR(r.amount_paise)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Partial or Full Refund Form */}
                {isAdmin &&
                  (orderDetailQuery.data.payment_status === "captured" ||
                    orderDetailQuery.data.payment_status === "partially_refunded" ||
                    orderDetailQuery.data.payment_status === "paid") &&
                  orderDetailQuery.data.total_paise -
                    (orderDetailQuery.data.refunded_paise ?? 0) >
                    0 && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const remainingPaise =
                          orderDetailQuery.data!.total_paise -
                          (orderDetailQuery.data!.refunded_paise ?? 0);
                        const parsed = refundAmountRupees.trim()
                          ? Math.round(Number(refundAmountRupees) * 100)
                          : remainingPaise;
                        if (!Number.isFinite(parsed) || parsed <= 0 || parsed > remainingPaise) {
                          setError(
                            `Enter a refund amount between ₹1 and ${formatINR(remainingPaise)}.`,
                          );
                          return;
                        }
                        refundMutation.mutate({
                          orderNo: orderDetailQuery.data!.order_no,
                          amount_paise: parsed,
                          reason: refundReason,
                        });
                      }}
                      className="space-y-2 rounded-lg border border-rose-200 bg-rose-50/40 p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-rose-900">
                          Issue Refund (Remaining{" "}
                          {formatINR(
                            orderDetailQuery.data.total_paise -
                              (orderDetailQuery.data.refunded_paise ?? 0),
                          )}
                          )
                        </p>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Amount (₹) — blank = remaining
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={
                              (orderDetailQuery.data.total_paise -
                                (orderDetailQuery.data.refunded_paise ?? 0)) /
                              100
                            }
                            step="1"
                            placeholder={String(
                              (orderDetailQuery.data.total_paise -
                                (orderDetailQuery.data.refunded_paise ?? 0)) /
                                100,
                            )}
                            value={refundAmountRupees}
                            onChange={(e) => setRefundAmountRupees(e.target.value)}
                            className="min-h-[36px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Reason
                          </label>
                          <input
                            type="text"
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                            placeholder="Reason for refund"
                            className="min-h-[36px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={refundMutation.isPending}
                        className="min-h-[36px] w-full rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                      >
                        {refundMutation.isPending ? "Processing Refund..." : "Process Refund"}
                      </button>
                    </form>
                  )}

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

      {/* TAB 3C: USERS & ACCESS CONTROL */}
      {activeTab === "users" && (
        <AdminUsersTab
          currentUserId={user.id}
          searchQuery={searchQuery}
          onNotice={setNotice}
          onError={setError}
          onInvalidate={invalidateAdmin}
        />
      )}

      {/* TAB 3D: CUSTOMER INQUIRIES & TOPIC ROUTING */}
      {activeTab === "messages" && (
        <AdminMessagesTab
          searchQuery={searchQuery}
          onNotice={setNotice}
          onError={setError}
          onInvalidate={invalidateAdmin}
        />
      )}

      {/* TAB 3E: SERVICEABLE PINCODES & DELIVERY */}
      {activeTab === "pincodes" && (
        <AdminPincodesTab
          searchQuery={searchQuery}
          onNotice={setNotice}
          onError={setError}
          onInvalidate={invalidateAdmin}
        />
      )}

      {/* TAB 3F: STORE & COMMERCE SETTINGS */}
      {activeTab === "settings" && (
        <AdminSettingsTab
          onNotice={setNotice}
          onError={setError}
          onInvalidate={invalidateAdmin}
        />
      )}

      {/* TAB 3G: PAYMENTS, WEBHOOKS & EMAIL LOGS */}
      {activeTab === "logs" && (
        <AdminLogsTab
          onNotice={setNotice}
          onError={setError}
          onInvalidate={invalidateAdmin}
        />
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
      {/* Image Preview Lightbox Modal */}
      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewImage.productName} image`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {previewImage.productName}
                </p>
                <p className="max-w-[360px] truncate font-mono text-[11px] text-slate-500">
                  {previewImage.url}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close image preview"
                onClick={() => setPreviewImage(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex max-h-[65vh] items-center justify-center bg-slate-50 p-6">
              {brokenMediaUrls[previewImage.url] ? (
                <div className="py-10 text-center text-xs text-rose-600">
                  Failed to load image from <code className="font-mono">{previewImage.url}</code>
                </div>
              ) : (
                <Image
                  src={previewImage.url}
                  alt={previewImage.alt}
                  width={480}
                  height={480}
                  unoptimized
                  onError={() =>
                    setBrokenMediaUrls((prev) => ({
                      ...prev,
                      [previewImage.url]: true,
                    }))
                  }
                  className="max-h-[55vh] w-auto rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
