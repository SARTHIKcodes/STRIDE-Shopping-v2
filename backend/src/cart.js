import {z} from 'zod';
import {bad,parse,qty,txt} from './util.js';
import {requireUser} from './auth.js';
import {productDto,variantKey} from './products.js';
const variantInclude={product:{include:{variants:true}}};
const cartInclude={variant:{include:variantInclude}};
export function cartDto(c){const v=c.variant,p=productDto(v.product),color=p.colors?.find(x=>x.name===v.color);return {...p,variantId:v.id,lineId:variantKey(p._id,v.color,v.size),selectedColor:v.color,selectedSize:v.size,quantity:c.quantity,maxStock:v.stock,image:color?.image||p.image||'/shoes.jpg'};}
export async function fullCart(db,ownerKey){const rows=await db.cartItem.findMany({where:{ownerKey,variant:{product:{active:true}}},include:cartInclude,orderBy:{updatedAt:'desc'}});return {cart:rows.filter(x=>!x.saved).map(cartDto),savedForLater:rows.filter(x=>x.saved).map(cartDto)};}
export async function getVariant(db,pid,color,size){
 const p=await db.product.findFirst({where:{id:pid,active:true},include:{variants:true}});if(!p)bad('Product not found',404);
 const v=p.variants.find(v=>(!color||v.color===color)&&(!size||v.size===size));
 if(!v)bad('Invalid color or size');return v;
}
async function ownedLine(db,key,line){
 const list=await db.cartItem.findMany({where:{ownerKey:key},include:{variant:true}});
 const exact=list.find(c=>c.variantId===line||variantKey(c.variant.productId,c.variant.color,c.variant.size)===line);
 if(exact)return exact;
 const related=list.filter(c=>c.variant.productId===line&&!c.saved);
 if(related.length===1)return related[0];
 bad('Cart item not found or ambiguous',404);
}
const compound=(ownerKey,variantId)=>({ownerKey_variantId:{ownerKey,variantId}});
const variantBody=z.object({productId:txt(150),color:txt(50).optional(),size:txt(30).optional(),quantity:qty.default(1)});
export function registerCart(app,db){
 app.get('/api/cart',async(req,res)=>res.json((await fullCart(db,req.ownerKey)).cart));
 app.get('/api/cart/full',async(req,res)=>res.json(await fullCart(db,req.ownerKey)));
 app.post('/api/cart',async(req,res)=>{
  const p=parse(variantBody,req.body);await db.$transaction(async tx=>{
   const v=await getVariant(tx,p.productId,p.color,p.size);const key=compound(req.ownerKey,v.id);const old=await tx.cartItem.findUnique({where:key});
   const count=(old&&!old.saved?old.quantity:0)+p.quantity;
   if(count>v.stock||count>50)bad('Requested quantity exceeds available stock',409);
   await tx.cartItem.upsert({where:key,create:{ownerKey:req.ownerKey,variantId:v.id,quantity:count},update:{quantity:count,saved:false}});
  },{isolationLevel:'Serializable'});res.status(201).json(await fullCart(db,req.ownerKey));
 });
 app.put('/api/cart/:line',async(req,res)=>{
  const {quantity}=parse(z.object({quantity:qty}),req.body);
  await db.$transaction(async tx=>{const old=await ownedLine(tx,req.ownerKey,req.params.line);if(quantity>old.variant.stock)bad('Requested quantity exceeds stock',409);await tx.cartItem.update({where:compound(req.ownerKey,old.variantId),data:{quantity}});},{isolationLevel:'Serializable'});res.json(await fullCart(db,req.ownerKey));
 });
 app.patch('/api/cart/:line/variant',async(req,res)=>{
  const {color,size}=parse(z.object({color:txt(50),size:txt(30)}),req.body);
  await db.$transaction(async tx=>{
   const old=await ownedLine(tx,req.ownerKey,req.params.line),next=await getVariant(tx,old.variant.productId,color,size);
   if(next.id===old.variantId)return;
   const target=await tx.cartItem.findUnique({where:compound(req.ownerKey,next.id)}),quantity=old.quantity+(target?.quantity||0);
   if(quantity>next.stock||quantity>50)bad('Requested variant does not have enough stock',409);
   await tx.cartItem.delete({where:compound(req.ownerKey,old.variantId)});
   await tx.cartItem.upsert({where:compound(req.ownerKey,next.id),create:{ownerKey:req.ownerKey,variantId:next.id,quantity,saved:old.saved},update:{quantity,saved:old.saved}});
  },{isolationLevel:'Serializable'});res.json(await fullCart(db,req.ownerKey));
 });
 app.patch('/api/cart/:line/saved',async(req,res)=>{const {saved}=parse(z.object({saved:z.boolean()}),req.body);const old=await ownedLine(db,req.ownerKey,req.params.line);if(!saved&&old.quantity>old.variant.stock)bad('Not enough stock',409);await db.cartItem.update({where:compound(req.ownerKey,old.variantId),data:{saved}});res.json(await fullCart(db,req.ownerKey));});
 app.delete('/api/cart',async(req,res)=>{const {productId}=parse(z.object({productId:txt(300)}),req.body);const old=await ownedLine(db,req.ownerKey,productId);await db.cartItem.delete({where:compound(req.ownerKey,old.variantId)});res.json(await fullCart(db,req.ownerKey));});
 app.delete('/api/cart/all',async(req,res)=>{await db.cartItem.deleteMany({where:{ownerKey:req.ownerKey,saved:false}});res.json(await fullCart(db,req.ownerKey));});
 app.get('/api/coupons',async(req,res)=>{const c=await db.coupon.findFirst({where:{active:true},orderBy:{code:'asc'}});res.json(c?{code:c.code,label:c.label,discountPercentage:c.percentage}:null);});
 app.post('/api/coupons/validate',async(req,res)=>{const {code}=parse(z.object({code:txt(30).transform(v=>v.toUpperCase())}),req.body);const c=await db.coupon.findFirst({where:{code,active:true}});if(!c)bad('Invalid or expired coupon',404);res.json({code:c.code,label:c.label,discountPercentage:c.percentage});});
}
const wishSchema=z.object({productId:txt(150),collection:txt(70).default('Saved Items'),preferredColor:txt(50,0).optional(),preferredSize:txt(30,0).optional(),notifyPriceDrop:z.boolean().optional(),notifyBackInStock:z.boolean().optional()});
async function wishlist(db,userId){return (await db.wishlist.findMany({where:{userId,product:{active:true}},orderBy:{addedAt:'desc'}})).map(w=>({...w.data,productId:w.productId,addedAt:w.addedAt.toISOString()}));}
export function registerWishlist(app,db){
 app.get('/api/wishlist',requireUser,async(req,res)=>res.json(await wishlist(db,req.user.id)));
 app.put('/api/wishlist',requireUser,async(req,res)=>{
  const items=parse(z.array(wishSchema).max(200),req.body);const unique=[...new Map(items.map(x=>[x.productId,x])).values()];
  await db.$transaction(async tx=>{
   const rows=await tx.product.findMany({where:{id:{in:unique.map(i=>i.productId)},active:true}});const map=new Map(rows.map(p=>[p.id,p]));
   for(const i of unique)if(!map.has(i.productId))bad('Unknown wishlisted product');
   const old=await tx.wishlist.findMany({where:{userId:req.user.id}}),previous=new Map(old.map(w=>[w.productId,w]));
   await tx.wishlist.deleteMany({where:{userId:req.user.id,productId:{notIn:unique.map(i=>i.productId)}}});
   for(const i of unique){
    const {productId,...data}=i;const key={userId:req.user.id,productId};
    data.savedPrice=previous.get(productId)?.data.savedPrice??map.get(productId).pricePaise/100;
    await tx.wishlist.upsert({where:{userId_productId:key},create:{...key,data},update:{data}});
   }
  });res.json(await wishlist(db,req.user.id));
 });
}
