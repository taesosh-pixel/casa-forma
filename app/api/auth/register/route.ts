import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password || password.length < 8) return NextResponse.json({ error: "Informe nome, e-mail e senha com pelo menos 8 caracteres." }, { status: 400 });
    const normalized = String(email).trim().toLowerCase();
    if (await prisma.user.findUnique({ where: { email: normalized } })) return NextResponse.json({ error: "Este e-mail já está cadastrado." }, { status: 409 });
    const user = await prisma.user.create({ data: { name: String(name).trim(), email: normalized, passwordHash: await bcrypt.hash(password, 12), role: "USER" } });
    await createSession({ id: user.id, name: user.name, email: user.email, role: user.role });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Não foi possível criar a conta." }, { status: 500 }); }
}
