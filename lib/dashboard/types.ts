export type Priority = "high" | "normal" | "low";
export type Recurrence = "none" | "daily" | "weekly" | "monthly";
export type Section = "Overview" | "Tasks" | "Reminders" | "Assistant" | "Notes" | "Team";
export type WorkspaceType = "personal" | "team";

export type Task = {
  id: string;
  title: string;
  priority: Priority;
  done: boolean;
  dueDate: string;
  createdBy?: string;
  assignedTo?: string;
  seenBy?: string[];
  createdAt?: number;
  completedAt?: number;
  recurrence?: Recurrence;
};

export type Reminder = {
  id: string;
  title: string;
  at: string;
  done: boolean;
  createdBy?: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
  createdBy?: string;
};

export type Workspace = {
  id: string;
  name: string;
  type: WorkspaceType;
  ownerId: string;
  workspaceCode: string;
  teamSize?: number;
  createdAt: number;
};

export type WorkspaceMember = {
  uid: string;
  name: string;
  email: string;
  role: "owner" | "admin" | "member";
  joinedAt: number;
};

export type ActivityType =
  | "task_added"
  | "task_done"
  | "task_deleted"
  | "task_assigned"
  | "reminder_added"
  | "reminder_deleted"
  | "note_added"
  | "note_deleted";

export type ActivityEntry = {
  id: string;
  type: ActivityType;
  actorId: string;
  actorName: string;
  targetId: string;
  targetTitle: string;
  meta?: { assignedToName?: string };
  createdAt: number;
};