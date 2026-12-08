// Execute the existing TypeScript data/recovery regression suite with the installed Vite transformer.
import { createServer } from 'vite';
const server=await createServer({configFile:false,server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,entries:[],include:[]},appType:'custom',logLevel:'error'});
try { await server.ssrLoadModule('/scripts/admin-readiness.test.ts'); }
finally { await server.close(); }
