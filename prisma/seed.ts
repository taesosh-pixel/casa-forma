import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
async function main(){
 const email=(process.env.ADMIN_EMAIL||"admin@casaforma.com").toLowerCase();
 const password=process.env.ADMIN_PASSWORD||"Admin@123456";
 await prisma.user.upsert({where:{email},update:{role:"ADMIN",passwordHash:await bcrypt.hash(password,12),name:"Administrador Casa & Forma"},create:{name:"Administrador Casa & Forma",email,passwordHash:await bcrypt.hash(password,12),role:"ADMIN"}});
 const sample=[
  {slug:"sofa-serena",name:"Sofá Serena",category:"Sala de estar",price:3290,image:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85",dimensions:"220 × 90 × 85 cm",description:"Sofá confortável para compartilhar bons momentos.",stock:8},
  {slug:"poltrona-aurora",name:"Poltrona Aurora",category:"Sala de estar",price:1490,image:"https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1000&q=85",dimensions:"82 × 78 × 85 cm",description:"Poltrona de design contemporâneo.",stock:5},
  {slug:"mesa-nordica",name:"Mesa Nórdica",category:"Cozinha e jantar",price:2150,image:"https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85",dimensions:"180 × 90 × 75 cm",description:"Mesa para reunir a família.",stock:6},
  {slug:"cama-olivia",name:"Cama Olívia",category:"Quarto",price:2890,image:"https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=85",dimensions:"198 × 158 × 110 cm",description:"Conforto e elegância para o quarto.",stock:4},
  {slug:"escrivaninha-line",name:"Escrivaninha Line",category:"Home office",price:890,image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85",dimensions:"120 × 60 × 75 cm",description:"Funcionalidade para o trabalho e estudo.",stock:10}
 ];
 for(const product of sample) await prisma.product.upsert({where:{slug:product.slug},update:{},create:product});
 console.log(`Administrador configurado: ${email}`);
 console.log("Produtos demonstrativos verificados.");
}
main().finally(()=>prisma.$disconnect());
