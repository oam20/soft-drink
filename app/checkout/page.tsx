import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoCheckoutClient } from "@/components/showcase/zuko/ZukoCheckoutClient";

export const metadata: Metadata = {
  title: {
    absolute: "Checkout — ZUKO",
  },
  description: "Complete your order for chilled ZUKO delivery.",
  openGraph: {
    title: "Checkout — ZUKO",
    description: "Secure ZUKO Checkout.",
    type: "website",
  },
};

export default function CheckoutPage() {
  return (
    <ShowcaseShell>
      <ZukoCheckoutClient />
    </ShowcaseShell>
  );
}
