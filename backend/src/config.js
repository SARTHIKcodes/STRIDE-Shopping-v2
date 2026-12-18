import 'dotenv/config';
export const config={
 port:Number(process.env.PORT||5000),
 frontend:(process.env.FRONTEND_URL||'http://localhost:5173').replace(/\/$/,''),
 production:process.env.NODE_ENV==='production',
 paymentMode:process.env.PAYMENT_MODE||'demo',
 stripeKey:process.env.STRIPE_SECRET_KEY||'',
 webhookSecret:process.env.STRIPE_WEBHOOK_SECRET||'',
 serpKey:process.env.SERPAPI_KEY||'',
 monthlyLimit:Math.max(0,Math.min(100000,Number(process.env.SEARCH_MONTHLY_LIMIT||250)||0)),
 cacheHours:Math.max(1,Number(process.env.SEARCH_CACHE_HOURS||12)||12)
};
export function validateConfig(){
 if(!process.env.DATABASE_URL)throw Error('DATABASE_URL is missing. Copy .env.example to .env.');
 if(!process.env.DATABASE_URL.startsWith('file:'))throw Error('This is the SQLite edition. Set DATABASE_URL="file:./stride.db" in backend/.env and clear any old DATABASE_URL from your terminal.');
 const origin=new URL(config.frontend);
 if(origin.origin!==config.frontend||!['http:','https:'].includes(origin.protocol))throw Error('FRONTEND_URL must be an origin with no path');
 if(!['demo','stripe_test'].includes(config.paymentMode))throw Error('PAYMENT_MODE must be demo or stripe_test');
 if(config.paymentMode==='stripe_test'&&!config.stripeKey.startsWith('sk_test_'))throw Error('Stripe TEST secret key is required; live keys are not accepted.');
 if(config.production&&config.paymentMode==='stripe_test'&&!config.webhookSecret)throw Error('STRIPE_WEBHOOK_SECRET required when deployed.');
 if(config.production&&origin.protocol!=='https:')throw Error('Production FRONTEND_URL must use HTTPS');
}
