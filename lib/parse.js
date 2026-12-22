import { createHash } from 'node:crypto';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', middot: '·',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' };

const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => {
  if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
});

// CDATA를 벗기고, 엔티티를 풀고, HTML 태그를 없앤 순수 텍스트
export const text = (raw = '') => {
  let s = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  s = decode(s).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<\/?[a-z!][^>]*>/gi, ' ');
  return decode(s).replace(/\s+/g, ' ').trim();
};

const tag = (xml, name) =>
  xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'))?.[1] ?? '';

export function parseDate(raw, now = Date.now()) {
  let s = text(raw);
  if (!s) return null;
  // 시간대 없는 "2026-01-02 03:04:05"는 국내 언론사 형식이므로 한국시간으로 해석
  const m = s.match(/^(\d{4})[-./](\d\d)[-./](\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?$/);
  if (m) s = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? '00'}+09:00`;
  const t = Date.parse(s.replace(/\bKST\b/, '+0900'));
  return Number.isNaN(t) ? null : Math.min(t, now);
}

export const titleKey = (title) => title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function parseFeed(xml, feed) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) ?? [];
  const out = [];
  for (const b of blocks) {
    let title = text(tag(b, 'title'));
    const atom = b.match(/<link\b(?![^>]*rel=["'](?!alternate)[^"']*["'])[^>]*href=["']([^"']+)["']/i)?.[1];
    const link = text(tag(b, 'link')) || decode(atom ?? '');
    if (!title || !/^https?:\/\//i.test(link)) continue;

    const isGoogle = feed.url.startsWith('https://news.google.com/');
    let source = feed.name;
    if (isGoogle) {
      source = text(tag(b, 'source')) || '구글 뉴스';
      if (title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3));
    }
    const summary = isGoogle ? '' : text(tag(b, 'description') || tag(b, 'summary'));
    out.push({
      id: createHash('sha1').update(titleKey(title) || link).digest('hex').slice(0, 14),
      title, link, source, lang: feed.lang,
      summary: summary.length > 180 ? summary.slice(0, 180).trimEnd() + '…' : summary,
      time: parseDate(tag(b, 'pubDate') || tag(b, 'dc:date') || tag(b, 'published') || tag(b, 'updated')),
    });
  }
  return out;
}

export function decodeBody(buf, contentType = '') {
  const head = new TextDecoder('latin1').decode(buf.slice(0, 200));
  const charset = contentType.match(/charset=["']?([\w-]+)/i)?.[1] ?? head.match(/encoding=["']([\w-]+)/i)?.[1] ?? 'utf-8';
  try { return new TextDecoder(charset).decode(buf); } catch { return new TextDecoder().decode(buf); }
}
