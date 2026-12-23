"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Mail,
  MessageSquare,
  Phone,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import {
  ApiContactMessage,
  ApiProblemError,
  ApiTopicRoute,
  adminApi,
  queryKeys,
} from "@/lib/api-client";

interface AdminMessagesTabProps {
  searchQuery: string;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
  onInvalidate: () => Promise<void>;
}

const STATUS_BADGE: Record<ApiContactMessage["status"], string> = {
  new: "bg-amber-100 text-amber-800",
  in_progress: "bg-indigo-100 text-indigo-800",
  closed: "bg-emerald-100 text-emerald-800",
};

const TOPIC_LABELS: Record<string, string> = {
  general: "General",
  order_support: "Order Support",
  partnerships: "Partnerships",
  press: "Press",
  careers: "Careers",
};

export function AdminMessagesTab({
  searchQuery,
  onNotice,
  onError,
  onInvalidate,
}: AdminMessagesTabProps) {
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [topicFilter, setTopicFilter] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showRouting, setShowRouting] = useState(false);
  const [routeEdits, setRouteEdits] = useState<
    Record<string, { recipient_email: string; is_active: boolean }>
  >({});

  const messagesQuery = useQuery({
    queryKey: queryKeys.adminContactMessages(
      statusFilter || undefined,
      topicFilter || undefined,
      searchQuery || undefined,
    ),
    queryFn: () =>
      adminApi.listContactMessages({
        status: statusFilter || undefined,
        topic: topicFilter || undefined,
        q: searchQuery || undefined,
      }),
  });

  const topicsQuery = useQuery({
    queryKey: queryKeys.adminTopicRoutes,
    queryFn: adminApi.listTopicRoutes,
  });

  useEffect(() => {
    const routes = topicsQuery.data;
    if (!routes) return;
    const next: Record<string, { recipient_email: string; is_active: boolean }> = {};
    for (const r of routes) {
      next[r.topic] = {
        recipient_email: r.recipient_email,
        is_active: r.is_active,
      };
    }
    setRouteEdits(next);
  }, [topicsQuery.data]);

  const statusMutation = useMutation({
    mutationFn: ({
      messageId,
      status,
    }: {
      messageId: string;
      status: ApiContactMessage["status"];
    }) => adminApi.updateContactMessageStatus(messageId, status),
    onSuccess: async (updated) => {
      onError(null);
      onNotice(`Marked inquiry from ${updated.name} as ${updated.status.replace(/_/g, " ")}.`);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not update status.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteContactMessage,
    onSuccess: async () => {
      onError(null);
      onNotice("Inquiry deleted.");
      setSelectedId(null);
      setConfirmDeleteId(null);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not delete inquiry.");
    },
  });

  const saveRouteMutation = useMutation({
    mutationFn: adminApi.upsertTopicRoute,
    onSuccess: async (saved) => {
      onError(null);
      onNotice(
        `Saved routing for "${TOPIC_LABELS[saved.topic] || saved.topic}" → ${saved.recipient_email}.`,
      );
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not save topic route.");
    },
  });

  const messages = messagesQuery.data ?? [];
  const selectedMessage = messages.find((m) => m.id === selectedId) ?? null;
  const routes: ApiTopicRoute[] = topicsQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* Header + Topic Routing Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Customer Inquiries &amp; Topic Routing ({messages.length})
          </h2>
          <p className="text-xs text-slate-500">
            Review /contact submissions, triage status, and configure email routing per topic.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowRouting((v) => !v)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50"
        >
          {showRouting ? <X className="h-4 w-4" /> : <Settings2 className="h-4 w-4" />}
          <span>{showRouting ? "Hide Topic Routing" : "Topic Email Routing"}</span>
        </button>
      </div>

      {/* Topic Routing Panel */}
      {showRouting && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Contact Topic Email Routing
              </h3>
              <p className="text-xs text-slate-500">
                Destination inbox notified whenever a visitor submits the /contact form.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowRouting(false)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>

          <div className="space-y-3">
            {routes.map((route) => {
              const draft = routeEdits[route.topic] ?? {
                recipient_email: route.recipient_email,
                is_active: route.is_active,
              };
              return (
                <div
                  key={route.topic}
                  className="grid items-end gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3.5 md:grid-cols-12"
                >
                  <div className="md:col-span-3">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Topic
                    </span>
                    <p className="mt-1 text-xs font-bold text-slate-900">
                      {TOPIC_LABELS[route.topic] || route.topic}
                    </p>
                  </div>
                  <div className="md:col-span-5">
                    <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Recipient Email *
                    </label>
                    <input
                      type="email"
                      value={draft.recipient_email}
                      onChange={(e) =>
                        setRouteEdits((prev) => ({
                          ...prev,
                          [route.topic]: {
                            ...draft,
                            recipient_email: e.target.value,
                          },
                        }))
                      }
                      className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs outline-none focus:border-slate-900"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="flex min-h-[38px] items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={draft.is_active}
                        onChange={(e) =>
                          setRouteEdits((prev) => ({
                            ...prev,
                            [route.topic]: {
                              ...draft,
                              is_active: e.target.checked,
                            },
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      <span>Route Active</span>
                    </label>
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      disabled={saveRouteMutation.isPending}
                      onClick={() =>
                        saveRouteMutation.mutate({
                          topic: route.topic,
                          recipient_email: draft.recipient_email,
                          is_active: draft.is_active,
                        })
                      }
                      className="min-h-[38px] w-full rounded-lg bg-slate-900 px-3 text-xs font-bold text-white hover:bg-black disabled:opacity-60"
                    >
                      Save Route
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: "", label: "All Statuses" },
            { value: "new", label: "New" },
            { value: "in_progress", label: "In Progress" },
            { value: "closed", label: "Closed" },
          ].map((st) => (
            <button
              key={st.value || "all"}
              type="button"
              onClick={() => setStatusFilter(st.value)}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                statusFilter === st.value
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter inquiries by topic"
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="min-h-[36px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold"
        >
          <option value="">All Topics</option>
          {Object.entries(TOPIC_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {/* Split View: Table + Detail Drawer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs lg:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Topic</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {messages.map((msg) => (
                  <tr
                    key={msg.id}
                    onClick={() => {
                      setSelectedId(msg.id);
                      setConfirmDeleteId(null);
                    }}
                    className={`cursor-pointer hover:bg-slate-50 ${
                      selectedId === msg.id ? "bg-emerald-50/50" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{msg.name}</p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {msg.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {TOPIC_LABELS[msg.topic] || msg.topic}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[msg.status]}`}
                      >
                        {msg.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-slate-500">
                      {new Date(msg.created_at).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
                {messages.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                      {messagesQuery.isLoading
                        ? "Loading inquiries..."
                        : "No inquiries match current filters."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Message Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5 lg:sticky lg:top-20 lg:self-start">
          {!selectedMessage ? (
            <div className="py-10 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-xs font-medium text-slate-500">
                Select an inquiry row to read the full message and update status.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                    {TOPIC_LABELS[selectedMessage.topic] || selectedMessage.topic}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900">
                    {selectedMessage.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Mail className="h-3 w-3" />
                      {selectedMessage.email}
                    </span>
                    {selectedMessage.phone && (
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Phone className="h-3 w-3" />
                        {selectedMessage.phone}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_BADGE[selectedMessage.status]}`}
                >
                  {selectedMessage.status.replace(/_/g, " ")}
                </span>
              </div>

              <div className="rounded-lg border border-slate-100 bg-slate-50 p-4 text-xs leading-relaxed text-slate-800 whitespace-pre-wrap">
                {selectedMessage.message}
              </div>

              <p className="text-[11px] text-slate-400">
                Submitted {new Date(selectedMessage.created_at).toLocaleString("en-IN")}
              </p>

              {/* Status Controls */}
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {(["new", "in_progress", "closed"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={
                      selectedMessage.status === st || statusMutation.isPending
                    }
                    onClick={() =>
                      statusMutation.mutate({
                        messageId: selectedMessage.id,
                        status: st,
                      })
                    }
                    className={`min-h-[36px] rounded-lg px-3 text-xs font-bold capitalize ${
                      selectedMessage.status === st
                        ? "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    } disabled:opacity-60`}
                  >
                    Mark {st.replace(/_/g, " ")}
                  </button>
                ))}

                {confirmDeleteId === selectedMessage.id ? (
                  <button
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate(selectedMessage.id)}
                    className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Confirm Delete</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedMessage.id)}
                    className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
