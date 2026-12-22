import { getNews } from '../lib/collect.js';

export default async function handler(req, res) {
  const data = await getNews();
  const ok = data.sources.some((s) => s.ok);
  res.statusCode = ok ? 200 : 502;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', ok ? 'public, max-age=0, s-maxage=50' : 'no-store');
  res.end(JSON.stringify(data));
}
