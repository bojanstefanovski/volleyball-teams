"use client";

import { useState, useEffect } from "react";
import PlayerPicker from "../components/player-picker";
import PlayersAdminContainer from "../components/admin";
import { ManualSessionCreator } from "../components/manual-session-creator";
import { SessionsHistory } from "../components/sessions/sessions-history";
import { PlayerStats } from "../components/stats/player-stats";
import { useTheme } from "../components/theme-provider";
import { Login } from "../components/auth/login";
import { BottomSheet } from "../components/shared/bottom-sheet";
import {
  IconClock,
  IconDots,
  IconLogout,
  IconManual,
  IconMoon,
  IconShield,
  IconStats,
  IconSun,
  IconTeams,
} from "../components/shared/icons";

type Tab = "auto" | "manual" | "history" | "stats" | "admin";

const TABS: { key: Tab; label: string; short: string; Icon: (p: { size?: number }) => React.ReactNode }[] = [
  { key: "auto", label: "Génération automatique", short: "Équipes", Icon: IconTeams },
  { key: "manual", label: "Création manuelle", short: "Manuel", Icon: IconManual },
  { key: "history", label: "Historique", short: "Historique", Icon: IconClock },
  { key: "stats", label: "Statistiques", short: "Stats", Icon: IconStats },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("auto");
  const { theme, toggleTheme, setTheme } = useTheme();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    // Check if user is already authenticated
    const authStatus = localStorage.getItem("isAuthenticated");
    if (authStatus === "true") {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const handleLogin = () => {
    localStorage.setItem("isAuthenticated", "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    setIsAuthenticated(false);
  };

  const goTo = (tab: Tab) => {
    setActiveTab(tab);
    setMoreOpen(false);
    window.scrollTo(0, 0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-neutral-950">
        <div className="text-gray-600 dark:text-neutral-400">Chargement...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const desktopTabs = [...TABS, { key: "admin" as Tab, label: "Admin", short: "Admin", Icon: IconShield }];

  return (
    <div className="min-h-screen bg-gray-50 md:bg-white dark:bg-neutral-950">
      {/* Navigation desktop */}
      <nav className="hidden md:block sticky top-0 z-30 bg-gray-50 dark:bg-neutral-900 border-b border-gray-200 dark:border-neutral-800">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-center gap-4">
            <div className="flex gap-1">
              {desktopTabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className={`px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === t.key
                      ? "text-gray-900 dark:text-white border-b-2 border-indigo-500"
                      : "text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-neutral-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Theme toggle button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-neutral-300 hover:bg-gray-300 dark:hover:bg-neutral-700 transition-colors cursor-pointer"
              aria-label="Changer de thème"
            >
              {theme === "dark" ? <IconSun /> : <IconMoon />}
            </button>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors cursor-pointer"
              aria-label="Déconnexion"
              title="Déconnexion"
            >
              <IconLogout />
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main
        className={`md:py-6 pb-[calc(env(safe-area-inset-bottom)+88px)] md:pb-6 ${
          activeTab === "auto" ? "" : "pt-[calc(env(safe-area-inset-top)+12px)]"
        }`}
      >
        {activeTab === "auto" && <PlayerPicker />}
        {activeTab === "manual" && <ManualSessionCreator />}
        {activeTab === "history" && (
          <div className="mx-auto max-w-6xl px-4">
            <SessionsHistory />
          </div>
        )}
        {activeTab === "stats" && <PlayerStats />}
        {activeTab === "admin" && <PlayersAdminContainer />}
      </main>

      {/* Barre d'onglets mobile */}
      <nav
        aria-label="Navigation principale"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 px-1.5 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+8px)] bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800"
      >
        {TABS.map(({ key, short, Icon }) => {
          const on = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => goTo(key)}
              aria-current={on ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] cursor-pointer ${
                on ? "text-indigo-600 dark:text-indigo-400 font-bold" : "text-gray-500 dark:text-neutral-400 font-semibold"
              }`}
            >
              <Icon />
              {short}
            </button>
          );
        })}
        <button
          onClick={() => setMoreOpen(true)}
          className={`flex flex-col items-center gap-0.5 py-2 text-[11px] cursor-pointer ${
            activeTab === "admin" ? "text-indigo-600 dark:text-indigo-400 font-bold" : "text-gray-500 dark:text-neutral-400 font-semibold"
          }`}
        >
          <IconDots />
          Plus
        </button>
      </nav>

      <BottomSheet open={moreOpen} onClose={() => setMoreOpen(false)} title="Plus">
        <div className="flex flex-col gap-2.5">
          <span className="text-base font-semibold text-gray-900 dark:text-white">Thème</span>
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-gray-100 dark:bg-neutral-800 p-1">
            {(["light", "dark"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
                className={`h-10 rounded-xl text-sm font-semibold cursor-pointer ${
                  theme === t
                    ? "bg-white dark:bg-neutral-950 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-neutral-400"
                }`}
              >
                {t === "light" ? "Clair" : "Sombre"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col">
          <button
            onClick={() => goTo("admin")}
            className="flex items-center gap-3.5 h-14 px-1.5 rounded-xl text-base font-semibold text-gray-900 dark:text-white cursor-pointer"
          >
            <span className="h-10 w-10 rounded-xl bg-gray-100 dark:bg-neutral-800 flex items-center justify-center text-gray-700 dark:text-neutral-300">
              <IconShield />
            </span>
            Admin des joueurs
          </button>
          <button
            onClick={() => {
              setMoreOpen(false);
              handleLogout();
            }}
            className="flex items-center gap-3.5 h-14 px-1.5 rounded-xl text-base font-semibold text-red-700 dark:text-red-400 cursor-pointer"
          >
            <span className="h-10 w-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <IconLogout />
            </span>
            Déconnexion
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
