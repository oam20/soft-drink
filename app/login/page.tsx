"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, KeyRound, Lock, Mail } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiProblemError, authApi, queryKeys } from "@/lib/api-client";
import { brand } from "@/config/brand";

type AuthMode = "password" | "otp" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<AuthMode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
      router.push(user.role === "admin" ? "/admin" : "/account");
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Unable to sign in right now.",
      );
    },
  });

  const requestOtpMutation = useMutation({
    mutationFn: authApi.requestOtp,
    onSuccess: () => {
      setOtpSent(true);
      setStatusMessage(
        "If an account matches this email, a 6-digit login code has been issued.",
      );
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Unable to send OTP.",
      );
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
      router.push(user.role === "admin" ? "/admin" : "/account");
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Invalid or expired OTP.",
      );
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => {
      setStatusMessage(
        "If an account exists for this email, a password reset link has been sent.",
      );
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Unable to request reset link.",
      );
    },
  });

  const loading =
    loginMutation.isPending ||
    requestOtpMutation.isPending ||
    verifyOtpMutation.isPending ||
    forgotPasswordMutation.isPending;

  const handlePasswordLogin = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    loginMutation.mutate({ email, password });
  };

  const handleRequestOtp = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    requestOtpMutation.mutate(email);
  };

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    verifyOtpMutation.mutate({ email, code: otpCode });
  };

  const handleForgotPassword = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    forgotPasswordMutation.mutate(email);
  };

  return (
    <ShowcaseShell>
      <div className="mx-auto flex max-w-[540px] flex-col px-4 pb-20 pt-28 sm:px-6 sm:pt-32">
        <div className="rounded-[32px] border border-white/65 bg-white/70 p-6 shadow-sm backdrop-blur-2xl sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0E0E10]/15 bg-white/80 px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]">
            <Lock className="h-3.5 w-3.5" />
            {brand.name} ACCOUNT
          </span>

          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#0E0E10] sm:text-4xl">
            Sign in to {brand.name}
          </h1>
          <p className="mt-2 text-sm text-[#0E0E10]/70">
            Access your saved delivery addresses, order history, and account preferences.
          </p>

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl bg-[#0E0E10]/6 p-1.5">
            {(
              [
                { id: "password", label: "Password" },
                { id: "otp", label: "Email OTP" },
                { id: "forgot", label: "Reset" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setErrorMessage(null);
                  setStatusMessage(null);
                }}
                className={`min-h-[40px] rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                  mode === tab.id
                    ? "bg-[#0E0E10] text-white shadow-xs"
                    : "text-[#0E0E10]/70 hover:text-[#0E0E10]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-300 bg-red-50/90 px-4 py-3 text-sm font-medium text-red-800"
            >
              {errorMessage}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50/90 px-4 py-3 text-sm font-medium text-emerald-900"
            >
              {statusMessage}
            </div>
          )}

          {mode === "password" && (
            <form onSubmit={handlePasswordLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0E0E10]/45" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 pl-11 pr-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0E0E10]/45" />
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 10 characters"
                    className="min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 pl-11 pr-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0E0E10] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-black disabled:opacity-60"
              >
                <span>{loading ? "Signing In..." : "Sign In"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {mode === "otp" && (
            <form
              onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp}
              className="mt-6 space-y-4"
            >
              <div>
                <label
                  htmlFor="otp-email"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
                >
                  Email Address
                </label>
                <input
                  id="otp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 px-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
                />
              </div>

              {otpSent && (
                <div>
                  <label
                    htmlFor="otp-code"
                    className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
                  >
                    6-Digit OTP Code
                  </label>
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 px-4 text-center text-lg font-bold tracking-[0.35em] text-[#0E0E10] outline-none focus:border-[#0E0E10]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#0E0E10] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-black disabled:opacity-60"
              >
                <span>
                  {loading
                    ? "Please wait..."
                    : otpSent
                      ? "Verify & Sign In"
                      : "Send 6-Digit Code"}
                </span>
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/75"
                >
                  Registered Email Address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-[48px] w-full rounded-2xl border border-[#0E0E10]/15 bg-white/85 px-4 text-sm text-[#0E0E10] outline-none focus:border-[#0E0E10]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#0E0E10] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-black disabled:opacity-60"
              >
                {loading ? "Sending..." : "Request Password Reset"}
              </button>
            </form>
          )}

          <div className="mt-7 border-t border-[#0E0E10]/10 pt-5 text-center text-sm text-[#0E0E10]/75">
            New to {brand.name}?{" "}
            <Link href="/register" className="font-bold text-[#0E0E10] underline">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </ShowcaseShell>
  );
}
