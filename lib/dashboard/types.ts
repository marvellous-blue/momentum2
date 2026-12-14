export type Priority = "high" | "normal" | "low";
export type Recurrence = "none" | "daily" | "weekly" | "monthly";
export type Section = "Overview" | "Tasks" | "Reminders" | "Assistant" | "Notes" | "Team";
export type WorkspaceType = "personal" | "team";
export type TaskStatus = "todo" | "doing" | "done";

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
  status?: TaskStatus;
};

export type Reminder = {
  id: string;
  title: string;
  at: string;
  done: boolean;
  createdBy?: string;
  recurrence?: Recurrence;
  assignedTo?: string;
  snoozedUntil?: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
  createdBy?: string;
  pinned?: boolean;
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
  displayName?: string;
  email: string;
  role: "owner" | "admin" | "member";
  joinedAt: number;
};

export type Invite = {
  id: string;
  workspaceId: string;
  workspaceCode: string;
  token: string;
  createdBy: string;
  createdByName: string;
  createdAt: number;
  expiresAt: string;
  revoked: boolean;
};

export type JoinProof = {
  id: string;
  uid: string;
  workspaceId: string;
  joinedVia: "code" | "invite";
  proofCode?: string;
  proofToken?: string;
  createdAt: number;
};

export type ActivityType =
  | "task_added"
  | "task_done"
  | "task_deleted"
  | "task_assigned"
  | "task_status_changed"
  | "reminder_added"
  | "reminder_updated"
  | "reminder_done"
  | "reminder_deleted"
  | "reminder_snoozed"
  | "reminder_assigned"
  | "note_added"
  | "note_updated"
  | "note_deleted"
  | "note_pinned"
  | "note_unpinned"
  | "comment_added";

export type ActivityEntry = {
  id: string;
  type: ActivityType;
  actorId: string;
  actorName: string;
  targetId: string;
  targetTitle: string;
  meta?: {
    assignedToName?: string;
    commentText?: string;
    fromStatus?: string;
    toStatus?: string;
  };
  createdAt: number;
};

export type TaskComment = {
  id: string;
  taskId: string;
  text: string;
  createdBy: string;
  createdByName: string;
  createdAt: number;
};