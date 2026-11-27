"use client";

import { FormEvent, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import type { Priority, Recurrence, Task } from "@/lib/dashboard/types";
import { formatDate, getPriorityLabel } from "@/lib/dashboard/utils";
import { PageIntro } from "./ui";

const suggestions = [
  "Add task: Finish my assignment",
  "Show my tasks",
  "What should I do next?",
  "Save this idea: a budgeting app",
];

export function AssistantSection({
  tasks,
  nextTask,
  onAddTask,
  onAddNote,
  onGoToReminders,
}: {
  tasks: Task[];
  nextTask: Task | undefined;
  onAddTask: (
    title: string,
    priority: Priority,
    dueDate: string,
    recurrence?: Recurrence
  ) => void | Promise<void>;
  onAddNote: (title: string, body: string) => void | Promise<void>;
  onGoToReminders: () => void;
}) {
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantReply, setAssistantReply] = useState(
    "Tell me what you need to do. I can help organise your tasks and save ideas."
  );

  function handleAssistant(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = assistantInput.trim();
    const lower = input.toLowerCase();
    if (!input) return;

    if (lower.startsWith("add task:")) {
      const title = input.slice("add task:".length).trim();
      if (!title) setAssistantReply("Write your task after “Add task:”.");
      else {
        onAddTask(title, "normal", "", "none");
        setAssistantReply(`Added “${title}” to your tasks.`);
      }
    } else if (
      lower.includes("show my tasks") ||
      lower.includes("list my tasks")
    ) {
      const unfinished = tasks.filter((t) => !t.done);
      setAssistantReply(
        unfinished.length
          ? `You have ${unfinished.length} unfinished tasks: ${unfinished
              .slice(0, 5)
              .map((t) => t.title)
              .join(", ")}.`
          : "You have no unfinished tasks. You can add one in Tasks."
      );
    } else if (
      lower.includes("next task") ||
      lower.includes("what should i do")
    ) {
      setAssistantReply(
        nextTask
          ? `Consider doing “${nextTask.title}” next. ${getPriorityLabel(
              nextTask.priority
            )}. ${
              nextTask.dueDate
                ? `Deadline: ${formatDate(nextTask.dueDate)}.`
                : "No deadline has been set."
            }`
          : "You have no unfinished tasks. Add a task when you're ready."
      );
    } else if (lower.startsWith("save this idea:")) {
      const idea = input.slice("save this idea:".length).trim();
      if (!idea) setAssistantReply("Write your idea after “Save this idea:”.");
      else {
        onAddNote("Idea", idea);
        setAssistantReply("Your idea has been saved in Notes.");
      }
    } else if (lower.includes("remind me to")) {
      setAssistantReply(
        "Open Reminders and enter the reminder with its exact date and time. This assistant does not yet understand natural-language dates."
      );
      onGoToReminders();
    } else {
      setAssistantReply(
        "Try “Add task: Finish my assignment”, “Show my tasks”, “What should I do next?”, or “Save this idea: a budgeting app”."
      );
    }
    setAssistantInput("");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageIntro
        eyebrow="MOMENTUM ASSISTANT"
        title="Let's organise your thoughts."
        description="This assistant uses programmed rules to handle supported commands. It does not use an AI API."
      />

      <div className="rounded-2xl bg-[var(--deep-blue)] p-5 text-white sm:p-7">
        <div className="flex items-center gap-3">
          <Sparkles size={22} className="text-[var(--mint)]" />
          <h3 className="text-lg font-semibold">What can I help with?</h3>
        </div>

        <p className="mt-4 text-sm leading-7 text-white/80">{assistantReply}</p>

        <form onSubmit={handleAssistant} className="mt-6 flex gap-2">
          <input
            value={assistantInput}
            onChange={(e) => setAssistantInput(e.target.value)}
            placeholder="Type a supported command..."
            className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3 py-3 text-sm text-white outline-none placeholder:text-white/50 focus:border-[var(--mint)]"
          />
          <button
            type="submit"
            aria-label="Send command"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--mint)] text-[var(--ink)]"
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