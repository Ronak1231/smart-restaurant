"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";

const EVENT_TYPES = ["Birthday", "Wedding", "Engagement", "Corporate Event", "Other"];

export default function BanquetInquiryForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [guestCount, setGuestCount] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setStatus("sending");
    setError(null);
    try {
      await api.submitBanquetInquiry({
        name,
        phone,
        email,
        event_type: eventType,
        guest_count: Number(guestCount) || 0,
        preferred_date: preferredDate,
        branch_preference: "",
        message,
      });
      setStatus("sent");
      setName("");
      setPhone("");
      setEmail("");
      setGuestCount("");
      setPreferredDate("");
      setMessage("");
    } catch (e) {
      setStatus("error");
      setError((e as ApiError).message || "Could not submit your inquiry.");
    }
  }

  if (status === "sent") {
    return (
      <div className="border border-sage/40 bg-sage/10 rounded-card p-6 text-center">
        <p className="font-display text-xl">Inquiry received!</p>
        <p className="text-sm text-ink/70 mt-1">
          Our banquet team will reach out to confirm availability and pricing.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-4 text-sm underline underline-offset-2 text-clay"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Phone *</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
          />
        </div>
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
          <label className="block text-sm font-medium mb-1">Event Type</label>
          <select
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
          >
            {EVENT_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Expected Guests</label>
          <input
            type="number"
            min={0}
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Preferred Date</label>
          <input
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            placeholder="e.g. 15 Dec 2026"
            className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Tell us more</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          placeholder="Menu preferences, decor, seating layout, budget..."
          className="w-full rounded-card border border-clay/30 bg-white/60 px-3 py-2 text-sm focus:outline-none focus:border-sage"
        />
      </div>
      {error && <p className="text-sm text-chili">{error}</p>}
      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full sm:w-auto rounded-card bg-saffron text-ink font-semibold text-sm px-6 py-2.5 hover:bg-saffron/90 disabled:opacity-50 transition-colors"
      >
        {status === "sending" ? "Submitting…" : "Request Banquet Booking"}
      </button>
    </form>
  );
}
