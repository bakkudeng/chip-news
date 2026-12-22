// 모든 뉴스 소스를 한 번씩 불러와 동작 여부를 출력합니다.
import { collect } from './lib/collect.js';
const { sources, articles } = await collect();
for (const s of sources) console.log(s.ok ? '정상' : '실패', s.name, s.ok ? `${s.count}건` : s.error);
console.log(`\n중복 제거 후 ${articles.length}건`);
for (const a of articles.slice(0, 5)) console.log('-', a.time && new Date(a.time).toISOString(), a.source, a.title);
