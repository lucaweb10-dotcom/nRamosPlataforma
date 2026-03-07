"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import { createClient } from "../../../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setErrorMessage(error.message);
      setIsSubmitting(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-bg-primary text-text-primary">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 opacity-20 [background:radial-gradient(60%_45%_at_78%_8%,var(--color-brand-primary)_0%,transparent_70%),radial-gradient(52%_38%_at_14%_12%,var(--color-status-info)_0%,transparent_72%),radial-gradient(42%_34%_at_52%_0%,var(--color-brand-secondary)_0%,transparent_70%)]" />
        <div className="absolute -left-20 top-32 h-72 w-72 rounded-full bg-brand-primary opacity-10 blur-3xl" />
        <div className="absolute right-0 top-12 h-80 w-80 rounded-full bg-status-info opacity-10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-brand-secondary opacity-20 blur-3xl" />
      </div>

      <div className="relative mx-auto grid min-h-screen w-full max-w-6xl items-center gap-4 px-2 py-4 lg:grid-cols-[1.1fr_0.9fr] lg:px-4">
        <section className="hidden space-y-4 lg:block">
          <div className="inline-flex rounded-full border border-border-card bg-surface-soft px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Plataforma NRamos
          </div>

          <div className="space-y-2">
            <h1 className="max-w-xl text-4xl font-bold leading-tight text-text-primary">
              Acesso de Colaborador
              <span className="block text-brand-primary">Operacao sem ruido visual</span>
            </h1>
            <p className="max-w-lg text-sm text-text-secondary">
              Entre com seu e-mail corporativo para acessar sua area de trabalho.
            </p>
          </div>
        </section>

        <section className="relative">
          <div className="absolute -inset-1 rounded-xl bg-[conic-gradient(from_210deg_at_50%_50%,var(--color-brand-primary),var(--color-status-info),var(--color-brand-secondary),var(--color-brand-primary))] opacity-35 blur-xl" />

          <Card className="relative rounded-xl bg-surface-card p-3">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Entrar</h2>
                <p className="text-sm text-text-secondary">Acesso para colaboradores</p>
              </div>

              <div className="rounded-full border border-border-card bg-surface-soft px-2 py-0.5 text-xs text-text-secondary">
                /login
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg border border-border-card bg-bg-secondary p-1 text-xs">
              <span className="rounded-md bg-surface-hover px-2 py-0.5 text-center font-semibold text-text-primary">Colaborador</span>
              <Link className="rounded-md px-2 py-0.5 text-center text-text-secondary transition-colors hover:text-text-primary" href="/register">
                Empresa
              </Link>
            </div>

            <form className="space-y-2" onSubmit={handleSubmit}>
              <div className="space-y-0.5">
                <label className="text-sm text-text-secondary" htmlFor="email">
                  E-mail
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="nome@empresa.com"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-sm text-text-secondary" htmlFor="password">
                  Senha
                </label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Digite sua senha"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>

              {errorMessage ? <p className="text-sm text-status-error">{errorMessage}</p> : null}

              <Button fullWidth type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? "Entrando..." : "Entrar na Central"}
              </Button>
            </form>

            <p className="mt-3 text-center text-sm text-text-secondary">
              Novo na plataforma?{" "}
              <Link className="font-semibold text-brand-primary transition-colors hover:text-brand-hover" href="/register">
                Criar conta da empresa
              </Link>
            </p>
          </Card>
        </section>
      </div>
    </main>
  );
}
