import AuthForm from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,#38bdf833,transparent_25%),radial-gradient(circle_at_80%_30%,#a855f733,transparent_25%),radial-gradient(circle_at_50%_80%,#22c55e22,transparent_25%)]" />
      <div className="pointer-events-none absolute left-1/4 top-1/4 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-64 w-64 translate-x-1/2 translate-y-1/2 rounded-full bg-violet-500/10 blur-3xl animate-blob [animation-delay:2s]" />
      <div className="absolute inset-0 bg-[linear-gradient(#ffffff12_1px,transparent_1px),linear-gradient(90deg,#ffffff12_1px,transparent_1px)] bg-[size:64px_64px]" />

      <AuthForm
        title="Creer un compte"
        submitPath="/api/auth/register"
        buttonLabel="S'enregistrer"
        linkHref="/login"
        linkLabel="Se connecter"
        showName
      />
    </main>
  );
}
