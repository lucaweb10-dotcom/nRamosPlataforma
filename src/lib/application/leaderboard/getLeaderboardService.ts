import { createClient } from "../../supabase/server";

export type LeaderboardEntry = {
  company_id: string;
  profile_id: string;
  seller_name: string;
  total_sales: number;
  total_points: number;
};

type GetLeaderboardResult = {
  data: LeaderboardEntry[];
  error: string | null;
};

export async function getLeaderboardService(): Promise<GetLeaderboardResult> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("gamification_leaderboard")
      .select("*")
      .order("total_points", { ascending: false })
      .limit(5);

    if (error) {
      return { data: [], error: error.message };
    }

    return {
      data: (data ?? []) as LeaderboardEntry[],
      error: null,
    };
  } catch (error) {
    return {
      data: [],
      error: error instanceof Error ? error.message : "Falha ao consultar leaderboard.",
    };
  }
}
