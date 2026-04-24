import { NextResponse } from "next/server";
import { checkPassword, createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validateur";

export async function POST(request: Request) {
  const body = await request.json();
  const result = loginSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ message: "Donnees invalides" }, { status: 400 });
  }

  const { email, password } = result.data;

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    return NextResponse.json(
      { message: "Identifiants invalides" },
      { status: 400 }
    );
  }

  const passwordOk = await checkPassword(password, user.password);

  if (!passwordOk) {
    return NextResponse.json(
      { message: "Identifiants invalides" },
      { status: 400 }
    );
  }

  await createSession(user.id);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  });
}
