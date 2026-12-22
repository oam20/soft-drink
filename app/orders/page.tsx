import type { Metadata } from "next";
import { GuestOrderTrackClient } from "@/components/showcase/zuko/GuestOrderTrackClient";

export const metadata: Metadata = {
  title: {
    absolute: "Orders — ZUKO",
  },
  description: "Track and manage your ZUKO beverage orders.",
};

export default function OrdersIndexPage() {
  return <GuestOrderTrackClient />;
}
