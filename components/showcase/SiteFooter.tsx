"use client";

import { usePathname } from "next/navigation";
import { ZukoAuthFooter } from "./zuko/ZukoAuthFooter";
import { ZukoCheckoutFooter } from "./zuko/ZukoCheckoutFooter";
import { ZukoHomeFooter } from "./zuko/ZukoHomeFooter";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/checkout") {
    return <ZukoCheckoutFooter />;
  }
  if (pathname === "/login" || pathname === "/register") {
    return <ZukoAuthFooter />;
  }
  return <ZukoHomeFooter />;
}
