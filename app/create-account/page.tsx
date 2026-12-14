"use client";

import Image from "next/image";
import Link from "next/link";
import { FcGoogle } from "react-icons/fc";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithPopup,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, googleprovider, db } from "@/lib/firebase";
import { syncPublicProfile } from "@/lib/dashboard/firestore";

export default function CreateAccount() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const router = useRouter();

  const pendingInvite =
    typeof window !== "undefined"
      ? localStorage.getItem("momentum_pending_invite_token")
      : null;

  function waitForAuthReady(): Promise<void> {
    return new Promise((resolve) => {
      const unsub = onAuthStateChanged(auth, (user) => {
        if (user) {
          unsub();
          resolve();
        }
      });
    });
  }

  async function redirectAfterAuth() {
    await waitForAuthReady();
    await new Promise((r) => setTimeout(r, 800));
    if (pendingInvite) {
      router.replace(`/invite/${pendingInvite}`);
    } else {
      router.replace("/dashboard");
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setLoading(true);

    try {
      const result = await signInWithPopup(auth, googleprovider);
      if (result.user) {
        const displayName =
          result.user.displayName ||
          result.user.email?.split("@")[0] ||
          "Member";
        try {
          await setDoc(
            doc(db, "users", result.user.uid),
            {
              fullName: displayName,
              email: result.user.email || "",
              createdAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } catch {}
        try {
          await syncPublicProfile(result.user.uid, displayName);
        } catch {}
        await redirectAfterAuth();
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unable to connect with Google.";
      setError(message);
      setLoading(false);
    }
  }

  async function handleEmailSignUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName || !email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        fullName,
        email,
        createdAt: new Date().toISOString(),
      });

      try {
        await syncPublicProfile(user.uid, fullName);
      } catch {}

      await redirectAfterAuth();
    } catch (err: any) {
      let message = "Unable to create account.";

      if (err.code === "auth/weak-password") {
        message =
          "Your password is too weak. Please use at least 6 characters.";
      } else if (err.code === "auth/email-already-in-use") {
        message = "This email is already registered. Try logging in instead.";
      } else if (err.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      setLoading(false);
    }
  }

  return (
    <main className="bg-[var(--cream)] px-5 py-12 sm:px-8">
      <section className="mx-auto grid max-w-6xl overflow-hidden rounded-[1.75rem] border border-[var(--deep-blue)]/10 bg-[var(--white)] shadow-[0_24px_70px_rgba(18,72,108,0.08)] lg:grid-cols-2">
        <div className="relative hidden min-h-[720px] overflow-hidden lg:block">
          <Image
            src="/images/auth-visual.jpg"
            alt="A peaceful interior with natural light"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[var(--deep-blue)]/45" />

          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--mint)]">
              A little more clarity
            </p>

            <div>
              <p className="mb-5 text-sm text-white/75">Make room for</p>
              <h1 className="max-w-md font-[var(--heading-font)] text-6xl leading-[1.08]">
                What matters today.
              </h1>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/80">
                Bring your tasks, reminders and notes together. Start with
                what you need today, one step at a time.
              </p>
            </div>

            <p className="text-xs tracking-[0.18em] text-white/65">
              MOMENTUM · MAKE TODAY COUNT
            </p>
          </div>
        </div>

        <div className="flex items-center px-7 py-12 sm:px-12 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--teal)]">
              Get started
            </p>

            <h2 className="font-[var(--heading-font)] text-4xl leading-tight text-[var(--deep-blue)] sm:text-5xl">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Set up your space and give your day a little more direction.
            </p>

            {pendingInvite && (
              <div className="mt-4 rounded-lg bg-[var(--mint)]/20 px-4 py-3 text-sm text-[var(--deep-blue)]">
                Create an account to join the workspace you were invited to.
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="mt-8 flex w-full items-center justify-center gap-3 border border-[var(--deep-blue)]/15 bg-white px-5 py-3.5 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--cream)]/40 disabled:opacity-60"
            >
              <FcGoogle className="h-5 w-5" />
              {loading ? "Connecting..." : "Continue with Google"}
            </button>

            <div className="my-7 flex items-center gap-4">
              <span className="h-px flex-1 bg-[var(--deep-blue)]/10" />
              <span className="text-xs text-[var(--muted)]">
                OR CONTINUE WITH EMAIL
              </span>
              <span className="h-px flex-1 bg-[var(--deep-blue)]/10" />
            </div>

            <form onSubmit={handleEmailSignUp} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-[var(--ink)]"
                >
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full border border-[var(--deep-blue)]/15 bg-[var(--cream)]/30 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/65 focus:border-[var(--teal)] focus:ring-4 focus:ring-[var(--mint)]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[var(--ink)]"
                >
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[var(--deep-blue)]/15 bg-[var(--cream)]/30 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/65 focus:border-[var(--teal)] focus:ring-4 focus:ring-[var(--mint)]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-[var(--ink)]"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full border border-[var(--deep-blue)]/15 bg-[var(--cream)]/30 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/65 focus:border-[var(--teal)] focus:ring-4 focus:ring-[var(--mint)]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2 block text-sm font-medium text-[var(--ink)]"
                >
                  Confirm password
                </label>
                <input
                  id="confirm-password"
                  name="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter your password again"
                  className="w-full border border-[var(--deep-blue)]/15 bg-[var(--cream)]/30 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/65 focus:border-[var(--teal)] focus:ring-4 focus:ring-[var(--mint)]/20"
                />
              </div>

              {error && (
                <p className="text-sm font-medium text-red-600">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[var(--deep-blue)] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[var(--teal)] disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[var(--muted)]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-[var(--teal)] hover:underline"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}