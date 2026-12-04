"use client";

import { useState, useEffect } from "react";
import {
  X,
  Users,
  Crown,
  User,
  Trash2,
  Save,
  AlertTriangle,
  Copy,
  Check,
  Link as LinkIcon,
  Loader2,
} from "lucide-react";
import type { WorkspaceMember } from "@/lib/dashboard/types";
import { createInvite } from "@/lib/dashboard/firestore";

export function ManageTeamModal({
  open,
  onClose,
  members,
  workspaceName,
  workspaceCode,
  workspaceId,
  currentUid,
  currentName,
  isOwner,
  onRename,
  onRemoveMember,
}: {
  open: boolean;
  onClose: () => void;
  members: WorkspaceMember[];
  workspaceName: string;
  workspaceCode: string;
  workspaceId: string;
  currentUid: string;
  currentName: string;
  isOwner: boolean;
  onRename: (newName: string) => Promise<void>;
  onRemoveMember: (uid: string) => Promise<void>;
}) {
  const [name, setName] = useState(workspaceName);
  const [savingName, setSavingName] = useState(false);
  const [removingUid, setRemovingUid] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const [inviteLink, setInviteLink] = useState("");
  const [generating, setGenerating] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (open) {
      setName(workspaceName);
      setError("");
      setCopiedCode(false);
      setCopiedLink(false);
      setInviteLink("");
    }
  }, [open, workspaceName]);

  if (!open) return null;

  const trimmed = name.trim();
  const canSaveName = isOwner && trimmed.length > 0 && trimmed !== workspaceName;

  async function handleSaveName() {
    if (!canSaveName) return;
    setSavingName(true);
    setError("");
    try {
      await onRename(trimmed);
    } catch {
      setError("Could not rename workspace.");
    } finally {
      setSavingName(false);
    }
  }

  async function handleRemove(uid: string) {
    if (!confirm("Remove this member from the workspace?")) return;
    setRemovingUid(uid);
    setError("");
    try {
      await onRemoveMember(uid);
    } catch {
      setError("Could not remove member.");
    } finally {
      setRemovingUid(null);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(workspaceCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {}
  }

  async function generateLink() {
    if (!isOwner) return;
    setGenerating(true);
    setError("");
    try {
      const invite = await createInvite({
        workspaceId,
        workspaceCode,
        createdBy: currentUid,
        createdByName: currentName,
      });
      const base =
        typeof window !== "undefined"
          ? window.location.origin
          : "https://momentum.app";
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
      setTimeout(() => setCopiedLink(false), 2000);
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

        <div className="flex items-center gap-2">
          <Users size={20} className="text-[var(--teal)]" />
          <h2 className="text-xl font-semibold">Manage team</h2>
        </div>

        {error && (
          <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            <AlertTriangle size={14} />
            {error}
          </p>
        )}

        <div className="mt-5">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Workspace name
          </label>
          <div className="flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isOwner || savingName}
              className="min-w-0 flex-1 rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2.5 text-sm outline-none focus:border-[var(--teal)] disabled:bg-gray-50"
            />
            {isOwner && (
              <button
                onClick={handleSaveName}
                disabled={!canSaveName || savingName}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--deep-blue)] px-3 py-2.5 text-sm text-white hover:opacity-90 disabled:opacity-40"
              >
                <Save size={14} />
                {savingName ? "Saving…" : "Save"}
              </button>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Share code
          </label>
          <button
            onClick={copyCode}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-2.5 text-left text-sm hover:bg-[var(--deep-blue)]/5"
          >
            <span className="font-mono text-xs font-semibold tracking-wider text-[var(--deep-blue)]">
              {workspaceCode}
            </span>
            <span className="shrink-0 text-[var(--muted)]">
              {copiedCode ? (
                <Check size={14} className="text-[var(--teal)]" />
              ) : (
                <Copy size={14} />
              )}
            </span>
          </button>
          <p className="mt-1 text-[10px] text-[var(--muted)]">
            Anyone with this code can join by typing it on the join screen.
          </p>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Invite link
          </label>
          {isOwner && !inviteLink && (
            <button
              onClick={generateLink}
              disabled={generating}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-3 py-2.5 text-sm font-medium text-[var(--teal)] hover:bg-[var(--teal)]/10 disabled:opacity-50"
            >
              {generating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <LinkIcon size={14} />
              )}
              {generating ? "Generating…" : "Generate invite link"}
            </button>
          )}
          {inviteLink && (
            <button
              onClick={copyLink}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-3 py-2.5 text-left text-sm hover:bg-[var(--teal)]/10"
            >
              <span className="truncate font-mono text-[10px] text-[var(--deep-blue)]">
                {inviteLink}
              </span>
              <span className="shrink-0 text-[var(--teal)]">
                {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              </span>
            </button>
          )}
          {!isOwner && (
            <p className="text-[10px] text-[var(--muted)]">
              Only the workspace owner can generate invite links.
            </p>
          )}
          {inviteLink && (
            <p className="mt-1 text-[10px] text-[var(--muted)]">
              Expires in 7 days. Anyone with this link can join.
            </p>
          )}
        </div>

        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            Members ({members.length})
          </p>
          <div className="max-h-[30vh] overflow-y-auto">
            {members.length === 0 ? (
              <p className="py-4 text-center text-sm text-[var(--muted)]">
                No members yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {members.map((m) => {
                  const isSelf = m.uid === currentUid;
                  const isWorkspaceOwner = m.role === "owner";
                  const canRemove = isOwner && !isSelf && !isWorkspaceOwner;
                  return (
                    <li
                      key={m.uid}
                      className="flex items-center gap-3 rounded-xl border border-[var(--deep-blue)]/10 px-3 py-3"
                    >
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--teal)]/10 text-[var(--teal)]">
                        {isWorkspaceOwner ? (
                          <Crown size={16} />
                        ) : (
                          <User size={16} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {m.name}
                          {isSelf && (
                            <span className="ml-2 rounded-full bg-[var(--deep-blue)]/5 px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)]">
                              You
                            </span>
                          )}
                        </p>
                        {m.email && (
                          <p className="truncate text-xs text-[var(--muted)]">
                            {m.email}
                          </p>
                        )}
                      </div>
                      {canRemove && (
                        <button
                          onClick={() => handleRemove(m.uid)}
                          disabled={removingUid === m.uid}
                          aria-label={`Remove ${m.name}`}
                          className="shrink-0 rounded-lg p-1.5 text-[var(--muted)] hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}