"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  MapPin,
  Shield,
} from "lucide-react";
import {
  API_BASE_URL,
  ApiAddress,
  ApiCart,
  ApiCheckoutResponse,
  ApiProblemError,
  authApi,
  cartApi,
  checkoutApi,
  queryKeys,
} from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";
import { getZukoCartItemVisual } from "@/lib/zuko-catalog";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function ZukoCheckoutClient() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [error, setError] = useState<string | null>(null);
  const [expressNotice, setExpressNotice] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState<"card" | "other">("card");
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [pendingCheckout, setPendingCheckout] =
    useState<ApiCheckoutResponse | null>(null);

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`
  );

  // Delivery & Contact State wired to backend schema
  const [email, setEmail] = useState("");
  const [newsletterOptIn, setNewsletterOptIn] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [stateName, setStateName] = useState("Maharashtra");
  const [stateCode, setStateCode] = useState("27");
  const [pincode, setPincode] = useState("400051");
  const [phone, setPhone] = useState("");
  const [billingSameAsShipping, setBillingSameAsShipping] = useState(true);
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    retry: false,
  });

  const addressesQuery = useQuery({
    queryKey: queryKeys.addresses,
    queryFn: authApi.listAddresses,
    enabled: Boolean(meQuery.data),
    retry: false,
  });

  const cartQuery = useQuery({
    queryKey: queryKeys.cart,
    queryFn: cartApi.get,
    retry: false,
  });

  // Prefill contact details if signed in
  useEffect(() => {
    if (meQuery.data) {
      setEmail((prev) => prev || meQuery.data!.email);
      setPhone((prev) => prev || meQuery.data!.phone || "");
      const parts = (meQuery.data.full_name || "").trim().split(/\s+/);
      if (parts[0]) setFirstName((prev) => prev || parts[0]);
      if (parts.length > 1) setLastName((prev) => prev || parts.slice(1).join(" "));
    }
  }, [meQuery.data]);

  const applySavedAddress = (addr: ApiAddress) => {
    const parts = addr.full_name.trim().split(/\s+/);
    setFirstName(parts[0] || "");
    setLastName(parts.slice(1).join(" "));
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
          : "Temporarily unserviceable."
      );
    } catch {
      setPinStatus("Could not reach pincode check API.");
    }
  };

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const recipientName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const payload = {
        contact: { email: email.trim(), phone: phone.trim() },
        shipping_address: {
          label: "Delivery",
          full_name: recipientName,
          phone: phone.trim(),
          line1: line1.trim(),
          line2: line2.trim() || undefined,
          city: city.trim(),
          state: stateName.trim(),
          state_code: stateCode.trim() || "27",
          pincode: pincode.trim(),
          is_default: false,
        },
        customer_note: `Shipping: ${shippingMethod}${newsletterOptIn ? " · Flavour drops opt-in" : ""}`,
      };
      const quote = await checkoutApi.getQuote(payload);
      return checkoutApi.createOrder(
        { ...payload, expected_total_paise: quote.total_paise },
        idempotencyKey
      );
    },
    onSuccess: (res) => {
      setError(null);
      setPendingCheckout(res);
      queryClient.setQueryData<ApiCart>(queryKeys.cart, (prev) => ({
        id: prev?.id ?? null,
        items: [],
        summary: {
          subtotal_paise: 0,
          discount_paise: 0,
          shipping_paise: 0,
          tax_included_paise: 0,
          total_paise: 0,
          free_shipping_remaining_paise: 49900,
        },
        warnings: [],
      }));
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });

      if (!res.is_mock_mode && typeof window !== "undefined" && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: res.razorpay_key_id,
          amount: res.amount_paise,
          currency: res.currency,
          name: "ZUKO",
          description: `Order ${res.order_no}`,
          order_id: res.razorpay_order_id,
          prefill: res.prefill,
          handler: async (payRes: {
            razorpay_payment_id: string;
            razorpay_order_id: string;
            razorpay_signature: string;
          }) => {
            await checkoutApi.verifyPayment(payRes);
            await queryClient.invalidateQueries({ queryKey: queryKeys.cart });
            router.push(
              `/orders/${res.order_no}?contact=${encodeURIComponent(phone || email)}`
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
          : "Checkout failed. Verify backend API is running."
      );
    },
  });

  const simulateMutation = useMutation({
    mutationFn: checkoutApi.simulateTestPayment,
    onSuccess: (order) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      void queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      router.push(
        `/orders/${order.order_no}?contact=${encodeURIComponent(order.contact_phone || order.contact_email)}`
      );
    },
    onError: (err) => {
      setError(
        err instanceof ApiProblemError ? err.message : "Payment simulation failed."
      );
    },
  });

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    checkoutMutation.mutate();
  };

  const cart = cartQuery.data;
  const items = cart?.items ?? [];
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotalPaise = cart?.summary.subtotal_paise ?? 0;
  const shippingPaise = cart?.summary.shipping_paise ?? 0;
  const totalPaise = cart?.summary.total_paise ?? 0;

  return (
    <div className="flex-1 bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
        {/* Page Heading */}
        <div className="flex flex-col gap-1">
          <h1 className="font-zuko-display text-[30px] font-extrabold uppercase leading-[34px] tracking-[-0.5px] text-[#292723] lg:text-[56px] lg:leading-[60px] lg:tracking-[-1.2px]">
            CHECKOUT
          </h1>
          <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
            Complete your order for chilled ZUKO delivery.
          </p>
        </div>

        {/* 12-Column Checkout Split */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left 7 Columns: Checkout Form or Reserved Order Payment */}
          <div className="flex flex-col gap-8 lg:col-span-7">
            {error && (
              <div
                role="alert"
                className="rounded-[24px] bg-[#F6DDE5] px-6 py-4 text-sm font-medium text-[#BA1A1A]"
              >
                {error}
              </div>
            )}

            {meQuery.isLoading ? (
              <section className="rounded-[32px] bg-[#FFFDF8] p-8 text-center">
                <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  Verifying your account...
                </p>
              </section>
            ) : !meQuery.data ? (
              <section
                aria-label="Sign in required to order"
                className="flex flex-col items-start gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
              >
                <span className="rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
                  SIGN IN REQUIRED
                </span>
                <div className="flex flex-col gap-2">
                  <h2 className="font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] tracking-[-0.4px] text-[#292723]">
                    SIGN IN TO PLACE YOUR ORDER
                  </h2>
                  <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                    Please sign in or create a ZUKO account before placing an order. Your bag
                    items stay saved and will carry over automatically.
                  </p>
                </div>
                <div className="flex w-full flex-col gap-3 sm:flex-row">
                  <Link
                    href="/login?next=/checkout"
                    className="inline-flex flex-1 items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105"
                  >
                    Sign In to Checkout
                  </Link>
                  <Link
                    href="/register?next=/checkout"
                    className="inline-flex flex-1 items-center justify-center rounded-full border-2 border-[#292723] bg-transparent px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-[#292723] transition-colors duration-150 hover:bg-[#292723] hover:text-white"
                  >
                    Create Account
                  </Link>
                </div>
              </section>
            ) : pendingCheckout ? (
              <section className="flex flex-col gap-6 rounded-[32px] bg-[#FFFDF8] p-8">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                      STOCK RESERVED FOR 15 MINUTES · {pendingCheckout.order_no}
                    </p>
                    <p className="mt-1 font-zuko-display text-[32px] font-bold leading-[38px] text-[#292723] tabular-nums">
                      {formatINR(pendingCheckout.amount_paise)}
                    </p>
                  </div>
                  <CreditCard className="h-8 w-8 text-[#292723]" aria-hidden="true" />
                </div>

                <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                  Razorpay Order ID:{" "}
                  <code className="font-mono font-bold text-[#292723]">
                    {pendingCheckout.razorpay_order_id}
                  </code>
                </p>

                {pendingCheckout.is_mock_mode ? (
                  <div className="flex flex-col gap-4 border-t border-[#CBC6BD]/40 pt-4">
                    <p className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#B93457]">
                      Test Mode Active (Placeholder Keys)
                    </p>
                    <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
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
                        className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#292723] px-6 font-zuko-display text-[13px] font-bold uppercase text-white transition-transform hover:scale-105 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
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
                        className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#B93457] px-5 font-zuko-display text-[12px] font-bold uppercase text-[#B93457] hover:bg-[#F6DDE5]"
                      >
                        Simulate Failure
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                    Waiting for Razorpay payment window completion...
                  </p>
                )}
              </section>
            ) : (
              <form
                method="POST"
                onSubmit={handleOrderSubmit}
                aria-label="Checkout Form"
                className="flex flex-col gap-8"
              >
                {/* Express Checkout */}
                <section className="flex flex-col gap-4 rounded-[32px] bg-[#FFFDF8] p-8">
                  <h2 className="text-center font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-widest text-[#615E57]">
                    EXPRESS CHECKOUT
                  </h2>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpressNotice(
                          "Express Pay links directly at checkout — complete delivery details below."
                        )
                      }
                      className="rounded-full bg-[#292723] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150 hover:bg-[#B93457]"
                    >
                      Express Pay
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpressNotice(
                          "Apple Pay wallet connects at store launch — complete delivery details below."
                        )
                      }
                      className="rounded-full bg-[#F4CE45] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#EDE5D8]"
                    >
                      Apple Pay
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpressNotice(
                          "Google Pay / UPI is available via Razorpay once you click Complete Order."
                        )
                      }
                      className="rounded-full bg-[#F6DDE5] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#EDE5D8]"
                    >
                      Google Pay
                    </button>
                  </div>
                  {expressNotice && (
                    <p
                      role="status"
                      className="text-center font-zuko-body text-[14px] leading-[20px] text-[#292723]"
                    >
                      {expressNotice}
                    </p>
                  )}
                </section>

                {/* Step 1: Contact */}
                <section className="flex flex-col gap-4 rounded-[32px] bg-[#FFFDF8] p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
                      1. CONTACT
                    </h2>
                    <span className="inline-flex items-center rounded-full bg-[#EDE5D8] px-3.5 py-1 font-zuko-display text-[12px] font-bold leading-[16px] text-[#292723]">
                      Signed in as {meQuery.data.email}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="checkout-email"
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                    >
                      Email Address
                    </label>
                    <input
                      id="checkout-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={newsletterOptIn}
                      onChange={(e) => setNewsletterOptIn(e.target.checked)}
                      className="h-4 w-4 rounded-[4px] border-[#CBC6BD] accent-[#292723]"
                    />
                    <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                      Email me with flavour drops and ZUKO stories
                    </span>
                  </label>
                </section>

                {/* Step 2: Delivery Address */}
                <section className="flex flex-col gap-4 rounded-[32px] bg-[#FFFDF8] p-8">
                  <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
                    2. DELIVERY ADDRESS
                  </h2>

                  {addressesQuery.data && addressesQuery.data.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                        Saved Addresses
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {addressesQuery.data.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => applySavedAddress(addr)}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-4 text-xs font-bold text-[#292723] transition-colors hover:bg-[#292723] hover:text-white"
                          >
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {addr.label || addr.city} · {addr.pincode}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="first-name"
                        className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                      >
                        First Name
                      </label>
                      <input
                        id="first-name"
                        name="first_name"
                        type="text"
                        required
                        autoComplete="given-name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name"
                        className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="last-name"
                        className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                      >
                        Last Name
                      </label>
                      <input
                        id="last-name"
                        name="last_name"
                        type="text"
                        autoComplete="family-name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name"
                        className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="street-address"
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                    >
                      Street Address
                    </label>
                    <input
                      id="street-address"
                      name="line1"
                      type="text"
                      required
                      minLength={3}
                      autoComplete="address-line1"
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      placeholder="Street and house number"
                      className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="apt-address"
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                    >
                      Apartment, Suite, etc. (Optional)
                    </label>
                    <input
                      id="apt-address"
                      name="line2"
                      type="text"
                      autoComplete="address-line2"
                      value={line2}
                      onChange={(e) => setLine2(e.target.value)}
                      placeholder="Apartment, suite, floor"
                      className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="city"
                        className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                      >
                        City
                      </label>
                      <input
                        id="city"
                        name="city"
                        type="text"
                        required
                        autoComplete="address-level2"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="postal-code"
                        className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                      >
                        Postal / ZIP Code
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          id="postal-code"
                          name="pincode"
                          type="text"
                          required
                          inputMode="numeric"
                          maxLength={6}
                          pattern="^[1-9][0-9]{5}$"
                          autoComplete="postal-code"
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                          placeholder="Postal code"
                          className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                        />
                        <button
                          type="button"
                          onClick={() => void handleCheckPincode()}
                          className="min-h-[48px] shrink-0 rounded-full bg-[#EDE5D8] px-4 font-zuko-display text-[11px] font-bold uppercase tracking-[0.6px] text-[#292723] transition-colors hover:bg-[#F4CE45]"
                        >
                          Check
                        </button>
                      </div>
                      {pinStatus && (
                        <p className="pt-1 font-zuko-body text-[12px] text-[#615E57]">
                          {pinStatus}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="phone"
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                    >
                      Phone (For Delivery Updates)
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      maxLength={10}
                      pattern="^[6-9][0-9]{9}$"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile number"
                      className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                  </div>
                </section>

                {/* Step 3: Shipping Method */}
                <section className="flex flex-col gap-4 rounded-[32px] bg-[#FFFDF8] p-8">
                  <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
                    3. SHIPPING METHOD
                  </h2>

                  <div className="flex flex-col gap-2">
                    <label
                      className={`flex cursor-pointer items-center justify-between gap-4 rounded-[24px] bg-[#FFF9EF] p-4 ${
                        shippingMethod === "standard"
                          ? "border-2 border-[#292723]"
                          : "border border-[#CBC6BD] hover:border-[#292723]"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="shipping-method"
                          value="standard"
                          checked={shippingMethod === "standard"}
                          onChange={() => setShippingMethod("standard")}
                          className="h-4 w-4 accent-[#292723]"
                        />
                        <div className="flex flex-col">
                          <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                            Standard Chilled Delivery
                          </span>
                          <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                            Cold-chain insulated pack · 2–4 business days
                          </span>
                        </div>
                      </div>
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                        {shippingPaise === 0 ? "FREE" : formatINR(shippingPaise)}
                      </span>
                    </label>

                    <label
                      className={`flex cursor-pointer items-center justify-between gap-4 rounded-[24px] bg-[#FFF9EF] p-4 transition-colors duration-150 ${
                        shippingMethod === "express"
                          ? "border-2 border-[#292723]"
                          : "border border-[#CBC6BD] hover:border-[#292723]"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <input
                          type="radio"
                          name="shipping-method"
                          value="express"
                          checked={shippingMethod === "express"}
                          onChange={() => setShippingMethod("express")}
                          className="h-4 w-4 accent-[#292723]"
                        />
                        <div className="flex flex-col">
                          <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                            Express Chilled Delivery
                          </span>
                          <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                            Priority chilled dispatch · Next-day metro delivery
                          </span>
                        </div>
                      </div>
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                        Calculated at confirmation
                      </span>
                    </label>
                  </div>
                </section>

                {/* Step 4: Payment */}
                <section className="flex flex-col gap-4 rounded-[32px] bg-[#FFFDF8] p-8">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
                      4. PAYMENT
                    </h2>
                    <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                      Encrypted &amp; secure
                    </span>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPayMethod("card")}
                      className={
                        payMethod === "card"
                          ? "rounded-full bg-[#292723] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white"
                          : "rounded-full bg-[#EDE5D8] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                      }
                    >
                      Credit / Debit Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayMethod("other")}
                      className={
                        payMethod === "other"
                          ? "rounded-full bg-[#292723] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white"
                          : "rounded-full bg-[#EDE5D8] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                      }
                    >
                      Other Payment
                    </button>
                  </div>

                  {payMethod === "card" ? (
                    <div className="flex flex-col gap-4 pt-1">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="card-number"
                          className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                        >
                          Card Number
                        </label>
                        <input
                          id="card-number"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          placeholder="0000 0000 0000 0000"
                          className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] tabular-nums placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor="card-expiry"
                            className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                          >
                            Expiry (MM / YY)
                          </label>
                          <input
                            id="card-expiry"
                            type="text"
                            autoComplete="cc-exp"
                            placeholder="MM / YY"
                            className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] tabular-nums placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label
                            htmlFor="card-cvc"
                            className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                          >
                            Security Code
                          </label>
                          <input
                            id="card-cvc"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            placeholder="CVC"
                            className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] tabular-nums placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="card-name"
                          className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                        >
                          Name on Card
                        </label>
                        <input
                          id="card-name"
                          type="text"
                          autoComplete="cc-name"
                          placeholder="Full name on card"
                          className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-[24px] bg-[#FFF9EF] p-4">
                      <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                        Pay with UPI, NetBanking, or digital wallets securely through Razorpay upon
                        completing your order.
                      </p>
                    </div>
                  )}

                  <label className="inline-flex cursor-pointer items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      checked={billingSameAsShipping}
                      onChange={(e) => setBillingSameAsShipping(e.target.checked)}
                      className="h-4 w-4 rounded-[4px] border-[#CBC6BD] accent-[#292723]"
                    />
                    <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                      Use shipping address as billing address
                    </span>
                  </label>
                </section>

                {/* Submit Order Button */}
                <div className="flex flex-col gap-4">
                  <button
                    type="submit"
                    disabled={checkoutMutation.isPending || items.length === 0}
                    className="w-full rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-50"
                  >
                    {checkoutMutation.isPending
                      ? "Reserving Stock..."
                      : `Complete Order${totalPaise > 0 ? ` · ${formatINR(totalPaise)}` : ""}`}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right 5 Columns: Sticky Order Summary */}
          <aside
            aria-label="Order Summary"
            className="sticky top-8 flex flex-col gap-6 rounded-[32px] bg-[#FFFDF8] p-8 lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#CBC6BD]/40 pb-4">
              <h2 className="font-zuko-display text-[24px] font-bold uppercase leading-[30px] tracking-[-0.2px] text-[#292723]">
                ORDER SUMMARY
              </h2>
              <span className="rounded-full bg-[#EDE5D8] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#292723] tabular-nums">
                {totalCount} {totalCount === 1 ? "Item" : "Items"}
              </span>
            </div>

            {cartQuery.isLoading ? (
              <p className="font-zuko-body text-[14px] text-[#615E57]">Calculating bag...</p>
            ) : items.length === 0 ? (
              <div className="rounded-[24px] bg-[#FFF9EF] p-5 font-zuko-body text-[14px] text-[#615E57]">
                {pendingCheckout
                  ? `Stock reserved for ${pendingCheckout.order_no}.`
                  : "Your bag is currently empty. Add drinks from Our Drinks to continue."}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {items.map((item) => {
                  const visual = getZukoCartItemVisual(item);
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`relative w-14 shrink-0 rounded-[24px] p-1 ${visual.thumbBgClass}`}>
                          <Image
                            src={item.image_url || visual.fallbackImage}
                            alt={item.product_name}
                            width={80}
                            height={107}
                            className="aspect-[3/4] w-full rounded-[8px] object-cover"
                          />
                          <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#292723] font-zuko-display text-[12px] font-bold leading-[14px] text-white tabular-nums">
                            {item.qty}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                            {item.product_name}
                          </span>
                          <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                            {item.variant_label}
                          </span>
                        </div>
                      </div>
                      <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                        {formatINR(item.line_total_paise)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Promo Code */}
            <div className="flex items-center gap-2 border-t border-[#CBC6BD]/40 pt-4">
              <label htmlFor="checkout-promo" className="sr-only">
                Promo code
              </label>
              <input
                id="checkout-promo"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code or gift card"
                className="w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-2 font-zuko-body text-[14px] leading-[20px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
              />
              <button
                type="button"
                onClick={() => {
                  if (promoCode.trim()) {
                    setPromoMsg("Promo validation connects at store confirmation.");
                  }
                }}
                className="shrink-0 rounded-full bg-[#EDE5D8] px-6 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]"
              >
                Apply
              </button>
            </div>
            {promoMsg && (
              <p role="status" className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                {promoMsg}
              </p>
            )}

            {/* Totals */}
            <div className="flex flex-col gap-2 border-b border-t border-[#CBC6BD]/40 py-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  Subtotal
                </span>
                <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                  {formatINR(subtotalPaise)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  Shipping
                </span>
                <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                  {items.length === 0
                    ? "Calculated at checkout"
                    : shippingPaise === 0
                      ? "FREE"
                      : formatINR(shippingPaise)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="font-zuko-display text-[20px] font-bold leading-[26px] text-[#292723]">
                Total
              </span>
              <span className="font-zuko-display text-[24px] font-bold leading-[30px] text-[#292723] tabular-nums">
                {formatINR(totalPaise)}
              </span>
            </div>

            {/* Trust Notes */}
            <div className="flex flex-col gap-1 border-t border-[#CBC6BD]/40 pt-2 text-[#615E57]">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 shrink-0 text-[#292723]" aria-hidden="true" />
                <span className="font-zuko-body text-[14px] leading-[20px]">
                  Glass-bottled functional fiber drinks
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 shrink-0 text-[#292723]" aria-hidden="true" />
                <span className="font-zuko-body text-[14px] leading-[20px]">
                  Encrypted checkout protection
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
