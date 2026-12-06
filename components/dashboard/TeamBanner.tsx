"use client";

import { useState } from "react";
import { Check, Copy, Users, UserPlus } from "lucide-react";
import type { Workspace } from "@/lib/dashboard/types";

export function TeamBanner({
  workspace,
  memberCount,
  isOwner,
  onManage,
}: {
  workspace: Workspace;
  memberCount: number;
  isOwner: boolean;
  onManage: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(workspace.workspaceCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  }

  return (
    <div className="rounded-2xl border border-[var(--deep-blue)]/15 bg-[var(--white)] px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--teal)]/10 text-[var(--teal)]">
            <Users size={18} />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
              Team workspace
            </p>
            <h2 className="text-base font-semibold sm:text-lg">
              {workspace.name}
            </h2>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--deep-blue)]/5 px-3 py-1.5 text-xs text-[var(--muted)]">
            {memberCount} {memberCount === 1 ? "member" : "members"}
          </span>

          <button
            onClick={copyCode}
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-3 py-1.5 text-xs"
            title="Copy workspace code"
          >
            <span className="font-mono tracking-wider text-[var(--ink)]">
              {workspace.workspaceCode}
            </span>
            {copied ? (
              <Check size={12} />
            ) : (
              <Copy size={12} className="text-[var(--muted)]" />
            )}
          </button>

          {isOwner && (
            <button
              onClick={onManage}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--teal)]/10 px-3 py-1.5 text-xs font-medium text-[var(--teal)] hover:bg-[var(--teal)]/15"
              title="Invite teammates"
            >
              <UserPlus size={12} />
              Invite
            </button>
          )}

          <button
            onClick={onManage}
            className="rounded-lg border border-[var(--deep-blue)]/15 px-3 py-1.5 text-xs hover:bg-[var(--deep-blue)]/5"
          >
            Manage team
          </button>
        </div>
      </div>
    </div>
  );
}