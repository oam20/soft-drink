"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, MapPin, Plus, ShieldCheck, Trash2, User } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiProblemError, authApi, ordersApi, queryKeys } from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

export default function AccountPage() {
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
      setFeedback("Profile updated.");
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

  const handleDeleteAddress = (id: string) => {
    deleteAddressMutation.mutate(id);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <ShowcaseShell>
      <div className="mx-auto max-w-[1120px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        {loading ? (
          <div className="rounded-[32px] border border-white/65 bg-white/65 p-10 text-center backdrop-blur-2xl">
            <p className="text-sm font-semibold text-[#0E0E10]/70">Loading account...</p>
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-xl rounded-[32px] border border-white/65 bg-white/65 p-8 text-center shadow-sm backdrop-blur-2xl sm:p-12">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0E0E10] text-white">
              <User className="h-5 w-5" />
            </span>
            <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
              Sign in to manage your account
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#0E0E10]/75">
              {error ||
                authError ||
                "View your saved delivery addresses and profile details."}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/login"
                className="inline-flex min-h-[48px] items-center rounded-full bg-[#0E0E10] px-7 py-3 text-sm font-bold text-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-[48px] items-center rounded-full border border-[#0E0E10]/20 bg-white/80 px-7 py-3 text-sm font-bold text-[#0E0E10]"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl sm:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#0E0E10] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                    {user.role}
                  </span>
                </div>
                <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10]">
                  {user.full_name}
                </h1>
                <p className="text-sm text-[#0E0E10]/70">{user.email}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0E0E10] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Open Admin Console</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0E0E10]/20 bg-white/80 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0E0E10] hover:bg-white"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-300 bg-red-50/90 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}
            {feedback && (
              <div className="rounded-2xl border border-emerald-300 bg-emerald-50/90 px-4 py-3 text-sm text-emerald-900">
                {feedback}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Profile Form */}
              <form
                onSubmit={handleSaveProfile}
                className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl lg:col-span-5"
              >
                <h2 className="text-xl font-bold text-[#0E0E10]">Profile Details</h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <label
                      htmlFor="acct-name"
                      className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/70"
                    >
                      Full Name
                    </label>
                    <input
                      id="acct-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#0E0E10]/15 bg-white/85 px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="acct-phone"
                      className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/70"
                    >
                      10-Digit Phone
                    </label>
                    <input
                      id="acct-phone"
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#0E0E10]/15 bg-white/85 px-3.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#0E0E10] px-6 text-xs font-bold uppercase tracking-wider text-white"
                  >
                    Save Changes
                  </button>
                </div>
              </form>

              {/* Saved Addresses */}
              <div className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl lg:col-span-7">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#0E0E10]">Saved Addresses</h2>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0E0E10] px-4 text-xs font-bold uppercase tracking-wider text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Address</span>
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="mt-4 grid gap-3 rounded-2xl border border-[#0E0E10]/10 bg-white/80 p-4 sm:grid-cols-2"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Label (Home / Office)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#0E0E10]/15 px-3 text-sm"
                    />
                    <input
                      type="text"
                      required
                      maxLength={6}
                      pattern="^[1-9][0-9]{5}$"
                      placeholder="6-digit Pincode"
                      value={addrPin}
                      onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ""))}
                      className="min-h-[44px] rounded-xl border border-[#0E0E10]/15 px-3 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Address Line 1"
                      value={addrLine1}
                      onChange={(e) => setAddrLine1(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#0E0E10]/15 px-3 text-sm sm:col-span-2"
                    />
                    <input
                      type="text"
                      required
                      placeholder="City"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      className="min-h-[44px] rounded-xl border border-[#0E0E10]/15 px-3 text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="State"
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        className="min-h-[44px] flex-1 rounded-xl border border-[#0E0E10]/15 px-3 text-sm"
                      />
                      <input
                        type="text"
                        required
                        maxLength={2}
                        placeholder="27"
                        value={addrStateCode}
                        onChange={(e) => setAddrStateCode(e.target.value)}
                        className="min-h-[44px] w-16 rounded-xl border border-[#0E0E10]/15 px-2 text-center text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-full bg-[#0E0E10] px-5 text-xs font-bold uppercase tracking-wider text-white sm:col-span-2"
                    >
                      Save Address
                    </button>
                  </form>
                )}

                <div className="mt-4 space-y-3">
                  {addresses.length === 0 ? (
                    <p className="text-sm text-[#0E0E10]/65">No saved addresses yet.</p>
                  ) : (
                    addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="flex items-start justify-between gap-4 rounded-2xl border border-white/75 bg-white/80 p-4"
                      >
                        <div className="flex items-start gap-3">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0E0E10]/60" />
                          <div className="text-sm">
                            <p className="font-bold text-[#0E0E10]">
                              {addr.label || "Saved Address"} · {addr.pincode}
                            </p>
                            <p className="text-[#0E0E10]/75">
                              {addr.line1}, {addr.city}, {addr.state}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label="Delete address"
                          onClick={() => handleDeleteAddress(addr.id)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Order History */}
            <div className="rounded-[28px] border border-white/65 bg-white/65 p-6 backdrop-blur-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold text-[#0E0E10]">
                  Order History ({orders.length})
                </h2>
                <Link
                  href="/orders/track"
                  className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10] underline"
                >
                  Track by Order No
                </Link>
              </div>
              {orders.length === 0 ? (
                <p className="mt-3 text-sm text-[#0E0E10]/65">
                  No orders placed yet.{" "}
                  <Link href="/products" className="font-bold text-[#0E0E10] underline">
                    Shop Drinks
                  </Link>
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {orders.map((order) => (
                    <Link
                      key={order.order_no}
                      href={`/orders/${order.order_no}`}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/75 bg-white/80 p-4 transition-colors hover:bg-white"
                    >
                      <div>
                        <p className="font-mono text-sm font-bold text-[#0E0E10]">
                          {order.order_no}
                        </p>
                        <p className="mt-0.5 text-xs text-[#0E0E10]/65">
                          {new Date(order.placed_at).toLocaleDateString("en-IN")} ·{" "}
                          {order.item_count} item(s)
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-[#0E0E10]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0E0E10]">
                          {order.status.replace(/_/g, " ")}
                        </span>
                        <span className="text-sm font-extrabold text-[#0E0E10]">
                          {formatINR(order.total_paise)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ShowcaseShell>
  );
}
