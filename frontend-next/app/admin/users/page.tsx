"use client";

import { useEffect, useState, FormEvent } from "react";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth, ApiError } from "@/lib/admin-auth-context";
import { StaffUser } from "@/lib/types";

const emptyForm = { username: "", password: "", role: "staff" as "admin" | "staff" };

export default function UsersPage() {
  const { username: currentUsername } = useAdminAuth();
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = async () => {
    try {
      const data = await adminApi.listUsers();
      setUsers(data);
    } catch {
      setError("Couldn't load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.username.trim() || !form.password.trim()) {
      setError("Username and password are required.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password should be at least 6 characters.");
      return;
    }
    setCreating(true);
    try {
      await adminApi.createUser(form);
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't create that user.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (user: StaffUser) => {
    if (!confirm(`Remove login access for "${user.username}"? This can't be undone.`)) return;
    setBusyId(user.id);
    setError("");
    try {
      await adminApi.deleteUser(user.id);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that user.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="px-6 md:px-10 py-10 max-w-3xl">
      <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
        {users.length} account{users.length !== 1 ? "s" : ""}
      </p>
      <h1 className="font-display text-4xl mt-1">Staff &amp; admin access</h1>
      <p className="text-clay text-sm mt-2">
        Admins get full control (menu, dashboard, users, orders). Staff can only view and
        update live orders and their own login.
      </p>

      <form onSubmit={handleCreate} className="mt-8 border border-clay/20 rounded-card p-5 bg-white/40">
        <h2 className="font-display text-xl">Register new user</h2>
        <div className="grid sm:grid-cols-3 gap-3 mt-4">
          <input
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
            className="border border-clay/25 rounded-card px-3 py-2 bg-white text-sm focus:outline-none focus:border-saffron"
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="border border-clay/25 rounded-card px-3 py-2 bg-white text-sm focus:outline-none focus:border-saffron"
          />
          <select
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as "admin" | "staff" }))}
            className="border border-clay/25 rounded-card px-3 py-2 bg-white text-sm focus:outline-none focus:border-saffron"
          >
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {error && (
          <p className="text-chili text-sm bg-chili/10 border border-chili/30 rounded-card px-3 py-2 mt-3">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={creating}
          className="mt-4 px-5 py-2 text-sm font-medium bg-saffron text-ink rounded-card hover:bg-saffron/90 disabled:opacity-50"
        >
          {creating ? "Creating…" : "+ Add user"}
        </button>
      </form>

      <div className="mt-8 border border-clay/15 rounded-card overflow-hidden bg-white/40">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-clay/15 text-left">
              <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-clay/70">Username</th>
              <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-wide text-clay/70">Role</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-clay/60">Loading…</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-b border-clay/10 last:border-0">
                  <td className="px-4 py-3">
                    {u.username}
                    {u.username === currentUsername && (
                      <span className="ml-2 text-[10px] font-mono uppercase text-clay/50">you</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-mono uppercase px-2.5 py-1 rounded-full border ${
                        u.role === "admin"
                          ? "border-saffron/40 text-saffron bg-saffron/10"
                          : "border-clay/30 text-clay bg-clay/5"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      disabled={busyId === u.id || u.username === currentUsername}
                      onClick={() => handleDelete(u)}
                      className="text-xs font-medium text-chili hover:underline disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-clay/60 text-sm">
                  No users yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
