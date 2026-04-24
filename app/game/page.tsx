"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Clicker from "@/components/Clicker";
import Leaderboard from "@/components/Leaderboard";

type User = {
  id: string;
  email: string;
  name: string | null;
};

export default function GamePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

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
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3 text-white">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
          <p className="text-sm text-slate-400">Vérification de la session…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-6 text-white sm:px-6 sm:py-8">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#38bdf822,transparent_30%),radial-gradient(circle_at_80%_30%,#a855f722,transparent_30%),radial-gradient(circle_at_50%_80%,#22c55e15,transparent_30%)]" />
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-64 w-64 translate-x-1/2 translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl animate-blob [animation-delay:2s]" />
      <div className="absolute inset-0 bg-[linear-gradient(#ffffff0a_1px,transparent_1px),linear-gradient(90deg,#ffffff0a_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative mx-auto flex flex-col gap-6">
        {/* Header */}
        <header className="flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-900/80 px-5 py-4 backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              User : 
            </p>
            <h1 className="text-xl font-bold text-white">
              {user.name || user.email}
            </h1>
          </div>
          <button
            id="btn-logout"
            onClick={logout}
            className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-red-400/60 hover:text-red-400"
          >
            Déconnexion
          </button>
        </header>

        {/* Main layout: Clicker left, Leaderboard right on desktop */}
        <div className="grid gap-6">
          {/* Clicker */}
          <Clicker />

          {/* Leaderboard */}
          <Leaderboard />
        </div>
      </div>
    </main>
  );
}
