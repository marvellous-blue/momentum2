"use client";
 
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { registerPushToken } from "@/lib/pushClient";
 
// Renders nothing. Saves this device's push token once the user is signed in
// and has allowed notifications (also right after they click "Enable").
export default function PushSetup() {
  useEffect(() => {
    let uid: string | null = null;
    let status: PermissionStatus | null = null;
 
    const attempt = () => {
      if (!uid) return;
      registerPushToken(uid).catch((err) =>
        console.warn("Push registration failed:", err)
      );
    };
 
    const unsub = onAuthStateChanged(auth, (user) => {
      uid = user?.uid ?? null;
      attempt();
    });
 
    if ("permissions" in navigator) {
      navigator.permissions
        .query({ name: "notifications" as PermissionName })
        .then((s) => {
          status = s;
          s.onchange = attempt;
        })
        .catch(() => {});
    }
    window.addEventListener("focus", attempt);
 
    return () => {
      unsub();
      if (status) status.onchange = null;
      window.removeEventListener("focus", attempt);
    };
  }, []);
 
  return null;
}
 
