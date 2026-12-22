import test from 'node:test';
import assert from 'node:assert/strict';
import { group } from '../lib/group.js';

const now = Date.now();
const mk = (title, i, extra = {}) => ({ id: 'a' + i, title, lang: 'ko', time: now - i * 60_000, ...extra });
const titles = [
  '삼성전자, 하반기 성과급 메모리 100%…스마트폰·가전은 반토막',
  '삼성전자 하반기 성과급, 메모리 100%…모바일·TV는 25%(종합)',
  '글라시온, AI 반도체용 유리기판 시제품 공개',
  '글라시온, AI반도체용 일체형 유리기판 시제품 공개',
  '광주 도심융합특구, 반도체산단 배후 혁신정주공간 조성',
  '美 반도체 수출통제 강화에 코스피 급락',
];
const g = (list) => group(list).map((a) => a.group);

test('같은 소식은 묶고 다른 소식은 나눈다', () => {
  const r = g(titles.map((t, i) => mk(t, i)));
  assert.equal(r[0], r[1]); assert.equal(r[2], r[3]); assert.equal(new Set(r).size, 4);
  assert.equal(r[0], 'a1', '가장 먼저 나온 기사 id를 묶음 id로 쓴다');
});
test('입력 순서가 바뀌어도 결과가 같다', () => {
  const list = titles.map((t, i) => mk(t, i));
  const key = (l) => group(l).map((a) => a.id + a.group).sort().join();
  assert.equal(key(list), key([...list].reverse()));
});
test('언어가 다르거나 시간이 멀면 묶지 않는다', () => {
  const t = 'Samsung HBM4 supply deal with Nvidia';
  assert.equal(new Set(g([...titles.map((x, i) => mk(x, i)), mk(t, 7, { lang: 'en' }), mk(t, 8, { lang: 'en', time: now - 5 * 864e5 }), mk(t, 9)])).size, 7);
});
test('빈 목록을 처리한다', () => assert.deepEqual(group([]), []));
