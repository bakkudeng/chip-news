// GitHub Pages용 정적 사이트를 dist/에 만듭니다. (서버 함수 대신 news.json을 미리 저장)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { collect } from './lib/collect.js';

const data = await collect();
for (const s of data.sources) console.log(s.ok ? '정상' : '실패', s.name, s.ok ? `${s.count}건` : s.error);
if (!data.articles.length) {
  console.error('기사를 하나도 받지 못해 게시를 중단합니다. 이전 페이지가 그대로 유지됩니다.');
  process.exit(1);
}

const page = await readFile(new URL('./public/index.html', import.meta.url), 'utf8');
let html = page;
for (const [from, to] of [
  ["const API = '/api/news';", "const API = './news.json';"],
  ["const EVERY = '1분마다 갱신';", "const EVERY = '약 5분마다 갱신';"],
]) {
  if (!html.includes(from)) throw new Error(`index.html에서 찾지 못했습니다: ${from}`);
  html = html.replace(from, to);
}

const dist = new URL('./dist/', import.meta.url);
await mkdir(dist, { recursive: true });
await writeFile(new URL('index.html', dist), html);
await writeFile(new URL('news.json', dist), JSON.stringify(data));
console.log(`기사 ${data.articles.length}건 저장`);
