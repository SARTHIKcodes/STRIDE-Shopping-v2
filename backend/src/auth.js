import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {config} from './config.js';
import {parse,txt,passwordSchema,token,hash,bad,addressSchema,date} from './util.js';
const cookieOptions={httpOnly:true,sameSite:'lax',secure:config.production,path:'/'};
const sessionCookie='stride_session',guestCookie='stride_guest';
const validToken=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export function authContext(db){return async(req,res,next)=>{
 const raw=req.cookies[sessionCookie];const session=validToken(raw)?await db.session.findUnique({where:{hash:hash(raw)},include:{user:true}}):null;
 if(session&&session.expiresAt>new Date()){req.user=session.user;req.sessionHash=session.hash;}
 else if(raw)res.clearCookie(sessionCookie,cookieOptions);
 let guest=req.cookies[guestCookie];if(!validToken(guest)){guest=token();if(!req.user)res.cookie(guestCookie,guest,{...cookieOptions,maxAge:30*86400000});}
 req.guestKey='g:'+hash(guest);req.ownerKey=req.user?'u:'+req.user.id:req.guestKey;next();
};}
export const requireUser=(req,res,next)=>{if(!req.user)bad('Please sign in',401);next();};
export const requireAdmin=(req,res,next)=>{if(!req.user)bad('Please sign in',401);if(req.user.role!=='admin')bad('Administrator access required',403);next();};
export const orderDto=o=>({id:o.id,date:date(o.createdAt),status:({DEMO:'Demo order · no payment',PENDING:'Awaiting test payment',PAID_TEST:'Test payment confirmed',CANCELLED:'Cancelled'})[o.status],statusCode:o.status,totalInr:o.total/100,paymentMethod:o.status==='DEMO'?'Demo · no payment':o.status==='PAID_TEST'?'Stripe test payment':'Stripe test checkout',trackingCode:null,items:o.items.map(i=>({_id:i.productId,name:i.name,color:i.color,size:i.size,quantity:i.quantity,price:i.unitPrice/100,image:i.image}))});
export async function profile(db,userId){
 const u=await db.user.findUniqueOrThrow({where:{id:userId},include:{addresses:true,orders:{include:{items:true},orderBy:{createdAt:'desc'},take:100}}});
 return {_id:u.id,name:u.name,email:u.email,phone:u.phone,role:u.role,provider:'email',emailVerified:false,phoneVerified:false,mfaEnabled:false,loyaltyPoints:u.points,loyaltyTier:u.points>=3000?'Platinum Member':u.points>=1000?'Gold Member':'Member',addresses:u.addresses.map(a=>({...a.data,id:a.id,isDefault:a.isDefault})),orders:u.orders.map(orderDto),preferences:{preferredGender:'Unisex',shoeSize:'UK 9',apparelSize:'M',favoriteBrands:[],currencyCountry:'IN',...u.preferences},notifications:{orderUpdates:true,priceDrops:false,backInStock:false,smsAlerts:false,marketingEmails:false,...u.notifications},privacy:{personalizedCollections:true,analyticsTracking:false,abTestingParticipation:false,publicWishlist:false,...u.privacy}};
}
async function signIn(db,req,res,u){
 const raw=token();
 await db.$transaction(async tx=>{
  if(req.sessionHash)await tx.session.deleteMany({where:{hash:req.sessionHash}});
  await tx.session.deleteMany({where:{expiresAt:{lt:new Date()}}});
  await tx.session.create({data:{hash:hash(raw),userId:u.id,expiresAt:new Date(Date.now()+7*86400000)}});
  if(!req.user){const guest=await tx.cartItem.findMany({where:{ownerKey:req.guestKey},include:{variant:true}});for(const g of guest){const key={ownerKey:'u:'+u.id,variantId:g.variantId};const old=await tx.cartItem.findUnique({where:{ownerKey_variantId:key}});const count=Math.min(g.variant.stock,Math.max(g.quantity,old?.quantity||0));if(count>0)await tx.cartItem.upsert({where:{ownerKey_variantId:key},create:{...key,quantity:count,saved:g.saved},update:{quantity:count,saved:old?.saved&&g.saved}});}await tx.cartItem.deleteMany({where:{ownerKey:req.guestKey}});}
 });
 res.cookie(sessionCookie,raw,{...cookieOptions,maxAge:7*86400000});res.clearCookie(guestCookie,cookieOptions);
 return profile(db,u.id);
}
export function registerAuth(app,db,authLimiter){
 const email=z.string().trim().email().max(254).transform(v=>v.toLowerCase());
 app.post('/api/auth/signup',authLimiter,async(req,res)=>{
  const data=parse(z.object({name:txt(120),email,password:passwordSchema,phone:txt(30,0).optional()}),req.body);
  if(await db.user.findUnique({where:{email:data.email}}))bad('An account already exists for this email',409);
  const u=await db.user.create({data:{email:data.email,name:data.name,phone:data.phone||'',passwordHash:await bcrypt.hash(data.password,12)}});
  res.status(201).json(await signIn(db,req,res,u));
 });
 app.post('/api/auth/login',authLimiter,async(req,res)=>{
  const {email:address,password}=parse(z.object({email,password:z.string().min(1).max(200)}),req.body);
  const u=await db.user.findUnique({where:{email:address}});
  // Constant-cost password check for absent accounts as well.
  const valid=await bcrypt.compare(password,u?.passwordHash||'$2b$12$C6UzMDM.H6dfI/f/IKcEe.ousxZozGcWfQuASqj/9qZ882/o5ax/q');
  if(!u||!valid)bad('Invalid email or password',401);
  res.json(await signIn(db,req,res,u));
 });
 app.post('/api/auth/logout',async(req,res)=>{if(req.sessionHash)await db.session.deleteMany({where:{hash:req.sessionHash}});res.clearCookie(sessionCookie,cookieOptions);res.clearCookie(guestCookie,cookieOptions);res.json({ok:true});});
 app.get('/api/auth/profile',requireUser,async(req,res)=>res.json(await profile(db,req.user.id)));
 app.post('/api/auth/refresh-token',requireUser,async(req,res)=>res.json(await profile(db,req.user.id)));
 const preferences=z.object({preferredGender:txt(30).optional(),shoeSize:txt(30).optional(),apparelSize:txt(30).optional(),favoriteBrands:z.array(txt(50)).max(20).optional(),currencyCountry:z.enum(['IN','US','GB','DE']).optional()});
 const boolMap=(keys)=>z.object(Object.fromEntries(keys.map(k=>[k,z.boolean().optional()])));
 app.patch('/api/auth/profile',requireUser,async(req,res)=>{
  const p=parse(z.object({name:txt(120).optional(),phone:txt(30,0).optional(),preferences:preferences.optional(),notifications:boolMap(['orderUpdates','priceDrops','backInStock','smsAlerts','marketingEmails']).optional(),privacy:boolMap(['personalizedCollections','analyticsTracking','abTestingParticipation','publicWishlist']).optional()}),req.body);
  const data={};for(const k of ['name','phone'])if(p[k]!==undefined)data[k]=p[k];
  for(const k of ['preferences','notifications','privacy'])if(p[k])data[k]={...req.user[k],...p[k]};
  await db.user.update({where:{id:req.user.id},data});res.json(await profile(db,req.user.id));
 });
 app.post('/api/auth/addresses',requireUser,async(req,res)=>{
  const {isDefault,...data}=parse(addressSchema,req.body);
  await db.$transaction(async tx=>{if(isDefault)await tx.address.updateMany({where:{userId:req.user.id},data:{isDefault:false}});await tx.address.create({data:{userId:req.user.id,data,isDefault:!!isDefault}});});
  res.status(201).json(await profile(db,req.user.id));
 });
 app.patch('/api/auth/addresses/:id/default',requireUser,async(req,res)=>{
  await db.$transaction(async tx=>{const target=await tx.address.findFirst({where:{id:req.params.id,userId:req.user.id}});if(!target)bad('Address not found',404);await tx.address.updateMany({where:{userId:req.user.id},data:{isDefault:false}});await tx.address.update({where:{id:target.id},data:{isDefault:true}});});res.json(await profile(db,req.user.id));
 });
 app.delete('/api/auth/addresses/:id',requireUser,async(req,res)=>{await db.address.deleteMany({where:{id:req.params.id,userId:req.user.id}});res.json(await profile(db,req.user.id));});
}
