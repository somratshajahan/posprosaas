"use client";

import { useEffect, useState } from "react";
import { staffApi, subscriptionsApi } from "@/lib/api";

const EMPTY_FORM = { name: "", email: "", phone: "", password: "" };

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [entitlements, setEntitlements] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([staffApi.list(), subscriptionsApi.entitlements()])
      .then(([staffResult, entitlementResult]) => {
        if (!active) return;
        setStaff(staffResult.staff || []);
        setEntitlements(entitlementResult.entitlements);
      })
      .catch((requestError) => {
        if (active) setError(`Could not load staff or plan details: ${requestError.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const maxUsers = entitlements?.limits?.maxUsers === "unlimited"
    ? Infinity
    : Number(entitlements?.limits?.maxUsers ?? 1);
  const maxStaff = Number.isFinite(maxUsers) ? Math.max(0, maxUsers - 1) : Infinity;
  const canAddStaff = staff.length < maxStaff;

  const handleCreate = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const { staff: createdStaff } = await staffApi.create(form);
      setStaff((current) => [createdStaff, ...current]);
      setForm(EMPTY_FORM);
      setNotice("Staff account created.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (staffMember) => {
    if (!window.confirm(`Delete the staff account for ${staffMember.name}?`)) return;
    setError("");
    setNotice("");
    try {
      await staffApi.delete(staffMember._id);
      setStaff((current) => current.filter((item) => item._id !== staffMember._id));
      setNotice("Staff account deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center">
        <span className="loading loading-spinner loading-md text-[var(--primary)]" />
      </div>
    );
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <header>
        <h1 className="text-xl font-bold text-slate-900">Staff Management</h1>
        <p className="mt-1 text-sm text-slate-600">
          {Number.isFinite(maxUsers)
            ? `${staff.length + 1} of ${maxUsers} user accounts used (the business owner counts as one).`
            : `${staff.length + 1} user accounts used. Your plan has no user limit.`}
        </p>
      </header>

      {error && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
        </p>
      )}

      {canAddStaff ? (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
          <h2 className="text-base font-semibold text-slate-800 sm:col-span-2">Add staff account</h2>
          <label className="grid gap-1 text-sm text-slate-700">
            Name
            <input
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="input input-bordered input-sm w-full"
            />
          </label>
          <label className="grid gap-1 text-sm text-slate-700">
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="input input-bordered input-sm w-full"
            />
          </label>
          <label className="grid gap-1 text-sm text-slate-700">
            Phone
            <input
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              className="input input-bordered input-sm w-full"
            />
          </label>
          <label className="grid gap-1 text-sm text-slate-700">
            Temporary password
            <input
              required
              type="password"
              minLength={8}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="input input-bordered input-sm w-full"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-sm border-0 bg-[var(--primary)] text-white hover:opacity-90"
            >
              {saving ? "Creating..." : "Create staff account"}
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Your {entitlements?.planName || "Free"} plan has reached its user limit.{" "}
          <a href="./subscriptions" className="font-semibold underline">View plan options</a>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <h2 className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-800">Staff accounts</h2>
        {staff.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No staff accounts have been added.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Added</th>
                  <th><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {staff.map((member) => (
                  <tr key={member._id}>
                    <td className="font-medium">{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.role}</td>
                    <td>{member.createdAt ? new Date(member.createdAt).toLocaleDateString() : "—"}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(member)}
                        className="btn btn-ghost btn-xs text-rose-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
