"use client";

import { FormEvent, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { auth } from "@/lib/firebase";
import type {
  Note,
  Priority,
  Recurrence,
  Reminder,
  Task,
  WorkspaceMember,
} from "@/lib/dashboard/types";
import type { AssistantAction } from "@/lib/dashboard/assistantTypes";
import { formatDate, getPriorityLabel } from "@/lib/dashboard/utils";
import { PageIntro } from "./ui";

const suggestions = [
  "Add task: Finish my assignment",
  "Show my tasks",
  "What should I do next?",
  "Save this idea: a budgeting app",
  "Remind me to call mum tomorrow at 9am",
  "Mark my first task as done",
];

type Refs = {
  tasks: Record<string, Task>;
  reminders: Record<string, Reminder>;
  members: Record<string, WorkspaceMember>;
};
type DeleteAction = Extract<
  AssistantAction,
  { type: "delete_task" | "delete_reminder" }
>;
type Pending = { deletes: DeleteAction[]; refs: Refs };
type Message = { role: "user" | "assistant"; content: string };

function toLocalInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function AssistantSection({
  tasks,
  nextTask,
  notes,
  reminders,
  members,
  isTeam,
  isOwner,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAssignTask,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
  onAssignReminder,
  onAddNote,
  onGoToReminders,
}: {
  tasks: Task[];
  nextTask: Task | undefined;
  notes: Note[];
  reminders: Reminder[];
  members: WorkspaceMember[];
  isTeam: boolean;
  isOwner: boolean;
  onAddTask: (
    title: string,
    priority: Priority,
    dueDate: string,
    recurrence?: Recurrence
  ) => void | Promise<void>;
  onToggleTask: (id: string) => void | Promise<void>;
  onDeleteTask: (id: string) => void | Promise<void>;
  onAssignTask: (taskId: string, assignedTo: string | null) => void | Promise<void>;
  onAddReminder: (
    title: string,
    at: string,
    recurrence: Recurrence
  ) => void | Promise<void>;
  onToggleReminder: (id: string) => void | Promise<void>;
  onDeleteReminder: (id: string) => void | Promise<void>;
  onAssignReminder: (
    id: string,
    assignedTo: string | null
  ) => void | Promise<void>;
  onAddNote: (title: string, body: string) => void | Promise<void>;
  onGoToReminders: () => void;
}) {
  const [assistantInput, setAssistantInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [history, setHistory] = useState<Message[]>([]);
  const [assistantReply, setAssistantReply] = useState(
    "Tell me what you need to do. I can organise your tasks, reminders and notes, and chat a little."
  );

  const canAssign = isTeam && isOwner;

  // The original rule-based assistant, kept as the backup.
  function rulesReply(input: string): string {
    const lower = input.toLowerCase();

    if (lower.startsWith("add task:")) {
      const title = input.slice("add task:".length).trim();
      if (!title) return "Write your task after “Add task:”.";
      onAddTask(title, "normal", "", "none");
      return `Added “${title}” to your tasks.`;
    }
    if (lower.includes("show my tasks") || lower.includes("list my tasks")) {
      const unfinished = tasks.filter((t) => !t.done);
      return unfinished.length
        ? `You have ${unfinished.length} unfinished tasks: ${unfinished
            .slice(0, 5)
            .map((t) => t.title)
            .join(", ")}.`
        : "You have no unfinished tasks. You can add one in Tasks.";
    }
    if (lower.includes("next task") || lower.includes("what should i do")) {
      return nextTask
        ? `Consider doing “${nextTask.title}” next. ${getPriorityLabel(
            nextTask.priority
          )}. ${
            nextTask.dueDate
              ? `Deadline: ${formatDate(nextTask.dueDate)}.`
              : "No deadline has been set."
          }`
        : "You have no unfinished tasks. Add a task when you're ready.";
    }
    if (lower.startsWith("save this idea:")) {
      const idea = input.slice("save this idea:".length).trim();
      if (!idea) return "Write your idea after “Save this idea:”.";
      onAddNote("Idea", idea);
      return "Your idea has been saved in Notes.";
    }
    if (lower.includes("remind me to")) {
      onGoToReminders();
      return "Open Reminders and enter the reminder with its exact date and time. This assistant does not yet understand natural-language dates.";
    }
    return "Try “Add task: Finish my assignment”, “Show my tasks”, “What should I do next?”, or “Save this idea: a budgeting app”.";
  }

  // Short labels (t1, r2, m3) go to the server; real ids stay here.
  function buildContext() {
    const refs: Refs = { tasks: {}, reminders: {}, members: {} };
    const nameOf: Record<string, string> = {};

    const memberList = members.slice(0, 15);
    memberList.forEach((m, i) => {
      refs.members[`m${i + 1}`] = m;
      nameOf[m.uid] = m.name;
    });

    const taskList = [
      ...tasks.filter((t) => !t.done).slice(0, 30),
      ...tasks.filter((t) => t.done).slice(0, 10),
    ];
    const taskContext = taskList.map((t, i) => {
      const ref = `t${i + 1}`;
      refs.tasks[ref] = t;
      return {
        ref,
        title: t.title,
        priority: t.priority,
        dueDate: t.dueDate || "",
        done: t.done,
        assignedTo: t.assignedTo ? nameOf[t.assignedTo] ?? "a teammate" : "",
      };
    });

    const reminderList = [
      ...reminders.filter((r) => !r.done).slice(0, 25),
      ...reminders.filter((r) => r.done).slice(0, 5),
    ];
    const reminderContext = reminderList.map((r, i) => {
      const ref = `r${i + 1}`;
      refs.reminders[ref] = r;
      return {
        ref,
        title: r.title,
        at: toLocalInput(r.at),
        done: r.done,
        assignedTo: r.assignedTo ? nameOf[r.assignedTo] ?? "a teammate" : "",
      };
    });

    const now = new Date();
    const context = {
      now: toLocalInput(now.toISOString()),
      weekday: now.toLocaleDateString("en-US", { weekday: "long" }),
      workspace: { type: isTeam ? "team" : "personal", canAssign },
      tasks: taskContext,
      nextTask: nextTask
        ? {
            title: nextTask.title,
            priority: nextTask.priority,
            dueDate: nextTask.dueDate || "",
          }
        : null,
      notes: notes.slice(0, 15).map((n) => ({
        title: n.title,
        body: (n.body || "").slice(0, 120),
      })),
      reminders: reminderContext,
      members: memberList.map((m, i) => ({ ref: `m${i + 1}`, name: m.name })),
    };

    return { context, refs };
  }

  async function runActions(actions: AssistantAction[], refs: Refs) {
    const done: string[] = [];
    const deletes: DeleteAction[] = [];

    for (const a of actions) {
      switch (a.type) {
        case "add_task": {
          await onAddTask(a.title, a.priority, a.dueDate, "none");
          done.push(`Added task “${a.title}”.`);
          break;
        }
        case "add_note": {
          await onAddNote(a.title, a.body);
          done.push(`Saved note “${a.title}”.`);
          break;
        }
        case "complete_task": {
          const t = refs.tasks[a.ref];
          if (!t) done.push("I couldn't find that task.");
          else if (t.done) done.push(`“${t.title}” is already done.`);
          else {
            await onToggleTask(t.id);
            done.push(`Marked “${t.title}” as done.`);
          }
          break;
        }
        case "delete_task": {
          if (refs.tasks[a.ref]) deletes.push(a);
          else done.push("I couldn't find that task.");
          break;
        }
        case "assign_task": {
          const t = refs.tasks[a.ref];
          if (!canAssign) {
            done.push("Only the owner of a team workspace can assign tasks.");
          } else if (!t) {
            done.push("I couldn't find that task.");
          } else if (a.member === "none") {
            await onAssignTask(t.id, null);
            done.push(`Removed the assignment on “${t.title}”.`);
          } else {
            const m = refs.members[a.member];
            if (!m) done.push("I couldn't find that team member.");
            else {
              await onAssignTask(t.id, m.uid);
              done.push(`Assigned “${t.title}” to ${m.name}.`);
            }
          }
          break;
        }
        case "add_reminder": {
          const when = new Date(a.at);
          if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
            done.push(
              `I couldn't set “${a.title}” because the time must be in the future.`
            );
          } else {
            await onAddReminder(a.title, when.toISOString(), a.recurrence);
            done.push(
              `Reminder set: “${a.title}” for ${when.toLocaleString(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              })}.`
            );
          }
          break;
        }
        case "complete_reminder": {
          const r = refs.reminders[a.ref];
          if (!r) done.push("I couldn't find that reminder.");
          else if (r.done) done.push(`“${r.title}” is already done.`);
          else {
            await onToggleReminder(r.id);
            done.push(`Marked reminder “${r.title}” as done.`);
          }
          break;
        }
        case "delete_reminder": {
          if (refs.reminders[a.ref]) deletes.push(a);
          else done.push("I couldn't find that reminder.");
          break;
        }
        case "assign_reminder": {
          const r = refs.reminders[a.ref];
          if (!canAssign) {
            done.push("Only the owner of a team workspace can assign reminders.");
          } else if (!r) {
            done.push("I couldn't find that reminder.");
          } else if (a.member === "none") {
            await onAssignReminder(r.id, null);
            done.push(`Removed the assignment on reminder “${r.title}”.`);
          } else {
            const m = refs.members[a.member];
            if (!m) done.push("I couldn't find that team member.");
            else {
              await onAssignReminder(r.id, m.uid);
              done.push(`Assigned reminder “${r.title}” to ${m.name}.`);
            }
          }
          break;
        }
      }
    }

    return { done, deletes };
  }

  async function handleAssistant(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = assistantInput.trim();
    if (!input || thinking) return;
    setAssistantInput("");
    setPending(null);

    const lower = input.toLowerCase();

    // Exact commands stay instant and free: no AI call needed.
    if (lower.startsWith("add task:") || lower.startsWith("save this idea:")) {
      setAssistantReply(rulesReply(input));
      return;
    }

    setThinking(true);
    setAssistantReply("Thinking…");

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not signed in");
      const idToken = await user.getIdToken();
      const { context, refs } = buildContext();

      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          message: input,
          context,
          history: history.slice(-6),
        }),
      });
      if (!res.ok) throw new Error(`Assistant returned ${res.status}`);

      const data = (await res.json()) as {
        reply?: string;
        actions?: AssistantAction[];
      };

      const { done, deletes } = await runActions(data.actions ?? [], refs);

      let message = [data.reply || "Done.", ...done].join(" ");
      if (deletes.length > 0) {
        const titles = deletes.map((d) =>
          d.type === "delete_task"
            ? refs.tasks[d.ref].title
            : refs.reminders[d.ref].title
        );
        message += ` Waiting for your confirmation to delete: ${titles
          .map((t) => `“${t}”`)
          .join(", ")}.`;
        setPending({ deletes, refs });
      }

      setAssistantReply(message);
      setHistory((h) =>
        [
          ...h,
          { role: "user" as const, content: input },
          { role: "assistant" as const, content: data.reply || "" },
        ].slice(-8)
      );
    } catch (err) {
      console.error("Assistant request failed:", err);
      setAssistantReply(
        `The assistant is temporarily unavailable. ${rulesReply(input)}`
      );
    } finally {
      setThinking(false);
    }
  }

  async function confirmPending() {
    if (!pending) return;
    const { deletes, refs } = pending;
    setPending(null);
    setThinking(true);

    const done: string[] = [];
    for (const d of deletes) {
      if (d.type === "delete_task") {
        const t = refs.tasks[d.ref];
        if (t) {
          await onDeleteTask(t.id);
          done.push(`Deleted task “${t.title}”.`);
        }
      } else {
        const r = refs.reminders[d.ref];
        if (r) {
          await onDeleteReminder(r.id);
          done.push(`Deleted reminder “${r.title}”.`);
        }
      }
    }

    setAssistantReply(done.length ? done.join(" ") : "Nothing to delete.");
    setThinking(false);
  }

  function cancelPending() {
    setPending(null);
    setAssistantReply("Okay, I won't delete anything.");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageIntro
        eyebrow="MOMENTUM ASSISTANT"
        title="Let's organise your thoughts."
        description="Ask in your own words. The assistant can add, finish, delete and assign tasks and reminders, save notes, and chat a little."
      />

      <div className="rounded-2xl bg-[var(--deep-blue)] p-5 text-white sm:p-7">
        <div className="flex items-center gap-3">
          <Sparkles size={22} className="text-[var(--mint)]" />
          <h3 className="text-lg font-semibold">What can I help with?</h3>
        </div>

        <p className="mt-4 text-sm leading-7 text-white/80">{assistantReply}</p>

        {pending && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={confirmPending}
              disabled={thinking}
              className="rounded-xl bg-[var(--mint)] px-4 py-2 text-sm font-semibold text-[var(--ink)] disabled:opacity-50"
            >
              Yes, delete
            </button>
            <button
              type="button"
              onClick={cancelPending}
              className="rounded-xl border border-white/30 px-4 py-2 text-sm text-white hover:bg-white/10"
            >
              Cancel
            </button>
          </div>
        )}

        <form onSubmit={handleAssistant} className="mt-6 flex gap-2">
          <input
            value={assistantInput}
            onChange={(e) => setAssistantInput(e.target.value)}
            placeholder="Ask or type a command..."
            className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3 py-3 text-sm text-white outline-none placeholder:text-white/50 focus:border-[var(--mint)]"
          />
          <button
            type="submit"
            disabled={thinking}
            aria-label="Send command"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--mint)] text-[var(--ink)] disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-[var(--deep-blue)]/10 p-5 sm:p-6">
        <h3 className="font-semibold">Commands to try</h3>
        <div className="mt-4 space-y-3">
          {suggestions.map((command) => (
            <button
              key={command}
              onClick={() => setAssistantInput(command)}
              className="block w-full rounded-xl border border-[var(--deep-blue)]/10 px-3 py-3 text-left text-sm transition hover:bg-[var(--deep-blue)]/5"
            >
              {command}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}