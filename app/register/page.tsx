"use client";

import type { SubmitEvent } from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        name,
        password,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.message || "Erreur pendant l'inscription");
      return;
    }

    router.push("/game");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#38bdf833,transparent_25%),radial-gradient(circle_at_80%_30%,#a855f733,transparent_25%),radial-gradient(circle_at_50%_80%,#22c55e22,transparent_25%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(#ffffff12_1px,transparent_1px),linear-gradient(90deg,#ffffff12_1px,transparent_1px)] bg-[size:64px_64px]" />

      <form
        onSubmit={handleSubmit}
        className="relative flex w-full max-w-sm flex-col gap-5 rounded-lg border border-cyan-300/40 bg-slate-900/90 p-8 shadow-2xl shadow-cyan-500/20"
      >
        <div>
         
          <h1 className="mt-2 text-3xl font-bold">Page register</h1>
        
        </div>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
          Pseudo
          <input
            className="rounded border border-slate-600 bg-slate-950 p-2 font-normal text-white outline-none focus:border-cyan-300"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
          Email
          <input
            className="rounded border border-slate-600 bg-slate-950 p-2 font-normal text-white outline-none focus:border-cyan-300"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
          Mot de passe
          <input
            className="rounded border border-slate-600 bg-slate-950 p-2 font-normal text-white outline-none focus:border-cyan-300"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        {message && <p className="text-sm text-red-300">{message}</p>}

        <button
          className="rounded bg-cyan-300 p-2.5 font-bold text-slate-950 hover:bg-cyan-200"
          type="submit"
        >
          S&apos;enregistrer
        </button>

          <Link className="font-bold text-cyan-300 hover:text-cyan-200" href="/login">
            Page login
          </Link>
       
      </form>
    </main>
  );
}
