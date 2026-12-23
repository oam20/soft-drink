import type { Metadata } from "next";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ZukoRegisterClient } from "@/components/showcase/zuko/ZukoRegisterClient";

export const metadata: Metadata = {
  title: {
    absolute: "Create Account — ZUKO",
  },
  description:
    "Create your ZUKO account to save delivery addresses, track orders, and reorder faster.",
};

export default function RegisterPage() {
  return (
    <ShowcaseShell>
      <ZukoRegisterClient />
    </ShowcaseShell>
  );
}
