"use client";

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
    <main className="min-h-screen bg-bg-primary px-2 py-4 text-text-primary">
      <div className="mx-auto max-w-md">
        <Card>
          <div className="mb-3 space-y-1">
            <h1 className="text-xl font-bold">Acesso de Funcionario</h1>
            <p className="text-sm text-text-secondary">
              Entre com seu e-mail corporativo para acessar a plataforma.
            </p>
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

            {errorMessage ? (
              <p className="text-sm text-status-error">{errorMessage}</p>
            ) : null}

            <Button fullWidth type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? "Entrando..." : "Entrar"}
            </Button>
          </form>

          <p className="mt-2 text-center text-sm text-text-secondary">
            Novo na plataforma? <a className="text-brand-primary hover:text-brand-hover" href="/register">Criar conta da empresa</a>
          </p>
        </Card>
      </div>
    </main>
  );
}
