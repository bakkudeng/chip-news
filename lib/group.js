// 제목이 비슷한 기사(같은 소식을 여러 언론사가 쓴 것)를 묶습니다.
const WINDOW = 36 * 36e5; // 이보다 시간 차이가 크면 다른 소식으로 봅니다.
// 0~1. 낮추면 더 많이 묶이지만 다른 소식이 섞일 수 있습니다.
export const THRESHOLD = { ko: 0.34, en: 0.42 };

const STOP = new Set('a an and are as at by for from has in into is its it of on or over the to with will amid after says new'.split(' '));
const SAME = [[/美|(?<![가-힣])미(?=\s?(?:의회|하원|상원|정부))/g, '미국'], [/中(?!기)|對中/g, '중국'], [/韓/g, '한국'],
  [/삼전닉스/g, '삼성전자 하이닉스'], [/삼전/g, '삼성전자'], [/SK하닉|SK하이닉스/gi, '하이닉스'], [/KB證/g, 'KB증권']];

// 한글은 조사와 띄어쓰기 차이에 강하도록 두 글자 단위로, 영어는 단어 단위로 비교합니다.
function tokens(title, lang) {
  let s = title.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ');
  if (lang === 'ko') for (const [from, to] of SAME) s = s.replace(from, to);
  const words = s.toLowerCase().replace(/\bu\.s\./g, 'us').match(/[\p{L}\p{N}]+(?:\.\p{N}+)?/gu) ?? [];
  if (lang !== 'ko') return new Set(words.filter((w) => !STOP.has(w)).map((w) => w.replace(/(?<=\w{3})s$/, '')));
  const out = new Set();
  for (const w of words.flatMap((w) => w.match(/[가-힣]+|[^가-힣]+/g))) {
    if (!/[가-힣]/.test(w)) { out.add(w); continue; }
    for (let i = 0; i < w.length - 1; i++) out.add(w.slice(i, i + 2));
  }
  return out;
}

function vectors(articles) {
  const sets = articles.map((a) => tokens(a.title, a.lang));
  const df = new Map();
  for (const s of sets) for (const t of s) df.set(t, (df.get(t) ?? 0) + 1);
  // '반도체'처럼 어디에나 나오는 말은 비중을 낮춥니다.
  return sets.map((s) => {
    const v = new Map([...s].map((t) => [t, Math.log(1 + articles.length / df.get(t))]));
    const norm = Math.hypot(...v.values()) || 1;
    for (const [t, w] of v) v.set(t, w / norm);
    return v;
  });
}

function similarity(a, b) {
  if (a.size > b.size) [a, b] = [b, a];
  let sum = 0;
  for (const [t, w] of a) sum += w * (b.get(t) ?? 0);
  return sum;
}

// 각 기사에 group(묶음 id)을 붙여 돌려줍니다. 가장 비슷한 묶음끼리 합치되 두 묶음의 기사들이
// '평균적으로' 비슷해야 하므로, A~B, B~C만 비슷한 기사가 줄줄이 이어지는 일을 막습니다.
export function group(articles, threshold = THRESHOLD) {
  const vec = vectors(articles);
  const n = articles.length;
  const clusters = articles.map((_, i) => [i]);
  const sim = articles.map((a, i) => Float64Array.from(articles, (b, j) =>
    i === j || a.lang !== b.lang || Math.abs((a.time ?? 0) - (b.time ?? 0)) > WINDOW ? 0 : similarity(vec[i], vec[j])));
  const min = articles.map((a) => threshold[a.lang] ?? 0.4);

  // near[i]: i와 가장 비슷한 묶음. 합칠 때 달라진 줄만 다시 계산합니다.
  const nearest = (i) => {
    let k = -1;
    for (let j = 0; j < n; j++) if (clusters[j] && j !== i && sim[i][j] >= min[i] && (k < 0 || sim[i][j] > sim[i][k])) k = j;
    return k;
  };
  const near = articles.map((_, i) => nearest(i));
  for (;;) {
    let a = -1;
    for (let i = 0; i < n; i++) if (clusters[i] && near[i] >= 0 && (a < 0 || sim[i][near[i]] > sim[a][near[a]])) a = i;
    if (a < 0) break;
    const b = near[a], x = clusters[a].length, y = clusters[b].length;
    for (let j = 0; j < n; j++) sim[a][j] = sim[j][a] = (sim[a][j] * x + sim[b][j] * y) / (x + y);
    clusters[a].push(...clusters[b]);
    clusters[b] = null;
    for (let i = 0; i < n; i++) if (clusters[i] && (i === a || near[i] === a || near[i] === b || near[i] < 0 || sim[i][a] > sim[i][near[i]])) near[i] = nearest(i);
  }

  const out = new Array(n);
  for (const c of clusters) {
    if (!c) continue;
    const first = c.reduce((p, i) => ((articles[i].time ?? 0) < (articles[p].time ?? 0) ? i : p));
    for (const i of c) out[i] = { ...articles[i], group: articles[first].id };
  }
  return out;
}
