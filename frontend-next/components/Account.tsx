"use client";

import { useState } from "react";
import { useCustomerAuth, ApiError } from "@/lib/customer-auth-context";
import { Tab } from "./Header";

export default function Account({ onLoggedIn }: { onLoggedIn?: (goTo: Tab) => void }) {
  const { customer, isLoggedIn, login, register, logout } = useCustomerAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // login fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // register fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [address, setAddress] = useState("");
  const [regPassword, setRegPassword] = useState("");

  if (isLoggedIn && customer) {
    return (
      <div className="max-w-md">
        <h2 className="font-display text-2xl mb-4">Your account</h2>
        <div className="border border-clay/20 rounded-card p-5 space-y-1.5">
          <p className="font-medium">{customer.name}</p>
          <p className="text-sm text-clay">{customer.email}</p>
          <p className="text-sm text-clay">{customer.phone}</p>
          {customer.address && <p className="text-sm text-clay">{customer.address}</p>}
        </div>
        <button
          onClick={logout}
          className="mt-4 px-4 py-2 rounded-card border border-clay/30 text-sm font-medium hover:bg-clay/10"
        >
          Log out
        </button>
      </div>
    );
  }

  const submitLogin = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      onLoggedIn?.("cart");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not log in.");
    } finally {
      setSubmitting(false);
    }
  };

  const submitRegister = async () => {
    setError(null);
    if (!name.trim() || !phone.trim() || !regEmail.trim() || !regPassword) {
      setError("Name, phone, email and password are required.");
      return;
    }
    if (regPassword.length < 6) {
      setError("Password should be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        phone: phone.trim(),
        email: regEmail.trim(),
        address: address.trim(),
        password: regPassword,
      });
      onLoggedIn?.("cart");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not create your account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md">
      <div className="flex border border-clay/30 rounded-card overflow-hidden text-sm mb-5 w-fit">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setError(null);
            }}
            className={`px-4 py-2 font-medium capitalize transition-colors ${
              mode === m ? "bg-chili text-paper" : "bg-white/60 text-clay hover:text-ink"
            }`}
          >
            {m === "login" ? "Log in" : "Register"}
          </button>
        ))}
      </div>

      {mode === "login" ? (
        <div className="space-y-2">
          <input
            placeholder="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
            placeholder="Email"
            type="email"
            value={regEmail}
            onChange={(e) => setRegEmail(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            placeholder="Address (for delivery orders)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-clay/30 rounded-card px-3 py-2 text-sm bg-white/60"
          />
          <input
            placeholder="Password"
            type="password"
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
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
