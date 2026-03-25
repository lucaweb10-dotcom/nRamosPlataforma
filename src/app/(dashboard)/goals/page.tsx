"use client";

import { useState, useEffect } from "react";
import { Target, Plus, Loader2, TrendingUp, Calendar, Users, Award, Star, X, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { getUserProfileAction } from "@/actions/getUserProfile";
import { getAllGoalsAction, updateGoalDashboardAction, createCompanyGoalAction, createSalesGoalAction, updateCompanyGoalAction, updateSalesGoalAction, deleteGoalAction } from "@/actions/goals";
import { getSellersAction } from "@/actions/users";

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
  show_on_dashboard?: boolean;
};

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [goalType, setGoalType] = useState<"company" | "sales">("company");
  const [periodType, setPeriodType] = useState<"monthly" | "custom">("monthly");
  const [formData, setFormData] = useState({
    month: new Date().toISOString().slice(0, 7),
    target_value: "",
    seller_id: "",
    start_date: "",
    end_date: "",
    include_insurance: false,
  });
  const [sellers, setSellers] = useState<Array<{id: string; full_name: string}>>([]);
  const toast = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    
    const profileResult = await getUserProfileAction();
    if (!profileResult.error && profileResult.data) {
      setUserRole(profileResult.data.role);
      setUserId(profileResult.data.id);
    }

    // Buscar metas do banco de dados
    const goalsResult = await getAllGoalsAction();
    if (!goalsResult.error && goalsResult.data) {
      let filteredGoals = goalsResult.data;
      
      // Se for vendedor, mostrar apenas meta individual dele + meta da empresa
      if (profileResult.data?.role === "VENDEDOR" && profileResult.data?.id) {
        filteredGoals = goalsResult.data.filter((goal: Goal) => 
          goal.type === "COMPANY" || 
          (goal.type === "INDIVIDUAL" && goal.assigned_to === profileResult.data.id)
        );
      }
      
      setGoals(filteredGoals);
    } else if (goalsResult.error) {
      toast.error("Erro ao carregar metas", goalsResult.error);
    }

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

  const handleToggleDashboard = async (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const newValue = !goal.show_on_dashboard;
    const goalType = goal.type === "COMPANY" ? "company" : "sales";

    // Atualizar no banco de dados
    const result = await updateGoalDashboardAction(goalId, newValue, goalType);
    
    if (result.error) {
      toast.error("Erro ao atualizar meta", result.error);
      return;
    }

    // Atualizar estado local
    setGoals(prevGoals => 
      prevGoals.map(g => ({
        ...g,
        show_on_dashboard: g.id === goalId ? newValue : false
      }))
    );
    
    if (newValue) {
      toast.success("Meta adicionada ao dashboard", "Esta meta agora será exibida no dashboard principal");
    } else {
      toast.success("Meta removida do dashboard", "A meta não será mais exibida no dashboard");
    }
  };

  const loadSellers = async () => {
    const result = await getSellersAction();
    if (!result.error && result.data) {
      setSellers(result.data);
    } else if (result.error) {
      console.error("Error loading sellers:", result.error);
    }
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGoalType(goal.type === "COMPANY" ? "company" : "sales");
    setFormData({
      month: goal.start_date.slice(0, 7),
      target_value: goal.target_value.toString(),
      seller_id: goal.assigned_to || "",
      start_date: goal.start_date || "",
      end_date: goal.end_date || "",
      include_insurance: (goal as any).include_insurance || false,
    });
    setIsModalOpen(true);
  };

  const handleDeleteGoal = async (goalId: string, goalType: "company" | "sales") => {
    if (!confirm("Tem certeza que deseja excluir esta meta? Esta ação não pode ser desfeita.")) {
      return;
    }

    try {
      const result = await deleteGoalAction(goalId, goalType);
      
      if (result.error) {
        toast.error("Erro ao excluir meta", result.error);
      } else {
        toast.success("Meta excluída", "A meta foi removida com sucesso");
        loadData();
      }
    } catch (error: any) {
      toast.error("Erro ao excluir meta", error.message || "Erro desconhecido");
    }
  };

  const handleCreateGoal = async () => {
    if (!formData.target_value || parseFloat(formData.target_value) <= 0) {
      toast.error("Valor inválido", "Digite um valor de meta válido");
      return;
    }

    if (goalType === "sales" && !formData.seller_id && !editingGoal) {
      toast.error("Vendedor não selecionado", "Selecione um vendedor para a meta individual");
      return;
    }

    setIsCreating(true);

    try {
      let result;
      
      if (editingGoal) {
        // Atualizar meta existente
        const updateData = {
          target_value: parseFloat(formData.target_value),
          month: formData.month + "-01", // Adicionar -01 para primeiro dia do mês
          include_insurance: formData.include_insurance,
        };
        
        if (editingGoal.type === "COMPANY") {
          result = await updateCompanyGoalAction(editingGoal.id, updateData);
        } else {
          result = await updateSalesGoalAction(editingGoal.id, updateData);
        }
        
        if (result.error) {
          toast.error("Erro ao atualizar meta", result.error);
        } else {
          toast.success("Meta atualizada", "As alterações foram salvas com sucesso");
          setIsModalOpen(false);
          setEditingGoal(null);
          setFormData({
            month: new Date().toISOString().slice(0, 7),
            target_value: "",
            seller_id: "",
            start_date: "",
            end_date: "",
            include_insurance: false,
          });
          loadData();
        }
      } else {
        // Criar nova meta
        // Calcular end_date e month baseado no tipo de período
        let calculatedEndDate: string;
        let monthToUse: string;
        
        if (periodType === "custom") {
          calculatedEndDate = formData.end_date;
          // Para período personalizado, usar a data de início como mês
          monthToUse = formData.start_date.slice(0, 7);
        } else {
          monthToUse = formData.month;
          const startDate = new Date(formData.month + "-01T00:00:00");
          const year = startDate.getFullYear();
          const month = startDate.getMonth();
          
          switch (periodType) {
            default: // monthly
              calculatedEndDate = new Date(year, month + 1, 0).toISOString().split('T')[0];
          }
        }
        
        if (goalType === "company") {
          result = await createCompanyGoalAction({
            month: monthToUse,
            goal_amount: parseFloat(formData.target_value),
            period_type: periodType,
            end_date: calculatedEndDate,
            include_insurance: formData.include_insurance,
          });
        } else {
          result = await createSalesGoalAction({
            month: monthToUse,
            goal_amount: parseFloat(formData.target_value),
            seller_id: formData.seller_id,
            period_type: periodType,
            end_date: calculatedEndDate,
            include_insurance: formData.include_insurance,
          });
        }

        if (result.error) {
          toast.error("Erro ao criar meta", result.error);
        } else {
          toast.success("Meta criada com sucesso", "A meta foi adicionada à lista");
          setIsModalOpen(false);
          setFormData({
            month: new Date().toISOString().slice(0, 7),
            target_value: "",
            seller_id: "",
            start_date: "",
            end_date: "",
            include_insurance: false,
          });
          loadData();
        }
      }
    } catch (error: any) {
      toast.error(editingGoal ? "Erro ao atualizar meta" : "Erro ao criar meta", error.message);
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    if (isModalOpen && goalType === "sales") {
      loadSellers();
    }
  }, [isModalOpen, goalType]);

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
            onClick={() => setIsModalOpen(true)}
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
                      {goal.show_on_dashboard && (
                        <span className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-[#FB3640]/10 text-[#FB3640] border border-[#FB3640]/20">
                          <Star className="w-3 h-3 fill-[#FB3640]" />
                          No Dashboard
                        </span>
                      )}
                    </div>
                    {goal.assigned_name && (
                      <p className="text-sm text-[#A8B0AD]">Responsável: {goal.assigned_name}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    {(userRole === "ADMIN" || userRole === "ADMINISTRATIVO") && (
                      <>
                        <button
                          onClick={() => handleEditGoal(goal)}
                          className="p-2 rounded-lg transition-all bg-[#19352D] text-[#A8B0AD] hover:bg-[#19352D]/70"
                          title="Editar meta"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteGoal(goal.id, goal.type === "COMPANY" ? "company" : "sales")}
                          className="p-2 rounded-lg transition-all bg-[#FB3640]/20 text-[#FB3640] hover:bg-[#FB3640]/30"
                          title="Excluir meta"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </>
                    )}
                    {userRole !== "VENDEDOR" && goal.type === "COMPANY" && (
                      <button
                        onClick={() => handleToggleDashboard(goal.id)}
                        className={`p-2 rounded-lg transition-all ${
                          goal.show_on_dashboard
                            ? 'bg-[#FB3640]/20 text-[#FB3640] hover:bg-[#FB3640]/30'
                            : 'bg-[#19352D] text-[#A8B0AD] hover:bg-[#19352D]/70'
                        }`}
                        title={goal.show_on_dashboard ? "Remover do dashboard" : "Adicionar ao dashboard"}
                      >
                        <Star className={`w-5 h-5 ${goal.show_on_dashboard ? 'fill-[#FB3640]' : ''}`} />
                      </button>
                    )}
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#DADADA]">{progress}%</p>
                      <p className="text-xs text-[#A8B0AD]">Progresso</p>
                    </div>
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
                      {goal.end_date.split('-').reverse().join('/')}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL DE CRIAR META */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-[#0E1F18] rounded-xl border-2 border-[#19352D] p-6 w-full max-w-2xl mx-4 shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#DADADA] flex items-center gap-2">
                <Target className="w-6 h-6 text-[#FB3640]" />
                Nova Meta
              </h2>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingGoal(null);
                  setFormData({
                    month: new Date().toISOString().slice(0, 7),
                    target_value: "",
                    seller_id: "",
                    start_date: "",
                    end_date: "",
                    include_insurance: false,
                  });
                }}
                className="p-2 rounded-lg hover:bg-[#19352D] transition-colors"
              >
                <X className="w-5 h-5 text-[#A8B0AD]" />
              </button>
            </div>

            {/* Tipo de Meta */}
            {!editingGoal && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Tipo de Meta
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setGoalType("company")}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      goalType === "company"
                        ? "border-[#FB3640] bg-[#FB3640]/10 text-[#FB3640]"
                        : "border-[#19352D] bg-[#071A13] text-[#A8B0AD] hover:border-[#FB3640]/30"
                    }`}
                  >
                    <Award className="w-5 h-5 mx-auto mb-1" />
                    <span className="text-xs font-semibold">Empresa</span>
                  </button>
                  <button
                    onClick={() => setGoalType("sales")}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      goalType === "sales"
                        ? "border-[#2ECC71] bg-[#2ECC71]/10 text-[#2ECC71]"
                        : "border-[#19352D] bg-[#071A13] text-[#A8B0AD] hover:border-[#2ECC71]/30"
                    }`}
                  >
                    <Target className="w-5 h-5 mx-auto mb-1" />
                    <span className="text-xs font-semibold">Individual</span>
                  </button>
                </div>
              </div>
            )}

            {/* Período da Meta */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Período da Meta
              </label>
              <select
                value={periodType}
                onChange={(e) => setPeriodType(e.target.value as any)}
                className="w-full px-4 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:border-[#FB3640] focus:outline-none"
              >
                <option value="monthly">Mensal</option>
                <option value="custom">Personalizado (entre datas)</option>
              </select>
            </div>

            {/* Período Personalizado */}
            {periodType === "custom" && (
              <div className="mb-4 p-4 bg-[#071A13] border border-[#19352D] rounded-lg">
                <p className="text-xs text-[#A8B0AD] mb-3">Defina o período personalizado da meta:</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
                      Data Início
                    </label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="w-full px-3 py-2 bg-[#000F08] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:border-[#FB3640] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#A8B0AD] mb-1">
                      Data Fim
                    </label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="w-full px-3 py-2 bg-[#000F08] border border-[#19352D] rounded-lg text-[#DADADA] text-sm focus:border-[#FB3640] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Vendedor (apenas para meta individual) */}
            {goalType === "sales" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Vendedor
                </label>
                <select
                  value={formData.seller_id}
                  onChange={(e) => setFormData({ ...formData, seller_id: e.target.value })}
                  className="w-full px-4 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:border-[#FB3640] focus:outline-none"
                >
                  <option value="">Selecione um vendedor</option>
                  {sellers.map((seller) => (
                    <option key={seller.id} value={seller.id}>
                      {seller.full_name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Mês de Referência */}
            {periodType === "monthly" && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                  Mês de Referência
                </label>
                <input
                  type="month"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  className="w-full px-4 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:border-[#FB3640] focus:outline-none"
                />
              </div>
            )}

            {/* Valor da Meta */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-[#A8B0AD] mb-2">
                Valor da Meta (R$)
              </label>
              <input
                type="number"
                value={formData.target_value}
                onChange={(e) => setFormData({ ...formData, target_value: e.target.value })}
                placeholder="50000.00"
                step="0.01"
                min="0"
                className="w-full px-4 py-2 bg-[#071A13] border border-[#19352D] rounded-lg text-[#DADADA] focus:border-[#FB3640] focus:outline-none"
              />
              
              {/* Checkbox para incluir seguro */}
              <label className="flex items-center gap-2 mt-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.include_insurance}
                  onChange={(e) => setFormData({ ...formData, include_insurance: e.target.checked })}
                  className="w-4 h-4 rounded border-2 border-[#19352D] bg-[#071A13] text-[#FB3640] focus:ring-2 focus:ring-[#FB3640] focus:ring-offset-0 cursor-pointer"
                />
                <span className="text-sm text-[#A8B0AD]">
                  Incluir valor do seguro no cálculo da meta
                </span>
              </label>
              <p className="text-xs text-[#A8B0AD] mt-1 ml-6">
                Quando marcado, o progresso da meta será calculado somando o valor da venda + valor do seguro
              </p>
            </div>

            {/* Botões */}
            <div className="flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-4 py-2 bg-[#19352D] text-[#A8B0AD] rounded-lg font-medium hover:bg-[#19352D]/70 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateGoal}
                disabled={isCreating}
                className="flex-1 px-4 py-2 bg-[#FB3640] text-white rounded-lg font-medium hover:bg-[#FB3640]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Criar Meta
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
