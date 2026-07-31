"use client";

import { useEffect, useState } from "react";
import { MapPin, Phone, Clock } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Branch } from "@/lib/types";

function directionsUrl(branch: Branch) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `Tandoor & Table ${branch.name} ${branch.address}`
  )}`;
}

export function BranchCard({ branch }: { branch: Branch }) {
  return (
    <div className="border border-clay/20 rounded-card bg-white/50 p-6 flex flex-col h-full">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-sage font-mono">
            {branch.area_label}
          </p>
          <h3 className="font-display text-2xl mt-1">
            {branch.name}
            {branch.is_main_branch && (
              <span className="ml-2 align-middle text-[10px] font-mono uppercase tracking-wide bg-saffron/20 text-clay px-2 py-0.5 rounded-full">
                Main Branch
              </span>
            )}
          </h3>
        </div>
      </div>

      <div className="mt-4 space-y-3 text-sm text-ink/80 flex-1">
        <p className="flex items-start gap-2">
          <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-clay" />
          <span>{branch.address}</span>
        </p>
        <p className="flex items-center gap-2">
          <Phone className="w-4 h-4 shrink-0 text-clay" />
          <span>
            {branch.phone_primary}
            {branch.phone_secondary && <> · {branch.phone_secondary}</>}
          </span>
        </p>
        <p className="flex items-center gap-2">
          <Clock className="w-4 h-4 shrink-0 text-clay" />
          <span>{branch.hours}</span>
        </p>
      </div>

      <a
        href={directionsUrl(branch)}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex items-center justify-center rounded-card border border-ink text-ink text-sm font-medium py-2 hover:bg-ink hover:text-paper transition-colors"
      >
        Get Directions
      </a>
    </div>
  );
}

export default function BranchesSection({ limit }: { limit?: number }) {
  const [branches, setBranches] = useState<Branch[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getBranches()
      .then(setBranches)
      .catch((e: ApiError) => setError(e.message || "Could not load branches."));
  }, []);

  if (error) {
    return <p className="text-clay text-sm text-center py-8">{error}</p>;
  }

  if (!branches) {
    return <p className="text-clay text-sm text-center py-8">Loading branches…</p>;
  }

  const visible = limit ? branches.slice(0, limit) : branches;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {visible.map((b) => (
        <BranchCard key={b.id} branch={b} />
      ))}
    </div>
  );
}
