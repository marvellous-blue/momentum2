import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  Note,
  Priority,
  Reminder,
  Task,
  Workspace,
  WorkspaceMember,
  WorkspaceType,
} from "./types";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// ---------- Workspaces ----------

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
    },
    { merge: true }
  );
}

// ---------- Members ----------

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
        name: name || "Unknown",
        email,
        role: (data.role ?? "member") as "owner" | "admin" | "member",
        joinedAt: data.joinedAt?.toMillis?.() ?? 0,
      } as WorkspaceMember;
    })
  );

  return results;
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
    } as Task;
  });

  return items.reverse();
}

export async function addTaskToWorkspace(
  workspaceId: string,
  task: { title: string; priority: Priority; dueDate: string },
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
  }>
): Promise<void> {
  await updateDoc(doc(db, "workspaces", workspaceId, "tasks", taskId), patch);
}

export async function deleteTaskFromWorkspace(
  workspaceId: string,
  taskId: string
): Promise<void> {
  await deleteDoc(doc(db, "workspaces", workspaceId, "tasks", taskId));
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
    } as Reminder;
  });

  return items.sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
  );
}

export async function addReminderToWorkspace(
  workspaceId: string,
  reminder: { title: string; at: string },
  uid: string
): Promise<Reminder> {
  const ref = await addDoc(
    collection(db, "workspaces", workspaceId, "reminders"),
    {
      title: reminder.title,
      at: reminder.at,
      done: false,
      createdBy: uid,
      createdAt: serverTimestamp(),
    }
  );

  return {
    id: ref.id,
    title: reminder.title,
    at: reminder.at,
    done: false,
    createdBy: uid,
  };
}

export async function updateReminderInWorkspace(
  workspaceId: string,
  reminderId: string,
  patch: Partial<{ title: string; at: string; done: boolean }>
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
    } as Note;
  });

  return items.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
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
  });

  return {
    id: ref.id,
    title: note.title,
    body: note.body,
    updatedAt: new Date().toISOString(),
    createdBy: uid,
  };
}

export async function updateNoteInWorkspace(
  workspaceId: string,
  noteId: string,
  patch: Partial<{ title: string; body: string }>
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