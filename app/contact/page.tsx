import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoContactClient } from "@/components/showcase/zuko/ZukoContactClient";

export const metadata: Metadata = {
  title: {
    absolute: "Contact — ZUKO",
  },
  description:
    "Questions about our flavours, orders, or wholesale? Drop us a note and our ZUKO team will get back to you.",
  openGraph: {
    title: "Contact — ZUKO",
    description: "Say hello to ZUKO customer support, wholesale, and press desk.",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <ShowcaseShell>
      <ZukoContactClient />
    </ShowcaseShell>
  );
}
