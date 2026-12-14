"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import {
  API_BASE_URL,
  ApiAddress,
  ApiCheckoutResponse,
  ApiProblemError,
  authApi,
  cartApi,
  checkoutApi,
  queryKeys,
} from "@/lib/api-client";
import { productSkuMeta } from "@/config/phase2-data";
import { formatINR } from "@/config/showcase-data";
import { useDemoStore } from "@/lib/demo-store";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const demoItems = useDemoStore((s) => s.items);
  const clearLocalCart = useDemoStore((s) => s.clearCart);

  const [syncedDemo, setSyncedDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingCheckout, setPendingCheckout] =
    useState<ApiCheckoutResponse | null>(null);
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`,
  );

  // Contact & shipping form state
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [stateName, setStateName] = useState("Maharashtra");
  const [stateCode, setStateCode] = useState("27");
  const [pincode, setPincode] = useState("400051");
  const [customerNote, setCustomerNote] = useState("");
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
  });

  const addressesQuery = useQuery({
    queryKey: queryKeys.addresses,
    queryFn: authApi.listAddresses,
    enabled: Boolean(meQuery.data),
  });

  const cartQuery = useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.get,
  });

  // Prefill contact details if signed in
  useEffect(() => {
    if (meQuery.data) {
      setEmail((prev) => prev || meQuery.data!.email);
      setPhone((prev) => prev || meQuery.data!.phone || "");
      setFullName((prev) => prev || meQuery.data!.full_name);
    }
  }, [meQuery.data]);

  // Ensure items added in client preview sync into server cart cleanly once
  useEffect(() => {
    if (
      !syncedDemo &&
      cartQuery.data &&
      cartQuery.data.items.length === 0 &&
      demoItems.length > 0
    ) {
      setSyncedDemo(true);
      void (async () => {
        for (const item of demoItems) {
          const sku = productSkuMeta[item.product.id]?.sku;
          if (sku) {
            await cartApi.addItem({ sku, qty: item.qty }).catch(() => undefined);
          }
        }
        await queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      })();
    }
  }, [cartQuery.data, demoItems, syncedDemo, queryClient]);

  const applySavedAddress = (addr: ApiAddress) => {
    setFullName(addr.full_name);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 || "");
    setCity(addr.city);
    setStateName(addr.state);
    setStateCode(addr.state_code);
    setPincode(addr.pincode);
  };

  const handleCheckPincode = async () => {
    setPinStatus(null);
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPinStatus("Enter a valid 6-digit Indian pincode.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/pincodes/${pincode.trim()}`);
      if (!res.ok) {
        setPinStatus("PIN not currently in serviceable metro zones (try 400051, 560001, 110001).");
        return;
      }
      const info = await res.json();
      setCity(info.city);
      setStateName(info.state);
      setStateCode(info.state_code);
      setPinStatus(
        info.serviceable
          ? `Serviceable: ${info.city}, ${info.state} (${info.delivery_days_min}–${info.delivery_days_max} days)`
          : "Temporarily unserviceable.",
      );
    } catch {
      setPinStatus("Could not reach pincode check API.");
    }
  };

  const checkoutMutation = useMutation({
    mutationFn: () =>
      checkoutApi.createOrder(
        {
          contact: { email, phone },
          shipping_address: {
            label: "Delivery",
            full_name: fullName,
            phone,
            line1,
            line2: line2 || undefined,
            city,
            state: stateName,
            state_code: stateCode,
            pincode,
            is_default: false,
          },
          customer_note: customerNote || undefined,
          expected_total_paise: cartQuery.data?.summary.total_paise,
        },
        idempotencyKey,
      ),
    onSuccess: (res) => {
      setError(null);
      setPendingCheckout(res);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });

      // Launch live Razorpay Checkout script if real key is configured
      if (!res.is_mock_mode && typeof window !== "undefined" && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: res.razorpay_key_id,
          amount: res.amount_paise,
          currency: res.currency,
          name: "SOLARA",
          description: `Order ${res.order_no}`,
          order_id: res.razorpay_order_id,
          prefill: res.prefill,
          handler: async (payRes: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            await checkoutApi.verifyPayment(payRes);
            clearLocalCart();
            router.push(
              `/orders/${res.order_no}?contact=${encodeURIComponent(phone || email)}`,
            );
          },
        });
        rzp.open();
      }
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError
          ? err.message
          : "Checkout failed. Verify backend API is running.",
      );
    },
  });

  const simulateMutation = useMutation({
    mutationFn: checkoutApi.simulateTestPayment,
    onSuccess: (order) => {
      clearLocalCart();
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      router.push(
        `/orders/${order.order_no}?contact=${encodeURIComponent(order.contact_phone || order.contact_email)}`,
      );
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Payment simulation failed.");
    },
  });

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    checkoutMutation.mutate();
  };

  const cart = cartQuery.data;

  return (
    <ShowcaseShell>
      <div className="mx-auto max-w-[1280px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <Link
          href="/products"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/65 bg-white/60 px-5 text-xs font-extrabold uppercase tracking-wider text-[#0E0E10] backdrop-blur-xl hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Store</span>
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Shipping & Payment */}
          <div className="rounded-[32px] border border-white/65 bg-white/70 p-6 shadow-sm backdrop-blur-2xl sm:p-8 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
              <Lock className="h-3.5 w-3.5" />
              SECURE INDIA CHECKOUT (INR)
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
              {pendingCheckout ? `Complete Payment · ${pendingCheckout.order_no}` : "Delivery Details"}
            </h1>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-red-300 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-800"
              >
                {error}
              </div>
            )}

            {pendingCheckout ? (
              <div className="mt-6 space-y-5 rounded-2xl border border-[#0E0E10]/15 bg-white/85 p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/60">
                      STOCK RESERVED FOR 15 MINUTES
                    </p>
                    <p className="mt-1 text-2xl font-black text-[#0E0E10]">
                      {formatINR(pendingCheckout.amount_paise)}
                    </p>
                  </div>
                  <CreditCard className="h-8 w-8 text-[#0E0E10]" />
                </div>

                <p className="text-sm text-[#0E0E10]/75">
                  Razorpay Order ID:{" "}
                  <code className="font-mono font-bold text-[#0E0E10]">
                    {pendingCheckout.razorpay_order_id}
                  </code>
                </p>

                {pendingCheckout.is_mock_mode ? (
                  <div className="space-y-3 border-t border-[#0E0E10]/10 pt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Test Mode Active (Placeholder Keys)
                    </p>
                    <p className="text-xs text-[#0E0E10]/70">
                      Simulate the authoritative Razorpay webhook payment outcome below:
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={simulateMutation.isPending}
                        onClick={() =>
                          simulateMutation.mutate({
                            order_no: pendingCheckout.order_no,
                            outcome: "captured",
                          })
                        }
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-emerald-600 px-6 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Pay via UPI / Card (Simulate Success)</span>
                      </button>
                      <button
                        type="button"
                        disabled={simulateMutation.isPending}
                        onClick={() =>
                          simulateMutation.mutate({
                            order_no: pendingCheckout.order_no,
                            outcome: "failed",
                          })
                        }
                        className="inline-flex min-h-[48px] items-center rounded-full border border-red-300 bg-white px-5 text-xs font-bold uppercase tracking-wider text-red-700 hover:bg-red-50"
                      >
                        Simulate Failure
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#0E0E10]/70">
                    Waiting for Razorpay payment window completion...
                  </p>
                )}
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="mt-6 space-y-5">
                {/* Saved Address Quick Picker */}
                {addressesQuery.data && addressesQuery.data.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/70">
                      Saved Addresses
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {addressesQuery.data.map((addr) => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => applySavedAddress(addr)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#0E0E10]/20 bg-white px-4 text-xs font-bold text-[#0E0E10] hover:bg-[#0E0E10] hover:text-white"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          <span>
                            {addr.label || addr.city} · {addr.pincode}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                      10-Digit Mobile (India)
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      pattern="^[6-9][0-9]{9}$"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="9820011223"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                    Recipient Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                      Delivery Pincode
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      <input
                        type="text"
                        required
                        maxLength={6}
                        pattern="^[1-9][0-9]{5}$"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                        className="min-h-[46px] flex-1 rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCheckPincode()}
                        className="min-h-[46px] rounded-xl border border-[#0E0E10]/20 bg-white px-4 text-xs font-bold uppercase tracking-wider text-[#0E0E10] hover:bg-zinc-50"
                      >
                        Verify PIN
                      </button>
                    </div>
                    {pinStatus && (
                      <p className="mt-1.5 text-xs font-semibold text-[#0E0E10]/75">
                        {pinStatus}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                      GST State Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={2}
                      value={stateCode}
                      onChange={(e) => setStateCode(e.target.value)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                    Street Address / Flat / Building
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder="402 Sea Breeze Apartments, Hill Road"
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                      City
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                      State
                    </label>
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75">
                    Delivery Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Leave chilled pack with security desk"
                    className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#0E0E10]/15 bg-white px-3.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    checkoutMutation.isPending || !cart || cart.items.length === 0
                  }
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0E0E10] px-7 text-sm font-bold text-white shadow-md transition-all hover:bg-black disabled:opacity-50"
                >
                  <span>
                    {checkoutMutation.isPending
                      ? "Reserving Stock..."
                      : `Place Order · ${formatINR(cart?.summary.total_paise ?? 0)}`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right: Server-Computed Summary */}
          <aside className="rounded-[32px] border border-white/65 bg-white/70 p-6 shadow-sm backdrop-blur-2xl sm:p-8 lg:col-span-5">
            <h2 className="text-xl font-bold text-[#0E0E10]">Order Summary</h2>
            <p className="mt-1 text-xs text-[#0E0E10]/65">
              Server-verified INR prices (inclusive of GST)
            </p>

            {cartQuery.isLoading ? (
              <p className="mt-6 text-sm text-[#0E0E10]/65">Calculating bag...</p>
            ) : !cart || cart.items.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-[#0E0E10]/10 bg-white/75 p-5 text-sm text-[#0E0E10]/75">
                {pendingCheckout
                  ? `Stock reserved for ${pendingCheckout.order_no}.`
                  : "Your server bag is currently empty. Add drinks from the catalog."}
              </div>
            ) : (
              <>
                <ul className="mt-6 divide-y divide-[#0E0E10]/10">
                  {cart.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-[#0E0E10]">
                          {item.product_name} × {item.qty}
                        </p>
                        <p className="text-xs text-[#0E0E10]/65">
                          {item.variant_label}
                        </p>
                      </div>
                      <span className="font-bold text-[#0E0E10]">
                        {formatINR(item.line_total_paise)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-[#0E0E10]/10 pt-4 text-sm">
                  <div className="flex justify-between text-[#0E0E10]/75">
                    <dt>Subtotal (incl. GST)</dt>
                    <dd className="font-semibold text-[#0E0E10]">
                      {formatINR(cart.summary.subtotal_paise)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-[#0E0E10]/75">
                    <dt>
                      Shipping{" "}
                      {cart.summary.free_shipping_remaining_paise != null &&
                        cart.summary.free_shipping_remaining_paise > 0 && (
                          <span className="block text-[11px] font-normal text-[#0E0E10]/55">
                            Add {formatINR(cart.summary.free_shipping_remaining_paise)} more for free delivery
                          </span>
                        )}
                    </dt>
                    <dd className="font-semibold text-[#0E0E10]">
                      {cart.summary.shipping_paise === 0
                        ? "FREE"
                        : formatINR(cart.summary.shipping_paise)}
                    </dd>
                  </div>
                  <div className="flex justify-between text-xs text-[#0E0E10]/60">
                    <dt>GST included in subtotal</dt>
                    <dd>{formatINR(cart.summary.tax_included_paise)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-[#0E0E10]/10 pt-3 text-lg font-black text-[#0E0E10]">
                    <dt>Total Payable</dt>
                    <dd>{formatINR(cart.summary.total_paise)}</dd>
                  </div>
                </dl>
              </>
            )}

            <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-[#0E0E10]/10 bg-white/80 p-4 text-xs text-[#0E0E10]/75">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
              <span>
                Zero card details touch our servers. Payments are verified via signed Razorpay webhooks.
              </span>
            </div>
          </aside>
        </div>
      </div>
    </ShowcaseShell>
  );
}
