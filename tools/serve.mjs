import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
const root = resolve('.');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg'};
createServer(async (req,res) => {
  try {
    const path = resolve(root, '.' + (new URL(req.url,'http://localhost').pathname === '/' ? '/index.html' : decodeURIComponent(new URL(req.url,'http://localhost').pathname)));
    if (!path.startsWith(root + sep)) { res.writeHead(403); return res.end(); }
    res.setHeader('Content-Type',types[extname(path)] || 'application/octet-stream');
    res.end(await readFile(path));
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(Number(process.env.PORT)||4173, '127.0.0.1',()=>console.log('STROM DRIVER http://127.0.0.1:4173'));
