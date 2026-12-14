export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"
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
  role: "consumer" | "retailer" | "distributor" | "admin";
  b2b_status: "none" | "pending" | "approved" | "rejected";
  business_name: string | null;
  gstin: string | null;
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

export interface ApiProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  hsn_code: string;
  gst_rate_bps: number;
  status: "draft" | "active" | "archived";
  theme_color: string | null;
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
  } = {},
): Promise<T> {
  const method = options.method || "GET";
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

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
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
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
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const parsed = text ? JSON.parse(text) : {};

  if (!res.ok) {
    throw new ApiProblemError({
      status: res.status,
      code: parsed.code || "api_error",
      title: parsed.title,
      detail: parsed.detail || res.statusText,
      errors: parsed.errors,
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
      hsn_code: string;
      gst_rate_bps: number;
      status: "draft" | "active" | "archived";
    },
  ) =>
    apiRequest<ApiProduct>(`/admin/products/${productId}`, {
      method: "PUT",
      body: payload,
    }),
  archiveProduct: (productId: string) =>
    apiRequest<void>(`/admin/products/${productId}`, { method: "DELETE" }),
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
  auditLogs: () =>
    apiRequest<ApiAuditLog[]>("/admin/audit?limit=25", { requiresCsrf: false }),
};

export const queryKeys = {
  me: ["auth", "me"] as const,
  addresses: ["auth", "addresses"] as const,
  adminSummary: ["admin", "summary"] as const,
  adminProducts: ["admin", "products"] as const,
  adminAudit: ["admin", "audit"] as const,
};
