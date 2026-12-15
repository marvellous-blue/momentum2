"use client";
 
import Image from "next/image";
import Link from "next/link";
import { FcGoogle } from "react-icons/fc";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";
import { auth, googleprovider } from "@/lib/firebase";
import { findInviteByToken } from "@/lib/dashboard/firestore";
 
const INVITE_KEY = "momentum_pending_invite_token";
 
export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
 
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
 
  // Sends the user to a pending invite only if it is still valid.
  // Otherwise the saved token is cleared and they go to the dashboard.
  async function redirectAfterAuth() {
    await waitForAuthReady();
    await new Promise((r) => setTimeout(r, 800));
 
    const token = localStorage.getItem(INVITE_KEY);
    if (token) {
      try {
        const invite = await findInviteByToken(token);
        const expires = invite ? new Date(invite.expiresAt).getTime() : 0;
        const valid =
          invite &&
          !invite.revoked &&
          Number.isFinite(expires) &&
          expires > Date.now();
        if (valid) {
          router.replace(`/invite/${token}`);
          return;
        }
      } catch {}
      localStorage.removeItem(INVITE_KEY);
    }
 
    router.replace("/dashboard");
  }
 
  async function handleGoogleSignIn() {
    setError(null);
    setLoading(true);
 
    try {
      const result = await signInWithPopup(auth, googleprovider);
 
      if (result.user) {
        await redirectAfterAuth();
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unable to connect with Google.";
      setError(message);
      setLoading(false);
    }
  }
 
  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
 
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
 
    setLoading(true);
 
    try {
      await signInWithEmailAndPassword(auth, email, password);
      await redirectAfterAuth();
    } catch (err: any) {
      let message = "Unable to log in.";
 
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        message = "Incorrect email or password.";
      } else if (err.code === "auth/user-not-found") {
        message = "No account found with this email. Try signing up.";
      } else if (err.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (err.code === "auth/too-many-requests") {
        message = "Too many attempts. Please wait a few minutes and try again.";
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
        <div className="relative hidden min-h-[650px] overflow-hidden lg:block">
          <Image
            src="/images/auth-visual3.jpg"
            alt="A peaceful interior with natural light"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[var(--deep-blue)]/45" />
 
          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--mint)]">
              Welcome back
            </p>
 
            <div>
              <p className="mb-5 text-sm text-white/75">Pick up where</p>
              <h1 className="max-w-md font-[var(--heading-font)] text-6xl leading-[1.08]">
                You left off.
              </h1>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/80">
                Your tasks, reminders and notes are waiting. Come back to
                your space and continue at your own pace.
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
              Your space awaits
            </p>
 
            <h2 className="font-[var(--heading-font)] text-4xl leading-tight text-[var(--deep-blue)] sm:text-5xl">
              Welcome back.
            </h2>
 
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Log in to continue organising your day.
            </p>
 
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
 
            <form onSubmit={handleEmailLogin} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-[var(--ink)]">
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
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="block text-sm font-medium text-[var(--ink)]">
                    Password
                  </label>
                  <Link href="/forgot-password" className="text-xs font-medium text-[var(--teal)] hover:underline">
                    Forgot password?
                  </Link>
                </div>
 
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full border border-[var(--deep-blue)]/15 bg-[var(--cream)]/30 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/65 focus:border-[var(--teal)] focus:ring-4 focus:ring-[var(--mint)]/20"
                />
              </div>
 
              {error && (
                <p className="text-sm text-red-600 font-medium">
                  {error}
                </p>
              )}
 
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[var(--deep-blue)] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[var(--teal)] disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Log in"}
              </button>
            </form>
 
            <p className="mt-8 text-center text-sm text-[var(--muted)]">
              Don't have an account?{" "}
              <Link href="/create-account" className="font-semibold text-[var(--teal)] hover:underline">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
 
