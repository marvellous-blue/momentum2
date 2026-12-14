"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Hash,
  Link as LinkIcon,
  Loader2,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import type { Workspace } from "@/lib/dashboard/types";
import { createWorkspace, createInvite } from "@/lib/dashboard/firestore";
import { JoinWorkspaceForm } from "./JoinWorkspaceForm";

type Step = "choose" | "teamForm" | "join" | "success";

export function CreateWorkspaceModal({
  uid,
  currentName,
  onClose,
  onCreated,
}: {
  uid: string;
  currentName: string;
  onClose: () => void;
  onCreated: (ws: Workspace) => void;
}) {
  const [step, setStep] = useState<Step>("choose");
  const [teamName, setTeamName] = useState("");
  const [teamSize, setTeamSize] = useState<string>("");
  const [created, setCreated] = useState<Workspace | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [inviteLink, setInviteLink] = useState("");
  const [generating, setGenerating] = useState(false);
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
        ownerName: currentName,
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
        ownerName: currentName,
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

  async function generateLink() {
    if (!created) return;
    setGenerating(true);
    setError("");
    try {
      const invite = await createInvite({
        workspaceId: created.id,
        workspaceName: created.name,
        workspaceCode: created.workspaceCode,
        createdBy: uid,
        createdByName: currentName,
      });
      const base =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://momentum-1b4b0.web.app";
      setInviteLink(`${base}/invite/${invite.token}`);
    } catch {
      setError("Could not generate invite link.");
    } finally {
      setGenerating(false);
    }
  }

  async function copyLink() {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {}
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--ink)]/5"
        >
          <X size={18} />
        </button>

        {step === "choose" && (
          <>
            <h2 className="text-2xl font-semibold">New workspace</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Create your own, or join one with a code.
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
                  Personal tasks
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
                  Shared with a code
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
            <h2 className="mt-3 text-2xl font-semibold">
              What&apos;s your team called?
            </h2>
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
            myName={currentName}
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
            <h2 className="mt-2 text-2xl font-semibold">
              Share this with your team
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Anyone with this code or link can join <b>{created.name}</b>.
            </p>

            <div className="mt-5">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Share code
              </p>
              <div className="flex items-center gap-2 rounded-2xl border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-4 py-3">
                <span className="font-mono text-lg tracking-widest text-[var(--ink)]">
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
            </div>

            <div className="mt-4">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                Or an invite link
              </p>
              {!inviteLink ? (
                <button
                  onClick={generateLink}
                  disabled={generating}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-4 py-3 text-sm font-medium text-[var(--teal)] hover:bg-[var(--teal)]/10 disabled:opacity-50"
                >
                  {generating ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <LinkIcon size={14} />
                  )}
                  {generating ? "Generating…" : "Generate invite link"}
                </button>
              ) : (
                <button
                  onClick={copyLink}
                  className="flex w-full items-center justify-between gap-2 rounded-2xl border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-4 py-3 text-left text-sm hover:bg-[var(--teal)]/10"
                >
                  <span className="truncate font-mono text-[11px] text-[var(--deep-blue)]">
                    {inviteLink}
                  </span>
                  <span className="shrink-0 text-[var(--teal)]">
                    {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                  </span>
                </button>
              )}
              {inviteLink && (
                <p className="mt-1 text-[10px] text-[var(--muted)]">
                  Expires in 7 days. Anyone with this link can join.
                </p>
              )}
            </div>

            <button
              onClick={() => onCreated(created)}
              className="mt-6 w-full rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90"
            >
              Open workspace
            </button>
          </>
        )}
      </div>
    </div>
  );
}