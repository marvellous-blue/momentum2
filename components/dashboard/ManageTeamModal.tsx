"use client";

import { X, Users, Crown, User } from "lucide-react";
import type { WorkspaceMember } from "@/lib/dashboard/types";

export function ManageTeamModal({
  open,
  onClose,
  members,
  workspaceName,
  workspaceCode,
}: {
  open: boolean;
  onClose: () => void;
  members: WorkspaceMember[];
  workspaceName: string;
  workspaceCode: string;
}) {
  if (!open) return null;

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
        <p className="mt-1 text-sm text-[var(--muted)]">
          {workspaceName} · {members.length}{" "}
          {members.length === 1 ? "member" : "members"}
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-[var(--teal)] bg-[var(--teal)]/5 px-3 py-2 text-xs">
          <span className="text-[var(--muted)]">Share code:</span>
          <span className="font-mono tracking-wider text-[var(--ink)]">
            {workspaceCode}
          </span>
        </div>

        <div className="mt-5 max-h-[50vh] overflow-y-auto">
          {members.length === 0 ? (
            <p className="py-4 text-center text-sm text-[var(--muted)]">
              No members yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {members.map((m) => (
                <li
                  key={m.uid}
                  className="flex items-center gap-3 rounded-xl border border-[var(--deep-blue)]/10 px-3 py-3"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--teal)]/10 text-[var(--teal)]">
                    {m.role === "owner" ? (
                      <Crown size={16} />
                    ) : (
                      <User size={16} />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {m.name}
                      {m.role === "owner" && (
                        <span className="ml-2 rounded-full bg-[var(--teal)]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--teal)]">
                          Owner
                        </span>
                      )}
                    </p>
                    {m.email && (
                      <p className="truncate text-xs text-[var(--muted)]">
                        {m.email}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
          Invite people by sharing the code above. They can join from the
          &ldquo;Join a workspace&rdquo; screen.
        </p>
      </div>
    </div>
  );
}