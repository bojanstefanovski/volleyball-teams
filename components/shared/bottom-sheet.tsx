"use client";

import { useEffect } from "react";

type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
};

/** Feuille qui monte du bas sur mobile, fenêtre centrée sur desktop. */
export function BottomSheet({ open, onClose, title, children }: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        className="absolute inset-0 bg-black/45 dark:bg-black/60 animate-[fade_.2s_ease] cursor-default"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full md:max-w-md max-h-[88dvh] overflow-y-auto bg-white dark:bg-neutral-900 rounded-t-[28px] md:rounded-3xl px-5 pt-2.5 pb-[calc(env(safe-area-inset-bottom)+24px)] md:pb-6 shadow-[0_-12px_40px_rgba(17,24,39,0.18)] animate-[sheet-up_.26s_cubic-bezier(.2,.8,.2,1)] md:animate-[fade_.2s_ease] flex flex-col gap-5"
      >
        <div className="h-1.5 w-10 rounded-full bg-gray-300 dark:bg-neutral-700 self-center md:hidden" />
        {title && (
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="h-11 w-11 rounded-2xl bg-gray-100 dark:bg-neutral-800 flex items-center justify-center text-gray-700 dark:text-neutral-300 cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>
            </button>
          </div>
        )}
        {children}
      </section>
    </div>
  );
}
