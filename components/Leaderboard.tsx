"use client";

import { useEffect, useState } from "react";
import type { LeaderboardEntry } from "@/lib/leaderboard";

function formatNumber(value: number): string {
  if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(1) + "G";
  if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + "M";
  if (value >= 1_000) return (value / 1_000).toFixed(1) + "K";
  return value.toString();
}

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const eventSource = new EventSource("/api/game/leaderboard/stream");

    function handleLeaderboard(event: MessageEvent<string>) {
      const leaderboard = JSON.parse(event.data) as LeaderboardEntry[];
      setEntries(leaderboard);
      setLoading(false);
    }

    function handleError() {
      setLoading(false);
    }

    eventSource.addEventListener("leaderboard", handleLeaderboard);
    eventSource.addEventListener("error", handleError);

    return () => {
      eventSource.removeEventListener("leaderboard", handleLeaderboard);
      eventSource.removeEventListener("error", handleError);
      eventSource.close();
    };
  }, []);

  return (
    <section className="rounded-xl border border-slate-700/60 bg-slate-900/80 p-5">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-slate-400">
        Leaderboard
      </h2>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
        </div>
      ) : entries.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Aucun score enregistre pour l&apos;instant.
        </p>
      ) : (
        <ol className="flex flex-wrap gap-6">
          {entries.map((entry, index) => (
            <li
              key={`${entry.rank}-${entry.name}`}
              className="flex max-w-[20rem] items-center gap-3 rounded-lg border border-slate-700/40 bg-slate-800/50 px-4 py-3"
            >
              <span className="w-8 text-center text-lg font-black text-slate-500">
                {index + 1}
              </span>

              <span className="flex-1 truncate font-semibold text-white">
                {entry.name}
              </span>

              <div className="text-right">
                <p className="ml-6 flex gap-2 font-bold text-slate-500">
                  <span>Total energie :</span>
                  <span className="text-red-300">
                    {formatNumber(entry.totalEarned)}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
