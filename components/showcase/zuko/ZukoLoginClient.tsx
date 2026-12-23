"use client";

import { FormEvent, KeyboardEvent, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { ApiProblemError, authApi, queryKeys } from "@/lib/api-client";
import {
  resolveSafeNextPath,
  useRedirectIfAuthenticated,
} from "@/lib/use-auth-guard";

type AuthMode = "password" | "otp" | "forgot";

export function ZukoLoginClient() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isChecking } = useRedirectIfAuthenticated("/account");

  const [mode, setMode] = useState<AuthMode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const passwordTabRef = useRef<HTMLButtonElement | null>(null);
  const otpTabRef = useRef<HTMLButtonElement | null>(null);

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      const fallback = user.role === "admin" ? "/admin" : "/account";
      router.push(user.role === "admin" ? "/admin" : resolveSafeNextPath(fallback));
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Unable to sign in right now."
      );
    },
  });

  const requestOtpMutation = useMutation({
    mutationFn: authApi.requestOtp,
    onSuccess: () => {
      setOtpSent(true);
      setStatusMessage(
        "If an account matches this email, a 6-digit login code has been issued."
      );
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Unable to send OTP."
      );
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me, user);
      void queryClient.invalidateQueries({ queryKey: queryKeys.cart });
      const fallback = user.role === "admin" ? "/admin" : "/account";
      router.push(user.role === "admin" ? "/admin" : resolveSafeNextPath(fallback));
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError ? err.message : "Invalid or expired OTP."
      );
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: () => {
      setStatusMessage(
        "If an account exists for this email, a password reset link has been sent."
      );
    },
    onError: (err) => {
      setErrorMessage(
        err instanceof ApiProblemError
          ? err.message
          : "Unable to request reset link."
      );
    },
  });

  const loading =
    loginMutation.isPending ||
    requestOtpMutation.isPending ||
    verifyOtpMutation.isPending ||
    forgotPasswordMutation.isPending;

  const switchTab = (next: "password" | "otp") => {
    setMode(next);
    setErrorMessage(null);
    setStatusMessage(null);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const next =
        e.key === "Home"
          ? "password"
          : e.key === "End"
            ? "otp"
            : mode === "otp"
              ? "password"
              : "otp";
      switchTab(next);
      if (next === "password") passwordTabRef.current?.focus();
      else otpTabRef.current?.focus();
    }
  };

  const handlePasswordSignIn = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    loginMutation.mutate({ email: email.trim(), password });
  };

  const handleSendOtp = () => {
    if (!email.trim()) {
      setErrorMessage("Enter your email address first.");
      return;
    }
    setErrorMessage(null);
    setStatusMessage(null);
    requestOtpMutation.mutate(email.trim());
  };

  const handleOtpSignIn = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!otpSent) {
      handleSendOtp();
      return;
    }
    verifyOtpMutation.mutate({ email: email.trim(), code: otpCode.trim() });
  };

  const handleForgotPassword = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    forgotPasswordMutation.mutate(email.trim());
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
          aria-label="Sign in to ZUKO"
          className="flex flex-col gap-6 rounded-[32px] border border-[#CBC6BD]/40 bg-[#FFFDF8] p-8"
        >
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-wider text-[#292723]">
              FEEL GOOD. SIP HAPPY.
            </span>
            <h1 className="pt-1 font-zuko-display text-[28px] font-extrabold leading-[32px] tracking-[-0.4px] text-[#292723] text-balance lg:text-[44px] lg:leading-[48px] lg:tracking-[-0.8px]">
              Sign in to ZUKO
            </h1>
            <p className="max-w-md font-zuko-body text-[16px] leading-[24px] text-[#615E57] text-pretty">
              Access your saved addresses, track your fiber sips, and manage orders.
            </p>
          </div>

          {/* 2-OPTION LOGIN METHOD SWITCHER */}
          <div
            role="tablist"
            aria-label="Sign-in method"
            className="grid grid-cols-2 gap-1 rounded-full border border-[#CBC6BD]/40 bg-[#FFF9EF] p-1"
          >
            <button
              ref={passwordTabRef}
              role="tab"
              id="tab-password"
              type="button"
              aria-selected={mode === "password" || mode === "forgot"}
              tabIndex={mode === "otp" ? -1 : 0}
              onClick={() => switchTab("password")}
              onKeyDown={handleTabKeyDown}
              className={
                mode === "password" || mode === "forgot"
                  ? "rounded-full bg-[#292723] px-4 py-2 text-center font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150"
                  : "rounded-full bg-transparent px-4 py-2 text-center font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]/40"
              }
            >
              Email &amp; Password
            </button>
            <button
              ref={otpTabRef}
              role="tab"
              id="tab-otp"
              type="button"
              aria-selected={mode === "otp"}
              tabIndex={mode === "otp" ? 0 : -1}
              onClick={() => switchTab("otp")}
              onKeyDown={handleTabKeyDown}
              className={
                mode === "otp"
                  ? "rounded-full bg-[#292723] px-4 py-2 text-center font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white transition-colors duration-150"
                  : "rounded-full bg-transparent px-4 py-2 text-center font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-[#F4CE45]/40"
              }
            >
              Email OTP
            </button>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-[24px] border border-[#B93457]/30 bg-[#F6DDE5] px-4 py-3 text-sm font-medium text-[#BA1A1A]"
            >
              {errorMessage}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="rounded-[24px] bg-[#F4CE45]/40 px-4 py-3 text-sm font-medium text-[#292723]"
            >
              {statusMessage}
            </div>
          )}

          {/* OPTION 1: EMAIL & PASSWORD */}
          {mode === "password" && (
            <div role="tabpanel" id="panel-password" aria-labelledby="tab-password">
              <form
                method="POST"
                onSubmit={handlePasswordSignIn}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="login-email"
                    className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
                  >
                    Email Address
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="min-h-[48px] w-full rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="login-password"
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setErrorMessage(null);
                        setStatusMessage(null);
                      }}
                      className="font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#B93457] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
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
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60"
                >
                  <span>{loading ? "Signing In..." : "Sign In"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          )}

          {/* OPTION 2: EMAIL OTP */}
          {mode === "otp" && (
            <div role="tabpanel" id="panel-otp" aria-labelledby="tab-otp">
              <form method="POST" onSubmit={handleOtpSignIn} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="otp-email"
                    className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
                  >
                    Email Address
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="otp-email"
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
                      className="min-h-[48px] flex-1 rounded-full border border-[#CBC6BD] bg-[#FFF9EF] px-6 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleSendOtp}
                      className="min-h-[48px] shrink-0 rounded-full bg-[#F4CE45] px-6 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-transform duration-150 hover:scale-105 disabled:opacity-60"
                    >
                      {otpSent ? "Resend Code" : "Send Code"}
                    </button>
                  </div>
                </div>

                {otpSent && (
                  <div className="flex flex-col gap-2 rounded-[24px] border border-[#CBC6BD]/40 bg-[#FFF9EF] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="otp-code"
                        className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                      >
                        6-Digit Verification Code
                      </label>
                      <span className="rounded-full bg-[#F4CE45] px-2.5 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[14px] tracking-[0.8px] text-[#292723]">
                        Code Sent
                      </span>
                    </div>

                    <p className="font-zuko-body text-[14px] leading-[20px] text-[#615E57]">
                      Enter the 6-digit code sent to {email || "your email"}
                    </p>

                    <input
                      id="otp-code"
                      name="code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="123456"
                      className="min-h-[48px] w-full rounded-[24px] border border-[#CBC6BD] bg-[#FFFDF8] px-4 text-center font-zuko-display text-[24px] font-bold tracking-[0.35em] text-[#292723] tabular-nums focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60"
                >
                  <span>
                    {loading
                      ? "Please wait..."
                      : otpSent
                        ? "Verify & Sign In"
                        : "Send 6-Digit Code"}
                  </span>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          )}

          {/* PASSWORD RESET */}
          {mode === "forgot" && (
            <form
              method="POST"
              onSubmit={handleForgotPassword}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="forgot-email"
                  className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]"
                >
                  Registered Email Address
                </label>
                <input
                  id="forgot-email"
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

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60"
              >
                {loading ? "Sending..." : "Request Password Reset"}
              </button>

              <button
                type="button"
                onClick={() => switchTab("password")}
                className="text-center font-zuko-display text-[12px] font-bold uppercase tracking-[0.8px] text-[#615E57] hover:text-[#292723]"
              >
                Back to Email &amp; Password
              </button>
            </form>
          )}

          {/* CARD FOOTER LINKS */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CBC6BD]/40 pt-3">
            <Link
              href="/register"
              className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:text-[#B93457]"
            >
              Create Account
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
