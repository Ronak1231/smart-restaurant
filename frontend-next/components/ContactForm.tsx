"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setStatus("sending");
    setError(null);
    try {
      await api.submitContact({ name, email, phone, message });
      setStatus("sent");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (e) {
      setStatus("error");
      setError((e as ApiError).message || "Could not send your message.");
    }
  }

  if (status === "sent") {
    return (
      <div className="border border-sage/40 bg-sage/10 rounded-card p-6 text-center">
        <p className="font-display text-xl">Thank you!</p>
        <p className="text-sm text-ink/70 mt-1">
          Your message has been received. We&apos;ll get back to you shortly.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-4 text-sm underline underline-offset-2 text-clay"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Name *</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Message *</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={4}
          className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
        />
      </div>
      {error && <p className="text-sm text-chili">{error}</p>}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full sm:w-auto rounded-card bg-saffron text-ink font-semibold text-sm px-6 py-2.5 hover:bg-saffron/90 disabled:opacity-50 transition-colors"
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
