"use client";

import { Check, User, X } from "lucide-react";
import type { Task, WorkspaceMember } from "@/lib/dashboard/types";

export function AssignTaskModal({
  open,
  task,
  members,
  onClose,
  onAssign,
}: {
  open: boolean;
  task: Task | null;
  members: WorkspaceMember[];
  onClose: () => void;
  onAssign: (taskId: string, assignedTo: string | null) => void;
}) {
  if (!open || !task) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--ink)]/5"
        >
          <X size={18} />
        </button>

        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--teal)]">
          Assign task
        </p>
        <h2 className="mt-1 break-words text-lg font-semibold">
          {task.title}
        </h2>

        <div className="mt-5 space-y-1">
          <p className="mb-2 text-xs font-medium text-[var(--muted)]">
            Choose a teammate
          </p>

          {members.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[var(--deep-blue)]/15 px-3 py-4 text-center text-sm text-[var(--muted)]">
              No members in this workspace yet.
            </p>
          ) : (
            members.map((m) => {
              const selected = task.assignedTo === m.uid;
              return (
                <button
                  key={m.uid}
                  onClick={() => {
                    onAssign(task.id, m.uid);
                    onClose();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    selected
                      ? "bg-[var(--teal)]/10 text-[var(--ink)]"
                      : "hover:bg-[var(--deep-blue)]/5"
                  }`}
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--teal)]/10 text-sm font-semibold text-[var(--teal)]">
                    {m.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{m.name}</p>
                    <p className="truncate text-xs capitalize text-[var(--muted)]">
                      {m.role}
                    </p>
                  </div>
                  {selected && (
                    <Check size={16} className="shrink-0 text-[var(--teal)]" />
                  )}
                </button>
              );
            })
          )}

          {task.assignedTo && (
            <button
              onClick={() => {
                onAssign(task.id, null);
                onClose();
              }}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--deep-blue)]/15 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
            >
              <User size={14} />
              Remove assignment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}