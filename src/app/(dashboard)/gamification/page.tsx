import { getGamificationLeaderboardAction } from "@/actions/gamification";
import { getUserProfileAction } from "@/actions/getUserProfile";
import GamificationLeaderboard from "@/components/features/gamification/GamificationLeaderboard";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function GamificationPage() {
  const { data: leaderboardData, error: leaderboardError } = await getGamificationLeaderboardAction();
  const { data: userProfile } = await getUserProfileAction();

  if (leaderboardError) {
    return (
      <div className="space-y-6">
        <div className="bg-[#FB3640]/10 border border-[#FB3640]/30 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#FB3640] mb-2">Erro ao Carregar Gamificação</h2>
          <p className="text-sm text-[#A8B0AD]">{leaderboardError}</p>
        </div>
      </div>
    );
  }

  if (!leaderboardData) {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-6">
      <GamificationLeaderboard
        initialEntries={leaderboardData.entries}
        currentMonth={leaderboardData.currentMonth}
        userPosition={leaderboardData.userPosition}
        userPoints={leaderboardData.userPoints}
        userId={userProfile?.id}
        companyId={userProfile?.company_id}
      />
    </div>
  );
}
