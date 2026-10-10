"use client";

import { useState, FormEvent } from "react";
import { adminApi } from "@/lib/admin-api";
import { useAdminAuth, ApiError } from "@/lib/admin-auth-context";

export default function AdminSettingsPage() {
  const { username, applyToken } = useAdminAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!newUsername.trim() && !newPassword.trim()) {
      setError("Enter a new username or a new password to update.");
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setError("New password should be at least 6 characters.");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setError("New password and confirmation don't match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminApi.updateAccount({
        current_password: currentPassword,
        new_username: newUsername.trim() || undefined,
        new_password: newPassword || undefined,
      });
      applyToken(res.access_token);
      setSuccess("Credentials updated.");
      setCurrentPassword("");
      setNewUsername("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't update credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-6 md:px-10 py-10 max-w-lg">
      <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase">
        Signed in as {username}
      </p>
      <h1 className="font-display text-4xl mt-1">Account settings</h1>
      <p className="text-clay text-sm mt-2">
        Change your staff login ID and password. You'll need your current password to confirm.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">
            Current password
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
          />
        </div>

        <div className="border-t border-clay/15 pt-4">
          <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">
            New username <span className="text-clay/50 normal-case">(optional)</span>
          </label>
          <input
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder={username || ""}
            className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">
            New password <span className="text-clay/50 normal-case">(optional)</span>
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
          />
        </div>

        {newPassword && (
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-clay mb-1">
              Confirm new password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-clay/25 rounded-card px-3 py-2 bg-white focus:outline-none focus:border-saffron"
            />
          </div>
        )}

        {error && (
          <p className="text-chili text-sm bg-chili/10 border border-chili/30 rounded-card px-3 py-2">
            {error}
          </p>
        )}
        {success && (
          <p className="text-sage text-sm bg-sage/10 border border-sage/30 rounded-card px-3 py-2">
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="bg-saffron text-ink font-medium rounded-card px-5 py-2.5 hover:bg-saffron/90 disabled:opacity-50"
        >
          {submitting ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
