import { getApp } from "firebase/app";
import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { doc, setDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const CACHE_KEY = "momentum_push_reg";
const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;

// Gets this device's push token and saves it under the signed-in user.
// Safe to call many times: it only writes again if the token or user changed.
export async function registerPushToken(uid: string): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (!("serviceWorker" in navigator) || !("Notification" in window)) return null;
  if (Notification.permission !== "granted") return null;
  if (!(await isSupported())) return null;

  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
  if (!vapidKey) {
    console.warn("NEXT_PUBLIC_FIREBASE_VAPID_KEY is not set.");
    return null;
  }

  const registration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;

  const token = await getToken(getMessaging(getApp()), {
    vapidKey,
    serviceWorkerRegistration: registration,
  });
  if (!token) return null;

  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (
      cached &&
      cached.token === token &&
      cached.uid === uid &&
      Date.now() - cached.at < REFRESH_MS
    ) {
      return token;
    }
  } catch {}

  await setDoc(
    doc(db, "users", uid, "pushTokens", token),
    {
      uid,
      updatedAt: Timestamp.now(),
      userAgent: navigator.userAgent.slice(0, 200),
    },
    { merge: true }
  );

  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ token, uid, at: Date.now() })
    );
  } catch {}

  return token;
}