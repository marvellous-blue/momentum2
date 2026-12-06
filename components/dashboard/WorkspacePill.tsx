"use client";

import { User, Users } from "lucide-react";
import type { Workspace } from "@/lib/dashboard/types";

export function WorkspacePill({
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
  const isTeam = workspace.type === "team";

  if (!isTeam) {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/10 bg-white px-3 py-2 lg:hidden">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--deep-blue)]/5 text-[var(--muted)]">
          <User size={14} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-[var(--deep-blue)]">
            Personal workspace
          </p>
          <p className="truncate text-[10px] text-[var(--muted)]">
            Just you — no shared members
          </p>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={onManage}
      className="mb-4 flex w-full items-center gap-2 rounded-xl border border-[var(--deep-blue)]/10 bg-white px-3 py-2 text-left lg:hidden hover:bg-[var(--deep-blue)]/5"
    >
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--teal)]/10 text-[var(--teal)]">
        <Users size={14} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-semibold text-[var(--deep-blue)]">
          {workspace.name}
        </p>
        <p className="truncate text-[10px] text-[var(--muted)]">
          Team · {memberCount} {memberCount === 1 ? "member" : "members"}
          {isOwner ? " · Tap to invite" : ""}
        </p>
      </div>
    </button>
  );
}