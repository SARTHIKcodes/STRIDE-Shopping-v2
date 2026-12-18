import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { discoveryMiddleware } from "./server/discovery.mjs";
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'');
 const middleware=discoveryMiddleware(process.env.SERPAPI_KEY||env.SERPAPI_KEY);
 const discovery={name:'stride-discovery',configureServer(server){server.middlewares.use(middleware);},configurePreviewServer(server){server.middlewares.use(middleware);}};
 return {plugins:[react(),discovery],server:{proxy:{"/api":{target:"http://localhost:5000"}}}};
});
