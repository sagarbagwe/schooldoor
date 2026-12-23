import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'};
for(const [i,role] of ['guide','school','help'].entries()){
 const root=resolve('dist',role),port=8790+i;
 createServer(async (req,res)=>{
  try{const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '');const file=resolve(root,name||'index.html');if(!file.startsWith(root+sep))throw Error();const data=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Access-Control-Allow-Origin':'*','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data);}
  catch{res.writeHead(404);res.end('Not found');}
 }).listen(port,'127.0.0.1',()=>console.log(`${role}: http://localhost:${port}/`));
}
