"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, Star, X } from "lucide-react";

type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  rating: number;
};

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

const STORAGE_KEY = "momentum-testimonials";
const MAX_QUOTE = 280;

/* ------------------------------------------------------------------
   Storage layer. Right now testimonials are saved in this browser only.
   When you add a database, replace just these two functions with calls
   to your API (e.g. fetch("/api/testimonials")). Nothing else changes.
------------------------------------------------------------------- */
async function loadAdded(): Promise<Testimonial[]> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

async function saveAdded(list: Testimonial[]): Promise<void> {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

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
  const [added, setAdded] = useState<Testimonial[]>([]);
  const [open, setOpen] = useState(false);
  const [newestId, setNewestId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");
  const [rating, setRating] = useState(5);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAdded().then(setAdded);
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanQuote = quote.trim();
    const cleanName = name.trim();

    if (!cleanName) return setError("Add your name so people know who said it.");
    if (cleanQuote.length < 20)
      return setError("Write at least a sentence (20 characters) about your experience.");

    const entry: Testimonial = {
      id: crypto.randomUUID(),
      quote: cleanQuote,
      name: cleanName,
      role: role.trim() || "Momentum user",
      rating,
    };

    const next = [entry, ...added];
    setAdded(next);
    setNewestId(entry.id);
    await saveAdded(next);

    setName("");
    setRole("");
    setQuote("");
    setRating(5);
    setError("");
    setOpen(false);
  }

  async function remove(id: string) {
    const next = added.filter((t) => t.id !== id);
    setAdded(next);
    await saveAdded(next);
  }

  const all = [...added, ...seed];
  const field =
    "mt-1.5 w-full rounded-xl border border-[var(--deep-blue)]/15 bg-white px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/60";

  return (
    <div className="columns-1 gap-5 md:columns-2 lg:columns-3">
      {/* Add-yours card sits first in the wall */}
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
              className="mt-5 w-full rounded-full bg-[var(--deep-blue)] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[var(--ink)]"
            >
              Add my testimonial
            </button>
          </form>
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
              Two minutes, and it appears on this wall straight away.
            </span>
          </button>
        )}
      </div>

      {all.map((t) => {
        const mine = added.some((a) => a.id === t.id);
        return (
          <figure
            key={t.id}
            className={`mb-5 break-inside-avoid rounded-2xl border bg-white p-6 ${
              t.id === newestId
                ? "swap border-[var(--teal)]"
                : "border-[var(--deep-blue)]/10"
            }`}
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
              {mine && (
                <button
                  type="button"
                  onClick={() => remove(t.id)}
                  className="ml-auto rounded-full px-3 py-1 text-xs text-[var(--muted)] hover:bg-[var(--cream)] hover:text-[var(--deep-blue)]"
                >
                  Remove
                </button>
              )}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}