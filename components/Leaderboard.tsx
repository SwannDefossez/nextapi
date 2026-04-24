"use client";

import { useEffect, useState } from "react";

type LeaderboardEntry = {
  rank: number;
  name: string;
  totalEarned: number;
  score: number;
  lastPlayedAt: string;
};

function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "G";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

const RANK_STYLES: Record<number, string> = {
  1: "text-yellow-400",
  2: "text-slate-300",
  3: "text-amber-600",
};

const RANK_EMOJI: Record<number, string> = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/game/leaderboard");
      if (res.ok) {
        const data = await res.json();
        setEntries(data.leaderboard);
      }
      setLoading(false);
    }
    load();

    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(load, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="rounded-xl border border-slate-700/60 bg-slate-900/80 p-5">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-slate-400">
        🏆 Leaderboard
      </h2>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
        </div>
      ) : entries.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Aucun score enregistré pour l&apos;instant.
        </p>
      ) : (
        <ol className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li
              key={entry.rank}
              className="flex items-center gap-3 max-w-[20rem] rounded-lg border border-slate-700/40 bg-slate-800/50 px-4 py-3"
            >
              {/* Rang */}
              <span
                className={`w-8 text-center text-lg font-black ${
                  RANK_STYLES[entry.rank] ?? "text-slate-500"
                }`}
              >
                {RANK_EMOJI[entry.rank] ?? `#${entry.rank}`}
              </span>

              {/* Nom */}
              <span className="flex-1 truncate font-semibold text-white">
                {entry.name}
              </span>

              {/* Score total */}
              <div className="text-right">
                <p className="font-bold text-cyan-300">
                  {formatNumber(entry.totalEarned)} ⚡
                </p>
                <p className="text-xs text-slate-500">
                  {formatNumber(entry.score)} en banque
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
