import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, isAdmin } from "@/lib/auth";
export async function GET() {
 const user=await getSession();if(!isAdmin(user))return NextResponse.json({error:"Acesso restrito."},{status:403});
 const [orders,assemblies,users,revenue,products,coupons,lowStock]=await Promise.all([
 prisma.order.findMany({include:{user:{select:{name:true,email:true}},history:{orderBy:{createdAt:"asc"}}},orderBy:{createdAt:"desc"},take:50}),
 prisma.assemblyRequest.findMany({orderBy:{createdAt:"desc"},take:50}),prisma.user.count({where:{role:"USER"}}),prisma.order.aggregate({_sum:{total:true},_count:true}),
 prisma.product.findMany({orderBy:{createdAt:"desc"}}),prisma.coupon.findMany({orderBy:{createdAt:"desc"}}),prisma.product.count({where:{active:true,stock:{lte:5}}})
 ]);
 const sold:any={};for(const o of orders){try{for(const i of JSON.parse(o.items))sold[i.name]=(sold[i.name]||0)+i.quantity;}catch{}}
 const topProducts=Object.entries(sold).sort((a:any,b:any)=>b[1]-a[1]).slice(0,5).map(([name,quantity])=>({name,quantity}));
 return NextResponse.json({orders,assemblies,users,revenue:revenue._sum.total||0,orderCount:revenue._count,products,coupons,lowStock,topProducts});
}
