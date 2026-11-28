"use client";

import { useState } from "react";
import { ArrowRight, Mail, Check, Clock, MapPin } from "lucide-react";
import { submitContactMessage } from "@/lib/contact";

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      await submitContactMessage(form);
      setStatus("sent");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus("error");
      setErrorMsg("Something went wrong. Please try again.");
    }
  }

  return (
    <main className="min-h-screen bg-[var(--cream)] text-[var(--ink)]">
      <div className="mx-auto max-w-6xl px-6">
        <section className="py-16 md:py-24">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-widest text-[var(--teal)]">
              Get in touch
            </p>

            <h1
              className="mt-4 text-5xl leading-none tracking-tight md:text-7xl"
              style={{ fontFamily: "var(--heading-font)" }}
            >
              We'd like to
              <br />
              <span className="font-light italic text-[var(--muted)]">
                hear from you.
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-[var(--muted)]">
              Have a question, feedback, or an idea for Momentum? Send us a
              message. We read every single one.
            </p>
          </div>
        </section>
      </div>

      <section className="px-6 pb-20">
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_340px]">
          <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6 shadow-sm sm:p-10">
            {status === "sent" ? (
              <div className="py-10 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--mint)]">
                  <Check size={24} className="text-[var(--deep-blue)]" />
                </div>

                <h3
                  className="mt-6 text-3xl tracking-tight"
                  style={{ fontFamily: "var(--heading-font)" }}
                >
                  Message sent.
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[var(--muted)]">
                  Thanks for reaching out. We'll get back to you at the email
                  you provided.
                </p>

                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-7 rounded-full border border-[var(--ink)]/15 px-6 py-3 text-sm hover:bg-[var(--cream)]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="text-xs font-medium uppercase tracking-widest text-[var(--muted)]"
                    >
                      Your name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Enter your name"
                      className="mt-2 w-full rounded-2xl border border-[var(--ink)]/10 bg-[var(--cream)]/40 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/50 focus:border-[var(--teal)] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="text-xs font-medium uppercase tracking-widest text-[var(--muted)]"
                    >
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-2xl border border-[var(--ink)]/10 bg-[var(--cream)]/40 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/50 focus:border-[var(--teal)] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="text-xs font-medium uppercase tracking-widest text-[var(--muted)]"
                  >
                    Subject
                  </label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                    placeholder="What is this about?"
                    className="mt-2 w-full rounded-2xl border border-[var(--ink)]/10 bg-[var(--cream)]/40 px-4 py-3.5 text-sm outline-none transition placeholder:text-[var(--muted)]/50 focus:border-[var(--teal)] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="text-xs font-medium uppercase tracking-widest text-[var(--muted)]"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    required
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Write your message here..."
                    className="mt-2 w-full resize-y rounded-2xl border border-[var(--ink)]/10 bg-[var(--cream)]/40 px-4 py-3.5 text-sm leading-6 outline-none transition placeholder:text-[var(--muted)]/50 focus:border-[var(--teal)] focus:bg-white"
                  />
                </div>

                {status === "error" && (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[var(--muted)]">
                    We usually reply within 24 hours.
                  </p>
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--deep-blue)] px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[var(--ink)] disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending…" : "Send message"}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--mint)]">
                <Mail size={18} className="text-[var(--deep-blue)]" />
              </div>
              <h3
                className="mt-4 text-lg text-[var(--deep-blue)]"
                style={{ fontFamily: "var(--heading-font)" }}
              >
                Email us
              </h3>
              <a
                href="mailto:momentumofficial1214@gmail.com"
                className="mt-2 block break-all text-sm text-[var(--muted)] hover:text-[var(--teal)]"
              >
                momentumofficial1214@gmail.com
              </a>
            </div>

            <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--mint)]">
                <Clock size={18} className="text-[var(--deep-blue)]" />
              </div>
              <h3
                className="mt-4 text-lg text-[var(--deep-blue)]"
                style={{ fontFamily: "var(--heading-font)" }}
              >
                Response time
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Usually within 24 hours, Monday to Friday.
              </p>
            </div>

            <div className="rounded-3xl border border-[var(--ink)]/10 bg-white p-6">
              <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--mint)]">
                <MapPin size={18} className="text-[var(--deep-blue)]" />
              </div>
              <h3
                className="mt-4 text-lg text-[var(--deep-blue)]"
                style={{ fontFamily: "var(--heading-font)" }}
              >
                Based in
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Lagos, Nigeria
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}