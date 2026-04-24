import { NextResponse } from "next/server";
import { sendLeaderboardUpdate } from "@/lib/leaderboard-events";
import { deleteSession, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ message: "Non connecte" }, { status: 401 });
  }

  await prisma.user.delete({
    where: { id: user.id },
  });

  await sendLeaderboardUpdate();
  await deleteSession();

  return NextResponse.json({ message: "Compte supprime" });
}
