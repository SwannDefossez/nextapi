"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuthFormProps = {
  title: string;
  submitPath: string;
  buttonLabel: string;
  linkHref: string;
  linkLabel: string;
  showName?: boolean;
};

export default function AuthForm({
  title,
  submitPath,
  buttonLabel,
  linkHref,
  linkLabel,
  showName = false,
}: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    const body = showName ? { name, email, password } : { email, password };

    const response = await fetch(submitPath, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);

    if (!response.ok) {
      const data = await response.json();
      setMessage(data.message || "Une erreur est survenue");
      return;
    }

    router.push("/game");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative flex w-full max-w-sm flex-col gap-5 rounded-xl border border-cyan-300/30 bg-slate-900/90 p-8 shadow-2xl shadow-cyan-500/10"
    >
      <h1 className="text-3xl font-bold">{title}</h1>

      {showName && (
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
          Pseudo
          <input
            id="input-name"
            className="rounded-lg border border-slate-600 bg-slate-950 p-2.5 font-normal text-white outline-none transition focus:border-cyan-300"
            type="text"
            value={name}
            autoComplete="username"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
      )}

      <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
        Email
        <input
          id="input-email"
          className="rounded-lg border border-slate-600 bg-slate-950 p-2.5 font-normal text-white outline-none transition focus:border-cyan-300"
          type="email"
          value={email}
          autoComplete="email"
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-slate-200">
        Mot de passe
        <input
          id="input-password"
          className="rounded-lg border border-slate-600 bg-slate-950 p-2.5 font-normal text-white outline-none transition focus:border-cyan-300"
          type="password"
          value={password}
          autoComplete={showName ? "new-password" : "current-password"}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>

      {message && <p className="text-sm text-red-400">{message}</p>}

      <button
        id={`btn-submit-${showName ? "register" : "login"}`}
        className="rounded-lg bg-cyan-300 p-2.5 font-bold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-60"
        type="submit"
        disabled={loading}
      >
        {loading ? "Chargement..." : buttonLabel}
      </button>

      <Link
        className="text-center text-sm font-medium text-slate-400 hover:text-cyan-300"
        href={linkHref}
      >
        {linkLabel}
      </Link>
    </form>
  );
}
