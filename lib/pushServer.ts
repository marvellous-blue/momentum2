import { adminDb, adminMessaging } from "@/lib/firebaseAdmin";

// SERVER ONLY. Sends a data-only push to every saved device of the given users.
export async function sendPush(
  uids: string[],
  data: Record<string, string>
): Promise<{ sent: number }> {
  const db = adminDb();
  const targets: { uid: string; token: string }[] = [];

  for (const uid of uids) {
    const snap = await db
      .collection("users")
      .doc(uid)
      .collection("pushTokens")
      .get();
    snap.forEach((d) => targets.push({ uid, token: d.id }));
  }

  if (targets.length === 0) return { sent: 0 };

  const res = await adminMessaging().sendEachForMulticast({
    tokens: targets.map((t) => t.token),
    data,
    webpush: { headers: { Urgency: "high", TTL: "86400" } },
  });

  // Remove tokens that no longer work (app uninstalled, permission removed).
  const dead: { uid: string; token: string }[] = [];
  res.responses.forEach((r, i) => {
    if (r.success) return;
    const code = r.error?.code;
    if (
      code === "messaging/registration-token-not-registered" ||
      code === "messaging/invalid-registration-token"
    ) {
      dead.push(targets[i]);
    }
  });
  await Promise.all(
    dead.map((t) =>
      db
        .collection("users")
        .doc(t.uid)
        .collection("pushTokens")
        .doc(t.token)
        .delete()
        .catch(() => {})
    )
  );

  return { sent: res.successCount };
}