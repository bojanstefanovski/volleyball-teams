import type { Categories } from "./types";

export const CATEGORY_LABELS: [keyof Categories, string][] = [
  ["service", "Service"],
  ["reception", "Réception"],
  ["passing", "Passe"],
  ["smash", "Attaque"],
  ["defence", "Défense"],
  ["bloc", "Bloc"],
];

export const TEAM_COLORS = ["#4F46E5", "#D97706", "#0D9488", "#DB2777", "#2563EB", "#65A30D", "#9333EA", "#DC2626"];

export const teamColor = (index: number) => TEAM_COLORS[index % TEAM_COLORS.length];

type WithCategories = { categories: Categories };

/** Niveau d'un joueur : moyenne simple de ses 6 catégories. */
export function playerLevel(p: WithCategories) {
  const c = p.categories;
  return (c.service + c.reception + c.passing + c.smash + c.defence + c.bloc) / 6;
}

export function average<T>(items: T[], f: (x: T) => number) {
  return items.length ? items.reduce((s, x) => s + f(x), 0) / items.length : 0;
}

export type BalanceTone = "ok" | "warn" | "bad";

/** Écart entre la meilleure et la moins bonne équipe, en niveau moyen. */
export function balanceInfo(teams: WithCategories[][]) {
  const avgs = teams.map((t) => average(t, playerLevel));
  const spread = avgs.length ? Math.max(...avgs) - Math.min(...avgs) : 0;
  const tone: BalanceTone = spread < 0.3 ? "ok" : spread < 0.6 ? "warn" : "bad";
  const label = tone === "ok" ? "Très équilibré" : tone === "warn" ? "Plutôt équilibré" : "Déséquilibré";
  return { spread, tone, label, mean: average(teams.flat(), playerLevel) };
}

/** Format français à 1 ou 2 décimales (6,4). */
export const fr = (v: number, digits = 1) => v.toFixed(digits).replace(".", ",");

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const firstName = (name: string) => name.split(" ")[0];
