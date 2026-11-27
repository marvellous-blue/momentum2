"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  ListTodo,
  User,
  Users,
} from "lucide-react";
import type { Task, WorkspaceMember } from "@/lib/dashboard/types";
import { PageIntro } from "./ui";
import { EmptyState } from "./ui";

export function TeamSection({
  members,
  tasks,
  workspaceName,
  currentUid,
  onManageTeam,
}: {
  members: WorkspaceMember[];
  tasks: Task[];
  workspaceName: string;
  currentUid: string;
  onManageTeam: () => void;
}) {
  const [selectedUid, setSelectedUid] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<
      string,
      { open: number; done: number; overdue: number; total: number }
    > = {};
    members.forEach((m) => {
      map[m.uid] = { open: 0, done: 0, overdue: 0, total: 0 };
    });
    tasks.forEach((t) => {
      if (!t.assignedTo || !map[t.assignedTo]) return;
      const entry = map[t.assignedTo];
      entry.total += 1;
      if (t.done) {
        entry.done += 1;
      } else {
        entry.open += 1;
        if (
          t.dueDate &&
          new Date(`${t.dueDate}T23:59:59`).getTime() < Date.now()
        ) {
          entry.overdue += 1;
        }
      }
    });
    return map;
  }, [members, tasks]);

  const maxLoad = Math.max(1, ...members.map((m) => counts[m.uid]?.open ?? 0));

  const unassignedTasks = tasks.filter(
    (t) => !t.assignedTo && !t.done
  );

  const selectedMember = members.find((m) => m.uid === selectedUid) ?? null;
  const selectedTasks = selectedMember
    ? tasks.filter((t) => t.assignedTo === selectedMember.uid)
    : [];

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="YOUR TEAM"
        title="Who's doing what."
        description="See each member's workload at a glance. Click a member to view their tasks."
      />

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--deep-blue)]/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Users size={18} className="text-[var(--teal)]" />
          <p className="text-sm font-semibold">{workspaceName}</p>
        </div>
        <span className="rounded-full bg-[var(--deep-blue)]/5 px-2.5 py-1 text-xs text-[var(--muted)]">
          {members.length} {members.length === 1 ? "member" : "members"}
        </span>
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs text-amber-700">
          {unassignedTasks.length} unassigned{" "}
          {unassignedTasks.length === 1 ? "task" : "tasks"}
        </span>
        <button
          onClick={onManageTeam}
          className="ml-auto rounded-lg border border-[var(--deep-blue)]/15 px-3 py-1.5 text-xs hover:bg-[var(--deep-blue)]/5"
        >
          Manage team
        </button>
      </div>

      {members.length === 0 ? (
        <EmptyState message="No members in this workspace yet." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => {
            const c = counts[m.uid] ?? { open: 0, done: 0, overdue: 0, total: 0 };
            const pct = Math.min(100, (c.open / maxLoad) * 100);
            const isMe = m.uid === currentUid;

            return (
              <button
                key={m.uid}
                onClick={() => setSelectedUid(m.uid)}
                className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-4 text-left transition hover:border-[var(--teal)]/40 hover:shadow-sm"
              >
                <div className="flex w-full items-start gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--teal)]/10 text-base font-semibold text-[var(--teal)]">
                    {m.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                      {m.name}
                      {isMe && (
                        <span className="rounded-full bg-[var(--deep-blue)]/5 px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted)]">
                          You
                        </span>
                      )}
                    </p>
                    <p className="flex items-center gap-1 text-xs capitalize text-[var(--muted)]">
                      {m.role === "owner" ? (
                        <>
                          <Crown size={11} className="text-[var(--teal)]" />
                          Owner
                        </>
                      ) : (
                        <>
                          <User size={11} />
                          {m.role}
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex w-full flex-wrap gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--deep-blue)]/5 px-2 py-1 text-[var(--muted)]">
                    <ListTodo size={11} />
                    {c.open} open
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--teal)]/10 px-2 py-1 text-[var(--teal)]">
                    <CheckCircle2 size={11} />
                    {c.done} done
                  </span>
                  {c.overdue > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-1 text-red-600">
                      <AlertTriangle size={11} />
                      {c.overdue} overdue
                    </span>
                  )}
                </div>

                <div className="w-full">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-[var(--muted)]">
                    <span>Load</span>
                    <span>
                      {c.open}/{maxLoad}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--deep-blue)]/5">
                    <div
                      className="h-full rounded-full bg-[var(--teal)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {unassignedTasks.length > 0 && (
        <div className="rounded-2xl border border-dashed border-amber-200 bg-amber-50/40 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle size={14} />
            Unassigned tasks ({unassignedTasks.length})
          </h3>
          <p className="mt-1 text-xs text-amber-700">
            These tasks aren&apos;t assigned to anyone yet.
          </p>
          <ul className="mt-3 space-y-1.5">
            {unassignedTasks.slice(0, 8).map((t) => (
              <li
                key={t.id}
                className="flex items-center gap-2 text-sm text-[var(--ink)]"
              >
                <ListTodo size={12} className="text-[var(--muted)]" />
                {t.title}
              </li>
            ))}
            {unassignedTasks.length > 8 && (
              <li className="text-xs text-[var(--muted)]">
                …and {unassignedTasks.length - 8} more
              </li>
            )}
          </ul>
        </div>
      )}

      {selectedMember && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedUid(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedUid(null)}
              aria-label="Close"
              className="absolute right-3 top-3 rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--ink)]/5"
            >
              ×
            </button>

            <div className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--teal)]/10 text-lg font-semibold text-[var(--teal)]">
                {selectedMember.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="text-lg font-semibold">{selectedMember.name}</p>
                <p className="text-xs capitalize text-[var(--muted)]">
                  {selectedMember.role} ·{" "}
                  {selectedTasks.filter((t) => !t.done).length} open ·{" "}
                  {selectedTasks.filter((t) => t.done).length} done
                </p>
              </div>
            </div>

            <div className="mt-5 max-h-[55vh] space-y-2 overflow-y-auto">
              {selectedTasks.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--muted)]">
                  No tasks assigned to {selectedMember.name} yet.
                </p>
              ) : (
                selectedTasks
                  .slice()
                  .sort((a, b) => {
                    if (a.done !== b.done) return a.done ? 1 : -1;
                    const order = { high: 0, normal: 1, low: 2 };
                    return order[a.priority] - order[b.priority];
                  })
                  .map((t) => (
                    <div
                      key={t.id}
                      className="flex items-start gap-2 rounded-xl border border-[var(--deep-blue)]/10 px-3 py-2.5"
                    >
                      <span
                        className={`mt-0.5 shrink-0 ${
                          t.done
                            ? "text-[var(--teal)]"
                            : "text-[var(--deep-blue)]/40"
                        }`}
                      >
                        {t.done ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          <ListTodo size={16} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            t.done
                              ? "text-[var(--muted)] line-through"
                              : ""
                          }`}
                        >
                          {t.title}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {t.priority} priority
                          {t.dueDate && ` · due ${t.dueDate}`}
                        </p>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}