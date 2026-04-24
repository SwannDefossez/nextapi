"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DeleteAccountButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      "Confirmation"
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);

    const response = await fetch("/api/auth/delete-account", {
      method: "DELETE",
    });

    setLoading(false);

    if (!response.ok) {
      window.alert("erreur dans le delete");
      return;
    }

    router.push("/");
  }

  return (
    <button
      id="btn-delete-account"
      onClick={handleDeleteAccount}
      disabled={loading}
      className="rounded-lg border border-red-500/50 px-4 py-2 text-sm font-medium text-red-300 transition hover:border-red-400 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Suppression..." : "Supprimer le compte"}
    </button>
  );
}
