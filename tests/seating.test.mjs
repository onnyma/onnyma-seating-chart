import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNames, parseGroups } from '../src/domain/roster.ts';
import { planSeats } from '../src/domain/planner.ts';
import { orderedPlan } from '../src/domain/ordered.ts';
import { valid } from '../src/domain/model.ts';

const room = (size = 40) =>
  Array.from({ length: size }, () => ({ state: 1, id: 0, team: '', color: '' }));
const options = {
  aisles: new Set([4, 8]),
  rule: 'off',
  form: 'auto',
  teacher: false,
  seats: room(),
};
test('기본 랜덤 배치는 33명을 중복 없이 배정한다', () => {
  const ids = Array.from({ length: 33 }, (_, i) => i + 1);
  const plan = planSeats(ids, null, 10, options);
  assert.equal(plan.size, 33);
  assert.deepEqual(new Set([...plan.values()].map((v) => v.id)), new Set(ids));
});
test('번호순은 두 시점에서 같은 실제 좌석에 배치하고 기둥을 건너뛴다', () => {
  const seats = room(4);
  seats[1].state = 2;
  const ids = [1, 2, 4];
  const a = orderedPlan(seats, ids, 'number', 'desc', {}, false);
  const b = orderedPlan([...seats].reverse(), ids, 'number', 'desc', {}, true);
  assert.deepEqual([...a.keys()], [0, 2, 3]);
  assert.deepEqual(
    [...a.values()].map((v) => v.id),
    [4, 2, 1],
  );
  for (const [k, v] of a) assert.deepEqual(b.get(3 - k), v);
});
test('이름순은 이름이 없는 번호를 마지막에 둔다', () => {
  const names = parseNames('2 가상B\n1 가상A');
  for (const dir of ['asc', 'desc']) {
    const p = orderedPlan(room(), [1, 2, 3], 'name', dir, names, false);
    assert.equal(p.get(0).id, dir === 'asc' ? 1 : 2);
    assert.equal(p.get(2).id, 3);
  }
});
test('팀은 통로를 건너지 않으며 중복 명단은 거부한다', () => {
  const groups = parseGroups('A: 1,2,3', new Set([2]), 3);
  assert.throws(() => parseGroups('A:1,2\nB:2,3', new Set(), 3));
  const p = planSeats([1, 3], groups, 4, { ...options, aisles: new Set([2]), seats: room(4) });
  assert.ok(
    [
      [0, 1],
      [2, 3],
    ].some((pair) => pair.every((i) => p.has(i))),
  );
});
test('불가능한 연속 번호 분리 조건을 알린다', () => {
  assert.throws(
    () => planSeats([1, 2], null, 2, { ...options, rule: 'side', seats: room(2) }),
    /연속 번호/,
  );
});
test('기존 JSON 형식과 좌석 개수를 검증한다', () => {
  const sample = {
    version: 1,
    date: new Date().toISOString(),
    title: 'fixture',
    teacher: false,
    team: false,
    seats: room(),
    settings: {
      colCount: '10',
      rowCount: '4',
      studentCount: '33',
      names: '',
      teams: '',
      shape: 'auto',
      rule: 'off',
      aisle: '4, 8',
      excludeStudents: '',
    },
  };
  assert.ok(valid(sample));
  assert.ok(!valid({ ...sample, seats: room(39) }));
  assert.ok(!valid(null));
});

import { resetRoom } from '../src/domain/room.ts';
test('교실 초기화는 배정한 학생을 지우지 않고 40석 초과 시 중단한다', () => {
  const seats = room(41).map((s, i) => ({ ...s, id: i + 1 }));
  assert.equal(resetRoom(seats, 10, false), null);
  const result = resetRoom(seats.slice(0, 36), 12, true);
  assert.equal(result.length, 40);
  assert.equal(new Set(result.filter((s) => s.id).map((s) => s.id)).size, 36);
});
