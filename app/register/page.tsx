"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, UserPlus } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiProblemError, authApi, queryKeys } from "@/lib/api-client";
import { brand } from "@/config/brand";

export default function RegisterPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
      router.push("/account");
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Could not complete registration.",
      );
    },
  });

  const loading = registerMutation.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    registerMutation.mutate({
      full_name: fullName,
      email,
      phone: phone.trim() || undefined,
      password,
    });
  };

  return (
    <ShowcaseShell>
      <div className="mx-auto flex max-w-[540px] flex-col px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
        <div className="rounded-[32px] border border-white/65 bg-white/70 p-6 shadow-sm backdrop-blur-2xl sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <UserPlus className="h-3.5 w-3.5" />
            CREATE ACCOUNT
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10] sm:text-4xl">
            Join {brand.name}
          </h1>
          <p className="mt-2 text-sm text-[#0E0E10]/70">
            Save Indian delivery addresses, manage orders, or apply for a B2B trade account.
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-300 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-800"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 px-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
              >
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 px-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
              >
                10-Digit Mobile (India, Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                pattern="^[6-9][0-9]{9}$"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="9820011223"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 px-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
              >
                Password (Min 10 characters)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 px-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0E0E10] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-black disabled:opacity-60"
            >
              <span>{loading ? "Creating Account..." : "Create Account"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-7 border-t border-[#0E0E10]/10 pt-5 text-center text-sm text-[#0E0E10]/75">
            Already registered?{" "}
            <Link href="/login" className="font-bold text-[#0E0E10] underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
}
