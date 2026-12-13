import type { Seat, Plan } from './model.ts';
export function orderedPlan(
  seats: Seat[],
  ids: number[],
  orderMode: 'name' | 'number',
  direction: string,
  rosterMap: Record<number, string>,
  teacher: boolean,
): Plan {
  const numbers = [...ids];
  if (orderMode === 'name') {
    if (!numbers.some((id) => rosterMap[id]))
      throw Error('참여 명단에서 이름 명단을 켜고 배정할 학생의 이름을 입력하세요.');
    const ko = new Intl.Collator('ko-KR', { numeric: true });
    numbers.sort((a, b) => {
      const x = rosterMap[a],
        y = rosterMap[b];
      if (!x || !y) return Number(!!y) - Number(!!x) || a - b;
      return (direction === 'desc' ? ko.compare(y, x) : ko.compare(x, y)) || a - b;
    });
  } else if (direction === 'desc') numbers.reverse();
  const plan: Plan = new Map();
  for (let k = 0; k < seats.length && plan.size < numbers.length; k++) {
    const index = teacher ? seats.length - 1 - k : k;
    if (seats[index].state === 1) plan.set(index, { id: numbers[plan.size] });
  }
  return plan;
}
