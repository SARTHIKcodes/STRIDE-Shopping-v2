import 'dotenv/config';
import {PrismaClient} from '@prisma/client';
import bcrypt from 'bcryptjs';
import {SEED_PRODUCTS,CATEGORY_DEFINITIONS} from './catalog.js';
import {departments} from '../src/discovery-catalog.js';
const db=new PrismaClient();
try{
 for(const c of [...CATEGORY_DEFINITIONS,...departments.map(([slug,name])=>({slug,name}))])await db.category.upsert({where:{slug:c.slug},create:{slug:c.slug,name:c.name},update:{}});
 for(const p of SEED_PRODUCTS){
  await db.brand.upsert({where:{name:p.brand},create:{name:p.brand},update:{}});
  const {reviews,qna,rating,reviewCount,stockByVariant,price,originalPrice,...metadata}=p;
  await db.product.upsert({where:{id:p._id},update:{},create:{id:p._id,sku:p.sku,name:p.name,brandName:p.brand,categorySlug:p.category,gender:p.gender,pricePaise:Math.round(price*100),originalPaise:Math.round((originalPrice||price)*100),description:p.description,metadata:{...metadata,seedDemo:true},featured:!!p.isFeatured,variants:{create:p.colors.flatMap(c=>p.sizes.map(size=>({color:c.name,size,stock:stockByVariant[c.name+'-'+size]??0})))},priceHistory:{create:{pricePaise:Math.round(price*100)}}}});
 }
 for(const [code,percentage,label] of [['STRIDE15',15,'15% Off Storewide'],['SAVE20',20,'20% Off Archive Drop'],['WELCOME10',10,'10% New Member Offer'],['FLASH25',25,'25% Flash Campaign']])await db.coupon.upsert({where:{code},create:{code,percentage,label},update:{}});
 const email=(process.env.ADMIN_EMAIL||'').trim().toLowerCase(),password=process.env.ADMIN_PASSWORD||'';
 if(email&&password.length>=12&&Buffer.byteLength(password)<=72){
  const existing=await db.user.findUnique({where:{email}});
  if(!existing){await db.user.create({data:{email,name:'Store Admin',role:'admin',passwordHash:await bcrypt.hash(password,12)}});console.log('Admin created:',email);}
  else console.log('Admin address already exists; no role or password changed.');
 }else console.log('Admin not created: set ADMIN_EMAIL and a 12+ character ADMIN_PASSWORD (max 72 bytes), then rerun seed.');
 console.log('Seed complete: '+SEED_PRODUCTS.length+' sample products. Existing records are preserved.');
}finally{await db.$disconnect();}
