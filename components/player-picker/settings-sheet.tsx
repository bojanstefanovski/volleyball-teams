"use client";

import type { BalanceMode, PlayerConstraint, PlayerFromDb } from "../../lib/types";
import { BottomSheet } from "../shared/bottom-sheet";
import { ConstraintsManager } from "./constraints-manager";

const MODES: { key: BalanceMode; label: string; hint: string }[] = [
  { key: "perCategory", label: "Par poste", hint: "Chaque équipe a un niveau proche en service, réception, passe, attaque, défense et bloc." },
  { key: "overall", label: "Global", hint: "Équilibre uniquement le niveau moyen des équipes." },
  { key: "hybrid", label: "Hybride", hint: "Un mélange des deux : 70 % par poste, 30 % global." },
];

type SettingsSheetProps = {
  open: boolean;
  onClose: () => void;
  presentCount: number;
  numTeams: number;
  onNumTeamsChange: (n: number) => void;
  balanceMode: BalanceMode;
  onBalanceModeChange: (m: BalanceMode) => void;
  players: PlayerFromDb[];
  constraints: PlayerConstraint[];
  onConstraintsChange: (c: PlayerConstraint[]) => void;
};

export function teamSizeHint(players: number, teams: number) {
  if (!players) return "Aucun joueur présent";
  const lo = Math.floor(players / teams);
  const hi = Math.ceil(players / teams);
  return `${lo === hi ? lo : `${lo}–${hi}`} par équipe`;
}

export function SettingsSheet({
  open,
  onClose,
  presentCount,
  numTeams,
  onNumTeamsChange,
  balanceMode,
  onBalanceModeChange,
  players,
  constraints,
  onConstraintsChange,
}: SettingsSheetProps) {
  const mode = MODES.find((m) => m.key === balanceMode) ?? MODES[0];
  const stepBtn =
    "h-11 w-11 rounded-xl bg-white dark:bg-neutral-900 text-2xl font-semibold text-gray-900 dark:text-white shadow-sm disabled:opacity-40 cursor-pointer";

  return (
    <BottomSheet open={open} onClose={onClose} title="Réglages">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-base font-semibold text-gray-900 dark:text-white">Nombre d&apos;équipes</div>
          <div className="text-[13px] text-gray-500 dark:text-neutral-400">
            {presentCount} présents · {teamSizeHint(presentCount, numTeams)}
          </div>
        </div>
        <div className="flex items-center gap-1 rounded-2xl bg-gray-100 dark:bg-neutral-800 p-1">
          <button type="button" className={stepBtn} aria-label="Moins d'équipes" disabled={numTeams <= 2} onClick={() => onNumTeamsChange(numTeams - 1)}>−</button>
          <span className="w-10 text-center text-2xl font-bold tabular-nums text-gray-900 dark:text-white">{numTeams}</span>
          <button type="button" className={stepBtn} aria-label="Plus d'équipes" disabled={numTeams >= 12} onClick={() => onNumTeamsChange(numTeams + 1)}>+</button>
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="text-base font-semibold text-gray-900 dark:text-white">Équilibrage</span>
        <div role="radiogroup" aria-label="Mode d'équilibrage" className="grid grid-cols-3 gap-1 rounded-2xl bg-gray-100 dark:bg-neutral-800 p-1">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              role="radio"
              aria-checked={m.key === balanceMode}
              onClick={() => onBalanceModeChange(m.key)}
              className={`h-10 rounded-xl text-sm font-semibold cursor-pointer ${
                m.key === balanceMode
                  ? "bg-white dark:bg-neutral-950 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-neutral-400"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="m-0 text-[13px] leading-snug text-gray-500 dark:text-neutral-400">{mode.hint}</p>
      </div>

      <ConstraintsManager
        players={players}
        constraints={constraints}
        onConstraintsChange={onConstraintsChange}
        numTeams={numTeams}
      />

      <button
        type="button"
        onClick={onClose}
        className="h-[54px] rounded-2xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-base font-bold cursor-pointer"
      >
        Terminé
      </button>
    </BottomSheet>
  );
}
