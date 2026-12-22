"use client";

import { FormEvent, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { ApiProblemError, contactApi } from "@/lib/api-client";

export function ZukoContactClient() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: contactApi.submit,
    onSuccess: () => {
      setError(null);
      setSubmitted(true);
    },
    onError: (reason) => {
      setError(
        reason instanceof ApiProblemError
          ? reason.message
          : "Unable to send your enquiry."
      );
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setSubmitted(false);
    mutation.mutate({
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      topic: String(form.get("topic") || "general"),
      message: String(form.get("message") || "").trim(),
      website: String(form.get("website") || ""),
    });
  };

  return (
    <div className="bg-[#FFF9EF] font-zuko-body text-[#292723]">
      <section className="bg-[#FFF9EF] py-[72px] lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-5 lg:grid-cols-12 lg:px-16">
          {/* Left Info */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <span className="self-start rounded-full bg-[#F4CE45] px-4 py-1 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]">
              CONTACT US
            </span>
            <h1 className="font-zuko-display text-[32px] font-extrabold uppercase leading-[36px] tracking-[-0.6px] text-[#292723] text-balance lg:text-[72px] lg:leading-[76px] lg:tracking-[-1.8px]">
              SAY HELLO TO ZUKO.
            </h1>
            <p className="font-zuko-body text-[18px] leading-[28px] text-[#615E57] text-pretty">
              Questions about our flavours, orders, or wholesale? Drop us a note and our team will
              get back to you.
            </p>

            <div className="flex flex-col gap-4 pt-2">
              <div className="flex flex-col gap-1 rounded-[32px] bg-[#EDE5D8] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Customer Support
                </span>
                <p className="font-zuko-display text-[16px] font-bold leading-[22px] text-[#292723]">
                  [Support email placeholder]
                </p>
              </div>
              <div className="flex flex-col gap-1 rounded-[32px] bg-[#EDE5D8] p-6">
                <span className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#615E57]">
                  Shipping &amp; Returns
                </span>
                <p className="font-zuko-body text-[16px] leading-[24px] text-[#615E57]">
                  [Placeholder: Delivery timelines, shipping fees, and return policy details.]
                </p>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            <form
              method="POST"
              onSubmit={handleSubmit}
              aria-label="Contact ZUKO"
              className="flex flex-col gap-6 rounded-[32px] bg-[#EDE5D8] p-8 lg:p-12"
            >
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="contact-name"
                    className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    className="min-h-[48px] w-full rounded-[24px] border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57]/75 focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="contact-email"
                    className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="you@domain.com"
                    className="min-h-[48px] w-full rounded-[24px] border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-2 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57]/75 focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="contact-topic"
                  className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                >
                  Topic
                </label>
                <div className="relative">
                  <select
                    id="contact-topic"
                    name="topic"
                    defaultValue="general"
                    className="min-h-[48px] w-full appearance-none rounded-[24px] border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-2 pr-10 font-zuko-body text-[16px] leading-[24px] text-[#292723] focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                  >
                    <option value="general">General Question</option>
                    <option value="order_support">Order &amp; Shipping</option>
                    <option value="partnerships">Stockists &amp; Wholesale</option>
                    <option value="press">Press &amp; Collaborations</option>
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#615E57]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="contact-message"
                  className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  minLength={5}
                  maxLength={2000}
                  placeholder="Tell us what's on your mind..."
                  className="w-full rounded-[24px] border border-[#CBC6BD] bg-[#FFF9EF] px-4 py-3 font-zuko-body text-[16px] leading-[24px] text-[#292723] placeholder:text-[#615E57]/75 focus:border-[#292723] focus:outline-none focus:ring-1 focus:ring-[#292723]"
                />
              </div>

              <button
                type="submit"
                disabled={mutation.isPending}
                className="w-full self-start rounded-full bg-[#292723] px-8 py-4 font-zuko-display text-[14px] font-bold uppercase leading-[18px] tracking-[0.6px] text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-60 sm:w-auto"
              >
                {mutation.isPending ? "Sending..." : "Send Message"}
              </button>

              {error && (
                <p
                  role="alert"
                  className="rounded-[24px] bg-[#F6DDE5] p-4 font-zuko-body text-[16px] leading-[24px] text-[#BA1A1A]"
                >
                  {error}
                </p>
              )}

              {submitted && (
                <p
                  role="status"
                  className="rounded-[24px] bg-[#F4CE45] p-4 font-zuko-body text-[16px] leading-[24px] text-[#292723]"
                >
                  Thanks for reaching out! We’ve received your note and will reply soon.
                </p>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
