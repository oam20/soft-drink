export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001/api/v1"
).replace(/\/+$/, "");

export interface ApiProblem {
  type?: string;
  title?: string;
  status: number;
  code: string;
  detail?: string;
  errors?: Array<{ field: string; message: string }>;
}

export class ApiProblemError extends Error {
  status: number;
  code: string;
  errors: Array<{ field: string; message: string }>;

  constructor(problem: ApiProblem) {
    super(problem.detail || problem.title || "Request failed");
    this.status = problem.status;
    this.code = problem.code;
    this.errors = problem.errors || [];
  }
}

export interface ApiUser {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: "consumer" | "ops_staff" | "admin";
  email_verified: boolean;
}

export interface ApiAddress {
  id: string;
  label?: string | null;
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  state_code: string;
  pincode: string;
  is_default: boolean;
}

export interface ApiVariant {
  id: string;
  sku: string;
  label: string;
  size_ml: number;
  pack_qty: number;
  mrp_paise: number;
  price_paise: number;
  stock_state: "in_stock" | "low_stock" | "out_of_stock";
  available_qty: number | null;
  stock_on_hand: number | null;
  weight_g: number | null;
  is_active: boolean;
}

export interface ApiMedia {
  id?: string | null;
  kind: "image" | "video";
  url: string;
  alt: string | null;
  width?: number | null;
  height?: number | null;
  sort_order?: number;
}

export interface ApiProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  ingredients?: string | null;
  nutrition?: Record<string, string> | null;
  hsn_code: string;
  gst_rate_bps: number;
  status: "draft" | "active" | "archived";
  theme_color: string | null;
  media?: ApiMedia[];
  variants: ApiVariant[];
}

export interface ApiDashboardSummary {
  active_products: number;
  total_variants: number;
  low_stock_variants: number;
  out_of_stock_variants: number;
  registered_users: number;
  serviceable_pincodes: number;
}

export interface ApiAuditLog {
  id: number;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
}

export interface ApiAdminUser {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: "consumer" | "ops_staff" | "admin";
  is_active: boolean;
  is_staff: boolean;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
  orders_count: number;
  total_spent_paise: number;
  active_sessions_count: number;
}

export interface ApiAdminUserDetail extends ApiAdminUser {
  addresses: ApiAddress[];
  recent_orders: ApiOrderSummary[];
}

export interface ApiStockMovement {
  id: number;
  variant_id: string;
  sku: string;
  product_name: string;
  variant_label: string;
  delta: number;
  balance_after: number;
  reason: string;
  note: string | null;
  actor_email: string | null;
  created_at: string;
}

export interface ApiStockReservation {
  id: string;
  order_id: string;
  variant_id: string;
  sku: string;
  product_name: string;
  qty: number;
  expires_at: string;
}

export interface ApiInventoryMovementsResponse {
  movements: ApiStockMovement[];
  active_reservations: ApiStockReservation[];
}

export interface ApiTopicRoute {
  topic: string;
  recipient_email: string;
  is_active: boolean;
  is_custom: boolean;
}

export interface ApiAdminPincode {
  pincode: string;
  city: string;
  district: string | null;
  state: string;
  state_code: string;
  is_serviceable: boolean;
  delivery_days_min: number | null;
  delivery_days_max: number | null;
  shipping_zone: string | null;
}

export interface ApiCapabilities {
  authenticated: boolean;
  role: string;
  permissions: string[];
  navigation: Array<{ id: string; label: string }>;
}

export interface ApiStoreSettings {
  shipping_flat_fee_paise: number;
  shipping_free_over_paise: number;
  stock_low_threshold: number;
  reservation_ttl_minutes: number;
  seller_state_code: string;
  seller_gstin: string;
  seller_fssai: string;
}

export interface ApiPaymentLogsResponse {
  payments: Array<{
    id: string;
    order_no: string;
    provider: string;
    provider_order_id: string;
    provider_payment_id: string | null;
    method: string | null;
    amount_paise: number;
    status: string;
    created_at: string;
  }>;
  refunds: Array<{
    id: string;
    order_no: string;
    provider_refund_id: string | null;
    amount_paise: number;
    reason: string | null;
    status: string;
    created_at: string;
  }>;
  webhooks: Array<{
    id: string;
    provider: string;
    event_id: string;
    event_type: string;
    processed_at: string | null;
    created_at: string;
  }>;
}

export interface ApiEmailLog {
  id: number;
  to_email: string;
  template: string;
  subject: string;
  status: "queued" | "sent" | "failed";
  provider_id: string | null;
  error: string | null;
  created_at: string;
}

export interface ApiContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  status: "new" | "in_progress" | "closed";
  created_at: string;
  updated_at: string;
}

export interface ApiPricingSummary {
  subtotal_paise: number;
  discount_paise: number;
  shipping_paise: number;
  tax_included_paise: number;
  total_paise: number;
  free_shipping_remaining_paise: number | null;
}

export interface ApiCartLine {
  id: string;
  variant_id: string;
  sku: string;
  product_slug: string;
  product_name: string;
  variant_label: string;
  image_url: string | null;
  qty: number;
  unit_price_paise: number;
  line_total_paise: number;
  max_qty: number;
}

export interface ApiCart {
  id: string | null;
  items: ApiCartLine[];
  summary: ApiPricingSummary;
  warnings: string[];
}

export interface ApiCheckoutResponse {
  order_no: string;
  razorpay_order_id: string;
  razorpay_key_id: string;
  amount_paise: number;
  currency: string;
  reservation_expires_at: string;
  is_mock_mode: boolean;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
}

export interface ApiCheckoutQuote {
  subtotal_paise: number;
  discount_paise: number;
  shipping_paise: number;
  tax_included_paise: number;
  total_paise: number;
  currency: string;
  quote_expires_at: string;
}

export interface ApiOrderSummary {
  order_no: string;
  status: string;
  payment_status: string;
  total_paise: number;
  item_count: number;
  placed_at: string;
}

export interface ApiOrderItem {
  sku: string;
  product_name: string;
  variant_label: string;
  hsn_code: string;
  qty: number;
  unit_price_paise: number;
  line_gross_paise: number;
  gst_rate_bps: number;
  taxable_value_paise: number;
  cgst_paise: number;
  sgst_paise: number;
  igst_paise: number;
}

export interface ApiShipment {
  id: string;
  carrier: string;
  awb: string | null;
  tracking_url: string | null;
  status: string;
  shipped_at: string | null;
  delivered_at: string | null;
}

export interface ApiOrderRefund {
  id: string;
  amount_paise: number;
  reason: string | null;
  status: string;
  provider_refund_id: string | null;
  created_at: string;
}

export interface ApiReturnRequest {
  id: string;
  reason_code: string;
  reason_label: string;
  reason_note: string | null;
  requested_amount_paise: number;
  status: "requested" | "approved" | "rejected" | "refunded" | string;
  resolution_note: string | null;
  restock: boolean;
  refund_id: string | null;
  resolved_at: string | null;
  created_at: string;
}

export interface ApiAdminReturnRequest extends ApiReturnRequest {
  order_no: string;
  order_status: string;
  order_total_paise: number;
  customer_email: string;
}

export interface ApiOrderDetail extends ApiOrderSummary {
  payment_method?: string;
  delivered_at?: string | null;
  can_request_return?: boolean;
  contact_email: string;
  contact_phone: string;
  shipping_address: Omit<ApiAddress, "id">;
  place_of_supply_state: string;
  seller_state_code: string;
  seller_gstin: string;
  seller_fssai: string;
  summary: ApiPricingSummary;
  items: ApiOrderItem[];
  timeline: Array<{
    status: string | null;
    event_type: string;
    note: string | null;
    at: string;
  }>;
  shipments: ApiShipment[];
  refunded_paise?: number;
  refunds?: ApiOrderRefund[];
  return_requests?: ApiReturnRequest[];
  invoice_no: string | null;
  invoice_available: boolean;
}

export interface ApiInvoiceData {
  invoice_no: string;
  order_no: string;
  issued_at: string;
  seller_name: string;
  seller_gstin: string;
  seller_fssai: string;
  seller_state_code: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  place_of_supply_state: string;
  shipping_address: Omit<ApiAddress, "id">;
  items: ApiOrderItem[];
  summary: ApiPricingSummary;
}

let cachedCsrfToken: string | null = null;

async function ensureCsrfToken(): Promise<string> {
  if (cachedCsrfToken) return cachedCsrfToken;
  const res = await fetch(`${API_BASE_URL}/auth/csrf`, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) {
    throw new ApiProblemError({
      status: res.status,
      code: "csrf_fetch_failed",
      detail: "Unable to connect to the backend API server.",
    });
  }
  const data = (await res.json()) as { csrf_token: string };
  cachedCsrfToken = data.csrf_token;
  return data.csrf_token;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    requiresCsrf?: boolean;
    headers?: Record<string, string>;
  } = {},
): Promise<T> {
  const method = options.method || "GET";
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers: Record<string, string> = { ...(options.headers || {}) };
  if (options.body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const requestBody =
    options.body === undefined
      ? undefined
      : isFormData
        ? (options.body as FormData)
        : JSON.stringify(options.body);

  const needsCsrf = options.requiresCsrf ?? method !== "GET";
  if (needsCsrf) {
    headers["X-CSRF-Token"] = await ensureCsrfToken();
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: requestBody,
    });
  } catch {
    throw new ApiProblemError({
      status: 0,
      code: "network_error",
      detail: `Could not reach backend API at ${API_BASE_URL}. Start FastAPI or check NEXT_PUBLIC_API_URL.`,
    });
  }

  // Retry once automatically if CSRF cookie expired
  if (res.status === 403 && needsCsrf) {
    cachedCsrfToken = null;
    headers["X-CSRF-Token"] = await ensureCsrfToken();
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: requestBody,
    });
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const parsed = text ? JSON.parse(text) : {};

  if (!res.ok) {
    const errObj = parsed.error as
      | {
          code?: string;
          message?: string;
          fields?: Record<string, string[]>;
        }
      | undefined;
    const flatFieldErrors = errObj?.fields
      ? Object.entries(errObj.fields).map(([field, msgs]) => ({
          field,
          message: Array.isArray(msgs) ? msgs[0] : String(msgs),
        }))
      : parsed.errors;

    throw new ApiProblemError({
      status: res.status,
      code: errObj?.code || parsed.code || "api_error",
      title: parsed.title,
      detail: errObj?.message || parsed.detail || res.statusText,
      errors: flatFieldErrors,
    });
  }

  return parsed as T;
}

export const authApi = {
  me: () => apiRequest<ApiUser>("/me", { requiresCsrf: false }),
  register: (payload: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
  }) => apiRequest<ApiUser>("/auth/register", { method: "POST", body: payload }),
  login: (payload: { email: string; password: string }) =>
    apiRequest<ApiUser>("/auth/login", { method: "POST", body: payload }),
  requestOtp: (email: string) =>
    apiRequest<{ status: string }>("/auth/otp/request", {
      method: "POST",
      body: { email },
    }),
  verifyOtp: (payload: { email: string; code: string }) =>
    apiRequest<ApiUser>("/auth/otp/verify", { method: "POST", body: payload }),
  forgotPassword: (email: string) =>
    apiRequest<{ status: string }>("/auth/password/forgot", {
      method: "POST",
      body: { email },
    }),
  logout: () => apiRequest<void>("/auth/logout", { method: "POST" }),
  updateProfile: (payload: { full_name?: string; phone?: string }) =>
    apiRequest<ApiUser>("/me", { method: "PATCH", body: payload }),
  deleteAccount: () => apiRequest<void>("/me", { method: "DELETE" }),
  listAddresses: () => apiRequest<ApiAddress[]>("/me/addresses", { requiresCsrf: false }),
  createAddress: (payload: Omit<ApiAddress, "id">) =>
    apiRequest<ApiAddress>("/me/addresses", { method: "POST", body: payload }),
  deleteAddress: (id: string) =>
    apiRequest<void>(`/me/addresses/${id}`, { method: "DELETE" }),
};

export const catalogApi = {
  listProducts: () =>
    apiRequest<{ data: ApiProduct[] }>("/products?page=1&page_size=50", {
      requiresCsrf: false,
    }),
  getProduct: (slug: string) =>
    apiRequest<ApiProduct>(`/products/${encodeURIComponent(slug)}`, {
      requiresCsrf: false,
    }),
};

export const adminApi = {
  summary: () =>
    apiRequest<ApiDashboardSummary>("/admin/dashboard/summary", {
      requiresCsrf: false,
    }),
  listProducts: () =>
    apiRequest<{ data: ApiProduct[] }>("/admin/products?page=1&page_size=50", {
      requiresCsrf: false,
    }),
  createProduct: (payload: {
    slug: string;
    name: string;
    tagline?: string;
    description?: string;
    ingredients?: string;
    theme_color?: string;
    hsn_code: string;
    gst_rate_bps: number;
    status: "draft" | "active" | "archived";
  }) => apiRequest<ApiProduct>("/admin/products", { method: "POST", body: payload }),
  updateProduct: (
    productId: string,
    payload: {
      slug: string;
      name: string;
      tagline?: string | null;
      description?: string | null;
      ingredients?: string | null;
      theme_color?: string | null;
      hsn_code: string;
      gst_rate_bps: number;
      status: "draft" | "active" | "archived";
      media?: Array<{ kind: "image" | "video"; url: string; alt?: string | null }>;
    },
  ) =>
    apiRequest<ApiProduct>(`/admin/products/${productId}`, {
      method: "PUT",
      body: payload,
    }),
  uploadProductImage: (
    productId: string,
    file: File,
    opts?: { alt?: string; replacePrimary?: boolean },
  ) => {
    const formData = new FormData();
    formData.append("file", file);
    if (opts?.alt) {
      formData.append("alt", opts.alt);
    }
    formData.append(
      "replace_primary",
      String(opts?.replacePrimary ?? true),
    );
    return apiRequest<ApiProduct>(`/admin/products/${productId}/media/upload`, {
      method: "POST",
      body: formData,
    });
  },
  deleteProductMedia: (productId: string, mediaId: string) =>
    apiRequest<ApiProduct>(`/admin/products/${productId}/media/${mediaId}`, {
      method: "DELETE",
    }),
  archiveProduct: (productId: string) =>
    apiRequest<void>(`/admin/products/${productId}`, { method: "DELETE" }),
  deleteProductPermanent: (productId: string) =>
    apiRequest<void>(`/admin/products/${productId}?permanent=true`, {
      method: "DELETE",
    }),
  createVariant: (
    productId: string,
    payload: {
      sku: string;
      label: string;
      size_ml: number;
      pack_qty: number;
      mrp_paise: number;
      price_paise: number;
      stock_on_hand: number;
      low_stock_threshold?: number;
    },
  ) =>
    apiRequest<ApiVariant>(`/admin/products/${productId}/variants`, {
      method: "POST",
      body: payload,
    }),
  updateVariant: (
    variantId: string,
    payload: {
      sku?: string;
      label?: string;
      size_ml?: number;
      pack_qty?: number;
      mrp_paise?: number;
      price_paise?: number;
      low_stock_threshold?: number;
      is_active?: boolean;
    },
  ) =>
    apiRequest<ApiVariant>(`/admin/variants/${variantId}`, {
      method: "PATCH",
      body: payload,
    }),
  deleteVariant: (variantId: string) =>
    apiRequest<void>(`/admin/variants/${variantId}`, { method: "DELETE" }),
  adjustStock: (
    variantId: string,
    payload: {
      delta: number;
      reason: "purchase" | "adjustment" | "return" | "damage";
      note?: string;
    },
  ) =>
    apiRequest<{ variant_id: string; sku: string; stock_on_hand: number }>(
      `/admin/variants/${variantId}/stock`,
      { method: "POST", body: payload },
    ),
  listInventoryMovements: (q?: string) => {
    const sp = new URLSearchParams({ limit: "40" });
    if (q) sp.set("q", q);
    return apiRequest<ApiInventoryMovementsResponse>(
      `/admin/inventory/movements?${sp.toString()}`,
      { requiresCsrf: false },
    );
  },
  listUsers: (params?: { role?: string; is_active?: string; q?: string }) => {
    const sp = new URLSearchParams({ page: "1", page_size: "50" });
    if (params?.role) sp.set("role", params.role);
    if (params?.is_active) sp.set("is_active", params.is_active);
    if (params?.q) sp.set("q", params.q);
    return apiRequest<{ data: ApiAdminUser[]; meta: { total: number } }>(
      `/admin/users?${sp.toString()}`,
      { requiresCsrf: false },
    );
  },
  createUser: (payload: {
    email: string;
    password: string;
    full_name: string;
    phone?: string | null;
    role: "consumer" | "ops_staff" | "admin";
    is_active: boolean;
    email_verified: boolean;
  }) => apiRequest<ApiAdminUser>("/admin/users", { method: "POST", body: payload }),
  getUser: (userId: string) =>
    apiRequest<ApiAdminUserDetail>(`/admin/users/${userId}`, {
      requiresCsrf: false,
    }),
  updateUser: (
    userId: string,
    payload: {
      full_name?: string;
      phone?: string | null;
      role?: "consumer" | "ops_staff" | "admin";
      is_active?: boolean;
      email_verified?: boolean;
      password?: string;
    },
  ) =>
    apiRequest<ApiAdminUserDetail>(`/admin/users/${userId}`, {
      method: "PATCH",
      body: payload,
    }),
  deleteUser: (userId: string) =>
    apiRequest<void>(`/admin/users/${userId}`, { method: "DELETE" }),
  revokeUserSessions: (userId: string) =>
    apiRequest<{ revoked_count: number }>(
      `/admin/users/${userId}/revoke-sessions`,
      { method: "POST", body: {} },
    ),
  listContactMessages: (params?: { status?: string; topic?: string; q?: string }) => {
    const sp = new URLSearchParams();
    if (params?.status) sp.set("status", params.status);
    if (params?.topic) sp.set("topic", params.topic);
    if (params?.q) sp.set("q", params.q);
    return apiRequest<ApiContactMessage[]>(
      `/admin/contact/messages${sp.size ? `?${sp.toString()}` : ""}`,
      { requiresCsrf: false },
    );
  },
  updateContactMessageStatus: (
    messageId: string,
    status: ApiContactMessage["status"],
  ) =>
    apiRequest<ApiContactMessage>(`/admin/contact/messages/${messageId}`, {
      method: "PATCH",
      body: { status },
    }),
  deleteContactMessage: (messageId: string) =>
    apiRequest<void>(`/admin/contact/messages/${messageId}`, {
      method: "DELETE",
    }),
  listTopicRoutes: () =>
    apiRequest<ApiTopicRoute[]>("/admin/contact/topics", {
      requiresCsrf: false,
    }),
  upsertTopicRoute: (payload: {
    topic: string;
    recipient_email: string;
    is_active: boolean;
  }) =>
    apiRequest<ApiTopicRoute>("/admin/contact/topics", {
      method: "PUT",
      body: payload,
    }),
  listPincodes: (params?: { q?: string; is_serviceable?: string }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.is_serviceable) sp.set("is_serviceable", params.is_serviceable);
    return apiRequest<ApiAdminPincode[]>(
      `/admin/pincodes${sp.size ? `?${sp.toString()}` : ""}`,
      { requiresCsrf: false },
    );
  },
  createPincode: (payload: {
    pincode: string;
    city: string;
    district?: string | null;
    state: string;
    state_code: string;
    is_serviceable: boolean;
    delivery_days_min?: number | null;
    delivery_days_max?: number | null;
    shipping_zone?: string | null;
  }) =>
    apiRequest<ApiAdminPincode>("/admin/pincodes", {
      method: "POST",
      body: payload,
    }),
  updatePincode: (
    pincode: string,
    payload: {
      city?: string;
      district?: string | null;
      state?: string;
      state_code?: string;
      is_serviceable?: boolean;
      delivery_days_min?: number | null;
      delivery_days_max?: number | null;
      shipping_zone?: string | null;
    },
  ) =>
    apiRequest<ApiAdminPincode>(`/admin/pincodes/${encodeURIComponent(pincode)}`, {
      method: "PATCH",
      body: payload,
    }),
  deletePincode: (pincode: string) =>
    apiRequest<void>(`/admin/pincodes/${encodeURIComponent(pincode)}`, {
      method: "DELETE",
    }),
  capabilities: () =>
    apiRequest<ApiCapabilities>("/authz/capabilities", {
      requiresCsrf: false,
    }),
  getSettings: () =>
    apiRequest<ApiStoreSettings>("/admin/settings", {
      requiresCsrf: false,
    }),
  updateSettings: (payload: Partial<ApiStoreSettings>) =>
    apiRequest<ApiStoreSettings>("/admin/settings", {
      method: "PATCH",
      body: payload,
    }),
  listPaymentLogs: () =>
    apiRequest<ApiPaymentLogsResponse>("/admin/payments/logs", {
      requiresCsrf: false,
    }),
  listEmailLogs: (status?: string) =>
    apiRequest<ApiEmailLog[]>(
      `/admin/notifications/logs${status ? `?status=${encodeURIComponent(status)}` : ""}`,
      { requiresCsrf: false },
    ),
  retryEmailLog: (logId: number) =>
    apiRequest<ApiEmailLog>(`/admin/notifications/logs/${logId}/retry`, {
      method: "POST",
      body: {},
    }),
  auditLogs: () =>
    apiRequest<ApiAuditLog[]>("/admin/audit?limit=25", { requiresCsrf: false }),
  listOrders: (params?: { status?: string; q?: string }) => {
    const sp = new URLSearchParams({ page: "1", page_size: "50" });
    if (params?.status) sp.set("status", params.status);
    if (params?.q) sp.set("q", params.q);
    return apiRequest<{ data: ApiOrderSummary[] }>(`/admin/orders?${sp.toString()}`, {
      requiresCsrf: false,
    });
  },
  getOrder: (orderNo: string) =>
    apiRequest<ApiOrderDetail>(`/admin/orders/${encodeURIComponent(orderNo)}`, {
      requiresCsrf: false,
    }),
  transitionOrderStatus: (
    orderNo: string,
    payload: { to_status: string; note?: string; restock?: boolean },
  ) =>
    apiRequest<ApiOrderDetail>(`/admin/orders/${encodeURIComponent(orderNo)}/status`, {
      method: "POST",
      body: payload,
    }),
  createShipment: (
    orderNo: string,
    payload: { carrier: string; awb?: string; tracking_url?: string },
  ) =>
    apiRequest<ApiShipment>(`/admin/orders/${encodeURIComponent(orderNo)}/shipments`, {
      method: "POST",
      body: payload,
    }),
  issueRefund: (orderNo: string, payload: { amount_paise: number; reason: string }) =>
    apiRequest<{ id: string; amount_paise: number; status: string }>(
      `/admin/orders/${encodeURIComponent(orderNo)}/refund`,
      { method: "POST", body: payload },
    ),
  listReturns: (status?: string) => {
    const sp = new URLSearchParams({ page: "1", page_size: "50" });
    if (status) sp.set("status", status);
    return apiRequest<{ data: ApiAdminReturnRequest[] }>(`/admin/returns?${sp.toString()}`, {
      requiresCsrf: false,
    });
  },
  resolveReturn: (
    requestId: string,
    payload: {
      action: "approve_and_refund" | "reject";
      resolution_note?: string;
      restock?: boolean;
      amount_paise?: number;
    },
  ) =>
    apiRequest<ApiOrderDetail>(`/admin/returns/${encodeURIComponent(requestId)}/resolve`, {
      method: "POST",
      body: payload,
    }),
};

export const cartApi = {
  get: () => apiRequest<ApiCart>("/cart", { requiresCsrf: false }),
  addItem: (payload: { variant_id?: string; sku?: string; qty: number }) =>
    apiRequest<ApiCart>("/cart/items", { method: "POST", body: payload }),
  addItems: (items: Array<{ variant_id?: string; sku?: string; qty: number }>) =>
    apiRequest<ApiCart>("/cart/items", { method: "POST", body: { items } }),
  updateQty: (itemId: string, qty: number) =>
    apiRequest<ApiCart>(`/cart/items/${itemId}`, { method: "PATCH", body: { qty } }),
  removeItem: (itemId: string) =>
    apiRequest<ApiCart>(`/cart/items/${itemId}`, { method: "DELETE" }),
};

export const checkoutApi = {
  getQuote: (payload: {
    contact: { email: string; phone: string };
    shipping_address: Omit<ApiAddress, "id">;
    customer_note?: string;
  }) =>
    apiRequest<ApiCheckoutQuote>("/checkout/quote", {
      method: "POST",
      body: payload,
    }),
  createOrder: (
    payload: {
      contact: { email: string; phone: string };
      shipping_address: Omit<ApiAddress, "id">;
      customer_note?: string;
      expected_total_paise?: number;
    },
    idempotencyKey: string,
  ) =>
    apiRequest<ApiCheckoutResponse>("/checkout", {
      method: "POST",
      body: payload,
      headers: { "Idempotency-Key": idempotencyKey },
    }),
  verifyPayment: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) =>
    apiRequest<{ order_no: string; status: string; payment_status: string }>(
      "/payments/verify",
      { method: "POST", body: payload },
    ),
  simulateTestPayment: (payload: { order_no: string; outcome: "captured" | "failed" }) =>
    apiRequest<ApiOrderDetail>("/payments/test-complete", {
      method: "POST",
      body: payload,
    }),
};

export const ordersApi = {
  listMine: () =>
    apiRequest<{ data: ApiOrderSummary[] }>("/orders?page=1&page_size=25", {
      requiresCsrf: false,
    }),
  getMine: (orderNo: string) =>
    apiRequest<ApiOrderDetail>(`/orders/${encodeURIComponent(orderNo)}`, {
      requiresCsrf: false,
    }),
  cancelMine: (orderNo: string) =>
    apiRequest<ApiOrderDetail>(`/orders/${encodeURIComponent(orderNo)}/cancel`, {
      method: "POST",
    }),
  getInvoice: (orderNo: string) =>
    apiRequest<ApiInvoiceData>(`/orders/${encodeURIComponent(orderNo)}/invoice`, {
      requiresCsrf: false,
    }),
  requestReturn: (
    orderNo: string,
    payload: {
      reason_code: "damaged_bottle" | "wrong_item" | "missing_item" | "quality_issue" | "other";
      reason_note?: string;
      requested_amount_paise?: number;
    },
  ) =>
    apiRequest<ApiOrderDetail>(`/orders/${encodeURIComponent(orderNo)}/return-request`, {
      method: "POST",
      body: payload,
    }),
  trackGuest: (payload: { order_no: string; contact: string }) =>
    apiRequest<ApiOrderDetail>("/orders/track", {
      method: "POST",
      body: payload,
    }),
};

export const contactApi = {
  submit: (payload: { name: string; email: string; phone?: string; topic: string; message: string; website?: string }) =>
    apiRequest<ApiContactMessage>("/contact", { method: "POST", body: payload }),
};

export const queryKeys = {
  me: ["auth", "me"] as const,
  addresses: ["auth", "addresses"] as const,
  catalogProducts: ["catalog", "products"] as const,
  catalogProduct: (slug: string) => ["catalog", "product", slug] as const,
  cart: ["commerce", "cart"] as const,
  orders: ["commerce", "orders"] as const,
  orderDetail: (orderNo: string) => ["commerce", "order", orderNo] as const,
  adminSummary: ["admin", "summary"] as const,
  adminProducts: ["admin", "products"] as const,
  adminOrders: (status?: string, q?: string) =>
    ["admin", "orders", status ?? "all", q ?? ""] as const,
  adminOrderDetail: (orderNo: string) => ["admin", "order", orderNo] as const,
  adminUsers: (role?: string, active?: string, q?: string) =>
    ["admin", "users", role ?? "all", active ?? "all", q ?? ""] as const,
  adminUserDetail: (userId: string) => ["admin", "user", userId] as const,
  adminInventoryMovements: (q?: string) =>
    ["admin", "inventory-movements", q ?? ""] as const,
  adminContactMessages: (status?: string, topic?: string, q?: string) =>
    ["admin", "contact-messages", status ?? "all", topic ?? "all", q ?? ""] as const,
  adminTopicRoutes: ["admin", "contact-topics"] as const,
  adminPincodes: (svc?: string, q?: string) =>
    ["admin", "pincodes", svc ?? "all", q ?? ""] as const,
  adminCapabilities: ["admin", "capabilities"] as const,
  adminSettings: ["admin", "settings"] as const,
  adminPaymentLogs: ["admin", "payment-logs"] as const,
  adminEmailLogs: (status?: string) => ["admin", "email-logs", status ?? "all"] as const,
  adminAudit: ["admin", "audit"] as const,
};
