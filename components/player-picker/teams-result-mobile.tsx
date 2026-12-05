"use client";

import { useState } from "react";
import type { Categories, Gender } from "../../lib/types";
import {
  CATEGORY_LABELS,
  average,
  balanceInfo,
  firstName,
  fr,
  initials,
  playerLevel,
  teamColor,
} from "../../lib/team-balance";
import { IconBack, IconCheck, IconChevron, IconLock, IconRefresh, IconScale, IconSwap } from "../shared/icons";
import { GenderBadge } from "./player-list-mobile";

export type ResultMember = { id: string; name: string; gender: Gender; categories: Categories };

type TeamsResultMobileProps = {
  teams: ResultMember[][];
  subtitle: string;
  lockedIds: Set<string>;
  onBack: () => void;
  onRegenerate: () => void;
  onSave: () => void;
  onSwap: (a: string, b: string) => void;
};

const TONE_CLASSES = {
  ok: "bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-400",
  warn: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400",
  bad: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400",
};

/** Résultat plein écran sur mobile : toutes les équipes, échange en deux taps. */
export function TeamsResultMobile({
  teams,
  subtitle,
  lockedIds,
  onBack,
  onRegenerate,
  onSave,
  onSwap,
}: TeamsResultMobileProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [hintSeen, setHintSeen] = useState(false);

  const balance = balanceInfo(teams);
  const selectedTeam = selected ? teams.findIndex((t) => t.some((m) => m.id === selected)) : -1;
  const selectedName = selected ? teams.flat().find((m) => m.id === selected)?.name : undefined;

  const tap = (id: string, teamIdx: number) => {
    setHintSeen(true);
    if (!selected || selectedTeam === teamIdx) {
      setSelected(selected === id ? null : id);
      return;
    }
    onSwap(selected, id);
    setSelected(null);
  };

  return (
    <div className="md:hidden fixed inset-0 z-40 flex flex-col bg-gray-50 dark:bg-neutral-950 text-gray-900 dark:text-neutral-100">
      <header className="px-5 pt-[calc(env(safe-area-inset-top)+20px)] pb-3.5 flex flex-col gap-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Retour aux joueurs"
            className="h-11 w-11 flex-none rounded-2xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 flex items-center justify-center cursor-pointer"
          >
            <IconBack />
          </button>
          <div className="min-w-0">
            <h1 className="m-0 text-[26px] leading-tight font-bold tracking-tight">{teams.length} équipes</h1>
            <div className="text-[13px] text-gray-500 dark:text-neutral-400 truncate">{subtitle}</div>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 px-3.5 py-3">
          <span className={`h-9 w-9 flex-none rounded-xl flex items-center justify-center ${TONE_CLASSES[balance.tone]}`}>
            <IconScale />
          </span>
          <div className="flex-1 flex flex-col">
            <b className="text-[15px]">{balance.label}</b>
            <span className="text-[13px] text-gray-500 dark:text-neutral-400">Écart max. de niveau : {fr(balance.spread, 2)}</span>
          </div>
          <span className="text-xl font-bold tabular-nums">{fr(balance.mean, 2)}</span>
        </div>
      </header>

      {selected && (
        <div className="mx-4 mb-2.5 flex items-center gap-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 px-3 py-2.5 text-[13px] font-semibold text-indigo-700 dark:text-indigo-300">
          <IconSwap />
          <span className="flex-1">Touchez un joueur d&apos;une autre équipe pour échanger avec {firstName(selectedName ?? "")}</span>
          <button type="button" onClick={() => setSelected(null)} className="px-1.5 py-1.5 font-bold cursor-pointer">
            Annuler
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 pb-4 flex flex-col gap-3">
        {!selected && !hintSeen && (
          <p className="m-0 px-1 text-[13px] text-gray-500 dark:text-neutral-400">
            Astuce : touchez un joueur, puis un joueur d&apos;une autre équipe pour les échanger.
          </p>
        )}
        {teams.map((team, i) => {
          const color = teamColor(i);
          const women = team.filter((m) => m.gender === "F").length;
          const open = !!expanded[i];
          return (
            <article key={i} className="rounded-[20px] bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 px-3.5 pt-3.5 pb-2 flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-[30px] w-2.5 flex-none rounded-md" style={{ background: color }} />
                <div>
                  <h2 className="m-0 text-[19px] font-bold">Équipe {i + 1}</h2>
                  <div className="text-[13px] text-gray-500 dark:text-neutral-400">
                    {team.length} joueurs · {women} F · {team.length - women} M
                  </div>
                </div>
                <div className="ml-auto flex flex-col items-end">
                  <span className="text-2xl font-bold leading-none tabular-nums">{fr(average(team, playerLevel))}</span>
                  <small className="text-[11px] text-gray-500 dark:text-neutral-400">niveau moyen</small>
                </div>
              </div>
              <div>
                {team.map((m) => {
                  const isSel = selected === m.id;
                  const isTarget = !!selected && selectedTeam !== i;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => tap(m.id, i)}
                      aria-pressed={isSel}
                      className={`w-full flex items-center gap-3 h-[50px] px-2 rounded-xl border text-left cursor-pointer ${
                        isSel
                          ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500"
                          : isTarget
                            ? "border-dashed border-indigo-200 dark:border-indigo-900"
                            : "border-transparent"
                      }`}
                    >
                      <span className="h-[34px] w-[34px] flex-none rounded-full bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-neutral-300 flex items-center justify-center text-xs font-bold">
                        {initials(m.name)}
                      </span>
                      <span className="flex-1 min-w-0 truncate text-[15px] font-semibold">{m.name}</span>
                      {lockedIds.has(m.id) && (
                        <span className="text-gray-400 dark:text-neutral-500" title="Contrainte">
                          <IconLock />
                        </span>
                      )}
                      <GenderBadge gender={m.gender} />
                      <span className="w-9 text-right text-[15px] font-semibold tabular-nums text-gray-700 dark:text-neutral-300">
                        {fr(playerLevel(m))}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setExpanded((e) => ({ ...e, [i]: !e[i] }))}
                aria-expanded={open}
                className="self-start flex items-center gap-1.5 p-2 text-[13px] font-semibold text-gray-500 dark:text-neutral-400 cursor-pointer"
              >
                <span className={`inline-flex transition-transform ${open ? "rotate-180" : ""}`}>
                  <IconChevron />
                </span>
                {open ? "Masquer" : "Voir"} le détail par poste
              </button>
              {open && (
                <div className="grid grid-cols-2 gap-x-[18px] gap-y-2.5 px-2 pb-2">
                  {CATEGORY_LABELS.map(([k, label]) => {
                    const v = average(team, (m) => m.categories[k]);
                    return (
                      <div key={k}>
                        <div className="flex justify-between text-xs text-gray-600 dark:text-neutral-400">
                          <span>{label}</span>
                          <b className="text-gray-900 dark:text-white">{fr(v)}</b>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-gray-100 dark:bg-neutral-800 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${v * 10}%`, background: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="grid grid-cols-[1fr_1.6fr] gap-2.5 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+14px)] bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            onRegenerate();
          }}
          className="h-[54px] rounded-2xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <IconRefresh />
          Relancer
        </button>
        <button
          type="button"
          onClick={onSave}
          className="h-[54px] rounded-2xl bg-indigo-600 text-white text-base font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <IconCheck />
          Sauvegarder
        </button>
      </div>
    </div>
  );
}
