/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";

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
  { label: string; description: string; baseCost: number }
> = {
  pointsPerClick: {
    label: "+1 energie par clic",
    description: "",
    baseCost: 50,
  },
  autoClickers: {
    label: "+1 energie / seconde",
    description: "",
    baseCost: 100,
  },
};

function upgradeCost(type: UpgradeType, currentLevel: number): number {
  const base = UPGRADE_CONFIG[type].baseCost;
  return Math.floor(base * Math.pow(1.5, currentLevel));
}

function formatNumber(value: number): string {
  if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(1) + "G";
  if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M";
  if (value >= 1_000) return (value / 1_000).toFixed(1) + "K";
  return value.toString();
}

const initialGame: GameState = {
  score: 0,
  pointsPerClick: 1,
  autoClickers: 0,
  totalClicks: 0,
  totalEarned: 0,
};

const SPACE_BACKGROUND_URL =
  "https://assets.science.nasa.gov/dynamicimage/assets/science/missions/hubble/releases/2001/04/STScI-01EVT9N2292AVZPW5P6GEBRYVB.jpg?crop=faces%2Cfocalpoint&fit=clip&h=911&w=728";

export default function Clicker() {
  const [game, setGame] = useState(initialGame);
  const [loaded, setLoaded] = useState(false);
  const [floatingScores, setFloatingScores] = useState<
    { id: number; value: number; x: number; y: number }[]
  >([]);

  useEffect(() => {
    async function loadGame() {
      const response = await fetch("/api/game/save");

      if (response.ok) {
        const data = await response.json();
        setGame(data.save);
      }

      setLoaded(true);
    }

    loadGame();
  }, []);

  useEffect(() => {
    if (!loaded || game.autoClickers === 0) {
      return;
    }

    const interval = setInterval(() => {
      setGame((previousGame) => ({
        ...previousGame,
        score: previousGame.score + previousGame.autoClickers,
        totalEarned: previousGame.totalEarned + previousGame.autoClickers,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [game.autoClickers, loaded]);

  async function saveGame(gameToSave: GameState, keepalive = false) {
    await fetch("/api/game/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(gameToSave),
      keepalive,
    });
  }

  useEffect(() => {
    if (!loaded) {
      return;
    }

    const timeout = setTimeout(() => {
      void saveGame(game);
    }, 1500);

    return () => clearTimeout(timeout);
  }, [game, loaded]);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    const interval = setInterval(() => {
      void saveGame(game);
    }, 30000);

    return () => clearInterval(interval);
  }, [game, loaded]);

  useEffect(() => {
    if (!loaded) {
      return;
    }

    function saveBeforeLeaving() {
      if (document.visibilityState === "hidden") {
        void saveGame(game, true);
      }
    }

    function saveOnClose() {
      void saveGame(game, true);
    }

    document.addEventListener("visibilitychange", saveBeforeLeaving);
    window.addEventListener("beforeunload", saveOnClose);

    return () => {
      document.removeEventListener("visibilitychange", saveBeforeLeaving);
      window.removeEventListener("beforeunload", saveOnClose);
    };
  }, [game, loaded]);

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - button.left;
    const y = event.clientY - button.top;
    const scoreAdded = game.pointsPerClick;
    const id = Date.now() + Math.random();

    setGame((previousGame) => ({
      ...previousGame,
      score: previousGame.score + previousGame.pointsPerClick,
      totalClicks: previousGame.totalClicks + 1,
      totalEarned: previousGame.totalEarned + previousGame.pointsPerClick,
    }));

    setFloatingScores((previousScores) => [
      ...previousScores,
      { id, value: scoreAdded, x, y },
    ]);

    setTimeout(() => {
      setFloatingScores((previousScores) =>
        previousScores.filter((score) => score.id !== id),
      );
    }, 900);
  }

  function buyUpgrade(type: UpgradeType) {
    const currentLevel =
      type === "pointsPerClick" ? game.pointsPerClick - 1 : game.autoClickers;
    const cost = upgradeCost(type, currentLevel);

    if (game.score < cost) {
      return;
    }

    setGame((previousGame) => ({
      ...previousGame,
      score: previousGame.score - cost,
      pointsPerClick:
        type === "pointsPerClick"
          ? previousGame.pointsPerClick + 1
          : previousGame.pointsPerClick,
      autoClickers:
        type === "autoClickers"
          ? previousGame.autoClickers + 1
          : previousGame.autoClickers,
    }));
  }

  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
          <p className="text-sm">Chargement de la sauvegarde...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-row gap-6">
      <section className="relative min-w-[50vw] overflow-hidden rounded-xl border border-cyan-300/30 bg-slate-900/80 p-8 text-center shadow-2xl shadow-cyan-500/10">
        <img
          src={SPACE_BACKGROUND_URL}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-10"
          style={{ imageRendering: "pixelated" }}
        />
        <div className="absolute inset-0 bg-slate-950/70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#38bdf822,transparent_70%)]" />

        <p className="relative mt-3 text-7xl font-black tabular-nums text-white">
          {formatNumber(game.score)}
        </p>

        <div className="relative mt-2 flex justify-center gap-6 text-sm text-slate-400">
          <span>{game.pointsPerClick} / clic</span>
          <span>{game.autoClickers} / seconde</span>
        </div>

        <div className="relative mt-8">
          <button
            id="btn-extract"
            onClick={handleClick}
            className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-full border-2 border-cyan-300/60 bg-gradient-to-br from-cyan-400 to-cyan-600 text-3xl font-black text-slate-950 shadow-lg shadow-cyan-500/30 transition hover:from-cyan-300 hover:to-cyan-500 hover:shadow-cyan-400/50 active:scale-95"
          >
            {floatingScores.map((score) => (
              <span
                key={score.id}
                className="animate-float-up text-lg font-bold text-cyan-100"
                style={{ left: score.x, top: score.y }}
              >
                +{score.value}
              </span>
            ))}
          </button>
        </div>
      </section>

      <div className="flex w-full flex-col justify-between">
        <section className="flex h-fit gap-3">
          {[
            { label: "Total clics", value: formatNumber(game.totalClicks) },
            { label: "Total gagne", value: formatNumber(game.totalEarned) },
            {
              label: "Nombre d'energie par clic achetee",
              value: Math.max(0, game.pointsPerClick - 1).toString(),
            },
            {
              label: "Nombre d'energie par seconde achetee",
              value: game.autoClickers.toString(),
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 rounded-lg border border-slate-700/60 bg-slate-900/60 p-4 text-center"
            >
              <span className="text-xl font-bold text-white">{stat.value}</span>
              <span className="text-xs text-slate-400">{stat.label}</span>
            </div>
          ))}
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-slate-400">
            Ameliorations
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(UPGRADE_CONFIG) as UpgradeType[]).map((type) => {
              const config = UPGRADE_CONFIG[type];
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
                      : "cursor-not-allowed border-slate-700/40 bg-slate-900/40 opacity-50"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white">{config.label}</p>
                    <p className="text-xs text-slate-400">
                      {config.description}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-cyan-300">
                      {formatNumber(cost)}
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
