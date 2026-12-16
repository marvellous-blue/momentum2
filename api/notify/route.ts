import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebaseAdmin";
import { sendPush } from "@/lib/pushServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Body = {
  type?: string;
  workspaceId?: string;
  taskId?: string;
  taskTitle?: string;
  recipients?: unknown;
};

const isString = (v: unknown): v is string =>
  typeof v === "string" && v.length > 0;

export async function POST(req: Request) {
  try {
    const header = req.headers.get("authorization") || "";
    const idToken = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!idToken) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    let callerUid: string;
    try {
      callerUid = (await adminAuth().verifyIdToken(idToken)).uid;
    } catch {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as Body;
    const { type, workspaceId } = body;
    if (
      !isString(workspaceId) ||
      (type !== "task_assigned" && type !== "task_deleted")
    ) {
      return NextResponse.json({ error: "bad request" }, { status: 400 });
    }

    const db = adminDb();

    // The caller must belong to this workspace.
    const memberSnap = await db
      .collection("workspaceMembers")
      .doc(`${workspaceId}_${callerUid}`)
      .get();
    if (!memberSnap.exists) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    const actorName = String(memberSnap.data()?.displayName || "Someone").slice(0, 60);

    // Personal workspaces have one member, so there is nobody else to notify.
    const ws = (await db.collection("workspaces").doc(workspaceId).get()).data();
    if (!ws || ws.type !== "team") return NextResponse.json({ sent: 0 });
    const wsName = String(ws.name || "your workspace").slice(0, 60);

    let recipients: string[] = [];
    let taskTitle = "";

    if (type === "task_assigned") {
      if (!isString(body.taskId)) {
        return NextResponse.json({ error: "bad request" }, { status: 400 });
      }
      const task = (
        await db
          .collection("workspaces")
          .doc(workspaceId)
          .collection("tasks")
          .doc(body.taskId)
          .get()
      ).data();
      if (!task || !isString(task.assignedTo)) {
        return NextResponse.json({ sent: 0 });
      }
      recipients = [task.assignedTo];
      taskTitle = String(task.title || "a task").slice(0, 120);
    } else {
      taskTitle = String(body.taskTitle || "a task").slice(0, 120);
      recipients = Array.isArray(body.recipients)
        ? body.recipients.filter(isString)
        : [];
    }

    recipients = Array.from(new Set(recipients))
      .filter((u) => u !== callerUid)
      .slice(0, 10);

    // Only workspace members can receive these.
    const checks = await Promise.all(
      recipients.map((u) =>
        db.collection("workspaceMembers").doc(`${workspaceId}_${u}`).get()
      )
    );
    recipients = recipients.filter((_, i) => checks[i].exists);
    if (recipients.length === 0) return NextResponse.json({ sent: 0 });

    const assigned = type === "task_assigned";
    const result = await sendPush(recipients, {
      type,
      title: assigned ? "Task assigned to you" : "Task deleted",
      body: assigned
        ? `${actorName} assigned you \u201C${taskTitle}\u201D in ${wsName}`
        : `${actorName} deleted \u201C${taskTitle}\u201D in ${wsName}`,
      url: "/dashboard",
      tag: `${type}-${body.taskId ?? Date.now()}`,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("/api/notify failed:", err);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}