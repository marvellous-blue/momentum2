"use client";

import { useState } from "react";
import { ArrowRight, Copy, X } from "lucide-react";
import type { Workspace } from "@/lib/dashboard/types";
import { findWorkspaceByCode, joinWorkspace } from "@/lib/dashboard/firestore";

export function JoinWorkspaceForm({
  uid,
  onJoined,
  onBack,
}: {
  uid: string;
  onJoined: (ws: Workspace) => void;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const [found, setFound] = useState<Workspace | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setFound(null);

    const trimmed = code.trim();
    if (!trimmed) {
      setError("Enter a workspace code.");
      return;
    }

    setBusy(true);
    try {
      const ws = await findWorkspaceByCode(trimmed);
      if (!ws) {
        setError("No workspace found with that code. Check the code and try again.");
        return;
      }
      setFound(ws);
    } catch {
      setError("Could not search for the workspace. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleJoin() {
    if (!found) return;
    setBusy(true);
    setError("");
    try {
      await joinWorkspace(uid, found.id);
      onJoined(found);
    } catch {
      setError("Could not join the workspace. Try again.");
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="text-xs text-[var(--muted)] hover:underline"
      >
        ← Back
      </button>

      <h1 className="mt-3 text-2xl font-semibold">Join a workspace</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Enter the code someone shared with you. Ask them to copy it from their
        sidebar.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {!found ? (
        <form onSubmit={handleLookup} className="mt-5">
          <label className="mb-2 block text-sm font-medium">
            Workspace code
          </label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="BRIGHT-4X9K"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 font-mono text-sm tracking-widest outline-none focus:border-[var(--teal)]"
          />
          <button
            type="submit"
            disabled={busy}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Searching…" : "Find workspace"}
            <ArrowRight size={16} />
          </button>
        </form>
      ) : (
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--teal)]">
            Workspace found
          </p>
          <div className="mt-2 rounded-2xl border border-[var(--deep-blue)]/10 p-4">
            <h2 className="text-lg font-semibold">{found.name}</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {found.type === "team" ? "Team workspace" : "Personal workspace"}
              {typeof found.teamSize === "number" && found.teamSize > 0
                ? ` · ${found.teamSize} people`
                : ""}
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-3 py-2 text-xs">
              <span className="font-mono tracking-widest text-[var(--ink)]">
                {found.workspaceCode}
              </span>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => {
                setFound(null);
                setCode("");
              }}
              disabled={busy}
              className="flex-1 rounded-xl border border-[var(--deep-blue)]/15 px-4 py-3 text-sm hover:bg-[var(--deep-blue)]/5 disabled:opacity-50"
            >
              Try different code
            </button>
            <button
              onClick={handleJoin}
              disabled={busy}
              className="flex-1 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Joining…" : "Join this workspace"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
