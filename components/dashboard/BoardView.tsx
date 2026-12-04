"use client";

import { Check, Circle, Clock3, MessageSquare, Trash2 } from "lucide-react";
import type {
  Task,
  TaskStatus,
  WorkspaceMember,
} from "@/lib/dashboard/types";
import { getPriorityLabel } from "@/lib/dashboard/utils";

const COLUMNS: { key: TaskStatus; label: string; accent: string }[] = [
  { key: "todo", label: "To Do", accent: "border-[var(--deep-blue)]/15" },
  { key: "doing", label: "Doing", accent: "border-amber-200" },
  { key: "done", label: "Done", accent: "border-[var(--teal)]/30" },
];

export function BoardView({
  tasks,
  memberMap,
  onMoveTask,
  onDeleteTask,
  onComment,
  onToggle,
}: {
  tasks: Task[];
  memberMap: Record<string, string>;
  onMoveTask: (id: string, status: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
  onComment: (task: Task) => void;
  onToggle: (id: string) => void;
}) {
  function tasksFor(status: TaskStatus) {
    return tasks.filter((t) => {
      const s = t.status ?? (t.done ? "done" : "todo");
      return s === status;
    });
  }

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {COLUMNS.map((col) => {
        const list = tasksFor(col.key);
        return (
          <div
            key={col.key}
            className={`rounded-2xl border-2 ${col.accent} bg-[var(--cream)]/40 p-3`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--deep-blue)]">
                {col.label}
              </h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
                {list.length}
              </span>
            </div>

            <div className="space-y-2">
              {list.length === 0 && (
                <p className="rounded-xl border border-dashed border-[var(--deep-blue)]/15 bg-white/60 px-3 py-6 text-center text-xs text-[var(--muted)]">
                  No tasks here.
                </p>
              )}
              {list.map((task) => {
                const assigneeName = task.assignedTo
                  ? memberMap[task.assignedTo] ?? "Member"
                  : null;
                const overdue =
                  !task.done &&
                  task.dueDate &&
                  new Date(`${task.dueDate}T23:59:59`).getTime() < Date.now();
                const currentStatus =
                  task.status ?? (task.done ? "done" : "todo");

                return (
                  <div
                    key={task.id}
                    className="rounded-xl border border-[var(--deep-blue)]/10 bg-white p-3 shadow-sm"
                  >
                    <div className="flex items-start gap-2">
                      <button
                        onClick={() => onToggle(task.id)}
                        className={`mt-0.5 shrink-0 ${
                          task.done
                            ? "text-[var(--teal)]"
                            : "text-[var(--deep-blue)]/40 hover:text-[var(--teal)]"
                        }`}
                      >
                        {task.done ? <Check size={16} /> : <Circle size={16} />}
                      </button>
                      <p
                        className={`min-w-0 flex-1 break-words text-sm font-medium ${
                          task.done
                            ? "text-[var(--muted)] line-through"
                            : "text-[var(--ink)]"
                        }`}
                      >
                        {task.title}
                      </p>
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="shrink-0 text-[var(--muted)] hover:text-red-600"
                        aria-label="Delete task"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--muted)]">
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${
                          task.priority === "high"
                            ? "bg-red-50 text-red-700"
                            : task.priority === "low"
                              ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                              : "bg-[var(--deep-blue)]/5"
                        }`}
                      >
                        {getPriorityLabel(task.priority)}
                      </span>
                      {task.dueDate && (
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            overdue
                              ? "bg-red-50 text-red-600"
                              : "bg-[var(--deep-blue)]/5"
                          }`}
                        >
                          {overdue ? "Overdue" : "Due"}{" "}
                          {new Date(
                            `${task.dueDate}T23:59:59`
                          ).toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      )}
                      {assigneeName && (
                        <span className="rounded-full bg-[var(--teal)]/10 px-2 py-0.5 font-medium text-[var(--teal)]">
                          {assigneeName}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-1 border-t border-[var(--deep-blue)]/10 pt-2">
                      <button
                        onClick={() => onComment(task)}
                        className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-[10px] text-[var(--muted)] hover:bg-[var(--deep-blue)]/5"
                      >
                        <MessageSquare size={11} />
                        Comment
                      </button>

                      <select
                        value={currentStatus}
                        onChange={(e) =>
                          onMoveTask(task.id, e.target.value as TaskStatus)
                        }
                        className="rounded-lg border border-[var(--deep-blue)]/15 bg-white px-2 py-1 text-[10px] outline-none focus:border-[var(--teal)]"
                      >
                        <option value="todo">To Do</option>
                        <option value="doing">Doing</option>
                        <option value="done">Done</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}