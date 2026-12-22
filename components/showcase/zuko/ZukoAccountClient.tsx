"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, MapPin, Plus, ShieldCheck, Trash2, User } from "lucide-react";
import { ApiProblemError, authApi, ordersApi, queryKeys } from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

export function ZukoAccountClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrCity, setAddrCity] = useState("Mumbai");
  const [addrState, setAddrState] = useState("Maharashtra");
  const [addrStateCode, setAddrStateCode] = useState("27");
  const [addrPin, setAddrPin] = useState("400051");

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
  });

  const user = meQuery.data ?? null;

  useEffect(() => {
    if (meQuery.data) {
      setFullName(meQuery.data.full_name);
      setPhone(meQuery.data.phone || "");
    }
  }, [meQuery.data]);

  const addressesQuery = useQuery({
    queryKey: queryKeys.addresses,
    queryFn: authApi.listAddresses,
    enabled: Boolean(user),
  });

  const ordersQuery = useQuery({
    queryKey: queryKeys.orders,
    queryFn: ordersApi.listMine,
    enabled: Boolean(user),
  });

  const orders = ordersQuery.data?.data ?? [];
  const addresses = addressesQuery.data ?? [];
  const loading = meQuery.isLoading;
  const authError =
    meQuery.error instanceof ApiProblemError && meQuery.error.status !== 401
      ? meQuery.error.message
      : null;

  const profileMutation = useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.me, updated);
      setFeedback("Saved!");
      setError(null);
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Profile update failed.");
    },
  });

  const addAddressMutation = useMutation({
    mutationFn: authApi.createAddress,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.addresses });
      setAddrLine1("");
      setShowAddrForm(false);
      setError(null);
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Unable to add address.");
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: authApi.deleteAddress,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.addresses });
    },
    onError: (err) => {
      setError(err instanceof ApiProblemError ? err.message : "Unable to remove address.");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: ["auth"] });
      queryClient.removeQueries({ queryKey: ["admin"] });
      router.push("/login");
    },
  });

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setError(null);
    profileMutation.mutate({
      full_name: fullName,
      phone: phone.trim() || undefined,
    });
  };

  const handleAddAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    addAddressMutation.mutate({
      label: addrLabel,
      full_name: user.full_name,
      phone: phone || "9820011223",
      line1: addrLine1,
      city: addrCity,
      state: addrState,
      state_code: addrStateCode,
      pincode: addrPin,
      is_default: addresses.length === 0,
    });
  };

  return (
    <div className="flex-1 bg-[#FFF9EF] py-12 font-zuko-body text-[#292723] lg:py-[72px]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
        {loading ? (
          <div className="rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-10 text-center">
            <p className="font-zuko-body text-[16px] font-semibold text-[#615E57]">
              Loading account...
            </p>
          </div>
        ) : !user ? (
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 text-center sm:p-12">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#F4CE45] text-[#292723]">
              <User className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-zuko-display text-[28px] font-extrabold uppercase leading-[32px] text-[#292723]">
              Sign in to manage your account
            </h1>
            <p className="mt-3 font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
              {error ||
                authError ||
                "View your saved delivery addresses, profile details, and order history."}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center rounded-full bg-[#292723] px-7 py-3 font-zuko-display text-[13px] font-bold uppercase tracking-[0.8px] text-white transition-transform hover:scale-105"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#292723] bg-transparent px-7 py-3 font-zuko-display text-[13px] font-bold uppercase tracking-[0.8px] text-[#292723] transition-colors hover:bg-[#292723] hover:text-white"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* TOP USER HEADER CARD */}
            <section
              aria-label="Account Overview"
              className="flex flex-col justify-between gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 sm:flex-row sm:items-center"
            >
              <div className="flex flex-col gap-1">
                <span className="self-start rounded-full bg-[#292723] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-white">
                  {user.role}
                </span>
                <h1 className="pt-1 font-zuko-display text-[28px] font-extrabold leading-[32px] tracking-[-0.4px] text-[#292723] lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
                  {user.full_name}
                </h1>
                <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  {user.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-full bg-[#292723] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors hover:bg-[#B93457]"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Open Admin Console</span>
                  </Link>
                )}
                <button
                  type="button"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                  className="inline-flex items-center gap-2 rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45] disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Log Out</span>
                </button>
              </div>
            </section>

            {error && (
              <div
                role="alert"
                className="rounded-[24px] border border-[#B93457]/30 bg-[#F6DDE5] px-6 py-4 text-sm font-medium text-[#BA1A1A]"
              >
                {error}
              </div>
            )}

            {/* MIDDLE TWO-COLUMN GRID: PROFILE DETAILS + SAVED ADDRESSES */}
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* LEFT CARD: PROFILE DETAILS */}
              <section
                aria-label="Profile Details"
                className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 lg:col-span-5"
              >
                <h2 className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723]">
                  Profile Details
                </h2>

                <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="profile-name"
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
                    >
                      Full Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="min-h-[46px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="profile-phone"
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
                    >
                      10-Digit Phone
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      className="min-h-[46px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] tabular-nums focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                  </div>

                  <div className="flex items-center gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={profileMutation.isPending}
                      className="rounded-full bg-[#292723] px-8 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150 hover:bg-[#B93457] disabled:opacity-60"
                    >
                      {profileMutation.isPending ? "Saving..." : "Save Changes"}
                    </button>
                    {feedback && (
                      <span role="status" className="font-zuko-body text-[14px] text-[#292723]">
                        {feedback}
                      </span>
                    )}
                  </div>
                </form>
              </section>

              {/* RIGHT CARD: SAVED ADDRESSES */}
              <section
                aria-label="Saved Addresses"
                className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 lg:col-span-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723]">
                    Saved Addresses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#292723] px-6 py-2.5 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150 hover:bg-[#B93457]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Address</span>
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="flex flex-col gap-3 rounded-[24px] border border-[#CBC6BD]/60 bg-[#FFF9EF] p-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Label (Home / Office)"
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        className="min-h-[44px] w-full rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-4 py-1.5 font-zuko-body text-[14px] text-[#292723]"
                      />
                      <input
                        type="text"
                        required
                        maxLength={6}
                        pattern="^[1-9][0-9]{5}$"
                        placeholder="6-digit Pincode"
                        value={addrPin}
                        onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ""))}
                        className="min-h-[44px] w-full rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-4 py-1.5 font-zuko-body text-[14px] text-[#292723] tabular-nums"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Address Line 1"
                      value={addrLine1}
                      onChange={(e) => setAddrLine1(e.target.value)}
                      className="min-h-[44px] w-full rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-4 py-1.5 font-zuko-body text-[14px] text-[#292723]"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        className="min-h-[44px] w-full rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-4 py-1.5 font-zuko-body text-[14px] text-[#292723]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="State"
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="min-h-[44px] w-full rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-4 py-1.5 font-zuko-body text-[14px] text-[#292723]"
                      />
                      <input
                        type="text"
                        required
                        maxLength={2}
                        placeholder="State Code (27)"
                        value={addrStateCode}
                        onChange={(e) => setAddrStateCode(e.target.value)}
                        className="min-h-[44px] w-full rounded-full border border-[#CBC6BD] bg-[#FFFDF8] px-4 py-1.5 font-zuko-body text-[14px] text-[#292723]"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAddrForm(false)}
                        className="rounded-full bg-[#EDE5D8] px-4 py-2 font-zuko-display text-[12px] font-bold uppercase text-[#292723]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={addAddressMutation.isPending}
                        className="rounded-full bg-[#292723] px-5 py-2 font-zuko-display text-[12px] font-bold uppercase text-white disabled:opacity-60"
                      >
                        {addAddressMutation.isPending ? "Saving..." : "Save Address"}
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex flex-col gap-2">
                  {addresses.length === 0 ? (
                    <p className="font-zuko-body text-[14px] text-[#615E57]">
                      No saved addresses yet.
                    </p>
                  ) : (
                    addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="flex items-start justify-between gap-4 rounded-[24px] border border-[#CBC6BD]/40 bg-[#FFF9EF] p-4"
                      >
                        <div className="flex items-start gap-2">
                          <MapPin
                            className="mt-1 h-4 w-4 shrink-0 text-[#292723]"
                            aria-hidden="true"
                          />
                          <div className="flex flex-col gap-0.5">
                            <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                              {addr.label || "Saved Address"} · {addr.pincode}
                            </span>
                            <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                              {addr.line1}, {addr.city}, {addr.state}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={deleteAddressMutation.isPending}
                          onClick={() => deleteAddressMutation.mutate(addr.id)}
                          aria-label="Delete address"
                          className="text-[#B93457] transition-colors duration-150 hover:text-[#292723] disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* BOTTOM CARD: ORDER HISTORY */}
            <section
              aria-label="Order History"
              className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-zuko-display text-[24px] font-bold leading-[30px] tracking-[-0.2px] text-[#292723]">
                  Order History ({orders.length})
                </h2>
                <Link
                  href="/orders/track"
                  className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] underline underline-offset-4 transition-colors duration-150 hover:text-[#B93457]"
                >
                  Track by Order No
                </Link>
              </div>

              {orders.length === 0 ? (
                <p className="font-zuko-body text-[14px] text-[#615E57]">
                  No orders placed yet.{" "}
                  <Link href="/products" className="font-bold text-[#292723] underline">
                    Shop Drinks
                  </Link>
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {orders.map((order) => (
                    <Link
                      key={order.order_no}
                      href={`/orders/${order.order_no}`}
                      className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#CBC6BD]/40 bg-[#FFF9EF] p-6 transition-colors duration-150 hover:border-[#292723] sm:flex-row sm:items-center"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                          {order.order_no}
                        </span>
                        <span className="font-zuko-body text-[14px] leading-[20px] text-[#615E57] tabular-nums">
                          {new Date(order.placed_at).toLocaleDateString("en-IN")} ·{" "}
                          {order.item_count} item(s)
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="rounded-full bg-[#EDE5D8] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#292723]">
                          {order.status.replace(/_/g, " ")}
                        </span>
                        <span className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723] tabular-nums">
                          {formatINR(order.total_paise)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
