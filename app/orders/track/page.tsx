import type { Metadata } from "next";
import { GuestOrderTrackClient } from "@/components/showcase/zuko/GuestOrderTrackClient";

export const metadata: Metadata = {
  title: {
    absolute: "Track Order — ZUKO",
  },
  description: "Track your chilled ZUKO delivery status and GST invoice.",
};

export default function GuestOrderTrackPage() {
  return <GuestOrderTrackClient />;
}
