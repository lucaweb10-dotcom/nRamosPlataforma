import { NextResponse } from "next/server";
import { autoTransitionApprovedSales } from "@/actions/autoTransitionSales";

/**
 * API Route para transição automática de vendas aprovadas
 * 
 * Esta rota pode ser chamada por:
 * 1. Um cron job externo (ex: cron-job.org, EasyCron)
 * 2. Vercel Cron Jobs (vercel.json)
 * 3. Manualmente para testes
 * 
 * Recomendação: Configurar para executar diariamente à meia-noite
 */
export async function GET(request: Request) {
  try {
    // Opcional: Adicionar autenticação via token secreto
    const authHeader = request.headers.get("authorization");
    const expectedToken = process.env.CRON_SECRET_TOKEN;
    
    if (expectedToken && authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const result = await autoTransitionApprovedSales();

    return NextResponse.json(result, { 
      status: result.success ? 200 : 500 
    });

  } catch (error: any) {
    console.error("[API /cron/auto-transition-sales] Erro:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || "Erro ao executar transição automática" 
      },
      { status: 500 }
    );
  }
}

// Também permitir POST para maior compatibilidade com serviços de cron
export async function POST(request: Request) {
  return GET(request);
}
