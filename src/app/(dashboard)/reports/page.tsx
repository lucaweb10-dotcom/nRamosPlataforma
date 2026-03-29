"use client";

import { useState, useRef, useEffect } from "react";
import { FileText, XCircle, DollarSign, Users, Package, BarChart3, PieChart, Target, ChevronDown } from "lucide-react";
import SalesSummaryReport from "@/components/features/reports/SalesSummaryReport";
import CancellationsReport from "@/components/features/reports/CancellationsReport";
import SalesBySellerReport from "@/components/features/reports/SalesBySellerReport";
import CommissionsReport from "@/components/features/reports/CommissionsReport";
import OperationsReport from "@/components/features/reports/OperationsReport";
import PerformanceReport from "@/components/features/reports/PerformanceReport";

type ReportType = 
  | "sales-summary" 
  | "sales-by-seller" 
  | "commissions" 
  | "operations" 
  | "cancellations" 
  | "performance";

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<ReportType | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
  ];

  const selectedReportData = reports.find(r => r.id === selectedReport);

  const handleSelectReport = (reportId: ReportType) => {
    setSelectedReport(reportId);
    setIsDropdownOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#DADADA]">Relatórios</h1>
          <p className="text-sm text-[#A8B0AD] mt-1">
            Selecione o tipo de relatório que deseja visualizar
          </p>
        </div>

        {/* DROPDOWN MENU */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-3 px-6 py-3 bg-gradient-to-br from-[#0E1F18] to-[#071A13] rounded-xl border-2 border-[#19352D] hover:border-[#FB3640]/30 transition-all"
          >
            {selectedReportData ? (
              <>
                <selectedReportData.icon className="w-5 h-5" style={{ color: selectedReportData.color }} />
                <span className="text-sm font-semibold text-[#DADADA]">{selectedReportData.title}</span>
              </>
            ) : (
              <>
                <FileText className="w-5 h-5 text-[#3FA7FF]" />
                <span className="text-sm font-semibold text-[#DADADA]">Selecionar Relatório</span>
              </>
            )}
            <ChevronDown className={`w-4 h-4 text-[#A8B0AD] transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* DROPDOWN LIST */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-[#0E1F18] rounded-xl border-2 border-[#19352D] shadow-2xl z-50 max-h-[500px] overflow-y-auto">
              {reports.map((report) => {
                const Icon = report.icon;
                return (
                  <button
                    key={report.id}
                    onClick={() => handleSelectReport(report.id)}
                    className="w-full flex items-start gap-3 p-4 hover:bg-[#19352D] transition-all text-left border-b border-[#19352D] last:border-b-0 group"
                  >
                    <div 
                      className="p-2 rounded-lg flex-shrink-0 group-hover:scale-110 transition-transform"
                      style={{ backgroundColor: `${report.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: report.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-[#DADADA] mb-1 group-hover:text-white transition-colors">
                        {report.title}
                      </h3>
                      <p className="text-xs text-[#A8B0AD] leading-relaxed line-clamp-2">
                        {report.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* REPORT CONTENT */}
      {selectedReport && (
        <div className="space-y-4">
          {selectedReport === "sales-summary" && <SalesSummaryReport />}
          {selectedReport === "cancellations" && <CancellationsReport />}
          {selectedReport === "sales-by-seller" && <SalesBySellerReport />}
          {selectedReport === "commissions" && <CommissionsReport />}
          {selectedReport === "operations" && <OperationsReport />}
          {selectedReport === "performance" && <PerformanceReport />}
        </div>
      )}
    </div>
  );
}
