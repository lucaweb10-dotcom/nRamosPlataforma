"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import { OperationsService } from "../services/operationsService";
import type { Team, Vehicle, SaleOperation } from "../types";

export async function getTeamsAction() {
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

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.getTeams(profile.company_id);
  } catch (error: any) {
    console.error("[getTeamsAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar equipes." };
  }
}

export async function getVehiclesAction() {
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

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.getVehicles(profile.company_id);
  } catch (error: any) {
    console.error("[getVehiclesAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar veículos." };
  }
}

export async function getSaleOperationAction(saleId: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.getSaleOperation(saleId);
  } catch (error: any) {
    console.error("[getSaleOperationAction] Error:", error);
    return { data: null, error: error.message || "Erro ao buscar operação." };
  }
}

export async function createSaleOperationAction(operation: Omit<SaleOperation, "id" | "created_at" | "updated_at" | "company_id">) {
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

    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile.role)) {
      return { data: null, error: "Sem permissão para criar operações." };
    }

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.createSaleOperation({
      ...operation,
      company_id: profile.company_id,
    });
  } catch (error: any) {
    console.error("[createSaleOperationAction] Error:", error);
    return { data: null, error: error.message || "Erro ao criar operação." };
  }
}

export async function updateSaleOperationAction(id: string, updates: Partial<SaleOperation>) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile?.role || "")) {
      return { data: null, error: "Sem permissão para atualizar operações." };
    }

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.updateSaleOperation(id, updates);
  } catch (error: any) {
    console.error("[updateSaleOperationAction] Error:", error);
    return { data: null, error: error.message || "Erro ao atualizar operação." };
  }
}

export async function createTeamAction(team: Omit<Team, "id" | "created_at" | "updated_at" | "company_id">) {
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

    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile.role)) {
      return { data: null, error: "Sem permissão para criar equipes." };
    }

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.createTeam({
      ...team,
      company_id: profile.company_id,
    });
  } catch (error: any) {
    console.error("[createTeamAction] Error:", error);
    return { data: null, error: error.message || "Erro ao criar equipe." };
  }
}

export async function createVehicleAction(vehicle: Omit<Vehicle, "id" | "created_at" | "updated_at" | "company_id">) {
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

    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile.role)) {
      return { data: null, error: "Sem permissão para criar veículos." };
    }

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.createVehicle({
      ...vehicle,
      company_id: profile.company_id,
    });
  } catch (error: any) {
    console.error("[createVehicleAction] Error:", error);
    return { data: null, error: error.message || "Erro ao criar veículo." };
  }
}

export async function getAllOperationsAction(startDate?: string, endDate?: string) {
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

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.getAllOperations(profile.company_id, startDate, endDate);
  } catch (error: any) {
    console.error("[getAllOperationsAction] Error:", error);
    return { data: [], error: error.message || "Erro ao buscar operações." };
  }
}

export async function updateVehicleAction(id: string, updates: Partial<Vehicle>) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();
    const { data: profile } = await adminSupabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile?.role || "")) {
      return { data: null, error: "Sem permissão para atualizar veículos." };
    }

    const operationsService = new OperationsService(adminSupabase);
    return await operationsService.updateVehicle(id, updates);
  } catch (error: any) {
    console.error("[updateVehicleAction] Error:", error);
    return { data: null, error: error.message || "Erro ao atualizar veículo." };
  }
}
