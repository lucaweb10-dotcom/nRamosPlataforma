"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { createSaleService } from "../../../lib/application/sales/createSaleService";

export default function NewSaleForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [clientName, setClientName] = useState("");
  const [saleValue, setSaleValue] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const result = await createSaleService({
        client_name: clientName,
        sale_value: Number(saleValue),
      });

      if (!result.success) {
        setFeedback(result.error ?? "Falha ao salvar venda.");
        return;
      }

      setClientName("");
      setSaleValue("");
      setFeedback("Venda salva com sucesso.");
      router.refresh();
    });
  }

  return (
    <form className="space-y-2" onSubmit={handleSubmit}>
      <div className="space-y-0.5">
        <label className="text-sm text-text-secondary" htmlFor="clientName">
          Nome do Cliente
        </label>
        <Input
          id="clientName"
          name="clientName"
          type="text"
          placeholder="Ex.: Transportadora Aurora"
          required
          value={clientName}
          onChange={(event) => setClientName(event.target.value)}
        />
      </div>

      <div className="space-y-0.5">
        <label className="text-sm text-text-secondary" htmlFor="saleValue">
          Valor da Venda
        </label>
        <Input
          id="saleValue"
          name="saleValue"
          type="number"
          min="0"
          step="0.01"
          placeholder="Ex.: 12500"
          required
          value={saleValue}
          onChange={(event) => setSaleValue(event.target.value)}
        />
      </div>

      {feedback ? <p className="text-sm text-text-secondary">{feedback}</p> : null}

      <Button fullWidth type="submit" variant="primary" disabled={isPending}>
        {isPending ? "Salvando..." : "Salvar Venda"}
      </Button>
    </form>
  );
}
