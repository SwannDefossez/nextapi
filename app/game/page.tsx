import { redirect } from "next/navigation";
import Clicker from "@/components/Clicker";
import DeleteAccountButton from "@/components/DeleteAccountButton";
import Leaderboard from "@/components/Leaderboard";
import LogoutButton from "@/components/LogoutButton";
import { getCurrentUser } from "@/lib/auth";

export default async function GamePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-6 text-white sm:px-6 sm:py-8">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#38bdf822,transparent_30%),radial-gradient(circle_at_80%_30%,#a855f722,transparent_30%),radial-gradient(circle_at_50%_80%,#22c55e15,transparent_30%)]" />
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-64 w-64 translate-x-1/2 translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl animate-blob [animation-delay:2s]" />
      <div className="absolute inset-0 bg-[linear-gradient(#ffffff0a_1px,transparent_1px),linear-gradient(90deg,#ffffff0a_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative mx-auto flex flex-col gap-6">
        <header className="flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-900/80 px-5 py-4 backdrop-blur">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              User
            </p>
            <h1 className="text-xl font-bold text-white">
              {user.name || user.email}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <DeleteAccountButton />
            <LogoutButton />
          </div>
        </header>

        <div className="grid gap-6">
          <Clicker />
          <Leaderboard />
        </div>
      </div>
    </main>
  );
}
