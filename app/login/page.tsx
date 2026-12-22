import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoLoginClient } from "@/components/showcase/zuko/ZukoLoginClient";

export const metadata: Metadata = {
  title: {
    absolute: "Sign In — ZUKO",
  },
  description:
    "Sign in to your ZUKO account to access saved addresses and order history.",
};

export default function LoginPage() {
  return (
    <ShowcaseShell>
      <ZukoLoginClient />
    </ShowcaseShell>
  );
}
