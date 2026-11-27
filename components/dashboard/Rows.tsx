import { CheckCircle2, Circle, Clock3, Trash2, User, UserCheck } from "lucide-react";
import type { Reminder, Task } from "@/lib/dashboard/types";
import {
  formatDate,
  formatDateTime,
  getPriorityLabel,
  getReminderStatus,
} from "@/lib/dashboard/utils";

function creatorLabel(
  uid: string | undefined,
  memberMap: Record<string, string>
) {
  if (!uid) return "Unknown";
  return memberMap[uid] ?? "Unknown";
}

export function TaskRow({
  task,
  isTeam,
  memberMap,
  onToggle,
  onDelete,
}: {
  task: Task;
  isTeam: boolean;
  memberMap: Record<string, string>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const deadline = task.dueDate
    ? new Date(`${task.dueDate}T23:59:59`).getTime()
    : Infinity;
  const overdue = !task.done && deadline < Date.now();

  const assignee =
    isTeam && task.assignedTo ? memberMap[task.assignedTo] ?? "Unknown" : null;

  return (
    <div className="flex items-start gap-3 border-b border-[var(--deep-blue)]/10 py-4 last:border-b-0">
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.done ? "Mark task incomplete" : "Complete task"}
        className="mt-0.5 shrink-0 text-[var(--teal)]"
      >
        {task.done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`break-words text-sm font-medium ${
            task.done ? "text-[var(--muted)] line-through" : ""
          }`}
        >
          {task.title}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          <span>{getPriorityLabel(task.priority)}</span>
          {task.dueDate && (
            <>
              <span>·</span>
              <span className={overdue ? "font-medium text-red-600" : ""}>
                {overdue ? "Overdue · " : "Due "}
                {formatDate(task.dueDate)}
              </span>
            </>
          )}
          {isTeam && task.createdBy && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <User size={11} />
                {creatorLabel(task.createdBy, memberMap)}
              </span>
            </>
          )}
          {assignee && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--teal)]/10 px-2 py-0.5 font-medium text-[var(--teal)]">
                <UserCheck size={11} />
                {assignee}
              </span>
            </>
          )}
        </div>
      </div>

      <button
        onClick={() => onDelete(task.id)}
        aria-label={`Delete ${task.title}`}
        className="shrink-0 rounded-lg p-1.5 text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export function ReminderRow({
  reminder,
  isTeam,
  memberMap,
  onToggle,
  onDelete,
}: {
  reminder: Reminder;
  isTeam: boolean;
  memberMap: Record<string, string>;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const status = getReminderStatus(reminder);

  return (
    <div className="flex items-start gap-3 border-b border-[var(--deep-blue)]/10 py-4 last:border-b-0">
      <button
        onClick={() => onToggle(reminder.id)}
        aria-label={reminder.done ? "Reopen reminder" : "Mark reminder complete"}
        className="mt-0.5 shrink-0 text-[var(--teal)]"
      >
        {reminder.done ? <CheckCircle2 size={20} /> : <Clock3 size={20} />}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`break-words text-sm font-medium ${
            reminder.done ? "text-[var(--muted)] line-through" : ""
          }`}
        >
          {reminder.title}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-[var(--muted)]">
          <span>{formatDateTime(reminder.at)}</span>
          {isTeam && reminder.createdBy && (
            <>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <User size={11} />
                {creatorLabel(reminder.createdBy, memberMap)}
              </span>
            </>
          )}
        </p>
        <span
          className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs ${
            status === "Overdue" || status === "Due now"
              ? "bg-red-50 text-red-700"
              : status === "Completed"
                ? "bg-[var(--teal)]/10 text-[var(--teal)]"
                : "bg-[var(--deep-blue)]/5 text-[var(--muted)]"
          }`}
        >
          {status}
        </span>
      </div>

      <button
        onClick={() => onDelete(reminder.id)}
        aria-label={`Delete reminder ${reminder.title}`}
        className="shrink-0 rounded-lg p-1.5 text-[var(--muted)] transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}