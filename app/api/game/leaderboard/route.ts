import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


// récupérer le leaderboard
export async function GET() {
  const saves = await prisma.gameSave.findMany({
    orderBy: { totalEarned: "desc" },
    take: 10,
    include: {
      user: {
        select: { name: true, email: true },
      },
    },
  });

  const leaderboard = saves.map((save, index) => ({
    rank: index + 1,
    name: save.user.name || save.user.email,
    totalEarned: save.totalEarned,
    score: save.score,
    lastPlayedAt: save.lastPlayedAt,
  }));

  return NextResponse.json({ leaderboard });
}
