"use client";

import { useState } from "react";
import { FileText, XCircle, DollarSign, Users, Calendar, Package, BarChart3, PieChart, Target, Clock, ArrowLeft } from "lucide-react";
import SalesSummaryReport from "@/components/features/reports/SalesSummaryReport";
import CancellationsReport from "@/components/features/reports/CancellationsReport";
import SalesBySellerReport from "@/components/features/reports/SalesBySellerReport";
import CommissionsReport from "@/components/features/reports/CommissionsReport";
import SalesByPeriodReport from "@/components/features/reports/SalesByPeriodReport";
import OperationsReport from "@/components/features/reports/OperationsReport";
import PerformanceReport from "@/components/features/reports/PerformanceReport";
import FinancialReport from "@/components/features/reports/FinancialReport";

type ReportType = 
  | "sales-summary" 
  | "sales-by-seller" 
  | "sales-by-period" 
  | "commissions" 
  | "operations" 
  | "cancellations" 
  | "performance" 
  | "financial";

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<ReportType | null>(null);

  const reports = [
    {
      id: "sales-summary" as ReportType,
      title: "Resumo de Vendas",
      description: "Visão geral de todas as vendas com métricas principais",
      icon: BarChart3,
      color: "#2ECC71",
    },
    {
      id: "sales-by-seller" as ReportType,
      title: "Vendas por Vendedor",
      description: "Performance individual de cada vendedor",
      icon: Users,
      color: "#3FA7FF",
    },
    {
      id: "sales-by-period" as ReportType,
      title: "Vendas por Período",
      description: "Análise temporal de vendas (diário, semanal, mensal)",
      icon: Calendar,
      color: "#F5A524",
    },
    {
      id: "commissions" as ReportType,
      title: "Comissões",
      description: "Relatório detalhado de comissões pagas e pendentes",
      icon: DollarSign,
      color: "#2ECC71",
    },
    {
      id: "operations" as ReportType,
      title: "Operações",
      description: "Status e histórico de operações realizadas",
      icon: Package,
      color: "#F5A524",
    },
    {
      id: "cancellations" as ReportType,
      title: "Cancelamentos",
      description: "Análise de vendas canceladas e motivos",
      icon: XCircle,
      color: "#FB3640",
    },
    {
      id: "performance" as ReportType,
      title: "Performance de Metas",
      description: "Acompanhamento de metas individuais e da equipe",
      icon: Target,
      color: "#FB3640",
    },
    {
      id: "financial" as ReportType,
      title: "Relatório Financeiro",
      description: "Faturamento, ticket médio e análise financeira",
      icon: PieChart,
      color: "#2ECC71",
    },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-[#DADADA]">Relatórios</h1>
        <p className="text-sm text-[#A8B0AD] mt-1">
          Selecione o tipo de relatório que deseja visualizar
        </p>
      </div>

      {/* REPORT CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report) => {
          const Icon = report.icon;
          return (
            <button
              key={report.id}
              onClick={() => setSelectedReport(report.id)}
              className="bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] p-6 hover:border-[#FB3640]/30 transition-all text-left group"
            >
              <div className="flex items-start gap-4 mb-4">
                <div 
                  className="p-3 rounded-lg transition-all group-hover:scale-110"
                  style={{ backgroundColor: `${report.color}20` }}
                >
                  <Icon 
                    className="w-6 h-6" 
                    style={{ color: report.color }}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-bold text-[#DADADA] mb-1 group-hover:text-white transition-colors">
                    {report.title}
                  </h3>
                  <p className="text-xs text-[#A8B0AD] leading-relaxed">
                    {report.description}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 text-xs font-semibold text-[#A8B0AD] group-hover:text-[#FB3640] transition-colors">
                <span>Visualizar</span>
                <FileText className="w-4 h-4" />
              </div>
            </button>
          );
        })}
      </div>

      {/* REPORT CONTENT */}
      {selectedReport && (
        <div className="space-y-4">
          <button
            onClick={() => setSelectedReport(null)}
            className="flex items-center gap-2 px-4 py-2 bg-[#0E1F18] hover:bg-[#19352D] rounded-lg text-[#A8B0AD] hover:text-[#DADADA] text-sm font-semibold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos Relatórios
          </button>

          {selectedReport === "sales-summary" && <SalesSummaryReport />}
          {selectedReport === "cancellations" && <CancellationsReport />}
          {selectedReport === "sales-by-seller" && <SalesBySellerReport />}
          {selectedReport === "commissions" && <CommissionsReport />}
          {selectedReport === "sales-by-period" && <SalesByPeriodReport />}
          {selectedReport === "operations" && <OperationsReport />}
          {selectedReport === "performance" && <PerformanceReport />}
          {selectedReport === "financial" && <FinancialReport />}
        </div>
      )}
    </div>
  );
}
