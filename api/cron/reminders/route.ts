import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";
import { sendPush } from "@/lib/pushServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const WINDOW_MS = 3 * 24 * 60 * 60 * 1000;
const LOG_KEEP_MS = 7 * 24 * 60 * 60 * 1000;

type WorkspaceInfo = {
  type: string;
  ownerId: string;
  memberUids?: string[];
} | null;

// Called every minute by an external scheduler (cron-job.org).
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const db = adminDb();
  const now = Date.now();
  const workspaces = new Map<string, WorkspaceInfo>();

  async function getWorkspace(id: string): Promise<WorkspaceInfo> {
    if (workspaces.has(id)) return workspaces.get(id)!;
    const data = (await db.collection("workspaces").doc(id).get()).data();
    const info: WorkspaceInfo = data
      ? { type: String(data.type), ownerId: String(data.ownerId) }
      : null;
    workspaces.set(id, info);
    return info;
  }

  async function recipientsFor(
    workspaceId: string,
    assignedTo: unknown
  ): Promise<string[]> {
    const ws = await getWorkspace(workspaceId);
    if (!ws) return [];
    if (ws.type !== "team") return [ws.ownerId];
    if (typeof assignedTo === "string" && assignedTo) return [assignedTo];
    if (!ws.memberUids) {
      const snap = await db
        .collection("workspaceMembers")
        .where("workspaceId", "==", workspaceId)
        .get();
      ws.memberUids = snap.docs.map((d) => String(d.data().uid));
    }
    return ws.memberUids;
  }

  let checked = 0;
  let sent = 0;

  try {
    // Needs a collection-group index on reminders.at (see setup steps).
    const snap = await db
      .collectionGroup("reminders")
      .where("at", ">=", new Date(now - WINDOW_MS).toISOString())
      .where("at", "<=", new Date(now).toISOString())
      .get();

    for (const d of snap.docs) {
      const r = d.data();
      if (r.done === true) continue;

      const at = Date.parse(String(r.at));
      if (Number.isNaN(at)) continue;
      const snoozed = r.snoozedUntil ? Date.parse(String(r.snoozedUntil)) : 0;
      const due = Math.max(at, Number.isNaN(snoozed) ? 0 : snoozed);
      if (due > now || now - due > WINDOW_MS) continue;

      const workspaceId = d.ref.parent.parent?.id;
      if (!workspaceId) continue;
      checked++;

      // One push per reminder per due time. create() fails if it already exists.
      try {
        await db
          .collection("pushLog")
          .doc(`${workspaceId}_${d.id}_${due}`)
          .create({ createdAt: now });
      } catch {
        continue;
      }

      const recipients = await recipientsFor(workspaceId, r.assignedTo);
      if (recipients.length === 0) continue;

      const res = await sendPush(recipients, {
        type: "reminder",
        title: "Reminder",
        body: String(r.title || "You have a reminder").slice(0, 140),
        url: "/dashboard",
        tag: `reminder-${d.id}`,
      });
      sent += res.sent;
    }

    // Tidy up old de-duplication records.
    const old = await db
      .collection("pushLog")
      .where("createdAt", "<", now - LOG_KEEP_MS)
      .limit(200)
      .get();
    if (!old.empty) {
      const batch = db.batch();
      old.docs.forEach((x) => batch.delete(x.ref));
      await batch.commit();
    }

    return NextResponse.json({ checked, sent });
  } catch (err) {
    console.error("/api/cron/reminders failed:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
