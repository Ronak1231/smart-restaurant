"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth, ApiError } from "@/lib/admin-auth-context";

export default function AdminLoginPage() {
  const { login, status } = useAdminAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "authed") router.replace("/admin");
  }, [status, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink text-paper flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="font-mono text-xs tracking-[0.2em] text-saffron uppercase text-center">
          Back of house
        </p>
        <h1 className="font-display text-4xl mt-2 text-center">Tandoor &amp; Table</h1>
        <p className="text-paper/60 text-sm mt-2 text-center">
          Staff sign-in — kitchen &amp; management console.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-paper/50 mb-1.5">
              Username
            </label>
            <input
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full bg-paper/5 border border-paper/15 rounded-card px-4 py-2.5 text-paper placeholder:text-paper/30 focus:outline-none focus:border-saffron"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-paper/50 mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-paper/5 border border-paper/15 rounded-card px-4 py-2.5 text-paper placeholder:text-paper/30 focus:outline-none focus:border-saffron"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p className="text-chili text-sm bg-chili/10 border border-chili/30 rounded-card px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-saffron text-ink font-medium rounded-card py-2.5 hover:bg-saffron/90 transition-colors disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-center mt-8 text-xs text-paper/30 font-mono">
          Customer site → <a href="/" className="underline hover:text-paper/60">tandoor &amp; table</a>
        </p>
      </div>
    </div>
  );
}
