import Stripe from 'stripe';
import {z} from 'zod';
import {config} from './config.js';
import {bad,parse,txt} from './util.js';
import {requireUser,requireAdmin,orderDto} from './auth.js';
const checkoutSchema=z.object({requestKey:txt(100,8),country:z.literal('IN').default('IN'),couponCode:txt(30).nullable().optional(),shippingMethod:z.enum(['standard','express']).default('standard'),addressId:txt(150)});
export function quoteTotal(subtotal,discountPercentage,shippingMethod){
 const discount=Math.round(subtotal*discountPercentage/100);const net=subtotal-discount;
 const shipping=shippingMethod==='express'?34900:net>=299900?0:14900;
 return {subtotal,discount,shipping,total:net+shipping};
}
// Only Stripe sandbox/test credentials accepted. Demo orders do not take money.
export const makeStripe=()=>config.paymentMode==='stripe_test'?new Stripe(config.stripeKey,{timeout:15000,maxNetworkRetries:1}):null;
const orderInclude={items:true};
async function release(db,orderId){
 await db.$transaction(async tx=>{
  const row=await tx.order.findUnique({where:{id:orderId},include:orderInclude});
  if(!row||row.status!=='PENDING')return;
  const claimed=await tx.order.updateMany({where:{id:orderId,status:'PENDING'},data:{status:'CANCELLED'}});
  if(claimed.count)for(const item of row.items)await tx.variant.update({where:{id:item.variantId},data:{stock:{increment:item.quantity}}});
 });
}
async function markPaid(db,session){
 const order=await db.order.findUnique({where:{id:session.metadata?.orderId||''},include:orderInclude});
 if(!order||order.sessionId!==session.id||session.livemode!==false||session.currency!==order.currency||session.amount_total!==order.total||session.payment_status!=='paid')bad('Checkout session is not a verified paid test order',409);
 if(order.status==='PAID_TEST')return order;
 if(order.status!=='PENDING')bad('Order cannot be confirmed',409);
 await db.$transaction(async tx=>{
  const updated=await tx.order.updateMany({where:{id:order.id,status:'PENDING'},data:{status:'PAID_TEST'}});
  if(updated.count)for(const item of order.items)await tx.cartItem.deleteMany({where:{ownerKey:'u:'+order.userId,variantId:item.variantId,quantity:item.quantity,saved:false}});
 });
 return db.order.findUniqueOrThrow({where:{id:order.id},include:orderInclude});
}
async function reservedOrder(db,req,data){
 return db.$transaction(async tx=>{
  const old=await tx.order.findUnique({where:{userId_requestKey:{userId:req.user.id,requestKey:data.requestKey}},include:orderInclude});
  if(old)return old;
  const address=await tx.address.findFirst({where:{id:data.addressId,userId:req.user.id}});if(!address)bad('Choose a saved shipping address');
  if(address.data.country!=='IN')bad('This starter supports Indian checkout only');
  const rows=await tx.cartItem.findMany({where:{ownerKey:req.ownerKey,saved:false},include:{variant:{include:{product:true}}}});
  if(!rows.length)bad('Your cart is empty');
  if(rows.length>50)bad('Cart contains too many items');
  let subtotal=0;const items=[];
  for(const {variant:v,quantity} of rows){
   if(!v.product.active||quantity<1||quantity>50)bad('Cart contains an unavailable item',409);
   const decrement=await tx.variant.updateMany({where:{id:v.id,stock:{gte:quantity}},data:{stock:{decrement:quantity}}});
   if(!decrement.count)bad('Insufficient stock: '+v.product.name,409);
   subtotal+=v.product.pricePaise*quantity;
   if(subtotal>1000000000)bad('Order exceeds checkout limit');
   items.push({variantId:v.id,productId:v.productId,name:v.product.name,color:v.color,size:v.size,image:v.product.metadata.colors?.find(c=>c.name===v.color)?.image||v.product.metadata.image||'/shoes.jpg',quantity,unitPrice:v.product.pricePaise});
  }
  const c=data.couponCode?await tx.coupon.findFirst({where:{code:data.couponCode.toUpperCase(),active:true}}):null;
  if(data.couponCode&&!c)bad('Coupon no longer valid');
  const totals=quoteTotal(subtotal,c?.percentage||0,data.shippingMethod);
  const order=await tx.order.create({data:{userId:req.user.id,requestKey:data.requestKey,status:config.paymentMode==='demo'?'DEMO':'PENDING',...totals,shippingMethod:data.shippingMethod,shippingAddress:address.data,couponCode:c?.code,items:{create:items}},include:orderInclude});
  if(order.status==='DEMO')await tx.cartItem.deleteMany({where:{ownerKey:req.ownerKey,saved:false}});
  return order;
 },{isolationLevel:'Serializable'});
}
export function registerWebhook(app,db,stripe,raw){
 app.post('/api/payments/webhook',raw,async(req,res)=>{
  if(!stripe||!config.webhookSecret)bad('Stripe webhook not configured',503);
  let event;try{event=stripe.webhooks.constructEvent(req.body,req.headers['stripe-signature'],config.webhookSecret);}catch{bad('Invalid webhook signature');}
  if(event.livemode)bad('Live events are not supported');
  const session=event.data.object;
  if(['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)&&session.payment_status==='paid')await markPaid(db,session);
  if(['checkout.session.expired','checkout.session.async_payment_failed'].includes(event.type)){
   const order=await db.order.findUnique({where:{sessionId:session.id}});if(order)await release(db,order.id);
  }
  res.json({received:true});
 });
}
export function registerPayments(app,db,stripe){
 app.get('/api/payments/config',(req,res)=>res.json({mode:config.paymentMode,currency:'INR',livePayments:false,requiresAddress:true}));
 app.post('/api/payments/create-checkout-session',requireUser,async(req,res)=>{
  const data=parse(checkoutSchema,req.body);const order=await reservedOrder(db,req,data);
  if(order.status==='DEMO')return res.json({id:'demo_'+order.id,url:config.frontend+'/purchase-success?session_id=demo_'+order.id,mode:'demo',order:orderDto(order)});
  if(order.status==='PAID_TEST')return res.json({id:order.sessionId,url:config.frontend+'/purchase-success?session_id='+encodeURIComponent(order.sessionId),mode:'stripe_test'});
  if(order.status==='CANCELLED')bad('Order expired. Start a new checkout.',409);
  if(!stripe)bad('Stripe test mode not enabled',503);
  // Stable provider idempotency key means retrying a failed request won't create a duplicate session.
  let session=order.sessionId?await stripe.checkout.sessions.retrieve(order.sessionId):await stripe.checkout.sessions.create({
   mode:'payment',payment_method_types:['card'],client_reference_id:order.id,metadata:{orderId:order.id},customer_email:req.user.email,
   line_items:[{quantity:1,price_data:{currency:order.currency,unit_amount:order.total,product_data:{name:'STRIDE test order '+order.id}}}],
   success_url:config.frontend+'/purchase-success?session_id={CHECKOUT_SESSION_ID}',cancel_url:config.frontend+'/purchase-cancel'
  },{idempotencyKey:'stride-order-'+order.id});
  if(!order.sessionId)await db.order.update({where:{id:order.id},data:{sessionId:session.id}});
  if(session.status==='expired'){await release(db,order.id);bad('Checkout session expired. Start a new checkout.',409);}
  const url=session.payment_status==='paid'?config.frontend+'/purchase-success?session_id='+encodeURIComponent(session.id):session.url;
  if(!url)bad('Checkout unavailable',503);res.json({id:session.id,url,mode:'stripe_test'});
 });
 app.post('/api/payments/checkout-success',requireUser,async(req,res)=>{
  const {sessionId}=parse(z.object({sessionId:txt(250)}),req.body);
  if(sessionId.startsWith('demo_')){
   const order=await db.order.findFirst({where:{id:sessionId.slice(5),userId:req.user.id,status:'DEMO'},include:orderInclude});if(!order)bad('Demo order not found',404);return res.json({confirmed:true,mode:'demo',order:orderDto(order)});
  }
  const order=await db.order.findFirst({where:{sessionId,userId:req.user.id},include:orderInclude});if(!order)bad('Order not found',404);
  if(!stripe)bad('Stripe test mode not enabled',503);
  const session=await stripe.checkout.sessions.retrieve(sessionId);
  if(session.payment_status!=='paid')bad('Test payment has not been confirmed',409);
  res.json({confirmed:true,mode:'stripe_test',order:orderDto(await markPaid(db,session))});
 });
 app.get('/api/orders',requireUser,async(req,res)=>res.json((await db.order.findMany({where:{userId:req.user.id},include:orderInclude,orderBy:{createdAt:'desc'}})).map(orderDto)));
 app.get('/api/orders/:id',requireUser,async(req,res)=>{const order=await db.order.findFirst({where:{id:req.params.id,userId:req.user.id},include:orderInclude});if(!order)bad('Order not found',404);res.json(orderDto(order));});
 app.post('/api/orders/:id/cancel',requireUser,async(req,res)=>{
  const order=await db.order.findFirst({where:{id:req.params.id,userId:req.user.id},include:orderInclude});
  if(!order)bad('Order not found',404);if(order.status!=='PENDING'||!stripe||!order.sessionId)bad('Only open Stripe test sessions can be cancelled',409);
  const session=await stripe.checkout.sessions.expire(order.sessionId);if(session.status!=='expired')bad('Checkout could not be cancelled',409);await release(db,order.id);res.json(orderDto(await db.order.findUniqueOrThrow({where:{id:order.id},include:orderInclude})));
 });
 app.get('/api/admin/orders',requireAdmin,async(req,res)=>res.json((await db.order.findMany({include:orderInclude,orderBy:{createdAt:'desc'},take:200})).map(orderDto)));
 app.get('/api/admin/analytics',requireAdmin,async(req,res)=>{
  const [users,productCount,orders,demo,test,revenue]=await Promise.all([db.user.count(),db.product.count({where:{active:true}}),db.order.count(),db.order.count({where:{status:'DEMO'}}),db.order.count({where:{status:'PAID_TEST'}}),db.order.aggregate({where:{status:'PAID_TEST'},_sum:{total:true}})]);
  res.json({users,productCount,orders,demoOrders:demo,testOrders:test,testRevenueInr:(revenue._sum.total||0)/100,realRevenueInr:0});
 });
}
