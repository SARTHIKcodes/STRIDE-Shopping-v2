import {z} from 'zod';
import {bad,parse,txt,paise,safeImage,id,date} from './util.js';
import {requireAdmin,requireUser} from './auth.js';
const displayInclude={variants:true,reviews:{include:{user:{select:{name:true}}},orderBy:{createdAt:'desc'}},questions:{include:{user:{select:{name:true}}},orderBy:{createdAt:'desc'}}};
export const variantKey=(p,c,s)=>p+'::'+c+'::'+s;
export function productDto(p){
 const m=p.metadata||{};
 const reviews=(p.reviews||[]).map(r=>({id:r.id,author:r.user.name,rating:r.rating,title:r.title,comment:r.comment,verified:r.verified,date:date(r.createdAt),photos:[]}));
 const qna=(p.questions||[]).map(q=>({id:q.id,question:q.question,answer:q.answer||'Awaiting a store response',askedBy:q.user.name,date:date(q.createdAt)}));
 return {...m,_id:p.id,sku:p.sku,name:p.name,brand:p.brandName,category:p.categorySlug,gender:p.gender,price:p.pricePaise/100,originalPrice:p.originalPaise/100,discountPercent:p.originalPaise?Math.round((1-p.pricePaise/p.originalPaise)*100):0,description:p.description,isFeatured:p.featured,createdAt:p.createdAt.toISOString(),rating:reviews.length?Math.round(reviews.reduce((s,r)=>s+r.rating,0)/reviews.length*10)/10:0,reviewCount:reviews.length,reviews,qna,stockByVariant:Object.fromEntries((p.variants||[]).map(v=>[v.color+'-'+v.size,v.stock]))};
}
export async function products(db,where={}){return (await db.product.findMany({where:{active:true,...where},include:displayInclude,orderBy:{createdAt:'desc'}})).map(productDto);}
export async function product(db,id){const p=await db.product.findFirst({where:{active:true,OR:[{id},{sku:id}]},include:displayInclude});if(!p)bad('Product not found',404);return productDto(p);}
const money=z.coerce.number().min(1).max(10_000_000);
const createSchema=z.object({name:txt(150),brand:txt(80),category:txt(80),gender:z.enum(['Men','Women','Unisex']).default('Unisex'),description:txt(5000),price:money,originalPrice:z.union([z.literal(''),money]).optional(),stock:z.coerce.number().int().min(0).max(100000).default(0),colorName:txt(50).default('Black'),image:z.string().max(2800000).default('/shoes.jpg'),isFeatured:z.boolean().default(false),sizes:z.array(txt(30)).min(1).max(30).optional()});
const shades={Black:'#0D1012',White:'#FFFFFF',Blue:'#007DB5',Red:'#BF2E35',Yellow:'#EAB308',Green:'#15803D'};
export function registerProducts(app,db){
 app.get('/api/categories',async(req,res)=>res.json(await db.category.findMany({orderBy:{name:'asc'}})));
 app.get('/api/brands',async(req,res)=>res.json(await db.brand.findMany({orderBy:{name:'asc'}})));
 app.get('/api/products',async(req,res)=>{const q=String(req.query.q||'').slice(0,180);res.json({products:await products(db,q?{OR:[{name:{contains:q}},{brandName:{contains:q}},{description:{contains:q}}]}:{})});});
 app.get('/api/products/category/:category',async(req,res)=>res.json({products:await products(db,req.params.category==='all'?{}:{categorySlug:req.params.category})}));
 app.get('/api/products/featured',async(req,res)=>res.json(await products(db,{featured:true})));
 app.get('/api/products/:id',async(req,res)=>res.json(await product(db,req.params.id)));
 app.post('/api/products',requireAdmin,async(req,res)=>{
  const p=parse(createSchema,req.body),image=safeImage(p.image),original=p.originalPrice||p.price;
  if(original<p.price)bad('Original price must be at least sale price');
  const sizes=[...new Set(p.sizes||(['sneakers','running-shoes','footwear'].includes(p.category)?['UK 6','UK 7','UK 8','UK 9','UK 10','UK 11','UK 12']:['jackets','t-shirts','jeans','suits','fashion'].includes(p.category)?['XS','S','M','L','XL','XXL']:['Standard']))];
  if(!await db.category.findUnique({where:{slug:p.category}}))bad('Unknown category');
  const result=await db.$transaction(async tx=>{
   await tx.brand.upsert({where:{name:p.brand},create:{name:p.brand},update:{}});
   const productId='prod-'+id();
   return tx.product.create({data:{id:productId,sku:'STR-'+id().slice(0,12),name:p.name,brandName:p.brand,categorySlug:p.category,gender:p.gender,description:p.description,pricePaise:paise(p.price),originalPaise:paise(original),featured:p.isFeatured,metadata:{sizes,colors:[{name:p.colorName,hex:shades[p.colorName]||'#767A7F',image,angles:[image]}],image,badges:['New'],materials:'',specifications:[],warranty:'Check product information',authenticityCode:'',popularity:0},variants:{create:sizes.map(size=>({color:p.colorName,size,stock:p.stock}))},priceHistory:{create:{pricePaise:paise(p.price)}}}});
  });res.status(201).json(await product(db,result.id));
 });
 app.patch('/api/products/:id',requireAdmin,async(req,res)=>{
  const old=await db.product.findFirst({where:{id:req.params.id,active:true}});if(!old)bad('Product not found',404);
  const p=parse(z.object({isFeatured:z.boolean().optional(),name:txt(150).optional(),description:txt(5000).optional(),price:money.optional(),originalPrice:money.optional()}),req.body||{});
  const data={};if(!Object.keys(p).length)data.featured=!old.featured;
  if(p.isFeatured!==undefined)data.featured=p.isFeatured;
  if(p.name)data.name=p.name;if(p.description)data.description=p.description;
  if(p.price!==undefined)data.pricePaise=paise(p.price);if(p.originalPrice!==undefined)data.originalPaise=paise(p.originalPrice);
  if((data.pricePaise??old.pricePaise)>(data.originalPaise??old.originalPaise))bad('Original price must be at least sale price');
  await db.$transaction(async tx=>{await tx.product.update({where:{id:old.id},data});if(data.pricePaise!==undefined&&data.pricePaise!==old.pricePaise)await tx.priceHistory.create({data:{productId:old.id,pricePaise:data.pricePaise}});});res.json(await product(db,old.id));
 });
 app.delete('/api/products/:id',requireAdmin,async(req,res)=>{const n=await db.product.updateMany({where:{id:req.params.id,active:true},data:{active:false}});if(!n.count)bad('Product not found',404);res.json({ok:true});});
 app.patch('/api/products/:id/stock',requireAdmin,async(req,res)=>{
  const data=parse(z.object({color:txt(50),size:txt(30),stock:z.coerce.number().int().min(0).max(100000)}),req.body);
  const v=await db.variant.findUnique({where:{productId_color_size:{productId:req.params.id,color:data.color,size:data.size}}});if(!v)bad('Variant not found',404);
  await db.variant.update({where:{id:v.id},data:{stock:data.stock}});res.json(await product(db,req.params.id));
 });
 app.get('/api/products/:id/price-history',async(req,res)=>res.json((await db.priceHistory.findMany({where:{productId:req.params.id},orderBy:{recordedAt:'desc'},take:100})).map(p=>({price:p.pricePaise/100,date:p.recordedAt}))));
 app.post('/api/products/:id/reviews',requireUser,async(req,res)=>{
  const p=parse(z.object({rating:z.coerce.number().int().min(1).max(5),title:txt(120,0).default(''),comment:txt(2500)}),req.body);await product(db,req.params.id);
  const verified=!!await db.orderItem.findFirst({where:{productId:req.params.id,order:{userId:req.user.id,status:'PAID_TEST'}}});
  await db.review.upsert({where:{userId_productId:{userId:req.user.id,productId:req.params.id}},create:{...p,userId:req.user.id,productId:req.params.id,verified:false},update:{...p,verified:false}});
  // Stripe test orders are not real purchases and never earn a verified-purchase badge.
  void verified;res.status(201).json(await product(db,req.params.id));
 });
 app.post('/api/products/:id/questions',requireUser,async(req,res)=>{const {question}=parse(z.object({question:txt(1000)}),req.body);await product(db,req.params.id);await db.question.create({data:{question,userId:req.user.id,productId:req.params.id}});res.status(201).json(await product(db,req.params.id));});
 app.patch('/api/questions/:id',requireAdmin,async(req,res)=>{const {answer}=parse(z.object({answer:txt(2000)}),req.body);res.json(await db.question.update({where:{id:req.params.id},data:{answer}}));});
}
