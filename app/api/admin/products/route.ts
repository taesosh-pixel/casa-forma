import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, isAdmin } from "@/lib/auth";
export async function GET() {
 if (!isAdmin(await getSession())) return NextResponse.json({error:"Acesso restrito."},{status:403});
 return NextResponse.json(await prisma.product.findMany({orderBy:{createdAt:"desc"}}));
}
export async function POST(req:Request) {
 if (!isAdmin(await getSession())) return NextResponse.json({error:"Acesso restrito."},{status:403});
 try { const d=await req.json(); const name=String(d.name||"").trim(); if(!name||!d.category||!Number.isFinite(Number(d.price))||Number(d.price)<0) return NextResponse.json({error:"Preencha nome, categoria e preço válido."},{status:400});
 const slug=String(d.slug||name).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Date.now().toString().slice(-5);
 const product=await prisma.product.create({data:{slug,name,category:String(d.category),price:Number(d.price),image:String(d.image||""),dimensions:String(d.dimensions||""),description:String(d.description||""),stock:Math.max(0,Math.floor(Number(d.stock)||0)),active:d.active!==false}}); return NextResponse.json(product);
 } catch { return NextResponse.json({error:"Não foi possível cadastrar o produto. Verifique os dados."},{status:400}); }
}
export async function PATCH(req:Request) {
 if (!isAdmin(await getSession())) return NextResponse.json({error:"Acesso restrito."},{status:403});
 try { const d=await req.json(); const product=await prisma.product.update({where:{id:String(d.id)},data:{name:d.name,category:d.category,price:d.price===undefined?undefined:Number(d.price),image:d.image,dimensions:d.dimensions,description:d.description,stock:d.stock===undefined?undefined:Math.max(0,Math.floor(Number(d.stock))),active:d.active}}); return NextResponse.json(product); } catch { return NextResponse.json({error:"Não foi possível atualizar o produto."},{status:400}); }
}
export async function DELETE(req:Request) {
 if (!isAdmin(await getSession())) return NextResponse.json({error:"Acesso restrito."},{status:403});
 try { const {id}=await req.json(); await prisma.product.update({where:{id},data:{active:false}}); return NextResponse.json({ok:true}); } catch { return NextResponse.json({error:"Não foi possível desativar o produto."},{status:400}); }
}
