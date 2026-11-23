import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect } from "react";
import { tourSteps } from "@/lib/dashboard/constants";

export function TourModal({
  open,
  step,
  onClose,
  onNext,
  onPrev,
  onGoToStep,
}: {
  open: boolean;
  step: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onGoToStep: (i: number) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "ArrowLeft") onPrev();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose, onNext, onPrev]);

  if (!open) return null;
  const current = tourSteps[step];
  if (!current) return null;

  const isFirst = step === 0;
  const isLast = step === tourSteps.length - 1;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Dashboard guided tour"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close tour"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-[var(--muted)] transition hover:bg-[var(--ink)]/5 hover:text-[var(--ink)]"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--teal)] text-sm font-semibold text-white">
            {step + 1}
          </span>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
              Step {step + 1} of {tourSteps.length}
            </p>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--ink)]/10">
              <div
                className="h-full rounded-full bg-[var(--teal)] transition-all duration-300"
                style={{
                  width: `${((step + 1) / tourSteps.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>

        <h3
          className="mt-5 text-2xl leading-tight"
          style={{ fontFamily: "var(--heading-font)" }}
        >
          {current.title}
        </h3>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          {current.body}
        </p>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            onClick={onPrev}
            disabled={isFirst}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--ink)]/15 px-3.5 py-2.5 text-sm transition hover:bg-[var(--ink)]/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Back
          </button>

          <div className="flex items-center gap-1.5">
            {tourSteps.map((_, i) => (
              <button
                key={i}
                onClick={() => onGoToStep(i)}
                aria-label={`Go to step ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === step
                    ? "w-6 bg-[var(--teal)]"
                    : "w-1.5 bg-[var(--ink)]/20 hover:bg-[var(--ink)]/40"
                }`}
              />
            ))}
          </div>

          {isLast ? (
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--deep-blue)] px-3.5 py-2.5 text-sm text-white transition hover:bg-[var(--ink)]"
            >
              Done
              <Check size={16} />
            </button>
          ) : (
            <button
              onClick={onNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--deep-blue)] px-3.5 py-2.5 text-sm text-white transition hover:bg-[var(--ink)]"
            >
              Next
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}