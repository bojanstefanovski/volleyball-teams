"use client";

import { useEffect, useState } from "react";
import { BottomSheet } from "../shared/bottom-sheet";
import { IconCheck } from "../shared/icons";

type SaveSessionSheetProps = {
  open: boolean;
  onClose: () => void;
  teamsCount: number;
  playersCount: number;
  onSave: (name: string) => Promise<void>;
  onShowScores: () => void;
};

/** Remplace prompt()/alert() pour nommer et sauvegarder une séance. */
export function SaveSessionSheet({
  open,
  onClose,
  teamsCount,
  playersCount,
  onSave,
  onShowScores,
}: SaveSessionSheetProps) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");

  useEffect(() => {
    if (open) {
      setName("Séance du " + new Date().toLocaleDateString("fr-FR"));
      setStatus("idle");
    }
  }, [open]);

  const matches = (teamsCount * (teamsCount - 1)) / 2;

  const submit = async () => {
    setStatus("saving");
    try {
      await onSave(name.trim() || "Séance du " + new Date().toLocaleDateString("fr-FR"));
      setStatus("done");
    } catch (e) {
      console.error("createSession failed:", e);
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <BottomSheet open={open} onClose={onClose}>
        <div className="flex flex-col items-center gap-3.5 pt-3 text-center">
          <span className="h-16 w-16 rounded-full bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-400 flex items-center justify-center">
            <IconCheck size={30} />
          </span>
          <h2 className="m-0 text-2xl font-bold text-gray-900 dark:text-white">Séance sauvegardée</h2>
          <p className="m-0 text-[15px] leading-snug text-gray-500 dark:text-neutral-400">
            « {name} » · {matches} matchs créés.
          </p>
          <div className="flex w-full flex-col gap-2.5 pt-2">
            <button type="button" onClick={onShowScores} className="h-[54px] rounded-2xl bg-indigo-600 text-white text-base font-bold cursor-pointer">
              Saisir les scores
            </button>
            <button type="button" onClick={onClose} className="h-[54px] rounded-2xl border border-gray-200 dark:border-neutral-800 text-base font-bold text-gray-900 dark:text-white cursor-pointer">
              Fermer
            </button>
          </div>
        </div>
      </BottomSheet>
    );
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Sauvegarder">
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-gray-700 dark:text-neutral-300">Nom de la séance</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-[52px] w-full rounded-2xl border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-4 text-base text-gray-900 dark:text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
        />
      </label>
      <div className="grid grid-cols-3 gap-2">
        {[
          [teamsCount, "équipes"],
          [playersCount, "joueurs"],
          [matches, "matchs créés"],
        ].map(([n, label]) => (
          <div key={label} className="rounded-2xl bg-gray-100 dark:bg-neutral-800 p-3 flex flex-col">
            <span className="text-[22px] font-bold tabular-nums text-gray-900 dark:text-white">{n}</span>
            <span className="text-[13px] text-gray-500 dark:text-neutral-400">{label}</span>
          </div>
        ))}
      </div>
      {status === "error" && (
        <p className="m-0 text-sm text-red-600 dark:text-red-400">Échec de la sauvegarde. Réessayez.</p>
      )}
      <div className="grid grid-cols-[1fr_1.6fr] gap-2.5">
        <button type="button" onClick={onClose} className="h-[54px] rounded-2xl border border-gray-200 dark:border-neutral-800 text-base font-bold text-gray-900 dark:text-white cursor-pointer">
          Annuler
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={status === "saving"}
          className="h-[54px] rounded-2xl bg-indigo-600 text-white text-base font-bold disabled:opacity-60 cursor-pointer"
        >
          {status === "saving" ? "Sauvegarde…" : "Sauvegarder"}
        </button>
      </div>
    </BottomSheet>
  );
}
