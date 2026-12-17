"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, Plus, Star, X } from "lucide-react";

type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  rating: number;
};

// Shown until the first approved testimonial exists in Firestore.
const seed: Testimonial[] = [
  {
    id: "seed-1",
    quote:
      "Momentum helped our small student group stop losing track of who was doing what. The share code is a lifesaver.",
    name: "Ada O.",
    role: "Student Group Leader",
    rating: 5,
  },
  {
    id: "seed-2",
    quote:
      "I freelance alone, but I still needed a quiet place to see my day. The weekly digest keeps me honest.",
    name: "Tunde A.",
    role: "Freelance Designer",
    rating: 5,
  },
  {
    id: "seed-3",
    quote:
      "Assigning tasks and seeing that the person has actually seen them removes so much back-and-forth.",
    name: "Sarah M.",
    role: "Small Team Manager",
    rating: 5,
  },
];

const MAX_QUOTE = 280;

function Stars({ value }: { value: number }) {
  return (
    <div className="flex gap-1 text-[var(--teal)]" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={14}
          fill={n <= value ? "currentColor" : "none"}
          className={n <= value ? "" : "opacity-30"}
        />
      ))}
    </div>
  );
}

export default function Testimonials() {
  const [items, setItems] = useState<Testimonial[]>(seed);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [website, setWebsite] = useState(""); // hidden spam trap
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/testimonials")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.testimonials)) return;
        if (data.testimonials.length > 0) setItems(data.testimonials);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;

    if (!name.trim()) return setError("Add your name so people know who said it.");
    if (quote.trim().length < 20)
      return setError("Write at least a sentence (20 characters) about your experience.");

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, quote, rating, website }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Could not send your testimonial. Please try again.");
      }
      setName("");
      setRole("");
      setQuote("");
      setRating(5);
      setOpen(false);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const field =
    "mt-1.5 w-full rounded-xl border border-[var(--deep-blue)]/15 bg-white px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60";

  return (
    <div className="columns-1 gap-5 md:columns-2 lg:columns-3">
      <div className="mb-5 break-inside-avoid">
        {open ? (
          <form
            onSubmit={onSubmit}
            className="swap rounded-2xl border border-[var(--teal)]/40 bg-white p-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl text-[var(--deep-blue)]">
                Share your experience
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close form"
                className="rounded-full p-1.5 text-[var(--muted)] hover:bg-[var(--cream)]"
              >
                <X size={18} />
              </button>
            </div>

            <label className="mt-5 block text-sm font-medium text-[var(--deep-blue)]">
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                placeholder="Ada O."
                className={field}
              />
            </label>

            <label className="mt-4 block text-sm font-medium text-[var(--deep-blue)]">
              What you do <span className="font-normal text-[var(--muted)]">(optional)</span>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                maxLength={40}
                placeholder="Freelance designer"
                className={field}
              />
            </label>

            {/* Spam trap: real people never see or fill this in. */}
            <div className="hidden" aria-hidden="true">
              <label>
                Website
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
            </div>

            <div className="mt-4">
              <p className="text-sm font-medium text-[var(--deep-blue)]">Your rating</p>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    aria-pressed={n === rating}
                    className="rounded-lg p-1 text-[var(--teal)]"
                  >
                    <Star size={24} fill={n <= rating ? "currentColor" : "none"} />
                  </button>
                ))}
              </div>
            </div>

            <label className="mt-4 block text-sm font-medium text-[var(--deep-blue)]">
              Your testimonial
              <textarea
                value={quote}
                onChange={(e) => setQuote(e.target.value.slice(0, MAX_QUOTE))}
                rows={4}
                placeholder="What changed for you after using Momentum?"
                className={`${field} resize-none`}
              />
              <span className="mt-1 block text-right text-xs font-normal text-[var(--muted)]">
                {quote.length}/{MAX_QUOTE}
              </span>
            </label>

            {error && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full rounded-full bg-[var(--deep-blue)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--ink)] disabled:opacity-60"
            >
              {submitting ? "Sending…" : "Send my testimonial"}
            </button>
          </form>
        ) : sent ? (
          <div className="swap rounded-2xl border border-[var(--teal)]/40 bg-[var(--mint)]/25 p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--deep-blue)] text-white">
              <Check size={18} />
            </span>
            <h3 className="font-display mt-5 text-2xl leading-snug text-[var(--deep-blue)]">
              Thank you!
            </h3>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Your testimonial has been sent. It will appear here once it has been reviewed.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-4 text-sm font-semibold text-[var(--teal)] hover:underline"
            >
              Add another
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group flex w-full flex-col items-start rounded-2xl border-2 border-dashed border-[var(--teal)]/50 bg-[var(--mint)]/20 p-6 text-left hover:border-[var(--teal)] hover:bg-[var(--mint)]/35"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--deep-blue)] text-white transition group-hover:rotate-90">
              <Plus size={18} />
            </span>
            <span className="font-display mt-5 text-2xl leading-snug text-[var(--deep-blue)]">
              Used Momentum? Add your testimonial.
            </span>
            <span className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Two minutes. We review each one before it goes on this wall.
            </span>
          </button>
        )}
      </div>

      {items.map((t) => (
        <figure
          key={t.id}
          className="mb-5 break-inside-avoid rounded-2xl border border-[var(--deep-blue)]/10 bg-white p-6"
        >
          <Stars value={t.rating} />
          <blockquote className="mt-4 text-base leading-7 text-[var(--ink)]">
            &ldquo;{t.quote}&rdquo;
          </blockquote>
          <figcaption className="mt-6 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--teal)]/10 text-sm font-semibold text-[var(--teal)]">
              {t.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--deep-blue)]">{t.name}</p>
              <p className="truncate text-xs text-[var(--muted)]">{t.role}</p>
            </div>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}