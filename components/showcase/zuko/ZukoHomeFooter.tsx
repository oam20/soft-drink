"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export function ZukoHomeFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer id="footer" className="bg-[#292723] pb-8 pt-[72px] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:px-16">
        <div className="grid grid-cols-1 gap-8 border-b border-white/15 pb-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Newsletter */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <span className="font-zuko-display text-[28px] font-extrabold tracking-tighter text-white lg:text-[44px] lg:leading-[48px]">
              ZUKO
            </span>
            <p className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-widest text-[#F4CE45]">
              FEEL GOOD. SIP HAPPY.
            </p>
            <p className="max-w-sm font-zuko-body text-[14px] leading-[20px] text-white/80 text-balance">
              Sign up for flavour drops, ZUKO stories, and sunny inbox notes.
            </p>
            <form
              className="flex max-w-md flex-wrap items-center gap-2 sm:flex-nowrap"
              onSubmit={handleSubscribe}
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="Enter your email"
                className="w-full rounded-full border border-white/25 bg-white/10 px-6 py-2 font-zuko-body text-[14px] leading-[20px] text-white placeholder:text-white/60 focus:border-[#F4CE45] focus:outline-none focus:ring-1 focus:ring-[#F4CE45]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#F4CE45] px-6 py-2 font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-[#292723] transition-colors duration-150 hover:bg-white"
              >
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p className="font-zuko-body text-[13px] text-[#F4CE45]" role="status">
                Thanks for signing up — you are on the list for ZUKO updates.
              </p>
            )}
          </div>

          {/* Navigation */}
          <div className="flex flex-col gap-2 lg:col-span-2">
            <h3 className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white/60">
              Explore
            </h3>
            <ul className="flex flex-col gap-1 font-zuko-body text-[14px] leading-[20px] text-white">
              <li>
                <Link href="/" className="hover:text-[#F4CE45]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[#F4CE45]">
                  Our Drinks
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#F4CE45]">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/why-fiber" className="hover:text-[#F4CE45]">
                  Why Fiber
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F4CE45]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="flex flex-col gap-2 lg:col-span-3">
            <h3 className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white/60">
              Customer Support
            </h3>
            <ul className="flex flex-col gap-1 font-zuko-body text-[14px] leading-[20px] text-white">
              <li>
                <Link href="/why-fiber#faq" className="hover:text-[#F4CE45]">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/legal/shipping" className="hover:text-[#F4CE45]">
                  Shipping Information
                </Link>
              </li>
              <li>
                <Link href="/legal/refund" className="hover:text-[#F4CE45]">
                  Returns
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F4CE45]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Social */}
          <div className="flex flex-col gap-2 lg:col-span-2">
            <h3 className="font-zuko-display text-[12px] font-bold uppercase leading-[16px] tracking-[0.8px] text-white/60">
              Follow &amp; Legal
            </h3>
            <ul className="flex flex-col gap-1 font-zuko-body text-[14px] leading-[20px] text-white">
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#F4CE45]"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#F4CE45]"
                >
                  Facebook
                </a>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-[#F4CE45]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-[#F4CE45]">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 font-zuko-body text-[14px] leading-[20px] text-white/70 sm:flex-row">
          <p>© 2026 ZUKO. All rights reserved.</p>
          <p>FEEL GOOD. SIP HAPPY.</p>
        </div>
      </div>
    </footer>
  );
}
