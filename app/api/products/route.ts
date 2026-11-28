import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Produtos precisam ser consultados em tempo real após o cadastro no painel.
export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET() {
  const products = await prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" }, include: { reviews: { select: { rating: true } } } });
  return NextResponse.json(products.map(p => ({ ...p, averageRating: p.reviews.length ? p.reviews.reduce((s,r)=>s+r.rating,0)/p.reviews.length : 0, reviewCount: p.reviews.length })));
}
