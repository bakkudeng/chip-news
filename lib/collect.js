import { FEEDS, RELEVANT, TOPICS } from './feeds.js';
import { group } from './group.js';
import { parseFeed, decodeBody } from './parse.js';

const LIMIT = 500;
const MAX_AGE = 7 * 864e5;

async function load(feed) {
  const res = await fetch(feed.url, {
    signal: AbortSignal.timeout(7000),
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; ChipNewsReader/1.0)', accept: 'application/rss+xml, application/xml, text/xml, */*' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const items = parseFeed(decodeBody(await res.arrayBuffer(), res.headers.get('content-type') ?? ''), feed);
  if (!items.length) throw new Error('기사를 찾지 못함');
  return items;
}

export async function collect(feeds = FEEDS, loader = load) {
  const now = Date.now();
  const results = await Promise.allSettled(feeds.map(loader));
  const seen = new Map();
  const sources = results.map((r, i) => {
    if (r.status === 'rejected') {
      const e = r.reason;
      return { name: feeds[i].name, ok: false, error: e?.name === 'TimeoutError' ? '응답 시간 초과' : e?.cause?.code || e?.message || String(e) };
    }
    let count = 0;
    for (const a of r.value) {
      const body = `${a.title} ${a.summary}`;
      if (feeds[i].filter && !RELEVANT.test(body)) continue;
      if (a.time && now - a.time > MAX_AGE) continue;
      count++;
      const prev = seen.get(a.id);
      // 같은 제목이면 요약이 있는 쪽(언론사 원문 피드)을 남깁니다.
      if (prev && (prev.summary || !a.summary)) continue;
      seen.set(a.id, { ...a, time: a.time ?? prev?.time ?? null,
        topics: Object.keys(TOPICS).filter((k) => TOPICS[k].test(body)) });
    }
    return { name: feeds[i].name, ok: true, count };
  });
  const articles = [...seen.values()].sort((a, b) => (b.time ?? 0) - (a.time ?? 0)).slice(0, LIMIT);
  return { updatedAt: now, articles: group(articles), sources };
}

// 접속자가 많아도 언론사에는 최대 50초에 한 번만 요청합니다.
let cache = null;
let pending = null;
export async function getNews() {
  if (cache && Date.now() - cache.updatedAt < 50_000) return cache;
  pending ??= collect().finally(() => { pending = null; });
  const fresh = await pending;
  if (fresh.sources.some((s) => s.ok)) cache = fresh;
  return fresh;
}
