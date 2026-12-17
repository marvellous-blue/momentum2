// Shared by the assistant screen and the assistant API route.
// "ref" values (t1, r2, m3) are short labels for tasks, reminders and members.
// The server never sees real database ids; the screen maps refs back to ids.
export type AssistantAction =
  | { type: "add_task"; title: string; priority: "high" | "normal" | "low"; dueDate: string }
  | { type: "complete_task"; ref: string }
  | { type: "delete_task"; ref: string }
  | { type: "assign_task"; ref: string; member: string }
  | {
      type: "add_reminder";
      title: string;
      at: string;
      recurrence: "none" | "daily" | "weekly" | "monthly";
    }
  | { type: "complete_reminder"; ref: string }
  | { type: "delete_reminder"; ref: string }
  | { type: "assign_reminder"; ref: string; member: string }
  | { type: "add_note"; title: string; body: string };