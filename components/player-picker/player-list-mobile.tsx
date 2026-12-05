"use client";

import type { PlayerFromDb } from "../../lib/types";
import { fr, playerLevel } from "../../lib/team-balance";
import { IconCheck, IconPen } from "../shared/icons";

type PlayerListMobileProps = {
  loading: boolean;
  players: PlayerFromDb[];
  onToggle: (player: PlayerFromDb) => void;
  onEdit: (player: PlayerFromDb) => void;
};

export function GenderBadge({ gender }: { gender: "M" | "F" }) {
  return (
    <span
      className={`h-6 w-6 flex-none rounded-lg flex items-center justify-center text-xs font-bold ${
        gender === "F"
          ? "bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300"
          : "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
      }`}
    >
      {gender}
    </span>
  );
}

export function PlayerListMobile({
  loading,
  players,
  onToggle,
  onEdit,
}: PlayerListMobileProps) {
  if (loading) {
    return <div className="md:hidden px-5 py-4 text-gray-500 dark:text-neutral-400 text-sm">Chargement…</div>;
  }
  if (players.length === 0) {
    return <div className="md:hidden px-5 py-10 text-center text-gray-500 dark:text-neutral-400 text-sm">Aucun joueur ne correspond.</div>;
  }

  return (
    <ul className="md:hidden flex flex-col gap-1.5 px-3">
      {players.map((p) => {
        const isOn = !!p.checked;
        return (
          <li
            key={p._id}
            className={`flex items-center rounded-2xl border transition-colors ${
              isOn
                ? "bg-white dark:bg-neutral-900 border-indigo-200 dark:border-indigo-900 shadow-sm"
                : "border-transparent"
            }`}
          >
            <button
              type="button"
              onClick={() => onToggle(p)}
              aria-pressed={isOn}
              className="flex-1 min-w-0 flex items-center gap-3 h-[60px] pl-3.5 pr-1 text-left cursor-pointer"
            >
              <span
                className={`h-[26px] w-[26px] flex-none rounded-full border-2 flex items-center justify-center transition-colors ${
                  isOn
                    ? "bg-indigo-600 border-indigo-600 text-white"
                    : "bg-white dark:bg-neutral-900 border-gray-300 dark:border-neutral-700"
                }`}
              >
                {isOn && <IconCheck size={15} />}
              </span>
              <span className="flex-1 min-w-0 truncate text-base font-semibold text-gray-900 dark:text-neutral-100">
                {p.name}
              </span>
              <GenderBadge gender={p.gender} />
              <span className="w-9 text-right text-[15px] font-semibold tabular-nums text-gray-700 dark:text-neutral-300">
                {fr(playerLevel(p))}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(p)}
              aria-label={`Modifier ${p.name}`}
              className="mr-1.5 h-11 w-11 flex-none rounded-xl flex items-center justify-center text-gray-400 dark:text-neutral-500 cursor-pointer"
            >
              <IconPen />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
