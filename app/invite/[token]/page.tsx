"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  findInviteByToken,
  joinWorkspace,
} from "@/lib/dashboard/firestore";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import Link from "next/link";

export default function InvitePage() {
  const params = useParams();
  const router = useRouter();
  const token = (params.token as string) || "";

  const [status, setStatus] = useState<
    "loading" | "joining" | "success" | "error"
  >("loading");
  const [errorMsg, setErrorMsg] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        localStorage.setItem("momentum_pending_invite_token", token);
        router.replace("/login");
        return;
      }

      await new Promise((r) => setTimeout(r, 800));

      try {
        const invite = await findInviteByToken(token);
        if (!invite) {
          setStatus("error");
          setErrorMsg("This invite link is invalid or no longer exists.");
          return;
        }

        if (invite.revoked) {
          setStatus("error");
          setErrorMsg("This invite link has been revoked.");
          return;
        }

        const expires = new Date(invite.expiresAt).getTime();
        if (Number.isFinite(expires) && expires < Date.now()) {
          setStatus("error");
          setErrorMsg("This invite link has expired.");
          return;
        }

        setWorkspaceName("the workspace");
        setStatus("joining");

        const displayName =
          user.displayName || user.email?.split("@")[0] || "Member";

        await joinWorkspace(
          user.uid,
          invite.workspaceId,
          { type: "invite", token },
          displayName
        );

        setStatus("success");
        localStorage.removeItem("momentum_pending_invite_token");

        setTimeout(() => {
          router.replace("/dashboard");
        }, 1500);
      } catch (err: unknown) {
        setStatus("error");
        const msg =
          err instanceof Error ? err.message : "Something went wrong while joining.";
        setErrorMsg(
          msg.includes("permission-denied")
            ? "You don't have permission to join this workspace."
            : "Something went wrong while joining."
        );
      }
    });

    return () => unsubscribe();
  }, [token, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--cream)] px-6 text-[var(--ink)]">
      <div className="w-full max-w-md rounded-3xl border border-[var(--deep-blue)]/10 bg-white p-8 text-center shadow-xl">
        {status === "loading" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--teal)]" />
            <h1 className="mt-6 text-xl font-semibold">Checking invite...</h1>
          </>
        )}

        {status === "joining" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-[var(--teal)]" />
            <h1 className="mt-6 text-xl font-semibold">
              Joining {workspaceName}...
            </h1>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--mint)]">
              <CheckCircle2 size={28} className="text-[var(--deep-blue)]" />
            </div>
            <h1 className="mt-6 text-2xl font-semibold">You're in!</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              You have successfully joined. Redirecting you to the dashboard...
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50">
              <AlertTriangle size={28} className="text-red-500" />
            </div>
            <h1 className="mt-6 text-2xl font-semibold">Unable to join</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">{errorMsg}</p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex rounded-full bg-[var(--deep-blue)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--ink)]"
            >
              Go to Dashboard
            </Link>
          </>
        )}
      </div>
    </div>
  );
}