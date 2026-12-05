/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { buildBalancedMixedTeams } from "../../scripts/voley_teams";
import { SessionDetail } from "../sessions/session-detail";
import type { PlayerFromDb, BalanceMode, SortKey, SortDir, PlayerConstraint } from "../../lib/types";
import { StepperInput } from "../shared/stepper-input";
import { EditPanel } from "./edit-panel";
import { PlayerTableDesktop } from "./player-table-desktop";
import { PlayerListMobile } from "./player-list-mobile";
import { TeamsResult } from "./teams-result";
import { ConstraintsManager } from "./constraints-manager";
import { SettingsSheet, teamSizeHint } from "./settings-sheet";
import { TeamsResultMobile, type ResultMember } from "./teams-result-mobile";
import { SaveSessionSheet } from "./save-session-sheet";
import { usePersistentState } from "../../lib/use-persistent-state";
import { balanceInfo, firstName, fr } from "../../lib/team-balance";
import { useToast } from "../shared/toast";
import { IconBack, IconPulse, IconSearch, IconSliders } from "../shared/icons";

type ChipFilter = "all" | "on" | "F" | "M";

const isMobile = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

export default function PlayerPicker() {
  const resultRef = useRef<HTMLDivElement | null>(null);

  // 🔎 Fetch players
  const playersFromDb = useQuery(api.players.list, { onlyChecked: false });
  const toggleCheckedMut = useMutation(api.players.toggleChecked);
  const upsertOneMut = useMutation(api.players.upsertOne);
  const uncheckAllMut = useMutation(api.players.uncheckAll);

  // 🔎 Séances / matchs
  const createSessionMut = useMutation(api.sessions.createSessionWithTeams);

  const [filter, setFilter] = useState("");
  const [numTeams, setNumTeams] = usePersistentState<number>("picker.numTeams", 4);
  const [teams, setTeams] = usePersistentState<
    ReturnType<typeof buildBalancedMixedTeams> | null
  >("picker.teams", null);
  const [error, setError] = useState<string | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<PlayerFromDb | null>(null);
  const [saving, setSaving] = useState(false);

  const [bulkBusy, setBulkBusy] = useState(false);

  // session courante affichée sous le générateur
  const [currentSessionId, setCurrentSessionId] =
    useState<Id<"sessions"> | null>(null);

  // tri tableau
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  // Mode d'équilibrage (si ton algo le gère côté options)
  const [balanceMode, setBalanceMode] =
    useState<BalanceMode>("perCategory");
  const [hybridAlpha, setHybridAlpha] = useState<number>(0.3);

  const [showAverages, setShowAverages] = useState<boolean>(false);

  // Mobile : filtre par puces, feuilles et écran de résultat
  const [chipFilter, setChipFilter] = useState<ChipFilter>("all");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [scoresOpen, setScoresOpen] = useState(false);
  const { toast, showToast } = useToast();
  
  // Contraintes pour forcer des joueurs à jouer ensemble
  const [constraints, setConstraints] = usePersistentState<PlayerConstraint[]>("picker.constraints", []);

  const loading = playersFromDb === undefined;
  
  // Memoize players array to prevent unnecessary re-renders
  const players = useMemo(
    () => playersFromDb ?? [],
    [playersFromDb]
  );

  // filtre + tri
  const visible = useMemo(() => {
    const f = filter.trim().toLowerCase();
    const base = players.filter((p) => {
      if (f && !p.name.toLowerCase().includes(f)) return false;
      if (chipFilter === "on") return p.checked;
      if (chipFilter === "F" || chipFilter === "M") return p.gender === chipFilter;
      return true;
    });
    const factor = sortDir === "asc" ? 1 : -1;

    const getVal = (p: PlayerFromDb): string | number => {
      if (sortKey === "name") return p.name;
      return p.categories[sortKey];
    };

    return [...base].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === "string" && typeof vb === "string") {
        const cmp = va.localeCompare(vb, "fr", { sensitivity: "base" });
        if (cmp !== 0) return factor * cmp;
        return a.name.localeCompare(b.name, "fr", { sensitivity: "base" });
      } else {
        const na = Number(va);
        const nb = Number(vb);
        if (nb !== na) return factor * (na - nb);
        return a.name.localeCompare(b.name, "fr", { sensitivity: "base" });
      }
    });
  }, [players, filter, chipFilter, sortKey, sortDir]);

  const chosen = useMemo(
    () => players.filter((p) => p.checked),
    [players]
  );
  const chosenWomen = chosen.filter((p) => p.gender === "F").length;

  // Joueurs placés par une contrainte active (au moins 2 présents)
  const lockedIds = useMemo(() => {
    const present = new Set(chosen.map((p) => p.id));
    const ids = new Set<string>();
    for (const c of constraints) {
      const inGroup = c.playerIds.filter((id) => present.has(id));
      if (inGroup.length >= 2) inGroup.forEach((id) => ids.add(id));
    }
    return ids;
  }, [chosen, constraints]);

  const resultTeams = useMemo<ResultMember[][]>(
    () => (teams ?? []).map((t) => t.members as ResultMember[]),
    [teams]
  );

  const swapPlayers = (a: string, b: string) => {
    if (!teams) return;
    const before = balanceInfo(resultTeams).spread;
    const next = teams.map((t) => ({
      ...t,
      members: t.members.map((m) => {
        if (m.id === a) return teams.flatMap((x) => x.members).find((x) => x.id === b)!;
        if (m.id === b) return teams.flatMap((x) => x.members).find((x) => x.id === a)!;
        return m;
      }),
    }));
    setTeams(next);
    const delta = balanceInfo(next.map((t) => t.members as ResultMember[])).spread - before;
    const nameOf = (id: string) => firstName(resultTeams.flat().find((m) => m.id === id)?.name ?? "");
    const sign = delta > 0.005 ? "+" : delta < -0.005 ? "−" : "±";
    showToast(`${nameOf(a)} ↔ ${nameOf(b)} · écart ${sign}${fr(Math.abs(delta), 2)}`);
  };

  const togglePlayer = async (player: PlayerFromDb) => {
    try {
      await toggleCheckedMut({ _id: player._id, checked: !player.checked });
    } catch (e) {
      console.error("toggleChecked failed:", e);
    }
  };

  const openEditor = (player: PlayerFromDb) => {
    setEditing(player);
    setEditOpen(true);
  };

  const savePlayer = async (p: PlayerFromDb) => {
    setSaving(true);
    try {
      await upsertOneMut({
        id: p.id,
        name: p.name,
        gender: p.gender,
        mood: p.mood ?? 5,
        categories: {
          service: p.categories.service,
          reception: p.categories.reception,
          passing: p.categories.passing,
          smash: p.categories.smash,
          defence: p.categories.defence,
          bloc: p.categories.bloc,
        },
        checked: p.checked,
      });
      setEditOpen(false);
    } catch (e) {
      console.error("upsertOne failed:", e);
      alert("Échec de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const generate = () => {
    try {
      setError(null);

      const result = buildBalancedMixedTeams(chosen as any, {
        numTeams,
        femaleFirst: true,
        moodWeight: 0,
        lambdaMood: 0,
        balanceMode,
        hybridAlpha,
        constraints,
      } as any);
      setTeams(result);
      if (isMobile()) {
        setResultOpen(true);
      } else {
        setTimeout(() => {
          resultRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 60);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      setError(message);
      setTeams(null);
      if (isMobile()) showToast(message);
    }
  };

  const saveSession = async (label: string) => {
    if (!teams) return;

    const payload = teams.map((t, idx) => ({
      name: `Équipe ${idx + 1}`,
      playerIds: t.members.map((m: any) => m._id as Id<"players">),
    }));

    const res = await createSessionMut({
      name: label,
      teams: payload,
    });

    setCurrentSessionId(res.sessionId as Id<"sessions">);
  };

  const uncheckAll = async () => {
    if (chosen.length === 0) return;
    const ok = confirm(`Décocher ${chosen.length} joueur(s) ?`);
    if (!ok) return;
    setBulkBusy(true);
    try {
      await uncheckAllMut();
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl md:p-4 md:space-y-6 md:bg-white md:dark:bg-neutral-900 text-gray-900 dark:text-neutral-100">
      {/* Header mobile */}
      <header className="md:hidden sticky top-0 z-20 bg-gray-50/95 dark:bg-neutral-950/95 backdrop-blur px-5 pt-[calc(env(safe-area-inset-top)+20px)] pb-3 flex flex-col gap-3.5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-[13px] font-medium text-gray-500 dark:text-neutral-400">
              Séance du {new Date().toLocaleDateString("fr-FR", { weekday: "long" })}
            </div>
            <h1 className="m-0 text-[30px] leading-tight font-bold tracking-tight">Qui est là ?</h1>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Réglages"
            className="h-11 w-11 flex-none rounded-2xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 flex items-center justify-center cursor-pointer"
          >
            <IconSliders />
          </button>
        </div>
        <label className="flex items-center gap-2.5 h-[46px] px-3.5 rounded-2xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-500 dark:text-neutral-400 focus-within:border-indigo-500">
          <IconSearch />
          <span className="sr-only">Rechercher un joueur</span>
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Rechercher un joueur…"
            className="flex-1 min-w-0 bg-transparent text-base text-gray-900 dark:text-neutral-100 outline-none placeholder:text-gray-400 dark:placeholder:text-neutral-500"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {(
            [
              ["all", "Tous", players.length],
              ["on", "Présents", chosen.length],
              ["F", "F", players.filter((p) => p.gender === "F").length],
              ["M", "M", players.filter((p) => p.gender === "M").length],
            ] as [ChipFilter, string, number][]
          ).map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              onClick={() => setChipFilter(key)}
              aria-pressed={chipFilter === key}
              className={`h-9 px-3.5 flex-none rounded-full border text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${
                chipFilter === key
                  ? "bg-gray-900 dark:bg-white border-gray-900 dark:border-white text-white dark:text-gray-900"
                  : "bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-300"
              }`}
            >
              {label}
              <span className="font-medium opacity-70">{count}</span>
            </button>
          ))}
        </div>
      </header>
      <div className="md:hidden flex items-center justify-between px-5 pb-1.5 text-[13px] text-gray-500 dark:text-neutral-400">
        <span>
          {chosen.length} présents · {chosenWomen} F · {chosen.length - chosenWomen} M
          {chosen.length > 0 && ` · ${teamSizeHint(chosen.length, numTeams)}`}
        </span>
        <button
          type="button"
          onClick={uncheckAll}
          disabled={chosen.length === 0 || bulkBusy}
          className="py-2.5 font-semibold text-indigo-600 dark:text-indigo-400 disabled:text-gray-400 dark:disabled:text-neutral-600 cursor-pointer"
        >
          {bulkBusy ? "Décochage…" : "Tout décocher"}
        </button>
      </div>

      {/* Header desktop */}
      <header className="hidden md:flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-neutral-400">
          <div>
            Présents:{" "}
            <b className="text-gray-900 dark:text-neutral-100">{chosen.length}</b> /{" "}
            {players.length}
          </div>
          <div>
            Équipes: <b className="text-gray-900 dark:text-neutral-100">{numTeams}</b>
          </div>
        </div>
      </header>

      {/* Panneau contrôles */}
      <section className="hidden rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 p-4 shadow-sm md:grid md:grid-cols-3 gap-6 md:items-start">
        {/* Filtre + Contraintes */}
        <div className="space-y-3 md:self-start">
          <h2 className="hidden md:block font-semibold text-gray-900 dark:text-white">Filtrer & cocher</h2>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Rechercher par nom…"
            className="w-full rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-sm text-gray-900 dark:text-neutral-100 placeholder-gray-400 dark:placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          
          {/* Gestion des contraintes */}
          <div className="rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-100 dark:bg-neutral-950/60 p-3 max-h-96 overflow-y-auto">
            <ConstraintsManager
              players={players}
              constraints={constraints}
              onConstraintsChange={setConstraints}
              numTeams={numTeams}
            />
          </div>
        </div>

        {/* Paramètres (tri + nb équipes) */}
        <div className="space-y-3 md:self-start">
          <h2 className="hidden md:block font-semibold text-gray-900 dark:text-white">Paramètres</h2>
          <StepperInput
            label="Nombre d'équipes"
            value={numTeams}
            onChange={setNumTeams}
            min={1}
            max={99}
          />

          <div className="space-y-2 pt-2">
            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-600 dark:text-neutral-300">Trier par</span>
              <select
                value={sortKey}
                onChange={(e) =>
                  setSortKey(e.target.value as typeof sortKey)
                }
                className="w-40 rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-gray-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="name">Nom</option>
                <option value="service">Service</option>
                <option value="reception">Réception</option>
                <option value="passing">Passe</option>
                <option value="smash">Attaque</option>
                <option value="defence">Défense</option>
                <option value="bloc">Bloc</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-3 text-sm">
              <span className="text-gray-600 dark:text-neutral-300">Ordre</span>
              <button
                type="button"
                onClick={() =>
                  setSortDir((d) => (d === "asc" ? "desc" : "asc"))
                }
                className="w-40 rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-gray-900 dark:text-neutral-100 hover:bg-gray-100 dark:hover:bg-neutral-700 cursor-pointer"
                title="Inverser l'ordre"
              >
                {sortDir === "asc" ? "Croissant ↑" : "Décroissant ↓"}
              </button>
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 md:self-start">
          {/* Équilibrage des équipes */}
          <div className="space-y-2 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-100 dark:bg-neutral-950/60 p-3 text-sm">
            <h3 className="font-medium text-gray-900 dark:text-neutral-200">
              Équilibrage des équipes
            </h3>
            <label className="flex items-center justify-between gap-3">
              <span className="text-gray-600 dark:text-neutral-300">Mode</span>
              <select
                value={balanceMode}
                onChange={(e) =>
                  setBalanceMode(e.target.value as BalanceMode)
                }
                className="w-40 rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-gray-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                title="overall = global; perCategory = par catégorie; hybrid = mix des deux"
              >
                <option value="perCategory">Par catégorie</option>
                <option value="overall">Global</option>
                <option value="hybrid">Hybride</option>
              </select>
            </label>

            {balanceMode === "hybrid" && (
              <label className="flex items-center justify-between gap-3">
                <span className="text-gray-600 dark:text-neutral-300">
                  hybridAlpha (0..1)
                </span>
                <input
                  type="number"
                  min={0}
                  max={1}
                  step={0.05}
                  value={hybridAlpha}
                  onChange={(e) =>
                    setHybridAlpha(
                      Math.max(
                        0,
                        Math.min(1, Number(e.target.value) || 0)
                      )
                    )
                  }
                  className="w-24 text-center rounded-md border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 py-1 text-gray-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  title="0 = 100% catégorie / 1 = 100% global"
                />
              </label>
            )}

          </div>

          <button
            onClick={generate}
            className="rounded-xl border border-indigo-600 dark:border-neutral-700 bg-indigo-600 dark:bg-indigo-600/90 text-white px-3 py-2 text-sm hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-50 cursor-pointer"
            disabled={loading || players.length === 0 || chosen.length === 0}
          >
            Générer les équipes
          </button>

          {teams && (
            <button
              onClick={() => setSaveOpen(true)}
              className="rounded-xl border border-green-600 dark:border-green-700 bg-green-600 dark:bg-green-600/90 text-white px-3 py-2 text-sm hover:bg-green-700 dark:hover:bg-green-600 disabled:opacity-50 cursor-pointer"
            >
              💾 Sauvegarder la séance (+ matchs)
            </button>
          )}

          <button
            onClick={uncheckAll}
            className="rounded-xl border border-gray-300 dark:border-neutral-700 bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-neutral-200 px-3 py-2 text-sm hover:bg-gray-300 dark:hover:bg-neutral-700 disabled:opacity-50 cursor-pointer"
            disabled={loading || chosen.length === 0 || bulkBusy}
            title={
              chosen.length === 0
                ? "Aucun joueur coché"
                : "Décocher tous les joueurs cochés"
            }
          >
            {bulkBusy
              ? "Décochage…"
              : `Tout décocher (${chosen.length})`}
          </button>

          {error && (
            <div className="text-rose-600 dark:text-rose-400 text-sm">{error}</div>
          )}
        </div>
      </section>

      {/* Mobile view */}
      <PlayerListMobile
        loading={loading}
        players={visible}
        onToggle={togglePlayer}
        onEdit={openEditor}
      />

      {/* Desktop view */}
      <PlayerTableDesktop
        loading={loading}
        players={visible}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={(key) => {
          setSortKey(key);
          setSortDir(
            sortKey === key && sortDir === "desc" ? "asc" : "desc"
          );
        }}
        onToggle={togglePlayer}
        onEdit={openEditor}
      />

      {/* Bouton Générer fixé au-dessus de la barre d'onglets (mobile) */}
      <div className="md:hidden h-24" />
      <div className="md:hidden fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+68px)] z-20 px-4 pt-2.5 pb-3 bg-gradient-to-b from-transparent to-gray-50 to-30% dark:to-neutral-950">
        {teams && !resultOpen && (
          <button
            type="button"
            onClick={() => setResultOpen(true)}
            className="mb-2 w-full h-11 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-neutral-900 text-sm font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer"
          >
            Revoir les dernières équipes ({teams.length})
          </button>
        )}
        <button
          type="button"
          onClick={generate}
          disabled={loading || chosen.length < numTeams}
          className="w-full h-14 rounded-[18px] bg-indigo-600 text-white flex items-center justify-between px-5 shadow-[0_8px_24px_rgba(79,70,229,0.28)] disabled:opacity-45 disabled:shadow-none cursor-pointer"
        >
          <span className="flex items-center gap-2.5 text-[17px] font-bold whitespace-nowrap">
            <IconPulse />
            Générer {numTeams} équipes
          </span>
          <span className="text-sm font-semibold opacity-85 whitespace-nowrap">{chosen.length} joueurs</span>
        </button>
      </div>

      {/* Résultats équipes (desktop) */}
      {teams && (
        <div className="hidden md:block">
          <TeamsResult
            teams={teams}
            showAverages={showAverages}
            onToggleAverages={() => setShowAverages((v) => !v)}
            resultRef={resultRef}
          />
        </div>
      )}

      {/* Vue de la séance créée (équipes + matchs) */}
      {currentSessionId && (
        <div className="hidden md:block">
          <SessionDetail sessionId={currentSessionId} />
        </div>
      )}

      {/* Résultat plein écran (mobile) */}
      {teams && resultOpen && (
        <TeamsResultMobile
          teams={resultTeams}
          subtitle={`${resultTeams.flat().length} joueurs · ${
            { perCategory: "par poste", overall: "global", hybrid: "hybride" }[balanceMode]
          }${lockedIds.size ? ` · ${constraints.length} contrainte${constraints.length > 1 ? "s" : ""}` : ""}`}
          lockedIds={lockedIds}
          onBack={() => setResultOpen(false)}
          onRegenerate={generate}
          onSave={() => setSaveOpen(true)}
          onSwap={swapPlayers}
        />
      )}

      {/* Saisie des scores après sauvegarde (mobile) */}
      {currentSessionId && scoresOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col bg-white dark:bg-neutral-950">
          <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+16px)] pb-3 border-b border-gray-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setScoresOpen(false)}
              aria-label="Fermer"
              className="h-11 w-11 rounded-2xl bg-gray-100 dark:bg-neutral-800 flex items-center justify-center cursor-pointer"
            >
              <IconBack />
            </button>
            <h2 className="m-0 text-xl font-bold">Scores de la séance</h2>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pb-[calc(env(safe-area-inset-bottom)+24px)]">
            <SessionDetail sessionId={currentSessionId} />
          </div>
        </div>
      )}

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        presentCount={chosen.length}
        numTeams={numTeams}
        onNumTeamsChange={setNumTeams}
        balanceMode={balanceMode}
        onBalanceModeChange={setBalanceMode}
        players={players}
        constraints={constraints}
        onConstraintsChange={setConstraints}
      />

      <SaveSessionSheet
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        teamsCount={teams?.length ?? 0}
        playersCount={resultTeams.flat().length}
        onSave={saveSession}
        onShowScores={() => {
          setSaveOpen(false);
          if (isMobile()) {
            setResultOpen(false);
            setScoresOpen(true);
          } else {
            setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 60);
          }
        }}
      />

      {toast}

      {/* Edit slide-over */}
      <EditPanel
        open={editOpen}
        onClose={() => setEditOpen(false)}
        player={editing}
        onSave={savePlayer}
        saving={saving}
      />
    </div>
  );
}