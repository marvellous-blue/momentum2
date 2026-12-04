import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit as firestoreLimit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  ActivityEntry,
  ActivityType,
  Invite,
  Note,
  Priority,
  Recurrence,
  Reminder,
  Task,
  TaskComment,
  TaskStatus,
  Workspace,
  WorkspaceMember,
  WorkspaceType,
} from "./types";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateWorkspaceCode(name: string) {
  const prefix =
    name.replace(/[^a-zA-Z]/g, "").slice(0, 6).toUpperCase() || "TEAM";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return `${prefix}-${suffix}`;
}

export async function getUserWorkspaces(uid: string): Promise<Workspace[]> {
  const membershipsSnap = await getDocs(
    query(collection(db, "workspaceMembers"), where("uid", "==", uid))
  );
  if (membershipsSnap.empty) return [];

  const results = await Promise.all(
    membershipsSnap.docs.map(async (m) => {
      const workspaceId = m.data().workspaceId as string;
      const wsSnap = await getDoc(doc(db, "workspaces", workspaceId));
      if (!wsSnap.exists()) return null;
      const data = wsSnap.data();
      return {
        id: wsSnap.id,
        name: data.name,
        type: data.type,
        ownerId: data.ownerId,
        workspaceCode: data.workspaceCode,
        teamSize: data.teamSize,
        createdAt: data.createdAt?.toMillis?.() ?? 0,
      } as Workspace;
    })
  );

  return results.filter((w): w is Workspace => w !== null);
}

export async function createWorkspace(params: {
  ownerId: string;
  name: string;
  type: WorkspaceType;
  teamSize?: number;
}): Promise<Workspace> {
  const code = generateWorkspaceCode(params.name);

  const wsRef = await addDoc(collection(db, "workspaces"), {
    name: params.name,
    type: params.type,
    ownerId: params.ownerId,
    workspaceCode: code,
    teamSize: params.teamSize ?? null,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(db, "workspaceMembers", `${wsRef.id}_${params.ownerId}`), {
    uid: params.ownerId,
    workspaceId: wsRef.id,
    role: "owner",
    joinedAt: serverTimestamp(),
    lastSeenActivityAt: serverTimestamp(),
  });

  await setDoc(
    doc(db, "users", params.ownerId),
    { defaultWorkspaceId: wsRef.id },
    { merge: true }
  );

  return {
    id: wsRef.id,
    name: params.name,
    type: params.type,
    ownerId: params.ownerId,
    workspaceCode: code,
    teamSize: params.teamSize,
    createdAt: Date.now(),
  };
}

export async function findWorkspaceByCode(
  rawCode: string
): Promise<Workspace | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;

  const snap = await getDocs(
    query(collection(db, "workspaces"), where("workspaceCode", "==", code))
  );

  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  const data = docSnap.data();

  return {
    id: docSnap.id,
    name: data.name,
    type: data.type,
    ownerId: data.ownerId,
    workspaceCode: data.workspaceCode,
    teamSize: data.teamSize,
    createdAt: data.createdAt?.toMillis?.() ?? 0,
  };
}

export async function joinWorkspace(
  uid: string,
  workspaceId: string
): Promise<void> {
  await setDoc(
    doc(db, "workspaceMembers", `${workspaceId}_${uid}`),
    {
      uid,
      workspaceId,
      role: "member",
      joinedAt: serverTimestamp(),
      lastSeenActivityAt: serverTimestamp(),
    },
    { merge: true }
  );
}

function displayName(fullName: string, email: string) {
  if (fullName && fullName.trim()) return fullName.trim();
  if (email && email.includes("@")) return email.split("@")[0];
  return "Member";
}

export async function getWorkspaceMembers(
  workspaceId: string
): Promise<WorkspaceMember[]> {
  const membersSnap = await getDocs(
    query(
      collection(db, "workspaceMembers"),
      where("workspaceId", "==", workspaceId)
    )
  );

  if (membersSnap.empty) return [];

  const results = await Promise.all(
    membersSnap.docs.map(async (m) => {
      const data = m.data();
      const uid = data.uid as string;
      let name = "";
      let email = "";
      try {
        const userSnap = await getDoc(doc(db, "users", uid));
        if (userSnap.exists()) {
          name = userSnap.data().fullName || "";
          email = userSnap.data().email || "";
        }
      } catch {}
      return {
        uid,
        name: displayName(name, email),
        email,
        role: (data.role ?? "member") as "owner" | "admin" | "member",
        joinedAt: data.joinedAt?.toMillis?.() ?? 0,
      } as WorkspaceMember;
    })
  );

  return results;
}

export async function renameWorkspace(
  workspaceId: string,
  newName: string
): Promise<void> {
  await updateDoc(doc(db, "workspaces", workspaceId), {
    name: newName.trim(),
  });
}

export async function removeMemberFromWorkspace(
  workspaceId: string,
  uid: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaceMembers", `${workspaceId}_${uid}`));
}

// ---------- Activity ----------

export async function loadActivity(
  workspaceId: string,
  max = 50
): Promise<ActivityEntry[]> {
  const snap = await getDocs(
    query(
      collection(db, "workspaces", workspaceId, "activity"),
      orderBy("createdAt", "desc"),
      firestoreLimit(max)
    )
  );

  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      type: data.type as ActivityType,
      actorId: data.actorId ?? "",
      actorName: data.actorName ?? "Member",
      targetId: data.targetId ?? "",
      targetTitle: data.targetTitle ?? "",
      meta: data.meta ?? undefined,
      createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
    } as ActivityEntry;
  });
}

export async function logActivity(
  workspaceId: string,
  entry: {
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
  }
): Promise<void> {
  await addDoc(collection(db, "workspaces", workspaceId, "activity"), {
    type: entry.type,
    actorId: entry.actorId,
    actorName: entry.actorName,
    targetId: entry.targetId,
    targetTitle: entry.targetTitle,
    meta: entry.meta ?? null,
    createdAt: serverTimestamp(),
  });
}

export async function getLastSeenActivityAt(
  workspaceId: string,
  uid: string
): Promise<number> {
  try {
    const snap = await getDoc(
      doc(db, "workspaceMembers", `${workspaceId}_${uid}`)
    );
    if (!snap.exists()) return 0;
    return snap.data().lastSeenActivityAt?.toMillis?.() ?? 0;
  } catch {
    return 0;
  }
}

export async function markActivitySeen(
  workspaceId: string,
  uid: string
): Promise<void> {
  await setDoc(
    doc(db, "workspaceMembers", `${workspaceId}_${uid}`),
    { lastSeenActivityAt: serverTimestamp() },
    { merge: true }
  );
}

// ---------- Tasks ----------

export async function loadTasks(workspaceId: string): Promise<Task[]> {
  const snap = await getDocs(
    collection(db, "workspaces", workspaceId, "tasks")
  );

  const items = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: data.title ?? "",
      priority: (data.priority ?? "normal") as Priority,
      done: Boolean(data.done),
      dueDate: data.dueDate ?? "",
      createdBy: data.createdBy ?? undefined,
      assignedTo: data.assignedTo ?? undefined,
      seenBy: Array.isArray(data.seenBy) ? data.seenBy : [],
      createdAt: data.createdAt?.toMillis?.() ?? undefined,
      completedAt: data.completedAt?.toMillis?.() ?? undefined,
      recurrence: (data.recurrence ?? "none") as Recurrence,
      status: (data.status ?? "todo") as TaskStatus,
    } as Task;
  });

  return items.reverse();
}

export async function addTaskToWorkspace(
  workspaceId: string,
  task: {
    title: string;
    priority: Priority;
    dueDate: string;
    recurrence?: Recurrence;
  },
  uid: string
): Promise<Task> {
  const ref = await addDoc(
    collection(db, "workspaces", workspaceId, "tasks"),
    {
      title: task.title,
      priority: task.priority,
      done: false,
      dueDate: task.dueDate,
      createdBy: uid,
      assignedTo: null,
      seenBy: [],
      recurrence: task.recurrence ?? "none",
      status: "todo",
      createdAt: serverTimestamp(),
    }
  );

  return {
    id: ref.id,
    title: task.title,
    priority: task.priority,
    done: false,
    dueDate: task.dueDate,
    createdBy: uid,
    assignedTo: undefined,
    seenBy: [],
    createdAt: Date.now(),
    completedAt: undefined,
    recurrence: task.recurrence ?? "none",
    status: "todo",
  };
}

export async function updateTaskInWorkspace(
  workspaceId: string,
  taskId: string,
  patch: Partial<{
    title: string;
    priority: Priority;
    done: boolean;
    dueDate: string;
    assignedTo: string | null;
    seenBy: string[];
    completedAt: any;
    recurrence: Recurrence;
    status: TaskStatus;
  }>
): Promise<void> {
  await updateDoc(doc(db, "workspaces", workspaceId, "tasks", taskId), patch);
}

export async function updateTaskStatus(
  workspaceId: string,
  taskId: string,
  status: TaskStatus
): Promise<void> {
  const patch: Record<string, unknown> = { status };
  if (status === "done") {
    patch.done = true;
    patch.completedAt = serverTimestamp();
  } else {
    patch.done = false;
    patch.completedAt = null;
  }
  await updateDoc(doc(db, "workspaces", workspaceId, "tasks", taskId), patch);
}

export async function deleteTaskFromWorkspace(
  workspaceId: string,
  taskId: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaces", workspaceId, "tasks", taskId));
}

export async function assignTaskInWorkspace(
  workspaceId: string,
  taskId: string,
  assignedTo: string | null
): Promise<void> {
  await updateDoc(doc(db, "workspaces", workspaceId, "tasks", taskId), {
    assignedTo,
    seenBy: [],
  });
}

export async function markTaskSeen(
  workspaceId: string,
  taskId: string,
  currentSeenBy: string[],
  uid: string
): Promise<void> {
  if (currentSeenBy.includes(uid)) return;
  await updateDoc(doc(db, "workspaces", workspaceId, "tasks", taskId), {
    seenBy: [...currentSeenBy, uid],
  });
}

// ---------- Reminders ----------

export async function loadReminders(workspaceId: string): Promise<Reminder[]> {
  const snap = await getDocs(
    collection(db, "workspaces", workspaceId, "reminders")
  );

  const items = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: data.title ?? "",
      at: data.at ?? "",
      done: Boolean(data.done),
      createdBy: data.createdBy ?? undefined,
      recurrence: (data.recurrence ?? "none") as Recurrence,
      assignedTo: data.assignedTo ?? undefined,
      snoozedUntil: data.snoozedUntil ?? undefined,
    } as Reminder;
  });

  return items.sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
  );
}

export async function addReminderToWorkspace(
  workspaceId: string,
  reminder: { title: string; at: string; recurrence?: Recurrence },
  uid: string
): Promise<Reminder> {
  const ref = await addDoc(
    collection(db, "workspaces", workspaceId, "reminders"),
    {
      title: reminder.title,
      at: reminder.at,
      done: false,
      createdBy: uid,
      recurrence: reminder.recurrence ?? "none",
      assignedTo: null,
      createdAt: serverTimestamp(),
    }
  );

  return {
    id: ref.id,
    title: reminder.title,
    at: reminder.at,
    done: false,
    createdBy: uid,
    recurrence: reminder.recurrence ?? "none",
    assignedTo: undefined,
    snoozedUntil: undefined,
  };
}

export async function updateReminderInWorkspace(
  workspaceId: string,
  reminderId: string,
  patch: Partial<{
    title: string;
    at: string;
    done: boolean;
    recurrence: Recurrence;
    assignedTo: string | null;
    snoozedUntil: string | null;
  }>
): Promise<void> {
  await updateDoc(
    doc(db, "workspaces", workspaceId, "reminders", reminderId),
    patch
  );
}

export async function deleteReminderFromWorkspace(
  workspaceId: string,
  reminderId: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaces", workspaceId, "reminders", reminderId));
}

// ---------- Notes ----------

export async function loadNotes(workspaceId: string): Promise<Note[]> {
  const snap = await getDocs(collection(db, "workspaces", workspaceId, "notes"));

  const items = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      title: data.title ?? "",
      body: data.body ?? "",
      updatedAt:
        data.updatedAt?.toDate?.().toISOString?.() ??
        new Date().toISOString(),
      createdBy: data.createdBy ?? undefined,
      pinned: Boolean(data.pinned),
    } as Note;
  });

  return items.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export async function addNoteToWorkspace(
  workspaceId: string,
  note: { title: string; body: string },
  uid: string
): Promise<Note> {
  const ref = await addDoc(collection(db, "workspaces", workspaceId, "notes"), {
    title: note.title,
    body: note.body,
    updatedAt: serverTimestamp(),
    createdBy: uid,
    pinned: false,
  });

  return {
    id: ref.id,
    title: note.title,
    body: note.body,
    updatedAt: new Date().toISOString(),
    createdBy: uid,
    pinned: false,
  };
}

export async function updateNoteInWorkspace(
  workspaceId: string,
  noteId: string,
  patch: Partial<{ title: string; body: string; pinned: boolean }>
): Promise<void> {
  await updateDoc(doc(db, "workspaces", workspaceId, "notes", noteId), {
    ...patch,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteNoteFromWorkspace(
  workspaceId: string,
  noteId: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaces", workspaceId, "notes", noteId));
}

// ---------- Comments ----------

export async function loadTaskComments(
  workspaceId: string,
  taskId: string
): Promise<TaskComment[]> {
  const snap = await getDocs(
    collection(db, "workspaces", workspaceId, "tasks", taskId, "comments")
  );

  const items = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      taskId: taskId,
      text: data.text ?? "",
      createdBy: data.createdBy ?? "",
      createdByName: data.createdByName ?? "Member",
      createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
    } as TaskComment;
  });

  return items.sort((a, b) => a.createdAt - b.createdAt);
}

export async function addTaskComment(
  workspaceId: string,
  taskId: string,
  text: string,
  uid: string,
  userName: string
): Promise<TaskComment> {
  const ref = await addDoc(
    collection(db, "workspaces", workspaceId, "tasks", taskId, "comments"),
    {
      text,
      createdBy: uid,
      createdByName: userName,
      createdAt: serverTimestamp(),
    }
  );

  return {
    id: ref.id,
    taskId,
    text,
    createdBy: uid,
    createdByName: userName,
    createdAt: Date.now(),
  };
}

// ---------- Invites ----------

function generateInviteToken(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let token = "";
  for (let i = 0; i < 24; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
}

export async function createInvite(params: {
  workspaceId: string;
  workspaceCode: string;
  createdBy: string;
  createdByName: string;
  expiresInDays?: number;
}): Promise<Invite> {
  const token = generateInviteToken();
  const expiresInDays = params.expiresInDays ?? 7;
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + expiresInDays);

  const ref = await addDoc(collection(db, "invites"), {
    workspaceId: params.workspaceId,
    workspaceCode: params.workspaceCode,
    token,
    createdBy: params.createdBy,
    createdByName: params.createdByName,
    createdAt: serverTimestamp(),
    expiresAt: expiresAt.toISOString(),
    revoked: false,
  });

  return {
    id: ref.id,
    workspaceId: params.workspaceId,
    workspaceCode: params.workspaceCode,
    token,
    createdBy: params.createdBy,
    createdByName: params.createdByName,
    createdAt: Date.now(),
    expiresAt: expiresAt.toISOString(),
    revoked: false,
  };
}

export async function findInviteByToken(
  token: string
): Promise<Invite | null> {
  if (!token) return null;

  const snap = await getDocs(
    query(collection(db, "invites"), where("token", "==", token))
  );

  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  const data = docSnap.data();

  return {
    id: docSnap.id,
    workspaceId: data.workspaceId,
    workspaceCode: data.workspaceCode,
    token: data.token,
    createdBy: data.createdBy ?? "",
    createdByName: data.createdByName ?? "Member",
    createdAt: data.createdAt?.toMillis?.() ?? 0,
    expiresAt: data.expiresAt ?? "",
    revoked: Boolean(data.revoked),
  };
}

export async function revokeInvite(inviteId: string): Promise<void> {
  await updateDoc(doc(db, "invites", inviteId), { revoked: true });
}