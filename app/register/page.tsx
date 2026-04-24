"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name, password }),
    });

    setLoading(false);

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.message || "Erreur pendant l'inscription");
      return;
    }

    router.push("/game");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 text-white">
    {/* Background effects */}
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#38bdf833,transparent_25%),radial-gradient(circle_at_80%_30%,#a855f733,transparent_25%),radial-gradient(circle_at_50%_80%,#22c55e22,transparent_25%)]" />
    <div className="pointer-events-none absolute left-1/4 top-1/4 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl animate-blob" />
    <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-64 w-64 translate-x-1/2 translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl animate-blob [animation-delay:2s]" />
      <div className="absolute inset-0 bg-[linear-gradient(#ffffff12_1px,transparent_1px),linear-gradient(90deg,#ffffff12_1px,transparent_1px)] bg-[size:64px_64px]" />

      <form
        onSubmit={handleSubmit}
        className="relative flex w-full max-w-sm flex-col gap-5 rounded-xl border border-cyan-300/30 bg-slate-900/90 p-8 shadow-2xl shadow-cyan-500/10"
      >
        <div>
            
          <h1 className="mt-1 text-3xl font-bold">Créer un compte</h1>
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
          Pseudo
          <input
            id="input-name"
            className="rounded-lg border border-slate-600 bg-slate-950 p-2.5 font-normal text-white outline-none transition focus:border-cyan-300"
            type="text"
            value={name}
            autoComplete="username"
            onChange={(e) => setName(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
          Email
          <input
            id="input-email"
            className="rounded-lg border border-slate-600 bg-slate-950 p-2.5 font-normal text-white outline-none transition focus:border-cyan-300"
            type="email"
            value={email}
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
          Mot de passe
          <input
            id="input-password"
            className="rounded-lg border border-slate-600 bg-slate-950 p-2.5 font-normal text-white outline-none transition focus:border-cyan-300"
            type="password"
            value={password}
            autoComplete="new-password"
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {message && <p className="text-sm text-red-400">{message}</p>}

        <button
          id="btn-submit-register"
          className="rounded-lg bg-cyan-300 p-2.5 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-60"
          type="submit"
          disabled={loading}
        >
          {loading ? "Inscription…" : "S'enregistrer"}
        </button>

        <Link
          className="text-center text-sm font-medium text-slate-400 hover:text-cyan-300"
          href="/login"
        >
          Login
        </Link>
      </form>
    </main>
  );
}
