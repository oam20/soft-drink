"use client";

import { usePathname } from "next/navigation";
import { ZukoAuthHeader } from "./zuko/ZukoAuthHeader";
import { ZukoCheckoutHeader } from "./zuko/ZukoCheckoutHeader";
import { ZukoHomeHeader } from "./zuko/ZukoHomeHeader";

export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === "/checkout") {
    return <ZukoCheckoutHeader />;
  }
  if (pathname === "/login") {
    return <ZukoAuthHeader badgeLabel="Secure Sign In" />;
  }
  if (pathname === "/register") {
    return <ZukoAuthHeader badgeLabel="Secure Sign Up" />;
  }
  return <ZukoHomeHeader />;
}
