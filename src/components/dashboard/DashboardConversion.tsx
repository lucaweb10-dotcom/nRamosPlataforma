"use client";

import { useEffect, useState } from "react";
import { TrendingUp, FileText, CheckCircle, Percent } from "lucide-react";
import type { ConversionMetrics } from "../../types";

type DashboardConversionProps = {
  companyId: string;
  timeframe: string;
};

export default function DashboardConversion({ companyId, timeframe }: DashboardConversionProps) {
  const [metrics, setMetrics] = useState<ConversionMetrics>({
    total_orcamentos: 0,
    total_vendas_fechadas: 0,
    conversion_rate: 0,
    orcamentos_value: 0,
    vendas_value: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadConversionMetrics() {
      setLoading(true);
      try {
        const response = await fetch(`/api/metrics/conversion?company_id=${companyId}&timeframe=${timeframe}`);
        if (response.ok) {
          const data = await response.json();
          setMetrics(data);
        }
      } catch (error) {
        console.error("Error loading conversion metrics:", error);
      } finally {
        setLoading(false);
      }
    }

    loadConversionMetrics();
  }, [companyId, timeframe]);

  if (loading) {
    return (
      <div className="rounded-lg bg-surface-card p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-40 rounded bg-surface-soft"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-20 rounded bg-surface-soft"></div>
            <div className="h-20 rounded bg-surface-soft"></div>
          </div>
        </div>
      </div>
    );
  }

  const conversionRate = metrics.conversion_rate || 0;
  const conversionColor =
    conversionRate >= 50 ? "text-status-success" : conversionRate >= 30 ? "text-status-warning" : "text-status-error";

  return (
    <div className="rounded-lg bg-surface-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-lg bg-status-info/10 p-2">
          <TrendingUp className="h-5 w-5 text-status-info" />
        </div>
        <h3 className="text-lg font-semibold text-text-primary">Taxa de Conversão</h3>
      </div>

      <div className="mb-6 text-center">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Percent className={`h-8 w-8 ${conversionColor}`} />
          <p className={`text-4xl font-bold ${conversionColor}`}>{conversionRate.toFixed(1)}%</p>
        </div>
        <p className="text-sm text-text-secondary">Orçamentos convertidos em vendas</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg bg-surface-soft p-4">
          <div className="mb-2 flex items-center gap-2">
            <FileText className="h-4 w-4 text-text-secondary" />
            <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">Orçamentos</p>
          </div>
          <p className="mb-1 text-2xl font-bold text-text-primary">{metrics.total_orcamentos}</p>
          <p className="text-xs text-text-secondary">
            R$ {Number(metrics.orcamentos_value).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="rounded-lg bg-surface-soft p-4">
          <div className="mb-2 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-status-success" />
            <p className="text-xs font-medium uppercase tracking-wide text-text-secondary">Fechadas</p>
          </div>
          <p className="mb-1 text-2xl font-bold text-text-primary">{metrics.total_vendas_fechadas}</p>
          <p className="text-xs text-text-secondary">
            R$ {Number(metrics.vendas_value).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-lg bg-bg-secondary p-3">
        <p className="text-xs text-text-secondary">
          <span className="font-semibold text-text-primary">{metrics.total_vendas_fechadas}</span> de{" "}
          <span className="font-semibold text-text-primary">{metrics.total_orcamentos}</span> orçamentos foram convertidos
          em vendas neste período.
        </p>
      </div>
    </div>
  );
}
