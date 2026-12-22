import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFeed, parseDate, decodeBody } from '../lib/parse.js';
import { collect } from '../lib/collect.js';

const g = { name: 'G', lang: 'ko', url: 'https://news.google.com/rss/x' };
const p = { name: '언론사', lang: 'ko', url: 'https://x.kr/rss', filter: true };
const item = (t, l, extra = '') => `<item><title>${t}</title><link>${l}</link>${extra}</item>`;

test('구글 뉴스 제목에서 언론사명을 분리한다', () => {
  const [a] = parseFeed(item('HBM4 &amp; D램 - 가나일보', 'https://n/1', '<source url="https://g">가나일보</source>'), g);
  assert.equal(a.title, 'HBM4 & D램'); assert.equal(a.source, '가나일보');
});
test('CDATA와 HTML을 제거하고 위험한 링크를 버린다', () => {
  const r = parseFeed(item('<![CDATA[<b>반도체</b> 소식]]>', '<![CDATA[https://x/1]]>', '<description>&lt;img src=x onerror=1&gt;본문</description>') + item('x', 'javascript:alert(1)'), p);
  assert.equal(r.length, 1); assert.equal(r[0].title, '반도체 소식'); assert.equal(r[0].summary, '본문');
});
test('Atom 링크를 읽는다', () => {
  const [a] = parseFeed('<entry><title>Chip</title><link rel="self" href="https://x/self"/><link rel="alternate" href="https://x/a?b=1&amp;c=2"/><updated>2026-01-01T00:00:00Z</updated></entry>', p);
  assert.equal(a.link, 'https://x/a?b=1&c=2'); assert.equal(a.time, Date.UTC(2026, 0, 1));
});
test('시간대 없는 날짜는 한국시간, 미래 시각은 현재로 제한', () => {
  assert.equal(parseDate('2026-01-02 09:00:00'), Date.UTC(2026, 0, 2));
  assert.equal(parseDate('2999-01-01T00:00:00Z', 5), 5);
  assert.equal(parseDate('이상한 값'), null);
});
test('EUC-KR 피드를 해석한다', () => {
  const buf = new Uint8Array([...Buffer.from('<?xml version="1.0" encoding="euc-kr"?>'), 0xb0, 0xa1]);
  assert.ok(decodeBody(buf.buffer).endsWith('가'));
});
test('무관한 기사 제외, 중복 제거, 일부 소스 실패를 견딘다', async () => {
  const d = new Date().toUTCString();
  const data = {
    G: item('반도체 수출 증가 - 언론사', 'https://n/1', `<source>언론사</source><pubDate>${d}</pubDate>`),
    언론사: item('반도체 수출, 증가', 'https://x/1', `<description>요약</description><pubDate>${d}</pubDate>`) + item('오늘 날씨', 'https://x/2'),
  };
  const r = await collect([g, p, { ...p, name: '고장' }], async (f) => {
    if (!data[f.name]) throw new Error('HTTP 500');
    return parseFeed(data[f.name], f);
  });
  assert.equal(r.articles.length, 1); assert.equal(r.articles[0].link, 'https://x/1');
  assert.deepEqual(r.articles[0].topics, ['market']);
  assert.deepEqual(r.sources.map((s) => s.ok), [true, true, false]);
});
