"use client";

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
    <main className="min-h-screen bg-bg-primary px-2 py-4 text-text-primary">
      <div className="mx-auto max-w-md">
        <Card>
          <div className="mb-3 space-y-1">
            <h1 className="text-xl font-bold">Cadastro da Empresa</h1>
            <p className="text-sm text-text-secondary">
              Crie o tenant da sua operacao e a conta principal do gestor.
            </p>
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

            {errorMessage ? (
              <p className="text-sm text-status-error">{errorMessage}</p>
            ) : null}

            <Button fullWidth type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? "Criando empresa..." : "Criar Conta da Empresa"}
            </Button>
          </form>

          <p className="mt-2 text-center text-sm text-text-secondary">
            Ja possui conta? <a className="text-brand-primary hover:text-brand-hover" href="/login">Entrar</a>
          </p>
        </Card>
      </div>
    </main>
  );
}
