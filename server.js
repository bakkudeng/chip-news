// 로컬 실행용 서버. Vercel에서는 사용되지 않습니다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import news from './api/news.js';

const port = process.env.PORT ?? 3000;
createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname === '/api/news') return await news(req, res);
    if (pathname !== '/' && pathname !== '/index.html') { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(await readFile(new URL('./public/index.html', import.meta.url)));
  } catch (e) { console.error(e); res.statusCode = 500; res.end('Server error'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
