"use client";

import { FormEvent, useState } from "react";
import { Plus, Search } from "lucide-react";
import type { Priority, Task } from "@/lib/dashboard/types";
import { getPriorityLabel } from "@/lib/dashboard/utils";
import { PageIntro, EmptyState } from "./ui";
import { TaskRow } from "./Rows";

const priorityGroups: { key: Priority; label: string; accent: string }[] = [
  { key: "high", label: "High priority", accent: "border-red-200 bg-red-50/40" },
  {
    key: "normal",
    label: "Normal priority",
    accent: "border-[var(--deep-blue)]/15 bg-[var(--cream)]/60",
  },
  {
    key: "low",
    label: "Low priority",
    accent: "border-[var(--teal)]/25 bg-[var(--teal)]/5",
  },
];

export function TasksSection({
  tasks,
  isTeam,
  memberMap,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: {
  tasks: Task[];
  isTeam: boolean;
  memberMap: Record<string, string>;
  onAddTask: (title: string, priority: Priority, dueDate: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
}) {
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<Priority>("normal");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskSearch, setTaskSearch] = useState("");

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(taskSearch.toLowerCase())
  );

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = taskTitle.trim();
    if (!title) return;
    onAddTask(title, taskPriority, taskDueDate);
    setTaskTitle("");
    setTaskPriority("normal");
    setTaskDueDate("");
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="YOUR TASK LIST"
        title="Make progress, one task at a time."
        description={
          isTeam
            ? "Tasks are shared with your team. Group by priority so everyone can see what's most urgent."
            : "Add deadlines and priorities. Momentum uses them to suggest what you might want to do next."
        }
      />

      <form
        onSubmit={submit}
        className="grid gap-3 rounded-2xl border border-[var(--deep-blue)]/10 p-4 sm:grid-cols-2 sm:p-5"
      >
        <input
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          placeholder="What needs to get done?"
          required
          className="min-w-0 rounded-xl border border-[var(--deep-blue)]/15 px-3 py-3 text-sm outline-none focus:border-[var(--teal)] sm:col-span-2"
        />
        <select
          value={taskPriority}
          onChange={(e) => setTaskPriority(e.target.value as Priority)}
          className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
        >
          <option value="high">High priority</option>
          <option value="normal">Normal priority</option>
          <option value="low">Low priority</option>
        </select>
        <input
          type="date"
          value={taskDueDate}
          onChange={(e) => setTaskDueDate(e.target.value)}
          className="rounded-xl border border-[var(--deep-blue)]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[var(--teal)]"
        />
        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-[var(--deep-blue)] px-4 py-3 text-sm text-white hover:opacity-90 sm:col-span-2"
        >
          <Plus size={17} />
          Add task
        </button>
      </form>

      <div className="flex items-center gap-2 rounded-xl border border-[var(--deep-blue)]/10 px-3">
        <Search size={17} className="text-[var(--muted)]" />
        <input
          value={taskSearch}
          onChange={(e) => setTaskSearch(e.target.value)}
          placeholder="Find a task..."
          className="w-full bg-transparent py-3 text-sm outline-none"
        />
      </div>

      {filteredTasks.length === 0 ? (
        <div className="rounded-2xl border border-[var(--deep-blue)]/10 p-4 sm:p-5">
          <EmptyState message="No matching tasks. Add a task or try another search." />
        </div>
      ) : isTeam ? (
        <div className="grid gap-4 md:grid-cols-3">
          {priorityGroups.map((group) => {
            const items = filteredTasks.filter((t) => t.priority === group.key);
            return (
              <div
                key={group.key}
                className={`rounded-2xl border p-4 ${group.accent}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{group.label}</h3>
                  <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs text-[var(--muted)]">
                    {items.length}
                  </span>
                </div>
                <div className="mt-3 space-y-2">
                  {items.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[var(--deep-blue)]/15 bg-white/60 px-3 py-4 text-xs text-[var(--muted)]">
                      Nothing here yet.
                    </p>
                  ) : (
                    items.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-xl border border-[var(--deep-blue)]/10 bg-white p-3 shadow-sm"
                      >
                        <TaskCardInner
                          task={task}
                          isTeam={isTeam}
                          memberMap={memberMap}
                          onToggle={onToggleTask}
                          onDelete={onDeleteTask}
                        />
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--deep-blue)]/10 p-4 sm:p-5">
          {filteredTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              isTeam={isTeam}
              memberMap={memberMap}
              onToggle={onToggleTask}
              onDelete={onDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TaskCardInner({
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
  const overdue =
    !task.done &&
    task.dueDate &&
    new Date(`${task.dueDate}T23:59:59`).getTime() < Date.now();

  const creator =
    isTeam && task.createdBy ? memberMap[task.createdBy] ?? "Unknown" : null;

  return (
    <div>
      <div className="flex items-start gap-2">
        <button
          onClick={() => onToggle(task.id)}
          aria-label={task.done ? "Mark incomplete" : "Complete"}
          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
            task.done
              ? "border-[var(--teal)] bg-[var(--teal)] text-white"
              : "border-[var(--deep-blue)]/25"
          }`}
        >
          {task.done && <span className="text-[10px]">✓</span>}
        </button>
        <p
          className={`min-w-0 flex-1 break-words text-sm font-medium ${
            task.done ? "text-[var(--muted)] line-through" : ""
          }`}
        >
          {task.title}
        </p>
        <button
          onClick={() => onDelete(task.id)}
          aria-label="Delete"
          className="shrink-0 text-[var(--muted)] hover:text-red-600"
        >
          ×
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--muted)]">
        <span className="rounded-full bg-[var(--deep-blue)]/5 px-2 py-0.5">
          {getPriorityLabel(task.priority)}
        </span>
        {task.dueDate && (
          <span
            className={`rounded-full px-2 py-0.5 ${
              overdue ? "bg-red-50 text-red-600" : "bg-[var(--deep-blue)]/5"
            }`}
          >
            {overdue ? "Overdue · " : "Due "}
            {new Date(`${task.dueDate}T23:59:59`).toLocaleDateString(undefined, {
              day: "numeric",
              month: "short",
            })}
          </span>
        )}
        {creator && (
          <span className="rounded-full bg-[var(--deep-blue)]/5 px-2 py-0.5">
            {creator}
          </span>
        )}
      </div>
    </div>
  );
}