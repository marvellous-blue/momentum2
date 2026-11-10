"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!email) {
      setMessage("Please enter your email address.");
      setIsError(true);
      return;
    }

    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Check your inbox for a password reset link.");
      setIsError(false);
    } catch (err: any) {
      let msg = "Could not send reset email.";

      if (err.code === "auth/invalid-email") {
        msg = "Please enter a valid email address.";
      } else if (err.code === "auth/missing-email") {
        msg = "Please enter your email address.";
      } else if (err.code === "auth/too-many-requests") {
        msg = "Too many attempts. Please wait a few minutes and try again.";
      }

      setMessage(msg);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[var(--cream)] px-5 py-12 sm:px-8">
      <section className="mx-auto grid max-w-6xl overflow-hidden rounded-[1.75rem] border border-[var(--deep-blue)]/10 bg-[var(--white)] shadow-[0_24px_70px_rgba(18,72,108,0.08)] lg:grid-cols-2">
        <div className="relative hidden min-h-[600px] overflow-hidden lg:block">
          <Image
            src="/images/auth-visual2.jpg"
            alt="A peaceful interior with natural light"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[var(--deep-blue)]/45" />

          <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
            <p className="text-xs uppercase tracking-[0.25em] text-[var(--mint)]">
              A fresh start
            </p>

            <div>
              <p className="mb-5 text-sm text-white/75">Take a moment</p>
              <h1 className="max-w-md font-[var(--heading-font)] text-6xl leading-[1.08]">
                Find your way back.
              </h1>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/80">
                Sometimes all you need is a reset. Get ready to return to
                your Momentum space.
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
              Account recovery
            </p>

            <h2 className="font-[var(--heading-font)] text-4xl leading-tight text-[var(--deep-blue)] sm:text-5xl">
              Forgot your password?
            </h2>

            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              It happens. Enter the email address connected to your account
              to get instructions for resetting your password.
            </p>

            <form onSubmit={handleReset} className="mt-9 space-y-5">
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

              {message && (
                <p className={`text-sm font-medium ${isError ? "text-red-600" : "text-[var(--teal)]"}`}>
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[var(--deep-blue)] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[var(--teal)] disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send reset link"}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[var(--muted)]">
              Remembered your password?{" "}
              <Link href="/login" className="font-semibold text-[var(--teal)] hover:underline">
                Log in
              </Link>
            </p>

            <p className="mt-5 text-center text-sm text-[var(--muted)]">
              New to Momentum?{" "}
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