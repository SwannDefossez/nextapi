"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  email: string;
  name: string | null;
};

export default function GamePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    async function checkUser() {
      const response = await fetch("/api/auth/me");

      if (!response.ok) {
        router.push("/login");
        return;
      }

      const data = await response.json();
      setUser(data.user);
    }

    checkUser();
  }, [router]);

  async function logout() {
    await fetch("/api/auth/logout", {
      method: "POST",
    });

    router.push("/login");
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Chargement...
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 px-6 py-8 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#38bdf833,transparent_25%),radial-gradient(circle_at_80%_30%,#a855f733,transparent_25%),radial-gradient(circle_at_50%_80%,#22c55e22,transparent_25%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(#ffffff12_1px,transparent_1px),linear-gradient(90deg,#ffffff12_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative mx-auto flex max-w-4xl flex-col gap-6">
        <header className="flex items-center justify-between rounded-lg border border-cyan-300/40 bg-slate-900/90 p-4">
          <div>
            <p className="text-sm text-cyan-300">Pilote connecte</p>
            <h1 className="text-2xl font-bold">{user.name || user.email}</h1>
          </div>

          <button
            onClick={logout}
            className="rounded border border-slate-600 px-3 py-2 text-sm hover:border-cyan-300"
          >
            Deconnexion
          </button>
        </header>

        <section className="rounded-lg border border-cyan-300/40 bg-slate-900/90 p-8 text-center shadow-2xl shadow-cyan-500/20">
          <p className="text-sm uppercase tracking-widest text-cyan-300">
            Energie spatiale
          </p>
          <p className="mt-4 text-6xl font-bold">{score}</p>

          <button
            onClick={() => setScore(score + 1)}
            className="mt-8 rounded-full bg-cyan-300 px-8 py-4 text-lg font-bold text-slate-950 hover:bg-cyan-200"
          >
            Extraire energie
          </button>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-700 bg-slate-900/90 p-5">
            <h2 className="text-lg font-bold">Upgrades</h2>
            <p className="mt-2 text-sm text-slate-300">
              Les ameliorations seront ajoutees apres la sauvegarde du score.
            </p>
          </div>

          <div className="rounded-lg border border-slate-700 bg-slate-900/90 p-5">
            <h2 className="text-lg font-bold">Leaderboard</h2>
            <p className="mt-2 text-sm text-slate-300">
              Le classement arrivera quand les scores seront sauvegardes.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
