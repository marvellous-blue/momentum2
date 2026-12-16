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
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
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

// Asks the server to send a push notification. Never blocks or breaks the app
// if it fails: the task action itself has already succeeded.
async function notifyEvent(body: Record<string, unknown>): Promise<void> {
  try {
    const user = auth.currentUser;
    if (!user) return;
    const idToken = await user.getIdToken();
    await fetch("/api/notify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
      keepalive: true,
    });
  } catch {}
}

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

function generateInviteToken(): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let token = "";
  for (let i = 0; i < 40; i++) {
    token += chars[Math.floor(Math.random() * chars.length)];
  }
  return token;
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
  ownerName: string;
}): Promise<Workspace> {
  const code = generateWorkspaceCode(params.name);
  const wsRef = doc(collection(db, "workspaces"));
  const displayName =
    (params.ownerName || "Member").trim().slice(0, 100) || "Member";
  const now = Timestamp.now();

  const batch = writeBatch(db);

  batch.set(wsRef, {
    name: params.name,
    type: params.type,
    ownerId: params.ownerId,
    workspaceCode: code,
    teamSize: params.teamSize ?? null,
    createdAt: now,
  });

  batch.set(doc(db, "workspaceCodes", code), {
    workspaceId: wsRef.id,
    workspaceName: params.name,
    createdAt: now,
  });

  batch.set(
    doc(db, "workspaceMembers", `${wsRef.id}_${params.ownerId}`),
    {
      uid: params.ownerId,
      workspaceId: wsRef.id,
      role: "owner",
      joinedAt: now,
      lastSeenActivityAt: now,
      joinedVia: "creator",
      displayName,
    }
  );

  batch.set(
    doc(db, "users", params.ownerId),
    { defaultWorkspaceId: wsRef.id },
    { merge: true }
  );

  await batch.commit();

  return {
    id: wsRef.id,
    name: params.name,
    type: params.type,
    ownerId: params.ownerId,
    workspaceCode: code,
    teamSize: params.teamSize,
    createdAt: now.toMillis(),
  };
}

export async function findWorkspaceByCode(
  rawCode: string
): Promise<Workspace | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;

  const snap = await getDoc(doc(db, "workspaceCodes", code));
  if (!snap.exists()) return null;
  const data = snap.data();

  return {
    id: data.workspaceId as string,
    name: (data.workspaceName as string) ?? "",
    type: "team",
    ownerId: "",
    workspaceCode: code,
    teamSize: undefined,
    createdAt: data.createdAt?.toMillis?.() ?? 0,
  };
}

async function writeJoinProof(
  workspaceId: string,
  uid: string,
  proof:
    | { type: "code"; code: string }
    | { type: "invite"; token: string }
): Promise<void> {
  const now = Timestamp.now();
  if (proof.type === "code") {
    await setDoc(doc(db, "joinProofs", `${workspaceId}_${uid}`), {
      uid,
      workspaceId,
      joinedVia: "code",
      proofCode: proof.code,
      createdAt: now,
    });
  } else {
    await setDoc(doc(db, "joinProofs", `${workspaceId}_${uid}`), {
      uid,
      workspaceId,
      joinedVia: "invite",
      proofToken: proof.token,
      createdAt: now,
    });
  }
}

async function deleteJoinProof(
  workspaceId: string,
  uid: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, "joinProofs", `${workspaceId}_${uid}`));
  } catch {}
}

export async function joinWorkspace(
  uid: string,
  workspaceId: string,
  proof:
    | { type: "code"; code: string }
    | { type: "invite"; token: string },
  displayName: string
): Promise<void> {
  const name = (displayName || "Member").trim().slice(0, 100) || "Member";
  const now = Timestamp.now();

  await writeJoinProof(workspaceId, uid, proof);

  try {
    // The security rules require the member document to carry the same proof
    // (proofCode for code joins, proofToken for invite joins).
    await setDoc(
      doc(db, "workspaceMembers", `${workspaceId}_${uid}`),
      {
        uid,
        workspaceId,
        role: "member",
        joinedAt: now,
        lastSeenActivityAt: now,
        joinedVia: proof.type,
        displayName: name,
        ...(proof.type === "code"
          ? { proofCode: proof.code }
          : { proofToken: proof.token }),
      }
    );
  } catch (err) {
    await deleteJoinProof(workspaceId, uid);
    throw err;
  }

  await deleteJoinProof(workspaceId, uid);

  try {
    await setDoc(
      doc(db, "users", uid),
      { defaultWorkspaceId: workspaceId },
      { merge: true }
    );
  } catch {}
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

  return membersSnap.docs.map((m) => {
    const data = m.data();
    const uid = data.uid as string;
    const display =
      (data.displayName as string | undefined)?.trim() || "Member";
    return {
      uid,
      name: display,
      displayName: display,
      email: "",
      role: (data.role ?? "member") as "owner" | "admin" | "member",
      joinedAt: data.joinedAt?.toMillis?.() ?? 0,
    } as WorkspaceMember;
  });
}

export async function renameWorkspace(
  workspaceId: string,
  newName: string
): Promise<void> {
  const trimmed = newName.trim();
  const wsSnap = await getDoc(doc(db, "workspaces", workspaceId));
  if (!wsSnap.exists()) throw new Error("Workspace not found");
  const code = wsSnap.data().workspaceCode as string;

  const batch = writeBatch(db);
  batch.update(doc(db, "workspaces", workspaceId), { name: trimmed });
  if (code) {
    batch.update(doc(db, "workspaceCodes", code), { workspaceName: trimmed });
  }
  await batch.commit();
}

export async function removeMemberFromWorkspace(
  workspaceId: string,
  uid: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaceMembers", `${workspaceId}_${uid}`));
}

export async function syncPublicProfile(
  uid: string,
  fullName: string
): Promise<void> {
  await setDoc(
    doc(db, "publicProfiles", uid),
    {
      fullName: fullName.trim().slice(0, 100),
      updatedAt: Timestamp.now(),
    },
    { merge: true }
  );
}

export async function syncDisplayNameAcrossMemberships(
  uid: string,
  displayName: string
): Promise<void> {
  const snap = await getDocs(
    query(collection(db, "workspaceMembers"), where("uid", "==", uid))
  );
  const name = (displayName || "Member").trim().slice(0, 100) || "Member";
  await Promise.all(snap.docs.map((m) => updateDoc(m.ref, { displayName: name })));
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
    createdAt: Timestamp.now(),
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
  await updateDoc(
    doc(db, "workspaceMembers", `${workspaceId}_${uid}`),
    { lastSeenActivityAt: Timestamp.now() }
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
  const now = Timestamp.now();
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
      createdAt: now,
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
    createdAt: now.toMillis(),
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
    patch.completedAt = Timestamp.now();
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
  const ref = doc(db, "workspaces", workspaceId, "tasks", taskId);

  // Remember who should hear about it before the task disappears.
  let info: { title: string; recipients: string[] } | null = null;
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      info = {
        title: String(d.title ?? ""),
        recipients: [d.createdBy, d.assignedTo].filter(
          (x): x is string => typeof x === "string" && x.length > 0
        ),
      };
    }
  } catch {}

  await deleteDoc(ref);

  if (info && info.recipients.length > 0) {
    void notifyEvent({
      type: "task_deleted",
      workspaceId,
      taskTitle: info.title,
      recipients: info.recipients,
    });
  }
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

  if (assignedTo) {
    void notifyEvent({ type: "task_assigned", workspaceId, taskId });
  }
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
  const now = Timestamp.now();
  const ref = await addDoc(
    collection(db, "workspaces", workspaceId, "reminders"),
    {
      title: reminder.title,
      at: reminder.at,
      done: false,
      createdBy: uid,
      recurrence: reminder.recurrence ?? "none",
      assignedTo: null,
      createdAt: now,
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
  const now = Timestamp.now();
  const ref = await addDoc(collection(db, "workspaces", workspaceId, "notes"), {
    title: note.title,
    body: note.body,
    updatedAt: now,
    createdBy: uid,
    pinned: false,
  });

  return {
    id: ref.id,
    title: note.title,
    body: note.body,
    updatedAt: now.toDate().toISOString(),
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
    updatedAt: Timestamp.now(),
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
      taskId,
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
  const now = Timestamp.now();
  const ref = await addDoc(
    collection(db, "workspaces", workspaceId, "tasks", taskId, "comments"),
    {
      text,
      createdBy: uid,
      createdByName: userName,
      createdAt: now,
    }
  );

  return {
    id: ref.id,
    taskId,
    text,
    createdBy: uid,
    createdByName: userName,
    createdAt: now.toMillis(),
  };
}

// ---------- Invites ----------

export async function createInvite(params: {
  workspaceId: string;
  workspaceName: string;
  workspaceCode: string;
  createdBy: string;
  createdByName: string;
  expiresInDays?: number;
}): Promise<Invite> {
  const token = generateInviteToken();
  const days = params.expiresInDays ?? 7;
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + days);
  const now = Timestamp.now();
  const expiresTimestamp = Timestamp.fromDate(expiresAt);

  await setDoc(doc(db, "invites", token), {
    workspaceId: params.workspaceId,
    workspaceName: params.workspaceName,
    workspaceCode: params.workspaceCode,
    token,
    createdBy: params.createdBy,
    createdByName: params.createdByName,
    createdAt: now,
    expiresAt: expiresTimestamp,
    revoked: false,
  });

  return {
    id: token,
    workspaceId: params.workspaceId,
    workspaceCode: params.workspaceCode,
    token,
    createdBy: params.createdBy,
    createdByName: params.createdByName,
    createdAt: now.toMillis(),
    expiresAt: expiresAt.toISOString(),
    revoked: false,
  };
}

export async function findInviteByToken(
  token: string
): Promise<Invite | null> {
  if (!token) return null;
  const snap = await getDoc(doc(db, "invites", token));
  if (!snap.exists()) return null;
  const data = snap.data();

  return {
    id: snap.id,
    workspaceId: data.workspaceId,
    workspaceCode: data.workspaceCode ?? "",
    token: data.token ?? token,
    createdBy: data.createdBy ?? "",
    createdByName: data.createdByName ?? "Member",
    createdAt: data.createdAt?.toMillis?.() ?? 0,
    expiresAt: data.expiresAt?.toDate?.().toISOString?.() ?? "",
    revoked: Boolean(data.revoked),
  };
}

export async function revokeInvite(token: string): Promise<void> {
  await updateDoc(doc(db, "invites", token), { revoked: true });
}