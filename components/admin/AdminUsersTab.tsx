"use client";

import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  KeyRound,
  LogOut,
  MapPin,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  ApiAdminUser,
  ApiProblemError,
  adminApi,
  queryKeys,
} from "@/lib/api-client";
import { formatINR } from "@/config/showcase-data";

interface AdminUsersTabProps {
  currentUserId: string;
  searchQuery: string;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
  onInvalidate: () => Promise<void>;
}

const ROLE_BADGE_CLASS: Record<ApiAdminUser["role"], string> = {
  admin: "bg-emerald-100 text-emerald-800",
  ops_staff: "bg-indigo-100 text-indigo-800",
  consumer: "bg-slate-100 text-slate-700",
};

export function AdminUsersTab({
  currentUserId,
  searchQuery,
  onNotice,
  onError,
  onInvalidate,
}: AdminUsersTabProps) {
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [activeFilter, setActiveFilter] = useState<string>("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Create form state
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState<ApiAdminUser["role"]>("consumer");
  const [newPassword, setNewPassword] = useState("");
  const [newActive, setNewActive] = useState(true);
  const [newVerified, setNewVerified] = useState(true);

  // Edit drawer state
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editRole, setEditRole] = useState<ApiAdminUser["role"]>("consumer");
  const [editActive, setEditActive] = useState(true);
  const [editVerified, setEditVerified] = useState(true);
  const [editPassword, setEditPassword] = useState("");

  const usersQuery = useQuery({
    queryKey: queryKeys.adminUsers(
      roleFilter || undefined,
      activeFilter || undefined,
      searchQuery || undefined,
    ),
    queryFn: () =>
      adminApi.listUsers({
        role: roleFilter || undefined,
        is_active: activeFilter || undefined,
        q: searchQuery || undefined,
      }),
  });

  const userDetailQuery = useQuery({
    queryKey: queryKeys.adminUserDetail(selectedUserId || ""),
    queryFn: () => adminApi.getUser(selectedUserId!),
    enabled: Boolean(selectedUserId),
  });

  useEffect(() => {
    const detail = userDetailQuery.data;
    if (!detail) return;
    setEditName(detail.full_name);
    setEditPhone(detail.phone || "");
    setEditRole(detail.role);
    setEditActive(detail.is_active);
    setEditVerified(detail.email_verified);
    setEditPassword("");
    setConfirmDeleteId(null);
  }, [userDetailQuery.data]);

  const createMutation = useMutation({
    mutationFn: adminApi.createUser,
    onSuccess: async (created) => {
      onError(null);
      onNotice(`User ${created.email} (${created.role}) created.`);
      setShowCreateForm(false);
      setNewEmail("");
      setNewName("");
      setNewPhone("");
      setNewRole("consumer");
      setNewPassword("");
      setNewActive(true);
      setNewVerified(true);
      setSelectedUserId(created.id);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not create user.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: Parameters<typeof adminApi.updateUser>[1];
    }) => adminApi.updateUser(userId, payload),
    onSuccess: async (updated) => {
      onError(null);
      onNotice(`Updated account for ${updated.email}.`);
      setEditPassword("");
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not update user.");
    },
  });

  const revokeMutation = useMutation({
    mutationFn: adminApi.revokeUserSessions,
    onSuccess: async (res) => {
      onError(null);
      onNotice(`Revoked ${res.revoked_count} active session(s).`);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not revoke sessions.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deleteUser,
    onSuccess: async () => {
      onError(null);
      onNotice("User account deleted permanently.");
      setSelectedUserId(null);
      setConfirmDeleteId(null);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not delete user.");
    },
  });

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    onError(null);
    onNotice(null);
    createMutation.mutate({
      email: newEmail.trim(),
      password: newPassword,
      full_name: newName.trim(),
      phone: newPhone.trim() || null,
      role: newRole,
      is_active: newActive,
      email_verified: newVerified,
    });
  };

  const handleSaveUser = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    onError(null);
    onNotice(null);
    updateMutation.mutate({
      userId: selectedUserId,
      payload: {
        full_name: editName.trim(),
        phone: editPhone.trim() || null,
        role: editRole,
        is_active: editActive,
        email_verified: editVerified,
        ...(editPassword.trim() ? { password: editPassword.trim() } : {}),
      },
    });
  };

  const users = usersQuery.data?.data ?? [];
  const totalUsers = usersQuery.data?.meta.total ?? users.length;
  const detail = userDetailQuery.data;

  return (
    <div className="space-y-6">
      {/* Header + Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Users &amp; Access Control ({totalUsers})
          </h2>
          <p className="text-xs text-slate-500">
            Manage consumer accounts, ops staff, admins, active sessions, and saved addresses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-black"
        >
          <UserPlus className="h-4 w-4" />
          <span>{showCreateForm ? "Close Form" : "New User"}</span>
        </button>
      </div>

      {/* Create User Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Create New Account</h3>
            <span className="text-[11px] text-slate-400">
              Audit logged immediately upon creation
            </span>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <input
              type="email"
              required
              placeholder="Email address"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
            />
            <input
              type="text"
              required
              minLength={2}
              placeholder="Full Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
            />
            <input
              type="tel"
              pattern="^[6-9][0-9]{9}$"
              placeholder="Phone (10 digits, optional)"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
            />
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as ApiAdminUser["role"])}
              className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-slate-900"
            >
              <option value="consumer">Consumer</option>
              <option value="ops_staff">Operations Staff</option>
              <option value="admin">Administrator</option>
            </select>
            <input
              type="password"
              required
              minLength={8}
              placeholder="Initial Password (min 8 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="min-h-[42px] rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
            />
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={newActive}
                onChange={(e) => setNewActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Active account</span>
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={newVerified}
                onChange={(e) => setNewVerified(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Email verified</span>
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="min-h-[40px] rounded-lg bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {createMutation.isPending ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      )}

      {/* Role & Status Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: "", label: "All Roles" },
            { value: "consumer", label: "Consumers" },
            { value: "ops_staff", label: "Ops Staff" },
            { value: "admin", label: "Admins" },
          ].map((opt) => (
            <button
              key={opt.value || "all"}
              type="button"
              onClick={() => setRoleFilter(opt.value)}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                roleFilter === opt.value
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {[
            { value: "", label: "Any Status" },
            { value: "true", label: "Active" },
            { value: "false", label: "Suspended" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setActiveFilter(opt.value)}
              className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
                activeFilter === opt.value
                  ? "border-emerald-700 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split View: Users Table + Selected Detail Drawer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs lg:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3 text-right">Sessions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u.id === currentUserId;
                  return (
                    <tr
                      key={u.id}
                      onClick={() => setSelectedUserId(u.id)}
                      className={`cursor-pointer hover:bg-slate-50 ${
                        selectedUserId === u.id ? "bg-emerald-50/50" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          <span>{u.full_name}</span>
                          {isSelf && (
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-700">
                              You
                            </span>
                          )}
                          {u.email_verified && (
                            <CheckCircle2
                              aria-label="Verified email"
                              className="h-3.5 w-3.5 text-emerald-600"
                            />
                          )}
                        </div>
                        <p className="font-mono text-[11px] text-slate-500">
                          {u.email}
                          {u.phone ? ` · ${u.phone}` : ""}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${ROLE_BADGE_CLASS[u.role]}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            u.is_active
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-700"
                          }`}
                        >
                          {u.is_active ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900 tabular-nums">
                          {u.orders_count}
                        </p>
                        {u.total_spent_paise > 0 && (
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {formatINR(u.total_spent_paise)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-700 tabular-nums">
                        {u.active_sessions_count}
                      </td>
                    </tr>
                  );
                })}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                      {usersQuery.isLoading
                        ? "Loading users..."
                        : "No matching accounts found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Detail & Edit Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5 lg:sticky lg:top-20 lg:self-start">
          {!selectedUserId ? (
            <div className="py-10 text-center">
              <Users className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-xs font-medium text-slate-500">
                Select a user row to edit role, status, reset password, revoke sessions, or inspect orders.
              </p>
            </div>
          ) : userDetailQuery.isLoading || !detail ? (
            <p className="py-10 text-center text-xs text-slate-500">
              Loading account details...
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {detail.full_name}
                  </h3>
                  <p className="font-mono text-[11px] text-slate-500">
                    {detail.email}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Joined {new Date(detail.created_at).toLocaleDateString("en-IN")} ·{" "}
                    {detail.active_sessions_count} active session(s)
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${ROLE_BADGE_CLASS[detail.role]}`}
                >
                  {detail.role}
                </span>
              </div>

              <form onSubmit={handleSaveUser} className="space-y-3">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Phone
                    </label>
                    <input
                      type="tel"
                      pattern="^[6-9][0-9]{9}$"
                      placeholder="10-digit mobile"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Role
                    </label>
                    <select
                      value={editRole}
                      disabled={detail.id === currentUserId}
                      onChange={(e) => setEditRole(e.target.value as ApiAdminUser["role"])}
                      className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-slate-900 disabled:bg-slate-100"
                    >
                      <option value="consumer">Consumer</option>
                      <option value="ops_staff">Operations Staff</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Reset Password (optional)
                    </label>
                    <div className="relative mt-1">
                      <KeyRound className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        minLength={8}
                        placeholder="Leave blank to keep"
                        value={editPassword}
                        onChange={(e) => setEditPassword(e.target.value)}
                        className="min-h-[38px] w-full rounded-lg border border-slate-200 pl-8 pr-3 text-xs outline-none focus:border-slate-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={editActive}
                      disabled={detail.id === currentUserId}
                      onChange={(e) => setEditActive(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span>Account active</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={editVerified}
                      onChange={(e) => setEditVerified(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <span>Email verified</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={updateMutation.isPending}
                  className="min-h-[38px] w-full rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-black disabled:opacity-60"
                >
                  {updateMutation.isPending ? "Saving..." : "Save User Changes"}
                </button>
              </form>

              {/* Session & Danger Actions */}
              <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  disabled={revokeMutation.isPending}
                  onClick={() => revokeMutation.mutate(detail.id)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Revoke Sessions</span>
                </button>

                {detail.id !== currentUserId && detail.orders_count === 0 && (
                  confirmDeleteId === detail.id ? (
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(detail.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Confirm Delete</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(detail.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete User</span>
                    </button>
                  )
                )}
              </div>

              {/* Saved Addresses */}
              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Saved Addresses ({detail.addresses.length})</span>
                </p>
                {detail.addresses.length === 0 ? (
                  <p className="text-xs text-slate-400">No saved delivery addresses.</p>
                ) : (
                  <div className="space-y-2">
                    {detail.addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600"
                      >
                        <p className="font-semibold text-slate-900">
                          {addr.full_name} · {addr.phone}
                          {addr.is_default ? " (Default)" : ""}
                        </p>
                        <p>
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city},{" "}
                          {addr.state} — {addr.pincode}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Orders */}
              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Recent Orders ({detail.orders_count})
                </p>
                {detail.recent_orders.length === 0 ? (
                  <p className="text-xs text-slate-400">No orders placed yet.</p>
                ) : (
                  <div className="space-y-1.5 text-xs">
                    {detail.recent_orders.map((ord) => (
                      <div
                        key={ord.order_no}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                      >
                        <div>
                          <span className="font-mono font-bold text-slate-900">
                            {ord.order_no}
                          </span>
                          <span className="ml-2 text-[11px] uppercase text-slate-500">
                            {ord.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900 tabular-nums">
                          {formatINR(ord.total_paise)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
