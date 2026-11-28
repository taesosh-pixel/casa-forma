import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
export async function POST(req: Request) {
  const session = await getSession();
  try {
    const data = await req.json();
    if (!data.nome || !data.email || !data.telefone || !data.ambiente) return NextResponse.json({ error: "Preencha nome, e-mail, telefone e ambiente." }, { status: 400 });
    const request = await prisma.assemblyRequest.create({ data: { customer: data.nome, email: data.email, phone: data.telefone, environment: data.ambiente, address: data.endereco || null, description: data.descricao || null, userId: session?.id || null } });
    return NextResponse.json({ ok: true, id: request.id });
  } catch { return NextResponse.json({ error: "Não foi possível enviar a solicitação." }, { status: 500 }); }
}
