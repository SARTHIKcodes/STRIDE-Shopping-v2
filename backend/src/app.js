import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import {config} from './config.js';
import {authContext,registerAuth} from './auth.js';
import {registerProducts} from './products.js';
import {registerCart,registerWishlist} from './cart.js';
import {registerPayments,registerWebhook,makeStripe} from './payments.js';
import {registerDiscovery} from './discovery.js';
import {ApiError} from './util.js';
export function createApp(db,{stripe=makeStripe()}={}){
 const app=express();
 app.disable('x-powered-by');app.use(helmet());
 const allowed=new Set([config.frontend]);
 app.use(cors({origin:(origin,cb)=>cb(null,!origin||allowed.has(origin)),credentials:true}));
 app.get('/api/health',async(req,res)=>{await db.$queryRaw`SELECT 1`;res.json({ok:true,service:'STRIDE API',database:'connected',paymentMode:config.paymentMode});});
 app.use('/api',rateLimit({windowMs:60000,max:300,standardHeaders:true,legacyHeaders:false,message:{message:'Too many requests; try again later'}}));
 registerWebhook(app,db,stripe,express.raw({type:'application/json',limit:'256kb'}));
 app.use(express.json({limit:'4mb'}));
 app.use(cookieParser());
 // Allow CLI clients without Origin, but reject unsafe browser requests from other origins.
 app.use('/api',(req,res,next)=>{if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers.origin&&!allowed.has(req.headers.origin))return res.status(403).json({message:'Origin not allowed'});next();});
 app.use('/api',authContext(db));
 const authLimiter=rateLimit({windowMs:15*60000,max:25,standardHeaders:true,legacyHeaders:false,message:{message:'Too many authentication attempts; try later'}});
 const discoveryLimiter=rateLimit({windowMs:60000,max:12,standardHeaders:true,legacyHeaders:false,message:{status:'error',items:[],message:'Search rate limit reached'}});
 registerAuth(app,db,authLimiter);registerProducts(app,db);registerCart(app,db);registerWishlist(app,db);registerPayments(app,db,stripe);registerDiscovery(app,db,discoveryLimiter);
 app.use((req,res)=>res.status(404).json({message:'Endpoint not found'}));
 app.use((err,req,res,next)=>{
  if(res.headersSent)return next(err);
  if(err instanceof ApiError)return res.status(err.status).json({message:err.message});
  if(err.code==='P2002')return res.status(409).json({message:'Record already exists. Retry or check the submitted data.'});
  if(['P2034','P1008','P2028'].includes(err.code))return res.status(409).json({message:'Another request updated this record. Please retry.'});
  if(err.code==='P2025')return res.status(404).json({message:'Record not found'});
  if(err.type==='entity.too.large')return res.status(413).json({message:'Request exceeds upload limit'});
  if(err.status===400)return res.status(400).json({message:'Invalid JSON request'});
  // Never expose provider messages, secrets, database queries or raw exceptions to clients.
  console.error('Request failed:',err.code||err.name||'Error');res.status(503).json({message:'Service unavailable. Please retry.'});
 });
 return app;
}
