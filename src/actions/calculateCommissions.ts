"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { revalidatePath } from "next/cache";

/**
 * Calcula e cria comissões automaticamente para vendas sem comissão
 * Usa a taxa de comissão do vendedor definida no perfil
 */
export async function calculateCommissionsAction() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar perfil do usuário
    const { data: profile, error: profileError } = await adminSupabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return { data: null, error: "Perfil não encontrado." };
    }

    // Apenas ADMIN pode calcular comissões
    if (profile.role !== "ADMIN") {
      return { data: null, error: "Acesso negado. Apenas ADMIN pode calcular comissões." };
    }

    // Buscar vendas sem comissão (apenas vendas CONCLUIDO geram comissão)
    const { data: salesWithoutCommission, error: salesError } = await adminSupabase
      .from("sales")
      .select(`
        id,
        seller_id,
        sale_value,
        final_value,
        status,
        seller:profiles!sales_seller_id_fkey(
          id,
          full_name,
          commission_rate
        )
      `)
      .eq("company_id", profile.company_id)
      .is("deleted_at", null)
      .eq("status", "CONCLUIDO");

    if (salesError) {
      console.error("[calculateCommissionsAction] Erro ao buscar vendas:", salesError);
      return { data: null, error: "Erro ao buscar vendas." };
    }

    if (!salesWithoutCommission || salesWithoutCommission.length === 0) {
      return { data: { created: 0 }, error: null };
    }

    // Buscar comissões existentes
    const { data: existingCommissions } = await adminSupabase
      .from("commissions")
      .select("sale_id")
      .eq("company_id", profile.company_id)
      .is("deleted_at", null);

    const existingSaleIds = new Set(existingCommissions?.map(c => c.sale_id) || []);

    // Filtrar vendas que ainda não têm comissão
    const salesToProcess = salesWithoutCommission.filter(sale => !existingSaleIds.has(sale.id));

    if (salesToProcess.length === 0) {
      return { data: { created: 0 }, error: null };
    }

    // Criar comissões
    const commissionsToCreate = salesToProcess.map(sale => {
      const seller = Array.isArray(sale.seller) ? sale.seller[0] : sale.seller;
      const commissionRate = seller?.commission_rate || 0;
      const saleValue = sale.sale_value || 0;
      const commissionValue = (saleValue * commissionRate) / 100;

      return {
        company_id: profile.company_id,
        sale_id: sale.id,
        seller_id: sale.seller_id,
        commission_percentage: commissionRate,
        commission_value: commissionValue,
      };
    });

    const { data: createdCommissions, error: createError } = await adminSupabase
      .from("commissions")
      .insert(commissionsToCreate)
      .select();

    if (createError) {
      console.error("[calculateCommissionsAction] Erro ao criar comissões:", createError);
      return { data: null, error: "Erro ao criar comissões." };
    }

    revalidatePath("/commissions");
    return { 
      data: { 
        created: createdCommissions?.length || 0,
        commissions: createdCommissions 
      }, 
      error: null 
    };

  } catch (error: any) {
    console.error("[calculateCommissionsAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao calcular comissões." };
  }
}
