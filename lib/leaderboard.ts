import { prisma } from "@/lib/prisma";

export type LeaderboardEntry = {
  rank: number;
  name: string;
  totalEarned: number;
};

export async function getLeaderboard() {
  const saves = await prisma.gameSave.findMany({
    orderBy: { totalEarned: "desc" },
    take: 10,
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
  });

  const leaderboard: LeaderboardEntry[] = saves.map((save, index) => ({
    rank: index + 1,
    name: save.user.name || save.user.email,
    totalEarned: save.totalEarned,
  }));

  return leaderboard;
}
