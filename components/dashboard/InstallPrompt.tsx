"use client";

import { useEffect, useState } from "react";
import { Download, X, Share, Plus } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Detect iOS
    const ios =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIsIOS(ios);

    // Check if already installed (running as PWA)
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    // Listen for Chromium install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    const installed = () => setDeferred(null);
    window.addEventListener("appinstalled", installed);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);

  // Don't show if already installed, or user dismissed
  if (isStandalone || dismissed) return null;

  // Chromium: we have a real install prompt
  if (deferred) {
    async function handleInstall() {
      if (!deferred) return;
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === "accepted") {
        setDeferred(null);
      }
    }

    return (
      <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal)]/5 px-4 py-3">
        <Download size={18} className="shrink-0 text-[var(--teal)]" />
        <p className="min-w-0 flex-1 text-sm text-[var(--deep-blue)]">
          Install Momentum on your device for quick access.
        </p>
        <button
          onClick={handleInstall}
          className="shrink-0 rounded-xl bg-[var(--deep-blue)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          Install
        </button>
        <button
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          className="shrink-0 rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--ink)]/5"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  // iOS: no install prompt event, show manual instructions
  if (isIOS) {
    return (
      <div className="mb-4 rounded-2xl border border-[var(--teal)]/30 bg-[var(--teal)]/5 px-4 py-3">
        <div className="flex items-center gap-3">
          <Download size={18} className="shrink-0 text-[var(--teal)]" />
          <p className="min-w-0 flex-1 text-sm text-[var(--deep-blue)]">
            Add Momentum to your home screen.
          </p>
          <button
            onClick={() => setShowIOSInstructions(!showIOSInstructions)}
            className="shrink-0 rounded-xl bg-[var(--deep-blue)] px-4 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            How
          </button>
          <button
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
            className="shrink-0 rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--ink)]/5"
          >
            <X size={16} />
          </button>
        </div>

        {showIOSInstructions && (
          <div className="mt-3 space-y-2 border-t border-[var(--teal)]/20 pt-3 text-sm text-[var(--deep-blue)]">
            <p className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-semibold">
                1
              </span>
              Tap the <Share size={14} className="inline" /> Share button in Safari
            </p>
            <p className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-semibold">
                2
              </span>
              Scroll down and tap <Plus size={14} className="inline" /> Add to Home Screen
            </p>
            <p className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-semibold">
                3
              </span>
              Tap Add — Momentum will appear on your home screen
            </p>
          </div>
        )}
      </div>
    );
  }

  return null;
}