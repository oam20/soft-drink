"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  ApiAdminPincode,
  ApiProblemError,
  adminApi,
  queryKeys,
} from "@/lib/api-client";

interface AdminPincodesTabProps {
  searchQuery: string;
  onNotice: (msg: string | null) => void;
  onError: (msg: string | null) => void;
  onInvalidate: () => Promise<void>;
}

export function AdminPincodesTab({
  searchQuery,
  onNotice,
  onError,
  onInvalidate,
}: AdminPincodesTabProps) {
  const [svcFilter, setSvcFilter] = useState<string>("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPin, setEditingPin] = useState<string | null>(null);
  const [confirmDeletePin, setConfirmDeletePin] = useState<string | null>(null);

  // Create form state
  const [newPin, setNewPin] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newDistrict, setNewDistrict] = useState("");
  const [newState, setNewState] = useState("");
  const [newStateCode, setNewStateCode] = useState("27");
  const [newMinDays, setNewMinDays] = useState("2");
  const [newMaxDays, setNewMaxDays] = useState("4");
  const [newZone, setNewZone] = useState("");
  const [newServiceable, setNewServiceable] = useState(true);

  // Edit form state
  const [editCity, setEditCity] = useState("");
  const [editDistrict, setEditDistrict] = useState("");
  const [editState, setEditState] = useState("");
  const [editStateCode, setEditStateCode] = useState("27");
  const [editMinDays, setEditMinDays] = useState("2");
  const [editMaxDays, setEditMaxDays] = useState("4");
  const [editZone, setEditZone] = useState("");
  const [editServiceable, setEditServiceable] = useState(true);

  const pincodesQuery = useQuery({
    queryKey: queryKeys.adminPincodes(
      svcFilter || undefined,
      searchQuery || undefined,
    ),
    queryFn: () =>
      adminApi.listPincodes({
        is_serviceable: svcFilter || undefined,
        q: searchQuery || undefined,
      }),
  });

  const createMutation = useMutation({
    mutationFn: adminApi.createPincode,
    onSuccess: async (created) => {
      onError(null);
      onNotice(`Added PIN code ${created.pincode} (${created.city}).`);
      setShowCreateForm(false);
      setNewPin("");
      setNewCity("");
      setNewDistrict("");
      setNewState("");
      setNewStateCode("27");
      setNewMinDays("2");
      setNewMaxDays("4");
      setNewZone("");
      setNewServiceable(true);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not add PIN code.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      pincode,
      payload,
    }: {
      pincode: string;
      payload: Parameters<typeof adminApi.updatePincode>[1];
    }) => adminApi.updatePincode(pincode, payload),
    onSuccess: async (updated) => {
      onError(null);
      onNotice(
        `Updated PIN code ${updated.pincode} (${updated.is_serviceable ? "Serviceable" : "Paused"}).`,
      );
      setEditingPin(null);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not update PIN code.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminApi.deletePincode,
    onSuccess: async () => {
      onError(null);
      onNotice("PIN code removed from directory.");
      setConfirmDeletePin(null);
      await onInvalidate();
    },
    onError: (err) => {
      onError(err instanceof ApiProblemError ? err.message : "Could not delete PIN code.");
    },
  });

  const openEdit = (row: ApiAdminPincode) => {
    if (editingPin === row.pincode) {
      setEditingPin(null);
      return;
    }
    setShowCreateForm(false);
    setEditingPin(row.pincode);
    setEditCity(row.city);
    setEditDistrict(row.district || "");
    setEditState(row.state);
    setEditStateCode(row.state_code);
    setEditMinDays(row.delivery_days_min ? String(row.delivery_days_min) : "");
    setEditMaxDays(row.delivery_days_max ? String(row.delivery_days_max) : "");
    setEditZone(row.shipping_zone || "");
    setEditServiceable(row.is_serviceable);
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    onError(null);
    onNotice(null);
    createMutation.mutate({
      pincode: newPin.trim(),
      city: newCity.trim(),
      district: newDistrict.trim() || null,
      state: newState.trim(),
      state_code: newStateCode.trim(),
      is_serviceable: newServiceable,
      delivery_days_min: newMinDays ? Number(newMinDays) : null,
      delivery_days_max: newMaxDays ? Number(newMaxDays) : null,
      shipping_zone: newZone.trim() || null,
    });
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingPin) return;
    onError(null);
    onNotice(null);
    updateMutation.mutate({
      pincode: editingPin,
      payload: {
        city: editCity.trim(),
        district: editDistrict.trim() || null,
        state: editState.trim(),
        state_code: editStateCode.trim(),
        is_serviceable: editServiceable,
        delivery_days_min: editMinDays ? Number(editMinDays) : null,
        delivery_days_max: editMaxDays ? Number(editMaxDays) : null,
        shipping_zone: editZone.trim() || null,
      },
    });
  };

  const rows = pincodesQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* Header + Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Serviceable PIN Codes &amp; Delivery Windows ({rows.length})
          </h2>
          <p className="text-xs text-slate-500">
            Manage serviceable delivery areas, GST state codes, and transit day estimates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingPin(null);
            setShowCreateForm((v) => !v);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-black"
        >
          {showCreateForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showCreateForm ? "Close Form" : "Add Pincode"}</span>
        </button>
      </div>

      {/* Create Pincode Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900">
              Add New Serviceable PIN Code
            </h3>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              <span>Close</span>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                PIN Code (6 digits) *
              </label>
              <input
                type="text"
                required
                pattern="^[1-9][0-9]{5}$"
                placeholder="400001"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 font-mono text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="Mumbai"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                District
              </label>
              <input
                type="text"
                placeholder="Mumbai City"
                value={newDistrict}
                onChange={(e) => setNewDistrict(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                State * &amp; GST Code *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Maharashtra"
                  value={newState}
                  onChange={(e) => setNewState(e.target.value)}
                  className="min-h-[40px] flex-1 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
                />
                <input
                  type="text"
                  required
                  pattern="^[0-9]{2}$"
                  placeholder="27"
                  value={newStateCode}
                  onChange={(e) => setNewStateCode(e.target.value)}
                  className="min-h-[40px] w-16 rounded-lg border border-slate-200 px-2.5 font-mono text-xs outline-none focus:border-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Min Delivery Days
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={newMinDays}
                onChange={(e) => setNewMinDays(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Max Delivery Days
              </label>
              <input
                type="number"
                min={1}
                max={30}
                value={newMaxDays}
                onChange={(e) => setNewMaxDays(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Shipping Zone
              </label>
              <input
                type="text"
                placeholder="west-metro"
                value={newZone}
                onChange={(e) => setNewZone(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-slate-900"
              />
            </div>
            <div className="flex items-end">
              <label className="flex min-h-[40px] w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={newServiceable}
                  onChange={(e) => setNewServiceable(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span>Serviceable</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="min-h-[38px] rounded-lg bg-emerald-600 px-5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {createMutation.isPending ? "Adding..." : "Create Pincode"}
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex items-center gap-2">
        {[
          { value: "", label: "All PINs" },
          { value: "true", label: "Serviceable" },
          { value: "false", label: "Paused" },
        ].map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => setSvcFilter(opt.value)}
            className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${
              svcFilter === opt.value
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Edit Selected Pincode Panel */}
      {editingPin && (
        <form
          onSubmit={handleSaveEdit}
          className="space-y-4 rounded-xl border border-amber-200 bg-amber-50/40 p-5 shadow-2xs"
        >
          <div className="flex items-center justify-between border-b border-amber-200/70 pb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Edit PIN Code — {editingPin}
            </h3>
            <button
              type="button"
              onClick={() => setEditingPin(null)}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-600"
            >
              <X className="h-3 w-3" />
              <span>Close</span>
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                City *
              </label>
              <input
                type="text"
                required
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                District
              </label>
              <input
                type="text"
                value={editDistrict}
                onChange={(e) => setEditDistrict(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                State * &amp; GST Code *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={editState}
                  onChange={(e) => setEditState(e.target.value)}
                  className="min-h-[38px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  required
                  pattern="^[0-9]{2}$"
                  value={editStateCode}
                  onChange={(e) => setEditStateCode(e.target.value)}
                  className="min-h-[38px] w-16 rounded-lg border border-slate-200 bg-white px-2.5 font-mono text-xs"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Shipping Zone
              </label>
              <input
                type="text"
                value={editZone}
                onChange={(e) => setEditZone(e.target.value)}
                className="min-h-[38px] w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Min Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={editMinDays}
                  onChange={(e) => setEditMinDays(e.target.value)}
                  className="min-h-[38px] w-24 rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Max Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={editMaxDays}
                  onChange={(e) => setEditMaxDays(e.target.value)}
                  className="min-h-[38px] w-24 rounded-lg border border-slate-200 bg-white px-3 text-xs"
                />
              </div>
              <label className="flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={editServiceable}
                  onChange={(e) => setEditServiceable(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <span>Serviceable</span>
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingPin(null)}
                className="min-h-[38px] rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="min-h-[38px] rounded-lg bg-slate-900 px-5 text-xs font-bold text-white hover:bg-black disabled:opacity-60"
              >
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Pincode Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">PIN Code</th>
                <th className="px-4 py-3">City / District</th>
                <th className="px-4 py-3">State (GST)</th>
                <th className="px-4 py-3">Delivery Window</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.pincode} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {row.pincode}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{row.city}</p>
                    {row.district && (
                      <p className="text-[11px] text-slate-500">{row.district}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {row.state}{" "}
                    <span className="font-mono text-[11px] text-slate-400">
                      ({row.state_code})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700 tabular-nums">
                    {row.delivery_days_min && row.delivery_days_max
                      ? `${row.delivery_days_min}–${row.delivery_days_max} days`
                      : "Standard"}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                    {row.shipping_zone || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={updateMutation.isPending}
                      onClick={() =>
                        updateMutation.mutate({
                          pincode: row.pincode,
                          payload: { is_serviceable: !row.is_serviceable },
                        })
                      }
                      className={`inline-flex rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        row.is_serviceable
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-rose-100 text-rose-700 hover:bg-rose-200"
                      }`}
                    >
                      {row.is_serviceable ? "Serviceable" : "Paused"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>{editingPin === row.pincode ? "Close" : "Edit"}</span>
                      </button>
                      {confirmDeletePin === row.pincode ? (
                        <button
                          type="button"
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(row.pincode)}
                          className="inline-flex h-8 items-center rounded-md bg-rose-600 px-2.5 text-[11px] font-bold text-white hover:bg-rose-700"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Delete PIN ${row.pincode}`}
                          onClick={() => setConfirmDeletePin(row.pincode)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    {pincodesQuery.isLoading
                      ? "Loading PIN codes..."
                      : "No PIN codes matched current filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
