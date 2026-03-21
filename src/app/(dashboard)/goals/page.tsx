"use client";

import { useState, useEffect } from "react";
import { Target, Plus, Loader2, TrendingUp, Calendar, Users, Award } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { getUserProfileAction } from "@/actions/getUserProfile";

type Goal = {
  id: string;
  title: string;
  target_value: number;
  current_value: number;
  start_date: string;
  end_date: string;
  type: "INDIVIDUAL" | "TEAM" | "COMPANY";
  status: "ACTIVE" | "COMPLETED" | "CANCELLED";
  assigned_to?: string;
  assigned_name?: string;
};

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    
    const profileResult = await getUserProfileAction();
    if (!profileResult.error && profileResult.data) {
      setUserRole(profileResult.data.role);
    }

    // TODO: Implementar getGoalsAction quando a tabela goals for criada
    // Por enquanto, dados mockados para demonstração
    setGoals([
      {
        id: "1",
        title: "Meta de Vendas - Março 2026",
        target_value: 100000,
        current_value: 65000,
        start_date: "2026-03-01",
        end_date: "2026-03-31",
        type: "COMPANY",
        status: "ACTIVE",
      },
      {
        id: "2",
        title: "Meta Individual - Q1",
        target_value: 50000,
        current_value: 32000,
        start_date: "2026-01-01",
        end_date: "2026-03-31",
        type: "INDIVIDUAL",
        status: "ACTIVE",
        assigned_name: "João Silva",
      },
    ]);

    setIsLoading(false);
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "COMPANY":
        return <Award className="w-4 h-4" />;
      case "TEAM":
        return <Users className="w-4 h-4" />;
      case "INDIVIDUAL":
        return <Target className="w-4 h-4" />;
      default:
        return <Target className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "COMPANY":
        return "bg-[#FB3640]/10 text-[#FB3640] border-[#FB3640]/20";
      case "TEAM":
        return "bg-[#3FA7FF]/10 text-[#3FA7FF] border-[#3FA7FF]/20";
      case "INDIVIDUAL":
        return "bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/20";
      default:
        return "bg-[#A8B0AD]/10 text-[#A8B0AD] border-[#A8B0AD]/20";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "COMPANY":
        return "Empresa";
      case "TEAM":
        return "Equipe";
      case "INDIVIDUAL":
        return "Individual";
      default:
        return type;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando metas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#DADADA] flex items-center gap-3">
            <Target className="w-7 h-7 text-[#FB3640]" />
            Metas e Objetivos
          </h1>
          <p className="text-sm text-[#A8B0AD] mt-1">
            Acompanhe o progresso das metas individuais e da empresa
          </p>
        </div>
        {(userRole === "ADMIN" || userRole === "ADMINISTRATIVO") && (
          <button
            onClick={() => toast.info("Em breve", "Funcionalidade de criar metas será implementada")}
            className="flex items-center gap-2 px-4 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nova Meta
          </button>
        )}
      </div>

      {/* RESUMO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#FB3640]/10 rounded-lg">
              <Target className="w-5 h-5 text-[#FB3640]" />
            </div>
            <p className="text-sm font-medium text-[#A8B0AD]">Metas Ativas</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">
            {goals.filter((g) => g.status === "ACTIVE").length}
          </p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#2ECC71]/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-[#2ECC71]" />
            </div>
            <p className="text-sm font-medium text-[#A8B0AD]">Concluídas</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">
            {goals.filter((g) => g.status === "COMPLETED").length}
          </p>
        </div>

        <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[#3FA7FF]/10 rounded-lg">
              <Calendar className="w-5 h-5 text-[#3FA7FF]" />
            </div>
            <p className="text-sm font-medium text-[#A8B0AD]">Este Mês</p>
          </div>
          <p className="text-2xl font-bold text-[#DADADA]">
            {goals.filter((g) => {
              const now = new Date();
              const end = new Date(g.end_date);
              return end.getMonth() === now.getMonth() && end.getFullYear() === now.getFullYear();
            }).length}
          </p>
        </div>
      </div>

      {/* LISTA DE METAS */}
      <div className="space-y-4">
        {goals.length === 0 ? (
          <div className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-12 text-center">
            <Target className="w-12 h-12 text-[#A8B0AD] opacity-50 mx-auto mb-3" />
            <p className="text-sm text-[#A8B0AD]">Nenhuma meta cadastrada</p>
          </div>
        ) : (
          goals.map((goal) => {
            const progress = getProgressPercentage(goal.current_value, goal.target_value);
            const isCompleted = progress >= 100;

            return (
              <div
                key={goal.id}
                className="bg-[#0E1F18] rounded-lg border border-[#19352D] p-6 hover:border-[#FB3640]/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-[#DADADA]">{goal.title}</h3>
                      <span
                        className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border ${getTypeColor(
                          goal.type
                        )}`}
                      >
                        {getTypeIcon(goal.type)}
                        {getTypeLabel(goal.type)}
                      </span>
                    </div>
                    {goal.assigned_name && (
                      <p className="text-sm text-[#A8B0AD]">Responsável: {goal.assigned_name}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#DADADA]">{progress}%</p>
                    <p className="text-xs text-[#A8B0AD]">Progresso</p>
                  </div>
                </div>

                {/* BARRA DE PROGRESSO */}
                <div className="mb-4">
                  <div className="h-3 bg-[#071A13] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isCompleted ? "bg-[#2ECC71]" : "bg-[#FB3640]"
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* VALORES E DATAS */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-6">
                    <div>
                      <p className="text-[#A8B0AD]">Atual</p>
                      <p className="font-semibold text-[#DADADA]">
                        {goal.current_value.toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#A8B0AD]">Meta</p>
                      <p className="font-semibold text-[#DADADA]">
                        {goal.target_value.toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[#A8B0AD]">Prazo</p>
                    <p className="font-semibold text-[#DADADA]">
                      {new Date(goal.end_date).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* AVISO */}
      <div className="bg-[#3FA7FF]/10 border border-[#3FA7FF]/20 rounded-lg p-4">
        <p className="text-sm text-[#3FA7FF]">
          <strong>ℹ️ Nota:</strong> Esta página está exibindo dados de demonstração. A funcionalidade completa de metas será implementada em breve, incluindo criação, edição e sincronização automática com vendas.
        </p>
      </div>
    </div>
  );
}
