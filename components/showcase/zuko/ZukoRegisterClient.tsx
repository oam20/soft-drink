"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { ApiProblemError, authApi, queryKeys } from "@/lib/api-client";
import {
  resolveSafeNextPath,
  useRedirectIfAuthenticated,
} from "@/lib/use-auth-guard";

export function ZukoRegisterClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isChecking } = useRedirectIfAuthenticated("/account");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      router.push(resolveSafeNextPath("/account"));
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError
          ? err.message
          : "Could not complete registration."
      );
    },
  });

  const loading = registerMutation.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    registerMutation.mutate({
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      password,
    });
  };

  if (isChecking) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#FFF9EF] px-5 py-12 font-zuko-body text-[#292723] lg:py-[72px]">
        <div className="w-full max-w-lg rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8 text-center">
          <p className="font-zuko-body text-[16px] font-semibold text-[#615E57]">
            Checking your session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-[#FFF9EF] px-5 py-12 font-zuko-body text-[#292723] lg:py-[72px]">
      <div className="flex w-full max-w-lg flex-col gap-6">
        <section
          aria-label="Create your ZUKO account"
          className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
        >
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider text-[#292723]">
              FEEL GOOD. SIP HAPPY.
            </span>
            <h1 className="pt-1 font-zuko-display text-[28px] font-extrabold leading-[32px] tracking-[-0.4px] text-[#292723] text-balance lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
              Create your account
            </h1>
            <p className="max-w-md font-zuko-body text-[16px] leading-[24px] text-[#615E57] text-pretty">
              Save your delivery addresses, track your orders, and reorder your favourite fiber
              drinks faster.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-[24px] border border-[#B93457]/30 bg-[#F6DDE5] px-4 py-3 text-sm font-medium text-[#BA1A1A]"
            >
              {errorMessage}
            </div>
          )}

          <form method="POST" onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* FULL NAME */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="signup-name"
                className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                name="full_name"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Maya Patel"
                className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
              />
            </div>

            {/* EMAIL ADDRESS */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="signup-email"
                className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
              >
                Email Address
              </label>
              <input
                id="signup-email"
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

            {/* 10-DIGIT MOBILE (INDIA, OPTIONAL) */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="signup-mobile"
                  className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
                >
                  10-Digit Mobile (India, Optional)
                </label>
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#615E57]">
                  +91
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="shrink-0 rounded-full bg-[#EDE5D8] px-4 py-3 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] tabular-nums">
                  +91
                </span>
                <input
                  id="signup-mobile"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  pattern="^[6-9][0-9]{9}$"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="9820044556"
                  className="min-h-[48px] flex-1 rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] tabular-nums placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                />
              </div>
            </div>

            {/* PASSWORD (MIN 10 CHARACTERS) */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor="signup-password"
                className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
              >
                Password (Min 10 characters)
              </label>
              <div className="relative flex items-center">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={10}
                  autoComplete="new-password"
                  aria-describedby="password-length-hint"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 10 characters"
                  className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] py-2 pl-6 pr-12 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#615E57] hover:text-[#292723]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p
                id="password-length-hint"
                className={`px-2 font-zuko-body text-[14px] leading-[20px] tabular-nums ${
                  password.length >= 10 ? "text-[#292723]" : "text-[#615E57]"
                }`}
              >
                {password.length >= 10
                  ? `${password.length} characters — ready`
                  : `${password.length} / 10 minimum characters`}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60"
            >
              <span>{loading ? "Creating Account..." : "Create Account"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          {/* CARD FOOTER LINKS */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CBC6BD]/40 pt-3">
            <Link
              href="/login"
              className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:text-[#B93457]"
            >
              Already have an account? Sign In
            </Link>
            <Link
              href="/products"
              className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57] transition-colors duration-150 hover:text-[#292723]"
            >
              Continue as Guest
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
