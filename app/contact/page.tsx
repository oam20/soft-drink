"use client";

import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { ApiProblemError, contactApi } from "@/lib/api-client";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: contactApi.submit,
    onSuccess: () => setSubmitted(true),
    onError: (reason) => setError(reason instanceof ApiProblemError ? reason.message : "Unable to send your enquiry."),
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    mutation.mutate({ name: String(form.get("name")), email: String(form.get("email")), phone: String(form.get("phone") || "") || undefined, topic: String(form.get("topic")), message: String(form.get("message")), website: String(form.get("website") || "") });
  };
  return (
    <ShowcaseShell>
      <div className="mx-auto max-w-[760px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8"><div className="rounded-[32px] border border-white/65 bg-white/70 p-6 backdrop-blur-2xl sm:p-10"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]/60">CONTACT</p><h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[#0E0E10]">How can we help?</h1>{submitted ? <div className="mt-8 rounded-2xl bg-emerald-50 p-5 text-sm text-emerald-900">Thanks — your enquiry has been received. Our team will respond soon.</div> : <form onSubmit={submit} className="mt-8 space-y-4">{error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</div>}<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" /><div className="grid gap-4 sm:grid-cols-2"><input name="name" required minLength={2} placeholder="Your name" className="min-h-[48px] rounded-xl border border-black/15 bg-white px-4 text-sm" /><input name="email" required type="email" placeholder="Email address" className="min-h-[48px] rounded-xl border border-black/15 bg-white px-4 text-sm" /></div><input name="phone" inputMode="numeric" pattern="^[6-9][0-9]{9}$" placeholder="Mobile number (optional)" className="min-h-[48px] w-full rounded-xl border border-black/15 bg-white px-4 text-sm" /><select name="topic" className="min-h-[48px] w-full rounded-xl border border-black/15 bg-white px-4 text-sm"><option value="general">General</option><option value="order_support">Order support</option><option value="partnerships">Partnerships</option><option value="press">Press</option><option value="careers">Careers</option></select><textarea name="message" required minLength={5} maxLength={2000} rows={6} placeholder="Tell us how we can help" className="w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-sm" /><button type="submit" disabled={mutation.isPending} className="min-h-[50px] w-full rounded-full bg-[#0E0E10] px-6 text-sm font-bold text-white disabled:opacity-50">{mutation.isPending ? "Sending..." : "Send enquiry"}</button></form>}</div></div>
    </ShowcaseShell>
  );
}
