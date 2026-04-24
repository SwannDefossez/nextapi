import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/game");
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-950 px-4 text-white">
      {/* Ambient gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#38bdf833,transparent_25%),radial-gradient(circle_at_80%_30%,#a855f733,transparent_25%),radial-gradient(circle_at_50%_80%,#22c55e22,transparent_25%)]" />
      {/* Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(#ffffff12_1px,transparent_1px),linear-gradient(90deg,#ffffff12_1px,transparent_1px)] bg-[size:64px_64px]" />

      <div className="relative flex flex-col items-center gap-8 text-center">
      

        {/* Title */}
        <h1 className="text-6xl font-black tracking-tight sm:text-7xl">
          <span className="bg-gradient-to-r from-cyan-300 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
            Next
          </span>
          <br />
          <span className="text-white">api</span>
        </h1>

        {/* CTA buttons */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            id="btn-login"
            href="/login"
            className="rounded-lg bg-cyan-300 px-8 py-3 font-bold text-slate-950 transition-colors hover:bg-cyan-200"
          >
            Se connecter
          </Link>
          <Link
            id="btn-register"
            href="/register"
            className="rounded-lg border border-slate-600 px-8 py-3 font-bold text-white transition-colors hover:border-cyan-300 hover:text-cyan-300"
          >
            Créer un compte
          </Link>
        </div>
      </div>

      {/* Decorative floating orbs */}
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-64 w-64 translate-x-1/2 translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl animate-blob [animation-delay:2s]" />
    </main>
  );
}
