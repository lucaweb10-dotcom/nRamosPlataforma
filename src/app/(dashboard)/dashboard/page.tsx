"use client";

import { useState, useEffect } from "react";
import { TrendingUp, DollarSign, Package, Calendar, Loader2, Trophy, ArrowUpRight, ArrowDownRight, Maximize2, Minimize2 } from "lucide-react";
import { getSalesAction } from "@/actions/sales";
import { getAllGoalsAction } from "@/actions/goals";
import type { Sale } from "@/types";

export default function DashboardPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dashboardGoal, setDashboardGoal] = useState<{
    id: string;
    title: string;
    month: string;
    goal_amount: number;
    current_value: number;
    type: "INDIVIDUAL" | "COMPANY";
  } | null>(null);

  useEffect(() => {
    loadData();
    
    // Atualizar dados automaticamente a cada 10 segundos
    const interval = setInterval(() => {
      loadData(true); // true = atualização silenciosa (sem loading)
    }, 10000); // 10 segundos
    
    // Limpar interval ao desmontar componente
    return () => clearInterval(interval);
  }, []);

  // Listener para tecla ESC sair da tela cheia
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        // Remover classe do body para mostrar sidebar e topbar
        document.body.classList.remove('dashboard-fullscreen');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      // Entrar em tela cheia
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      }
      setIsFullscreen(true);
      // Adicionar classe ao body para ocultar sidebar e topbar
      document.body.classList.add('dashboard-fullscreen');
    } else {
      // Sair da tela cheia
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      setIsFullscreen(false);
      // Remover classe do body
      document.body.classList.remove('dashboard-fullscreen');
    }
  };

  const loadData = async (silent = false) => {
    // Apenas mostrar loading na primeira carga
    if (!silent) {
      setIsLoading(true);
    }
    
    const { data, error } = await getSalesAction();
    if (!error && data) {
      setSales(data);
    }
    
    // Buscar meta destaque (usando mesma lógica da tela de metas)
    const goalResult = await getAllGoalsAction();
    if (!goalResult.error && goalResult.data) {
      // Filtrar meta marcada para exibir no dashboard
      const dashboardGoalData = goalResult.data.find(goal => goal.show_on_dashboard);
      if (dashboardGoalData) {
        setDashboardGoal({
          id: dashboardGoalData.id,
          title: dashboardGoalData.title,
          month: dashboardGoalData.start_date,
          goal_amount: dashboardGoalData.target_value,
          current_value: dashboardGoalData.current_value,
          type: dashboardGoalData.type,
        });
      }
    }
    
    if (!silent) {
      setIsLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  // Cálculos
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const currentMonth = today.toISOString().slice(0, 7);
  
  // Vendas do mês
  const monthlySales = sales.filter((sale) => {
    const saleMonth = (sale.sale_date || sale.created_at).slice(0, 7);
    return saleMonth === currentMonth && sale.status !== "CANCELADO";
  });

  const totalMonthly = monthlySales.reduce((sum, sale) => 
    sum + (sale.sale_value || 0) + (sale.insurance_value || 0), 0
  );

  // Vendas do dia
  const todaySales = sales.filter((sale) => {
    const saleDate = (sale.sale_date || sale.created_at).slice(0, 10);
    return saleDate === todayStr && sale.status !== "CANCELADO";
  });

  const totalTodaySales = todaySales.reduce((sum, sale) => 
    sum + (sale.sale_value || 0), 0
  );
  
  const totalTodayInsurance = todaySales.reduce((sum, sale) => 
    sum + (sale.insurance_value || 0), 0
  );

  // Pipeline (apenas do mês vigente)
  const orcamentos = monthlySales.filter(s => s.status === "ORCAMENTO").length;
  const aprovados = monthlySales.filter(s => s.status === "APROVADO").length;
  const emOperacao = monthlySales.filter(s => s.status === "EM_OPERACAO").length;
  const concluidos = monthlySales.filter(s => s.status === "CONCLUIDO").length;

  const conversionRate = orcamentos > 0 ? ((aprovados + emOperacao + concluidos) / orcamentos * 100).toFixed(1) : "0.0";

  // Ranking de vendedores (apenas do mês vigente)
  const sellerStats = monthlySales
    .filter(s => s.seller_id)
    .reduce((acc, sale) => {
      const sellerId = sale.seller_id;
      if (!acc[sellerId]) {
        const profile = Array.isArray(sale.profiles) ? sale.profiles[0] : sale.profiles;
        acc[sellerId] = {
          seller_id: sellerId,
          seller_name: profile?.full_name || "Vendedor",
          total_sales: 0,
          total_value: 0,
        };
      }
      acc[sellerId].total_sales += 1;
      acc[sellerId].total_value += (sale.sale_value || 0);
      return acc;
    }, {} as Record<string, { seller_id: string; seller_name: string; total_sales: number; total_value: number }>);

  const topSellers = Object.values(sellerStats)
    .sort((a, b) => b.total_value - a.total_value)
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-[#FB3640] animate-spin" />
          <p className="text-sm text-[#A8B0AD]">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isFullscreen ? 'fixed inset-0 z-[9999] bg-[#000F08] overflow-y-auto p-4 space-y-3' : 'space-y-6'}`}>
      {/* HEADER */}
      <div className="animate-[fadeSlideIn_0.5s_ease-in-out_0.1s_both] relative">
        <h2 className={`font-bold text-[#DADADA] tracking-tight ${isFullscreen ? 'text-xl mb-0.5' : 'text-2xl mb-1'}`}>
          Bem-vindo ao Dashboard
        </h2>
        <p className={`text-[#A8B0AD] ${isFullscreen ? 'text-xs' : 'text-sm'}`}>
          Acompanhe o desempenho comercial em tempo real
        </p>
        
        {/* Botão de Tela Cheia */}
        <button
          onClick={toggleFullscreen}
          className="absolute top-0 right-0 p-1.5 rounded-lg bg-[#0E1F18]/60 backdrop-blur-xl border border-[#19352D] hover:border-[#FB3640]/50 hover:bg-[#0E1F18]/80 transition-all group"
          title={isFullscreen ? "Sair da tela cheia (ESC)" : "Entrar em tela cheia"}
        >
          {isFullscreen ? (
            <Minimize2 className="w-3.5 h-3.5 text-[#A8B0AD] group-hover:text-[#FB3640] transition-colors" />
          ) : (
            <Maximize2 className="w-3.5 h-3.5 text-[#A8B0AD] group-hover:text-[#FB3640] transition-colors" />
          )}
        </button>
      </div>

      {/* MÉTRICAS PRINCIPAIS - GLASSMORPHISM STYLE */}
      <div className={`grid grid-cols-1 sm:grid-cols-3 animate-[fadeSlideIn_0.5s_ease-in-out_0.15s_both] ${isFullscreen ? 'gap-2' : 'gap-4'}`}>
        {/* Faturamento Mensal */}
        <div className={`relative rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#19352D] hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] ${isFullscreen ? 'p-3' : 'p-5'}`}>
          <div className={`flex items-center justify-between ${isFullscreen ? 'mb-1' : 'mb-3'}`}>
            <p className={`text-[#A8B0AD] uppercase tracking-wider font-semibold ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
              Faturamento do Mês
            </p>
            <div className={`bg-[#2ECC71]/10 rounded-lg ${isFullscreen ? 'p-1' : 'p-2'}`}>
              <DollarSign className={`text-[#2ECC71] ${isFullscreen ? 'w-3 h-3' : 'w-4 h-4'}`} />
            </div>
          </div>
          <p className={`font-bold text-[#DADADA] tracking-tight ${isFullscreen ? 'text-xl mb-1' : 'text-3xl mb-2'}`}>
            {formatCurrency(totalMonthly)}
          </p>
          <div className={`flex items-center gap-1 ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
            <ArrowUpRight className={`text-[#2ECC71] ${isFullscreen ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
            <span className="text-[#2ECC71] font-semibold">+12.5%</span>
            <span className="text-[#A8B0AD]">vs mês anterior</span>
          </div>
        </div>

        {/* Vendas do Mês */}
        <div className={`relative rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#19352D] hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] ${isFullscreen ? 'p-3' : 'p-5'}`}>
          <div className={`flex items-center justify-between ${isFullscreen ? 'mb-1' : 'mb-3'}`}>
            <p className={`text-[#A8B0AD] uppercase tracking-wider font-semibold ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
              Vendas do Mês
            </p>
            <div className={`bg-[#3FA7FF]/10 rounded-lg ${isFullscreen ? 'p-1' : 'p-2'}`}>
              <Package className={`text-[#3FA7FF] ${isFullscreen ? 'w-3 h-3' : 'w-4 h-4'}`} />
            </div>
          </div>
          <p className={`font-bold text-[#DADADA] tracking-tight ${isFullscreen ? 'text-xl mb-1' : 'text-3xl mb-2'}`}>
            {monthlySales.length}
          </p>
          <div className={`flex items-center gap-1 ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
            <ArrowUpRight className={`text-[#3FA7FF] ${isFullscreen ? 'w-2.5 h-2.5' : 'w-3 h-3'}`} />
            <span className="text-[#3FA7FF] font-semibold">+8.2%</span>
            <span className="text-[#A8B0AD]">vs mês anterior</span>
          </div>
        </div>

        {/* Vendas de Hoje */}
        <div className={`relative rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#19352D] hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] ${isFullscreen ? 'p-3' : 'p-5'}`}>
          <div className={`flex items-center justify-between ${isFullscreen ? 'mb-1' : 'mb-3'}`}>
            <p className={`text-[#A8B0AD] uppercase tracking-wider font-semibold ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
              Vendas Hoje
            </p>
            <div className={`bg-[#F5A524]/10 rounded-lg ${isFullscreen ? 'p-1' : 'p-2'}`}>
              <Calendar className={`text-[#F5A524] ${isFullscreen ? 'w-3 h-3' : 'w-4 h-4'}`} />
            </div>
          </div>
          <p className={`font-bold text-[#DADADA] tracking-tight ${isFullscreen ? 'text-xl mb-1' : 'text-3xl mb-2'}`}>
            {todaySales.length}
          </p>
          <div className={`flex flex-col gap-1 ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
            <div className="flex items-center gap-1">
              <span className="text-[#F5A524] font-semibold">{formatCurrency(totalTodaySales)}</span>
              <span className="text-[#A8B0AD]">em vendas</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[#2ECC71] font-semibold">{formatCurrency(totalTodayInsurance)}</span>
              <span className="text-[#A8B0AD]">em seguros</span>
            </div>
          </div>
        </div>
      </div>

      {/* META EM DESTAQUE */}
      {dashboardGoal && (
        <div className="animate-[fadeSlideIn_0.5s_ease-in-out_0.18s_both]">
          <div className={`rounded-xl bg-gradient-to-br from-[#FB3640]/10 to-[#FB3640]/5 backdrop-blur-xl border-2 border-[#FB3640]/30 shadow-[0_8px_32px_-8px_rgba(251,54,64,0.3)] ${isFullscreen ? 'p-2' : 'p-4'}`}>
            <div className={`flex items-center gap-2 ${isFullscreen ? 'mb-2' : 'mb-3'}`}>
              <div className={`bg-[#FB3640]/20 rounded-lg ${isFullscreen ? 'p-1' : 'p-2'}`}>
                <Trophy className={`text-[#FB3640] ${isFullscreen ? 'w-4 h-4' : 'w-5 h-5'}`} />
              </div>
              <div>
                <h3 className={`font-bold text-[#DADADA] ${isFullscreen ? 'text-sm' : 'text-base'}`}>{dashboardGoal.title}</h3>
                <p className={`text-[#A8B0AD] ${isFullscreen ? 'text-[8px]' : 'text-[10px]'}`}>
                  {(() => {
                    const date = new Date(dashboardGoal.month + 'T00:00:00');
                    const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 
                                       'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
                    return `${monthNames[date.getMonth()]} de ${date.getFullYear()}`;
                  })()}
                </p>
              </div>
            </div>

            <div className={`grid grid-cols-3 ${isFullscreen ? 'gap-2 mb-2' : 'gap-3 mb-3'}`}>
              <div>
                <p className={`text-[#A8B0AD] mb-1 uppercase tracking-wider ${isFullscreen ? 'text-[8px]' : 'text-[10px]'}`}>Meta</p>
                <p className={`font-bold text-[#DADADA] ${isFullscreen ? 'text-sm' : 'text-lg'}`}>{formatCurrency(dashboardGoal.goal_amount)}</p>
              </div>
              <div>
                <p className={`text-[#A8B0AD] mb-1 uppercase tracking-wider ${isFullscreen ? 'text-[8px]' : 'text-[10px]'}`}>Alcançado</p>
                <p className={`font-bold text-[#2ECC71] ${isFullscreen ? 'text-sm' : 'text-lg'}`}>{formatCurrency(dashboardGoal.current_value)}</p>
              </div>
              <div>
                <p className={`text-[#A8B0AD] mb-1 uppercase tracking-wider ${isFullscreen ? 'text-[8px]' : 'text-[10px]'}`}>Progresso</p>
                <p className={`font-bold text-[#FB3640] ${isFullscreen ? 'text-sm' : 'text-lg'}`}>
                  {((dashboardGoal.current_value / dashboardGoal.goal_amount) * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            {/* Barra de Progresso */}
            <div className={`relative w-full bg-[#0E1F18]/60 rounded-full overflow-hidden ${isFullscreen ? 'h-1.5' : 'h-2'}`}>
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#FB3640] to-[#FB3640]/80 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((dashboardGoal.current_value / dashboardGoal.goal_amount) * 100, 100)}%` }}
              />
            </div>
            
            <p className={`text-[#A8B0AD] text-center ${isFullscreen ? 'text-[8px] mt-1' : 'text-[10px] mt-2'}`}>
              Faltam {formatCurrency(Math.max(dashboardGoal.goal_amount - dashboardGoal.current_value, 0))} para atingir a meta
            </p>
          </div>
        </div>
      )}

      {/* RANKING DE VENDEDORES */}
      <div className="animate-[fadeSlideIn_0.5s_ease-in-out_0.2s_both]">
        <div className={`flex items-center justify-between ${isFullscreen ? 'mb-2' : 'mb-4'}`}>
          <h3 className={`font-semibold text-[#DADADA] flex items-center gap-2 ${isFullscreen ? 'text-sm' : 'text-lg'}`}>
            <Trophy className={`text-[#F5A524] ${isFullscreen ? 'w-4 h-4' : 'w-5 h-5'}`} />
            Top Vendedores
          </h3>
          {!isFullscreen && (
            <button className="text-sm text-[#A8B0AD] hover:text-[#DADADA] transition">
              Ver todos
            </button>
          )}
        </div>

        <div className={isFullscreen ? 'space-y-1' : 'space-y-2'}>
          {topSellers.length === 0 ? (
            <div className={`rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#19352D] text-center ${isFullscreen ? 'p-4' : 'p-8'}`}>
              <p className={`text-[#A8B0AD] ${isFullscreen ? 'text-xs' : 'text-sm'}`}>Nenhum vendedor com vendas</p>
            </div>
          ) : (
            topSellers.slice(0, 3).map((seller, index) => (
              <div
                key={seller.seller_id}
                className={`rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#19352D] hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] flex items-center justify-between ${isFullscreen ? 'p-2' : 'p-4'}`}
              >
                <div className={`flex items-center ${isFullscreen ? 'gap-2' : 'gap-3'}`}>
                  <div className={`flex items-center justify-center rounded-lg font-bold ${
                    isFullscreen ? 'w-7 h-7 text-xs' : 'w-10 h-10 text-sm'
                  } ${
                    index === 0 ? 'bg-[#F5A524]/20 text-[#F5A524]' :
                    index === 1 ? 'bg-[#A8B0AD]/20 text-[#A8B0AD]' :
                    'bg-[#FB3640]/20 text-[#FB3640]'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className={`font-semibold text-[#DADADA] ${isFullscreen ? 'text-xs' : 'text-sm'}`}>
                      {seller.seller_name}
                    </p>
                    <p className={`text-[#A8B0AD] ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
                      {seller.total_sales} vendas
                    </p>
                  </div>
                </div>
                <p className={`font-bold text-[#2ECC71] ${isFullscreen ? 'text-sm' : 'text-base'}`}>
                  {formatCurrency(seller.total_value)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* PIPELINE DE VENDAS */}
      <div className="animate-[fadeSlideIn_0.5s_ease-in-out_0.25s_both]">
        <h3 className={`font-semibold text-[#DADADA] ${isFullscreen ? 'text-sm mb-2' : 'text-lg mb-4'}`}>
          Pipeline de Vendas
        </h3>
        <div className={`grid grid-cols-2 md:grid-cols-4 ${isFullscreen ? 'gap-2' : 'gap-3'}`}>
          <div className={`rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#3FA7FF]/30 hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] ${isFullscreen ? 'p-2' : 'p-4'}`}>
            <div className={`flex items-center gap-2 ${isFullscreen ? 'mb-1' : 'mb-2'}`}>
              <div className={`rounded-full bg-[#3FA7FF] ${isFullscreen ? 'w-1.5 h-1.5' : 'w-2 h-2'}`}></div>
              <p className={`text-[#A8B0AD] uppercase tracking-wider font-semibold ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
                Orçamentos
              </p>
            </div>
            <p className={`font-bold text-[#3FA7FF] tracking-tight ${isFullscreen ? 'text-xl' : 'text-3xl'}`}>
              {orcamentos}
            </p>
          </div>

          <div className={`rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#2ECC71]/30 hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] ${isFullscreen ? 'p-2' : 'p-4'}`}>
            <div className={`flex items-center gap-2 ${isFullscreen ? 'mb-1' : 'mb-2'}`}>
              <div className={`rounded-full bg-[#2ECC71] ${isFullscreen ? 'w-1.5 h-1.5' : 'w-2 h-2'}`}></div>
              <p className={`text-[#A8B0AD] uppercase tracking-wider font-semibold ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
                Aprovados
              </p>
            </div>
            <p className={`font-bold text-[#2ECC71] tracking-tight ${isFullscreen ? 'text-xl' : 'text-3xl'}`}>
              {aprovados}
            </p>
          </div>

          <div className={`rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#F5A524]/30 hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] ${isFullscreen ? 'p-2' : 'p-4'}`}>
            <div className={`flex items-center gap-2 ${isFullscreen ? 'mb-1' : 'mb-2'}`}>
              <div className={`rounded-full bg-[#F5A524] ${isFullscreen ? 'w-1.5 h-1.5' : 'w-2 h-2'}`}></div>
              <p className={`text-[#A8B0AD] uppercase tracking-wider font-semibold ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
                Em Operação
              </p>
            </div>
            <p className={`font-bold text-[#F5A524] tracking-tight ${isFullscreen ? 'text-xl' : 'text-3xl'}`}>
              {emOperacao}
            </p>
          </div>

          <div className={`rounded-xl bg-[#0E1F18]/40 backdrop-blur-xl border border-[#2ECC71]/30 hover:bg-[#0E1F18]/60 transition-all shadow-[0_8px_32px_-8px_rgba(0,0,0,0.4)] ${isFullscreen ? 'p-2' : 'p-4'}`}>
            <div className={`flex items-center gap-2 ${isFullscreen ? 'mb-1' : 'mb-2'}`}>
              <div className={`rounded-full bg-[#2ECC71] ${isFullscreen ? 'w-1.5 h-1.5' : 'w-2 h-2'}`}></div>
              <p className={`text-[#A8B0AD] uppercase tracking-wider font-semibold ${isFullscreen ? 'text-[9px]' : 'text-xs'}`}>
                Concluídos
              </p>
            </div>
            <p className={`font-bold text-[#2ECC71] tracking-tight ${isFullscreen ? 'text-xl' : 'text-3xl'}`}>
              {concluidos}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
