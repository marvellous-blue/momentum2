"use client";

import { useState } from "react";
import { Check, Copy, Hash, Sparkles, User, Users } from "lucide-react";
import type { Workspace } from "@/lib/dashboard/types";
import { createWorkspace } from "@/lib/dashboard/firestore";
import { JoinWorkspaceForm } from "./JoinWorkspaceForm";

type Step = "choose" | "teamForm" | "join" | "success";

export function WorkspaceSetup({
  uid,
  myName,
  onCreated,
}: {
  uid: string;
  myName: string;
  onCreated: (ws: Workspace) => void;
}) {
  const [step, setStep] = useState<Step>("choose");
  const [teamName, setTeamName] = useState("");
  const [teamSize, setTeamSize] = useState<string>("");
  const [created, setCreated] = useState<Workspace | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handlePersonal() {
    setBusy(true);
    setError("");
    try {
      const ws = await createWorkspace({
        ownerId: uid,
        name: "Personal",
        type: "personal",
        ownerName: myName,
      });
      onCreated(ws);
    } catch {
      setError("Could not create workspace. Please try again.");
      setBusy(false);
    }
  }

  async function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault();
    const name = teamName.trim();
    if (!name) return;
    setBusy(true);
    setError("");
    try {
      const ws = await createWorkspace({
        ownerId: uid,
        name,
        type: "team",
        teamSize: teamSize ? Number(teamSize) : undefined,
        ownerName: myName,
      });
      setCreated(ws);
      setStep("success");
    } catch {
      setError("Could not create workspace. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyCode() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.workspaceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--cream)] px-4 py-10 text-[var(--ink)]">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-6 shadow-sm sm:p-8">
        {step === "choose" && (
          <>
            <h1 className="text-2xl font-semibold">
              What do you want to use Momentum for?
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              You can create the other type later — nothing is permanent.
            </p>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                disabled={busy}
                onClick={handlePersonal}
                className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--deep-blue)]/15 p-4 text-left transition hover:bg-[var(--deep-blue)]/5 disabled:opacity-50"
              >
                <User className="text-[var(--teal)]" size={22} />
                <span className="font-semibold">Just me</span>
                <span className="text-xs text-[var(--muted)]">
                  Personal tasks, private to you
                </span>
              </button>

              <button
                disabled={busy}
                onClick={() => setStep("teamForm")}
                className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--deep-blue)]/15 p-4 text-left transition hover:bg-[var(--deep-blue)]/5 disabled:opacity-50"
              >
                <Users className="text-[var(--teal)]" size={22} />
                <span className="font-semibold">My team</span>
                <span className="text-xs text-[var(--muted)]">
                  Shared with teammates via a code
                </span>
              </button>
            </div>

            <button
              disabled={busy}
              onClick={() => setStep("join")}
              className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-[var(--deep-blue)]/15 p-4 text-left transition hover:bg-[var(--deep-blue)]/5 disabled:opacity-50"
            >
              <Hash className="text-[var(--teal)]" size={20} />
              <div>
                <span className="block font-semibold">Join a workspace</span>
                <span className="text-xs text-[var(--muted)]">
                  I have a code from my team
                </span>
              </div>
            </button>

            {busy && (
              <p className="mt-4 text-center text-xs text-[var(--muted)]">
                Creating your workspace…
              </p>
            )}
          </>
        )}

        {step === "teamForm" && (
          <form onSubmit={handleCreateTeam}>
            <button
              type="button"
              onClick={() => setStep("choose")}
              className="text-xs text-[var(--muted)] hover:underline"
            >
              ← Back
            </button>
            <h1 className="mt-3 text-2xl font-semibold">
              What&apos;s your team called?
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              You can rename it later.
            </p>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Bright Design"
              required
              className="mt-5 w-full rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
            />

            <label className="mt-5 block text-sm font-medium">
              How many people are on your team?
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { label: "Small team", value: "5" },
                { label: "Growing", value: "15" },
                { label: "Large", value: "50" },
              ].map((chip) => (
                <button
                  type="button"
                  key={chip.label}
                  onClick={() => setTeamSize(chip.value)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${
                    teamSize === chip.value
                      ? "border-[var(--teal)] bg-[var(--teal)]/10 text-[var(--teal)]"
                      : "border-[var(--deep-blue)]/15 hover:bg-[var(--deep-blue)]/5"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
            <input
              type="number"
              min={1}
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value)}
              placeholder="Or type a number, e.g. 24"
              className="mt-3 w-full rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
            />

            <button
              type="submit"
              disabled={busy}
              className="mt-6 w-full rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Creating…" : "Create team workspace"}
            </button>
          </form>
        )}

        {step === "join" && (
          <JoinWorkspaceForm
            uid={uid}
            myName={myName}
            onJoined={onCreated}
            onBack={() => setStep("choose")}
          />
        )}

        {step === "success" && created && (
          <>
            <div className="flex items-center gap-2 text-[var(--teal)]">
              <Sparkles size={20} />
              <span className="text-sm font-semibold uppercase tracking-wider">
                Workspace created
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold">
              Share this code with your team
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Anyone with this code can join <b>{created.name}</b>.
            </p>

            <div className="mt-5 flex items-center gap-2 rounded-2xl border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-4 py-4">
              <span className="font-mono text-xl tracking-widest text-[var(--ink)]">
                {created.workspaceCode}
              </span>
              <button
                onClick={copyCode}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-[var(--deep-blue)]/15 bg-white px-3 py-2 text-xs hover:bg-[var(--deep-blue)]/5"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <button
              onClick={() => onCreated(created)}
              className="mt-6 w-full rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90"
            >
              Go to dashboard
            </button>
          </>
        )}
      </div>
    </div>
  );
}