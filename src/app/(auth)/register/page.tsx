"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import { createClient } from "../../../lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [companyName, setCompanyName] = useState("");
  const [managerName, setManagerName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    const registerResponse = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        companyName,
        managerName,
        email,
        password,
      }),
    });

    const registerResult = (await registerResponse.json()) as { error?: string };

    if (!registerResponse.ok) {
      setErrorMessage(registerResult.error ?? "Nao foi possivel criar a conta da empresa.");
      setIsSubmitting(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setErrorMessage("Conta criada, mas nao foi possivel autenticar automaticamente. Faca login.");
      setIsSubmitting(false);
      router.push("/login");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-bg-primary text-text-primary">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 opacity-20 [background:radial-gradient(62%_44%_at_22%_8%,var(--color-status-info)_0%,transparent_74%),radial-gradient(48%_38%_at_86%_14%,var(--color-brand-primary)_0%,transparent_70%),radial-gradient(56%_42%_at_50%_0%,var(--color-brand-secondary)_0%,transparent_72%)]" />
        <div className="absolute left-8 top-16 h-72 w-72 rounded-full bg-status-info opacity-10 blur-3xl" />
        <div className="absolute bottom-0 right-12 h-72 w-72 rounded-full bg-brand-primary opacity-10 blur-3xl" />
      </div>

      <div className="relative mx-auto grid min-h-screen w-full max-w-6xl items-center gap-4 px-2 py-4 lg:grid-cols-[1.1fr_0.9fr] lg:px-4">
        <section className="hidden space-y-4 lg:block">
          <div className="inline-flex rounded-full border border-border-card bg-surface-soft px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Onboarding B2B
          </div>

          <div className="space-y-2">
            <h1 className="max-w-xl text-4xl font-bold leading-tight text-text-primary">
              Cadastro da Empresa
              <span className="block text-brand-primary">comece sua operacao agora</span>
            </h1>
            <p className="max-w-lg text-sm text-text-secondary">
              Informe os dados principais para criar o acesso da sua empresa e do gestor responsavel.
            </p>
          </div>
        </section>

        <section className="relative">
          <div className="absolute -inset-1 rounded-xl bg-[conic-gradient(from_35deg_at_50%_50%,var(--color-status-info),var(--color-brand-primary),var(--color-brand-secondary),var(--color-status-info))] opacity-35 blur-xl" />

          <Card className="relative rounded-xl bg-surface-card p-3">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Criar Conta da Empresa</h2>
                <p className="text-sm text-text-secondary">Cadastro inicial do gestor</p>
              </div>

              <div className="rounded-full border border-border-card bg-surface-soft px-2 py-0.5 text-xs text-text-secondary">
                /register
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-1 rounded-lg border border-border-card bg-bg-secondary p-1 text-xs">
              <Link className="rounded-md px-2 py-0.5 text-center text-text-secondary transition-colors hover:text-text-primary" href="/login">
                Colaborador
              </Link>
              <span className="rounded-md bg-surface-hover px-2 py-0.5 text-center font-semibold text-text-primary">Empresa</span>
            </div>

            <form className="space-y-2" onSubmit={handleSubmit}>
              <div className="space-y-0.5">
                <label className="text-sm text-text-secondary" htmlFor="companyName">
                  Nome da Empresa
                </label>
                <Input
                  id="companyName"
                  name="companyName"
                  type="text"
                  placeholder="Ex.: NRamos Logistica"
                  required
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-sm text-text-secondary" htmlFor="managerName">
                  Nome Completo do Gestor
                </label>
                <Input
                  id="managerName"
                  name="managerName"
                  type="text"
                  placeholder="Nome do responsavel"
                  required
                  value={managerName}
                  onChange={(event) => setManagerName(event.target.value)}
                />
              </div>

              <div className="space-y-0.5">
                <label className="text-sm text-text-secondary" htmlFor="email">
                  E-mail
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="gestor@empresa.com"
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
                  placeholder="Crie uma senha"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>

              {errorMessage ? <p className="text-sm text-status-error">{errorMessage}</p> : null}

              <Button fullWidth type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? "Criando empresa..." : "Criar Conta da Empresa"}
              </Button>
            </form>

            <p className="mt-3 text-center text-sm text-text-secondary">
              Ja possui acesso?{" "}
              <Link className="font-semibold text-brand-primary transition-colors hover:text-brand-hover" href="/login">
                Entrar como colaborador
              </Link>
            </p>
          </Card>
        </section>
      </div>
    </main>
  );
}
