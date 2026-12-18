import {PrismaClient} from '@prisma/client';
import {config,validateConfig} from './config.js';
import {createApp} from './app.js';
try{
 validateConfig();
 const db=new PrismaClient();await db.$connect();
 const server=createApp(db).listen(config.port,'127.0.0.1',()=>console.log('STRIDE API listening at http://localhost:'+config.port+'/api/health ('+config.paymentMode+')'));
 const stop=()=>server.close(async()=>{await db.$disconnect();process.exit(0);});
 process.on('SIGINT',stop);process.on('SIGTERM',stop);
}catch(e){console.error('Startup failed:',e.message);process.exit(1);}
