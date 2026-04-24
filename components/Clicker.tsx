"use client";

import { useEffect, useRef, useState, useCallback } from "react";

type GameState = {
  score: number;
  pointsPerClick: number;
  autoClickers: number;
  totalClicks: number;
  totalEarned: number;
};

type UpgradeType = "pointsPerClick" | "autoClickers";

const UPGRADE_CONFIG: Record<
  UpgradeType,
  { label: string; description: string; baseCost: number; emoji: string }
> = {
  pointsPerClick: {
    label: "Extracteur amélioré",
    description: "+1 énergie par clic",
    baseCost: 50,
    emoji: "⚡",
  },
  autoClickers: {
    label: "Drone spatial",
    description: "+1 énergie / seconde",
    baseCost: 100,
    emoji: "🤖",
  },
};

/** Coût exponentiel d'une amélioration selon le niveau actuel */
function upgradeCost(type: UpgradeType, currentLevel: number): number {
  const base = UPGRADE_CONFIG[type].baseCost;
  return Math.floor(base * Math.pow(1.5, currentLevel));
}

function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "G";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

export default function Clicker() {
  const [game, setGame] = useState<GameState>({
    score: 0,
    pointsPerClick: 1,
    autoClickers: 0,
    totalClicks: 0,
    totalEarned: 0,
  });
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [clickEffect, setClickEffect] = useState(false);
  const [floatingNumbers, setFloatingNumbers] = useState<
    { id: number; value: number; x: number; y: number }[]
  >([]);
  const floatingIdRef = useRef(0);
  const gameRef = useRef(game);
  // eslint-disable-next-line react-hooks/refs
  gameRef.current = game;

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/game/save");
      if (res.ok) {
        const data = await res.json();
        setGame({
          score: data.save.score,
          pointsPerClick: data.save.pointsPerClick,
          autoClickers: data.save.autoClickers,
          totalClicks: data.save.totalClicks,
          totalEarned: data.save.totalEarned,
        });
      }
      setLoaded(true);
    }
    load();
  }, []);

  // --- Auto-clickers (interval) ---
  useEffect(() => {
    if (!loaded) return;
    if (game.autoClickers === 0) return;

    const interval = setInterval(() => {
      setGame((prev) => ({
        ...prev,
        score: prev.score + prev.autoClickers,
        totalEarned: prev.totalEarned + prev.autoClickers,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [game.autoClickers, loaded]);

  // --- Auto-save toutes les 15 secondes ---
  const save = useCallback(async () => {
    setSaving(true);
    await fetch("/api/game/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(gameRef.current),
    });
    setSaving(false);
    setLastSaved(new Date());
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const interval = setInterval(save, 15_000);
    return () => clearInterval(interval);
  }, [loaded, save]);

  // --- Clic principal ---
  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = ++floatingIdRef.current;

    setGame((prev) => ({
      ...prev,
      score: prev.score + prev.pointsPerClick,
      totalClicks: prev.totalClicks + 1,
      totalEarned: prev.totalEarned + prev.pointsPerClick,
    }));

    setClickEffect(true);
    setTimeout(() => setClickEffect(false), 150);

    setFloatingNumbers((prev) => [
      ...prev,
      { id, value: game.pointsPerClick, x, y },
    ]);
    setTimeout(() => {
      setFloatingNumbers((prev) => prev.filter((n) => n.id !== id));
    }, 900);
  }

  // --- Achat d'amélioration ---
  function buyUpgrade(type: UpgradeType) {
    const currentLevel =
      type === "pointsPerClick" ? game.pointsPerClick - 1 : game.autoClickers;
    const cost = upgradeCost(type, currentLevel);

    if (game.score < cost) return;

    setGame((prev) => ({
      ...prev,
      score: prev.score - cost,
      pointsPerClick:
        type === "pointsPerClick"
          ? prev.pointsPerClick + 1
          : prev.pointsPerClick,
      autoClickers:
        type === "autoClickers" ? prev.autoClickers + 1 : prev.autoClickers,
    }));
  }

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
          <p className="text-sm">Chargement de la sauvegarde…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-row gap-6">
      <section className="relative min-w-[50vw] overflow-hidden rounded-xl border border-cyan-300/30 bg-slate-900/80 p-8 text-center shadow-2xl shadow-cyan-500/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#38bdf811,transparent_70%)]" />
        <p className="relative text-xs font-semibold uppercase tracking-widest text-cyan-400">
          ⚡ Énergie spatiale accumulée
        </p>
        <p className="relative mt-3 text-7xl font-black tabular-nums text-white">
          {formatNumber(game.score)}
        </p>
        <div className="relative mt-2 flex justify-center gap-6 text-sm text-slate-400">
          <span>{game.pointsPerClick} / clic</span>
          {game.autoClickers > 0 && <span>{game.autoClickers} / seconde</span>}
        </div>

        <div className="relative mt-8">
          <button
            id="btn-extract"
            onClick={handleClick}
            className={`relative mx-auto flex h-36 w-36 items-center justify-center rounded-full border-2 border-cyan-300/60 bg-gradient-to-br from-cyan-400 to-cyan-600 text-5xl font-black text-slate-950 shadow-lg shadow-cyan-500/30 transition-all duration-100 hover:from-cyan-300 hover:to-cyan-500 hover:shadow-cyan-400/50 active:scale-95 ${
              clickEffect ? "scale-95 shadow-cyan-300/60" : "scale-100"
            }`}
          >
            ⚡
            {floatingNumbers.map((n) => (
              <span
                key={n.id}
                className="pointer-events-none absolute animate-float-up text-lg font-bold text-cyan-300"
                style={{ left: n.x, top: n.y }}
              >
                +{n.value}
              </span>
            ))}
          </button>
        </div>

        {/* Sauvegarder manuellement */}
        <div className="relative mt-6 flex items-center justify-center gap-3">
          <button
            id="btn-save"
            onClick={save}
            disabled={saving}
            className="rounded border border-slate-600 px-4 py-1.5 text-xs text-slate-300 transition hover:border-cyan-300 hover:text-cyan-300 disabled:opacity-50"
          >
            {saving ? "Sauvegarde…" : "💾 Sauvegarder"}
          </button>
          {lastSaved && (
            <span className="text-xs text-slate-500">
              Sauvegardé à{" "}
              {lastSaved.toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          )}
        </div>
      </section>
      <div className="w-full flex flex-col justify-between">
        {/* Stats */}
        <section className="flex h-fit gap-3">
          {[
            {
              label: "Total clics",
              value: formatNumber(game.totalClicks),
              icon: "🖱️",
            },
            {
              label: "Total gagné",
              value: formatNumber(game.totalEarned),
              icon: "🌌",
            },
            {
              label: "Drones actifs",
              value: game.autoClickers.toString(),
              icon: "🤖",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 rounded-lg border border-slate-700/60 bg-slate-900/60 p-4 text-center"
            >
              <span className="text-2xl">{stat.icon}</span>
              <span className="text-xl font-bold text-white">{stat.value}</span>
              <span className="text-xs text-slate-400">{stat.label}</span>
            </div>
          ))}
        </section>

        {/* Upgrades */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-slate-400">
            🛒 Améliorations
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(UPGRADE_CONFIG) as UpgradeType[]).map((type) => {
              const cfg = UPGRADE_CONFIG[type];
              const currentLevel =
                type === "pointsPerClick"
                  ? game.pointsPerClick - 1
                  : game.autoClickers;
              const cost = upgradeCost(type, currentLevel);
              const canAfford = game.score >= cost;

              return (
                <button
                  key={type}
                  id={`btn-upgrade-${type}`}
                  onClick={() => buyUpgrade(type)}
                  disabled={!canAfford}
                  className={`flex items-start gap-4 rounded-xl border p-5 text-left transition-all ${
                    canAfford
                      ? "border-cyan-300/40 bg-slate-900/80 hover:border-cyan-300 hover:bg-slate-800/80"
                      : "border-slate-700/40 bg-slate-900/40 opacity-50 cursor-not-allowed"
                  }`}
                >
                  <span className="mt-0.5 text-3xl">{cfg.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white">{cfg.label}</p>
                    <p className="text-xs text-slate-400">{cfg.description}</p>
                    <p className="mt-2 text-sm font-semibold text-cyan-300">
                      {formatNumber(cost)} ⚡
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="rounded bg-slate-700 px-2 py-0.5 text-xs text-slate-300">
                      Niv. {currentLevel}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
