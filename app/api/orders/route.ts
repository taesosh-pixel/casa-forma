import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
export async function GET(){const user=await getSession();if(!user)return NextResponse.json({error:"Faça login para consultar seus pedidos."},{status:401});const orders=await prisma.order.findMany({where:{userId:user.id},orderBy:{createdAt:"desc"},include:{history:{orderBy:{createdAt:"asc"}}}});return NextResponse.json(orders);}
export async function POST(req:Request){
 const user=await getSession();if(!user)return NextResponse.json({error:"Faça login para concluir o pedido."},{status:401});
 try{const {items,couponCode}=await req.json();if(!Array.isArray(items)||!items.length)return NextResponse.json({error:"Carrinho vazio."},{status:400});
 const normalized=items.map((i:any)=>({id:String(i.id||i.productId||""),quantity:Math.floor(Number(i.quantity))}));if(normalized.some(i=>!i.id||!Number.isInteger(i.quantity)||i.quantity<1))return NextResponse.json({error:"Itens do pedido inválidos."},{status:400});
 const result=await prisma.$transaction(async tx=>{let subtotal=0;const snapshot:any[]=[];for(const item of normalized){const p=await tx.product.findUnique({where:{id:item.id}});if(!p||!p.active)throw new Error("Um dos produtos não está disponível.");if(p.stock<item.quantity)throw new Error(`Estoque insuficiente para ${p.name}. Disponível: ${p.stock}.`);subtotal+=p.price*item.quantity;snapshot.push({id:p.id,name:p.name,price:p.price,quantity:item.quantity,image:p.image});}
 let discount=0;let usedCode:string|null=null;if(couponCode){const code=String(couponCode).trim().toUpperCase();const c=await tx.coupon.findUnique({where:{code}});if(!c||!c.active||(c.expiresAt&&c.expiresAt<new Date())||(c.maxUses!==null&&c.uses>=c.maxUses))throw new Error("Cupom inválido, expirado ou sem utilizações disponíveis.");discount=c.type==="PERCENT"?subtotal*c.value/100:Math.min(subtotal,c.value);usedCode=c.code;await tx.coupon.update({where:{id:c.id},data:{uses:{increment:1}}});}
 const order=await tx.order.create({data:{userId:user.id,total:Math.max(0,subtotal-discount),discount,couponCode:usedCode,items:JSON.stringify(snapshot),history:{create:{status:"PENDING",note:"Pedido registrado"}}}});
 for(const item of normalized)await tx.product.update({where:{id:item.id},data:{stock:{decrement:item.quantity}}});return order;});
 return NextResponse.json({ok:true,orderId:result.id,total:result.total});
 }catch(e:any){return NextResponse.json({error:e.message||"Não foi possível registrar o pedido."},{status:400});}
}
