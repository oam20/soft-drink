"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CreditCard, Mail, RefreshCw, Webhook } from "lucide-react";
import { ApiProblemError, adminApi, queryKeys } from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

interface AdminLogsTabProps {
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
  onInvalidate: () => Promise<void>;
}

type LogsSubTab = "payments" | "refunds" | "webhooks" | "emails";

export function AdminLogsTab({
  onNotice,
  onError,
  onInvalidate,
}: AdminLogsTabProps) {
  const [subTab, setSubTab] = useState<LogsSubTab>("payments");
  const [emailStatusFilter, setEmailStatusFilter] = useState<string>("");

  const paymentLogsQuery = useQuery({
    queryKey: queryKeys.adminPaymentLogs,
    queryFn: adminApi.listPaymentLogs,
  });

  const emailLogsQuery = useQuery({
    queryKey: queryKeys.adminEmailLogs(emailStatusFilter || undefined),
    queryFn: () => adminApi.listEmailLogs(emailStatusFilter || undefined),
  });

  const retryMutation = useMutation({
    mutationFn: adminApi.retryEmailLog,
    onSuccess: async (row) => {
      onError(null);
      onNotice(`Re-dispatched email #${row.id} (${row.status}) to ${row.to_email}.`);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not retry email.");
    },
  });

  const payments = paymentLogsQuery.data?.payments ?? [];
  const refunds = paymentLogsQuery.data?.refunds ?? [];
  const webhooks = paymentLogsQuery.data?.webhooks ?? [];
  const emails = emailLogsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Payments, Webhooks &amp; Email Delivery Logs
          </h2>
          <p className="text-xs text-slate-500">
            Inspect Razorpay payment attempts, issued refunds, webhook events, and outbound email logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "payments" as const, label: `Payments (${payments.length})`, icon: CreditCard },
            { id: "refunds" as const, label: `Refunds (${refunds.length})`, icon: CreditCard },
            { id: "webhooks" as const, label: `Webhooks (${webhooks.length})`, icon: Webhook },
            { id: "emails" as const, label: `Email Logs (${emails.length})`, icon: Mail },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
                  subTab === item.id
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {subTab === "payments" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Provider IDs</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">
                      {p.order_no}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      <div>{p.provider_order_id}</div>
                      {p.provider_payment_id && (
                        <div className="text-slate-400">{p.provider_payment_id}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 uppercase text-slate-700">
                      {p.method || p.provider}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                          p.status === "captured"
                            ? "bg-emerald-100 text-emerald-800"
                            : p.status === "failed"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                      {formatINR(p.amount_paise)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-slate-500">
                      {new Date(p.created_at).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      No payment attempts logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "refunds" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Refund Ref</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {refunds.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">
                      {r.order_no}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {r.provider_refund_id || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{r.reason || "—"}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 tabular-nums">
                      {formatINR(r.amount_paise)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-slate-500">
                      {new Date(r.created_at).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
                {refunds.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                      No refunds issued yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "webhooks" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Event ID</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Processed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {webhooks.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                      {w.event_id}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {w.event_type}
                    </td>
                    <td className="px-4 py-3 uppercase text-slate-600">{w.provider}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {w.processed_at
                        ? new Date(w.processed_at).toLocaleString("en-IN")
                        : "Pending"}
                    </td>
                  </tr>
                ))}
                {webhooks.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                      No Razorpay webhook events recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "emails" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {[
              { value: "", label: "All Emails" },
              { value: "sent", label: "Sent" },
              { value: "queued", label: "Queued" },
              { value: "failed", label: "Failed" },
            ].map((st) => (
              <button
                key={st.label}
                type="button"
                onClick={() => setEmailStatusFilter(st.value)}
                className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                  emailStatusFilter === st.value
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Recipient</th>
                    <th className="px-4 py-3">Template / Subject</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {emails.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                        {row.to_email}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{row.subject}</p>
                        <p className="font-mono text-[11px] text-slate-500">
                          {row.template}
                        </p>
                        {row.error && (
                          <p className="mt-0.5 text-[11px] text-rose-600">
                            {row.error}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            row.status === "sent"
                              ? "bg-emerald-100 text-emerald-800"
                              : row.status === "failed"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                        {new Date(row.created_at).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={retryMutation.isPending}
                          onClick={() => retryMutation.mutate(row.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Retry</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {emails.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                        No email logs recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
