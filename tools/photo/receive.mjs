// Saves what exportScene sends. Usage: node tools/photo/receive.mjs <folder>
import http from 'http'; import fs from 'fs'; import path from 'path';
const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
http.createServer((q, r) => {
  r.setHeader('Access-Control-Allow-Origin', 'http://localhost:5199'); if (q.method !== 'POST') { r.end('ready'); return; }
  const name = path.basename(q.url), f = fs.createWriteStream(path.join(dir, name)); q.pipe(f).on('finish', () => { console.log(name, f.bytesWritten); r.end('ok'); });
}).listen(5198, '127.0.0.1', () => console.log('listening'));
