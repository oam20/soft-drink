import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoAccountClient } from "@/components/showcase/zuko/ZukoAccountClient";

export const metadata: Metadata = {
  title: {
    absolute: "Account — ZUKO",
  },
  description:
    "Manage your ZUKO profile, saved delivery addresses, and order history.",
  openGraph: {
    title: "Account — ZUKO",
    description: "Your ZUKO Account.",
    type: "website",
  },
};

export default function AccountPage() {
  return (
    <ShowcaseShell>
      <ZukoAccountClient />
    </ShowcaseShell>
  );
}
