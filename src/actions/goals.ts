"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { GoalsService } from "../services/goalsService";
import type { SalesGoal, CompanyGoal } from "../types";

export async function getGoalsPerformanceAction(month: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const goalsService = new GoalsService(adminSupabase);
    
    return await goalsService.getGoalsPerformance(month);
  } catch (error: any) {
    console.error("[getGoalsPerformanceAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar performance de metas." };
  }
}

export async function getSalesGoalsAction(month: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: [], error: "Empresa não encontrada." };
    }

    const goalsService = new GoalsService(adminSupabase);
    return await goalsService.getSalesGoals(profile.company_id, month);
  } catch (error: any) {
    console.error("[getSalesGoalsAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar metas de vendedores." };
  }
}

export async function getCompanyGoalAction(month: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    const goalsService = new GoalsService(adminSupabase);
    return await goalsService.getCompanyGoal(profile.company_id, month);
  } catch (error: any) {
    console.error("[getCompanyGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao buscar meta da empresa." };
  }
}

export async function createSalesGoalAction(goalData: { month: string; goal_amount: number; seller_id: string; period_type?: string; end_date?: string; include_insurance?: boolean }) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN") {
      return { data: null, error: "Apenas administradores podem criar metas." };
    }
    // Permitir múltiplas metas para o mesmo vendedor no mesmo mês

    const insertData: any = {
      company_id: profile.company_id,
      seller_id: goalData.seller_id,
      month: goalData.month + "-01",
      goal_amount: goalData.goal_amount,
    };
    
    if (goalData.period_type) {
      insertData.period_type = goalData.period_type;
    }
    if (goalData.end_date) {
      insertData.end_date = goalData.end_date;
    }
    if (goalData.include_insurance !== undefined) {
      insertData.include_insurance = goalData.include_insurance;
    }

    const { data, error } = await adminSupabase
      .from("sales_goals")
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error("[createSalesGoalAction] Error:", error);
      return { data: null, error: error.message || "Erro ao criar meta." };
    }

    return { data, error: null };
  } catch (error: any) {
    console.error("[createSalesGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao criar meta." };
  }
}

export async function createCompanyGoalAction(goalData: { month: string; goal_amount: number; period_type?: string; end_date?: string; include_insurance?: boolean }) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN") {
      return { data: null, error: "Apenas administradores podem criar metas." };
    }
    // Permitir múltiplas metas da empresa no mesmo mês

    const insertData: any = {
      company_id: profile.company_id,
      month: goalData.month + "-01",
      goal_amount: goalData.goal_amount,
    };
    
    if (goalData.period_type) {
      insertData.period_type = goalData.period_type;
    }
    if (goalData.end_date) {
      insertData.end_date = goalData.end_date;
    }
    if (goalData.include_insurance !== undefined) {
      insertData.include_insurance = goalData.include_insurance;
    }

    const { data, error } = await adminSupabase
      .from("company_goals")
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error("[createCompanyGoalAction] Error:", error);
      return { data: null, error: error.message || "Erro ao criar meta da empresa." };
    }

    return { data, error: null };
  } catch (error: any) {
    console.error("[createCompanyGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao criar meta da empresa." };
  }
}

export async function getAllGoalsAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: [], error: "Empresa não encontrada." };
    }

    const isVendedor = profile.role === "VENDEDOR";

    // Buscar metas de vendedores
    let salesGoalsQuery = adminSupabase
      .from("sales_goals")
      .select(`
        *,
        seller:profiles!sales_goals_seller_id_fkey(full_name)
      `)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null);

    // Se for vendedor, filtrar apenas suas próprias metas
    if (isVendedor) {
      salesGoalsQuery = salesGoalsQuery.eq("seller_id", user.id);
    }

    const { data: salesGoals, error: salesError } = await salesGoalsQuery.order("created_at", { ascending: false });

    if (salesError) {
      console.error("[getAllGoalsAction] Sales goals error:", salesError);
    }

    // Buscar metas da empresa (todos podem ver)
    const { data: companyGoals, error: companyError } = await adminSupabase
      .from("company_goals")
      .select("*")
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .order("created_at", { ascending: false });

    if (companyError) {
      console.error("[getAllGoalsAction] Company goals error:", companyError);
    }

    // Combinar e formatar metas
    const allGoals = [
      ...(await Promise.all((salesGoals || []).map(async (goal) => {
        const monthDate = new Date(goal.month + 'T00:00:00');
        const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                           'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
        
        // Se tem end_date no banco, usar ele; senão calcular último dia do mês
        let endDate: string;
        if (goal.end_date) {
          endDate = goal.end_date;
        } else {
          const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
          endDate = lastDay.toISOString().split('T')[0];
        }
        
        const periodLabel = `${monthNames[monthDate.getMonth()]}/${monthDate.getFullYear()}`;
        
        // Calcular valor atual baseado em vendas do período
        const { data: sales } = await adminSupabase
          .from("sales")
          .select("sale_value, insurance_value, sale_date, created_at")
          .eq("company_id", goal.company_id)
          .eq("seller_id", goal.seller_id)
          .gte("sale_date", goal.month)
          .lte("sale_date", endDate)
          .in("status", ["APROVADO", "EM_OPERACAO", "CONCLUIDO"])
          .is("deleted_at", null);
        
        const currentValue = sales?.reduce((sum, sale) => {
          const saleValue = sale.sale_value || 0;
          const insuranceValue = goal.include_insurance ? (sale.insurance_value || 0) : 0;
          return sum + saleValue + insuranceValue;
        }, 0) || 0;
        
        return {
          id: goal.id,
          title: `Meta ${goal.seller?.full_name || 'Vendedor'} - ${periodLabel}`,
          target_value: goal.goal_amount,
          current_value: currentValue,
          start_date: goal.month,
          end_date: endDate,
          type: "INDIVIDUAL" as const,
          status: "ACTIVE" as const,
          assigned_name: goal.seller?.full_name || "Vendedor",
          show_on_dashboard: goal.show_on_dashboard || false,
          assigned_to: goal.seller_id,
          include_insurance: goal.include_insurance || false,
        };
      }))),
      ...(await Promise.all((companyGoals || []).map(async (goal) => {
        const monthDate = new Date(goal.month + 'T00:00:00');
        const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                           'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
        
        // Se tem end_date no banco, usar ele; senão calcular último dia do mês
        let endDate: string;
        if (goal.end_date) {
          endDate = goal.end_date;
        } else {
          const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
          endDate = lastDay.toISOString().split('T')[0];
        }
        
        const formattedMonth = `${monthNames[monthDate.getMonth()]}/${monthDate.getFullYear()}`;
        
        // Calcular valor atual baseado em todas as vendas da empresa no período
        const { data: sales } = await adminSupabase
          .from("sales")
          .select("sale_value, insurance_value, sale_date, created_at")
          .eq("company_id", goal.company_id)
          .gte("sale_date", goal.month)
          .lte("sale_date", endDate)
          .in("status", ["APROVADO", "EM_OPERACAO", "CONCLUIDO"])
          .is("deleted_at", null);
        
        const currentValue = sales?.reduce((sum, sale) => {
          const saleValue = sale.sale_value || 0;
          const insuranceValue = goal.include_insurance ? (sale.insurance_value || 0) : 0;
          return sum + saleValue + insuranceValue;
        }, 0) || 0;
        
        return {
          id: goal.id,
          title: `Meta Empresa - ${formattedMonth}`,
          target_value: goal.goal_amount,
          current_value: currentValue,
          start_date: goal.month,
          end_date: endDate,
          type: "COMPANY" as const,
          status: "ACTIVE" as const,
          show_on_dashboard: goal.show_on_dashboard || false,
          include_insurance: goal.include_insurance || false,
        };
      }))),
    ];

    return { data: allGoals, error: null };
  } catch (error: any) {
    console.error("[getAllGoalsAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar metas." };
  }
}

export async function updateGoalDashboardAction(goalId: string, showOnDashboard: boolean, goalType: "sales" | "company") {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN" && profile.role !== "ADMINISTRATIVO") {
      return { data: null, error: "Sem permissão para alterar metas." };
    }

    const tableName = goalType === "sales" ? "sales_goals" : "company_goals";

    const { data, error } = await adminSupabase
      .from(tableName)
      .update({ show_on_dashboard: showOnDashboard })
      .eq("id", goalId)
      .eq("company_id", profile.company_id)
      .select()
      .single();

    if (error) {
      console.error("[updateGoalDashboardAction] Error:", error);
      return { data: null, error: "Erro ao atualizar meta." };
    }

    return { data, error: null };
  } catch (error: any) {
    console.error("[updateGoalDashboardAction] Error:", error);
    return { data: null, error: error.message || "Erro ao atualizar meta." };
  }
}

export async function updateCompanyGoalAction(goalId: string, updateData: { target_value?: number; month?: string; include_insurance?: boolean }) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN" && profile.role !== "ADMINISTRATIVO") {
      return { data: null, error: "Sem permissão para atualizar metas." };
    }

    // Usar adminSupabase para bypassar RLS (já verificamos permissão acima)
    const updateFields: any = {};
    if (updateData.target_value !== undefined) {
      updateFields.goal_amount = updateData.target_value;
    }
    if (updateData.month) {
      updateFields.month = updateData.month;
    }
    if (updateData.include_insurance !== undefined) {
      updateFields.include_insurance = updateData.include_insurance;
    }

    const { data, error } = await adminSupabase
      .from("company_goals")
      .update(updateFields)
      .eq("id", goalId)
      .eq("company_id", profile.company_id)
      .select()
      .single();

    if (error) {
      console.error("[updateCompanyGoalAction] Error:", error);
      return { data: null, error: error.message || error.details || "Erro ao atualizar meta." };
    }

    return { data, error: null };
  } catch (error: any) {
    console.error("[updateCompanyGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao atualizar meta." };
  }
}

export async function updateSalesGoalAction(goalId: string, updateData: { target_value?: number; month?: string; include_insurance?: boolean }) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN" && profile.role !== "ADMINISTRATIVO") {
      return { data: null, error: "Sem permissão para atualizar metas." };
    }

    // Usar adminSupabase para bypassar RLS (já verificamos permissão acima)
    const updateFields: any = {};
    if (updateData.target_value !== undefined) {
      updateFields.goal_amount = updateData.target_value;
    }
    if (updateData.month) {
      updateFields.month = updateData.month;
    }
    if (updateData.include_insurance !== undefined) {
      updateFields.include_insurance = updateData.include_insurance;
    }

    const { data, error } = await adminSupabase
      .from("sales_goals")
      .update(updateFields)
      .eq("id", goalId)
      .eq("company_id", profile.company_id)
      .select()
      .single();

    if (error) {
      console.error("[updateSalesGoalAction] Error:", error);
      return { data: null, error: error.message || error.details || "Erro ao atualizar meta." };
    }

    return { data, error: null };
  } catch (error: any) {
    console.error("[updateSalesGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao atualizar meta." };
  }
}

export async function getDashboardGoalAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    // Buscar meta de vendedor marcada como destaque
    const { data: salesGoal } = await adminSupabase
      .from("sales_goals")
      .select(`
        *,
        seller:profiles!sales_goals_seller_id_fkey(full_name)
      `)
      .eq("company_id", profile.company_id)
      .eq("show_on_dashboard", true)
      .is("deleted_at", null)
      .single();

    if (salesGoal) {
      // Calcular valor atual baseado em vendas do período
      const startDate = salesGoal.month;
      const endDate = salesGoal.end_date || (() => {
        const monthDate = new Date(salesGoal.month + 'T00:00:00');
        return new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).toISOString().split('T')[0];
      })();
      
      const { data: sales } = await adminSupabase
        .from("sales")
        .select("sale_value, insurance_value")
        .eq("company_id", profile.company_id)
        .eq("seller_id", salesGoal.seller_id)
        .gte("sale_date", startDate)
        .lte("sale_date", endDate)
        .in("status", ["APROVADO", "EM_OPERACAO", "CONCLUIDO"])
        .is("deleted_at", null);
      
      const currentValue = sales?.reduce((sum, sale) => {
        const saleValue = sale.sale_value || 0;
        const insuranceValue = salesGoal.include_insurance ? (sale.insurance_value || 0) : 0;
        return sum + saleValue + insuranceValue;
      }, 0) || 0;
      
      return {
        data: {
          id: salesGoal.id,
          title: `Meta ${salesGoal.seller?.full_name || 'Vendedor'}`,
          month: salesGoal.month,
          goal_amount: salesGoal.goal_amount,
          current_value: currentValue,
          type: "INDIVIDUAL" as const,
        },
        error: null,
      };
    }

    // Se não houver meta de vendedor, buscar meta da empresa
    const { data: companyGoal } = await adminSupabase
      .from("company_goals")
      .select("*")
      .eq("company_id", profile.company_id)
      .eq("show_on_dashboard", true)
      .is("deleted_at", null)
      .single();

    if (companyGoal) {
      // Calcular valor atual baseado em todas as vendas da empresa no período
      const startDate = companyGoal.month;
      const endDate = companyGoal.end_date || (() => {
        const monthDate = new Date(companyGoal.month + 'T00:00:00');
        return new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).toISOString().split('T')[0];
      })();
      
      const { data: sales } = await adminSupabase
        .from("sales")
        .select("sale_value, insurance_value")
        .eq("company_id", profile.company_id)
        .gte("sale_date", startDate)
        .lte("sale_date", endDate)
        .in("status", ["APROVADO", "EM_OPERACAO", "CONCLUIDO"])
        .is("deleted_at", null);
      
      const currentValue = sales?.reduce((sum, sale) => {
        const saleValue = sale.sale_value || 0;
        const insuranceValue = companyGoal.include_insurance ? (sale.insurance_value || 0) : 0;
        return sum + saleValue + insuranceValue;
      }, 0) || 0;
      
      return {
        data: {
          id: companyGoal.id,
          title: "Meta da Empresa",
          month: companyGoal.month,
          goal_amount: companyGoal.goal_amount,
          current_value: currentValue,
          type: "COMPANY" as const,
        },
        error: null,
      };
    }

    // Nenhuma meta marcada como destaque
    return { data: null, error: null };
  } catch (error: any) {
    console.error("[getDashboardGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao buscar meta do dashboard." };
  }
}

export async function deleteGoalAction(goalId: string, goalType: "company" | "sales") {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.company_id) {
      return { data: null, error: "Empresa não encontrada." };
    }

    if (profile.role !== "ADMIN" && profile.role !== "ADMINISTRATIVO") {
      return { data: null, error: "Apenas administradores podem excluir metas." };
    }

    const tableName = goalType === "company" ? "company_goals" : "sales_goals";

    // Soft delete - marcar como deletado ao invés de remover
    const { data, error } = await adminSupabase
      .from(tableName)
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", goalId)
      .eq("company_id", profile.company_id)
      .select()
      .single();

    if (error) {
      console.error("[deleteGoalAction] Error:", error);
      return { data: null, error: error.message || "Erro ao excluir meta." };
    }

    return { data, error: null };
  } catch (error: any) {
    console.error("[deleteGoalAction] Error:", error);
    return { data: null, error: error.message || "Erro ao excluir meta." };
  }
}
