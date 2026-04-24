import { NextResponse } from "next/server";
import { sendLeaderboardUpdate } from "@/lib/leaderboard-events";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { gameSaveSchema } from "@/lib/validateur";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "Non connecte" }, { status: 401 });
  }

  const save = await prisma.gameSave.findUnique({
    where: { userId: user.id },
  });

  if (!save) {
    return NextResponse.json(
      { message: "Sauvegarde introuvable" },
      { status: 404 }
    );
  }

  return NextResponse.json({ save });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "Non connecte" }, { status: 401 });
  }

  const body = await request.json();
  const result = gameSaveSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ message: "Donnees invalides" }, { status: 400 });
  }

  const { score, pointsPerClick, autoClickers, totalClicks, totalEarned } =
    result.data;

  const save = await prisma.gameSave.upsert({
    where: { userId: user.id },
    update: {
      score,
      pointsPerClick,
      autoClickers,
      totalClicks,
      totalEarned,
      lastPlayedAt: new Date(),
    },
    create: {
      userId: user.id,
      score,
      pointsPerClick,
      autoClickers,
      totalClicks,
      totalEarned,
    },
  });

  await sendLeaderboardUpdate();

  return NextResponse.json({ save });
}
