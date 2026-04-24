import { NextResponse } from "next/server";
import { createSession, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validateur";

export async function POST(request: Request) {
  const body = await request.json();
  const result = registerSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ message: "erreur dans le post (register)" }, { status: 400 });
  }

  const { email, name, password } = result.data;

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return NextResponse.json({ message: "Email deja utilise" }, { status: 400 });
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: name || null,
      password: await hashPassword(password),
      gameSave: {
        create: {},
      },
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  await createSession(user.id);

  return NextResponse.json({ user }, { status: 201 });
}
