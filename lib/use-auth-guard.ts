"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ApiProblemError, ApiUser, authApi, queryKeys } from "./api-client";

/** Validates an internal redirect target to avoid open redirects. */
export function resolveSafeNextPath(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const candidate = new URLSearchParams(window.location.search).get("next");
  if (candidate && candidate.startsWith("/") && !candidate.startsWith("//")) {
    return candidate;
  }
  return fallback;
}

/**
 * Redirects already-authenticated users away from guest-only pages (/login, /register)
 * so manual navigation back to auth routes sends them directly to their destination.
 */
export function useRedirectIfAuthenticated(defaultDest = "/account") {
  const router = useRouter();
  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    retry: false,
  });

  const user: ApiUser | null = meQuery.data ?? null;

  useEffect(() => {
    if (!user) return;
    const dest =
      user.role === "admin" ? "/admin" : resolveSafeNextPath(defaultDest);
    router.replace(dest);
  }, [user, defaultDest, router]);

  return {
    user,
    isChecking: meQuery.isLoading || Boolean(user),
  };
}

/**
 * Requires an authenticated session on protected routes (/account, /checkout, /orders*).
 * Unauthenticated manual navigation immediately redirects to /login?next=... without
 * exposing protected route UI.
 */
export function useRequireAuth(explicitNext?: string) {
  const router = useRouter();
  const pathname = usePathname();
  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    retry: false,
  });

  const user: ApiUser | null = meQuery.data ?? null;
  const isUnauthenticated = !meQuery.isLoading && !user;

  useEffect(() => {
    if (!isUnauthenticated) return;
    const nextTarget = explicitNext || pathname || "/account";
    router.replace(`/login?next=${encodeURIComponent(nextTarget)}`);
  }, [isUnauthenticated, explicitNext, pathname, router]);

  const nonAuthError =
    meQuery.error instanceof ApiProblemError && meQuery.error.status !== 401
      ? meQuery.error.message
      : null;

  return {
    user,
    meQuery,
    nonAuthError,
    isChecking: meQuery.isLoading || !user,
  };
}
