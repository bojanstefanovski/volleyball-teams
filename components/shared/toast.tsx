"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Petit message temporaire en bas de l'écran (remplace alert()). */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((msg: string) => {
    setMessage(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 2400);
  }, []);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const node = message ? (
    <div
      role="status"
      className="fixed left-1/2 -translate-x-1/2 bottom-[calc(env(safe-area-inset-bottom)+150px)] md:bottom-8 z-[60] max-w-[calc(100%-32px)] rounded-2xl bg-gray-900 dark:bg-neutral-100 px-4 py-3 text-sm font-semibold text-white dark:text-neutral-900 shadow-xl pointer-events-none animate-[fade_.2s_ease]"
    >
      {message}
    </div>
  ) : null;

  return { toast: node, showToast: show };
}
