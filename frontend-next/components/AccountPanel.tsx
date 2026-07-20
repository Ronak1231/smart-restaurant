"use client";

import { useState } from "react";
import { useCustomerAuth, ApiError } from "@/lib/customer-auth-context";

export default function AccountPanel() {
  const { customer, status, register, login, logout } = useCustomerAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // register fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");

  // login fields
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  if (status === "checking") {
    return <p className="text-clay text-sm">Checking your account…</p>;
  }

  if (status === "authed" && customer) {
    return (
      <div className="max-w-md border border-clay/20 rounded-card p-5">
        <p className="font-mono text-xs tracking-[0.15em] text-saffron uppercase">
          Signed in
        </p>
        <h2 className="font-display text-2xl mt-1">{customer.name}</h2>
        <div className="mt-3 space-y-1 text-sm text-clay">
          <p>{customer.phone}</p>
          {customer.email && <p>{customer.email}</p>}
          {customer.address && <p>{customer.address}</p>}
        </div>
        <button
          onClick={logout}
          className="mt-4 text-sm font-medium text-chili hover:underline"
        >
          Log out
        </button>
      </div>
    );
  }

  const submitRegister = async () => {
    setError(null);
    if (!name.trim() || !phone.trim() || !email.trim() || !password.trim()) {
      setError("Name, phone, email and password are required.");
      return;
    }
    if (password.length < 6) {
      setError("Password should be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await register({ name, phone, email, address, password });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create your account.");
    } finally {
      setSubmitting(false);
    }
  };

  const submitLogin = async () => {
    setError(null);
    if (!identifier.trim() || !loginPassword.trim()) {
      setError("Enter your phone/email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login({ identifier, password: loginPassword });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not log you in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md">
      <div className="flex border border-clay/30 rounded-card overflow-hidden text-sm mb-5">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`flex-1 py-2.5 font-medium capitalize transition-colors ${
              mode === m ? "bg-chili text-paper" : "bg-white/60 text-clay hover:text-ink"
            }`}
          >
            {m === "login" ? "Log in" : "Create account"}
          </button>
        ))}
      </div>

      {mode === "login" ? (
        <div className="space-y-2">
          <input
            placeholder="Phone or email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            type="password"
            placeholder="Password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          {error && <p className="text-chili text-xs">{error}</p>}
          <button
            onClick={submitLogin}
            disabled={submitting}
            className="w-full py-2.5 rounded-card bg-chili text-paper font-medium hover:bg-chili/90 disabled:opacity-50"
          >
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            placeholder="Phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            placeholder="Delivery address (optional)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            type="password"
            placeholder="Password (min. 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          {error && <p className="text-chili text-xs">{error}</p>}
          <button
            onClick={submitRegister}
            disabled={submitting}
            className="w-full py-2.5 rounded-card bg-chili text-paper font-medium hover:bg-chili/90 disabled:opacity-50"
          >
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </div>
      )}
    </div>
  );
}
