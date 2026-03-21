"use server";

import { createClient } from "../lib/supabase/server";
import { createAdminClient } from "../lib/supabase/admin";
import type { SaleNote } from "../types";

export async function getSaleNotesAction(saleId: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: [], error: "Usuário não autenticado." };
    }

    const adminSupabase = createAdminClient();

    // Buscar notas com informações do autor
    const { data: notes, error: notesError } = await adminSupabase
      .from("sale_notes")
      .select(`
        id,
        company_id,
        sale_id,
        author_id,
        note,
        created_at,
        author:profiles!sale_notes_author_id_fkey(
          id,
          full_name,
          avatar_url
        )
      `)
      .eq("sale_id", saleId)
      .order("created_at", { ascending: false });

    if (notesError) {
      console.error("[getSaleNotesAction] Erro:", notesError);
      return { data: [], error: "Erro ao buscar notas." };
    }

    return { data: notes as SaleNote[], error: null };

  } catch (error: any) {
    console.error("[getSaleNotesAction] Erro fatal:", error);
    return { data: [], error: error.message || "Erro ao buscar notas." };
  }
}

export async function createSaleNoteAction(saleId: string, note: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Usuário não autenticado." };
    }

    if (!note || note.trim().length < 3) {
      return { data: null, error: "Nota deve ter pelo menos 3 caracteres." };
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

    // Verificar permissão (ADMIN e ADMINISTRATIVO podem criar notas)
    if (!["ADMIN", "ADMINISTRATIVO"].includes(profile.role)) {
      return { data: null, error: "Você não tem permissão para adicionar notas." };
    }

    // Criar nota
    const { data: newNote, error: insertError } = await adminSupabase
      .from("sale_notes")
      .insert({
        company_id: profile.company_id,
        sale_id: saleId,
        author_id: user.id,
        note: note.trim(),
      })
      .select()
      .single();

    if (insertError) {
      console.error("[createSaleNoteAction] Erro:", insertError);
      return { data: null, error: "Erro ao criar nota." };
    }

    return { data: newNote, error: null };

  } catch (error: any) {
    console.error("[createSaleNoteAction] Erro fatal:", error);
    return { data: null, error: error.message || "Erro ao criar nota." };
  }
}
