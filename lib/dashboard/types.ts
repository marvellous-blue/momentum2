export type Priority = "high" | "normal" | "low";
export type Section = "Overview" | "Tasks" | "Reminders" | "Assistant" | "Notes";
export type WorkspaceType = "personal" | "team";

export type Task = {
  id: string;
  title: string;
  priority: Priority;
  done: boolean;
  dueDate: string;
  createdBy?: string;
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