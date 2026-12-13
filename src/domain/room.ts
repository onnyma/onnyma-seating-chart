import { fields, type Seat, type Snapshot } from './model.ts';
export const blank = (state: number): Seat => ({ state, id: 0, team: '', color: '' });
export function resetRoom(current: Seat[], width: number, teacher: boolean) {
  const next = defaultSeats().map(blank),
    overflow: Seat[] = [];
  (teacher ? current.slice().reverse() : current).forEach((seat, i) => {
    if (!seat.id) return;
    const col = i % width,
      target = Math.floor(i / width) * 10 + col;
    if (col < 10 && next[target]?.state === 1) next[target] = { ...seat, state: 1 };
    else overflow.push(seat);
  });
  for (let i = 0; i < next.length && overflow.length; i++)
    if (next[i].state === 1 && !next[i].id) next[i] = { ...overflow.shift()!, state: 1 };
  if (overflow.length) return null;
  return teacher ? next.reverse() : next;
}
export function defaultSeats() {
  return Array<number>(40).fill(1);
}

// Only migrate the original, untouched 33-seat draft. Saved records keep their own layout.
export function originalEmptyDraft(d: Snapshot, defaults: Record<string, string>) {
  if (
    d.teacher ||
    d.team ||
    d.orderMode !== 'random' ||
    d.showNames !== true ||
    Object.values(d.directions || {}).includes('desc') ||
    !fields.every((k) => d.settings[k] === defaults[k])
  )
    return false;
  const original = Array(40).fill(1);
  original[26] = 3;
  original[27] = 2;
  for (const i of [30, 31, 37, 38, 39]) original[i] = 0;
  return (
    d.seats.length === 40 &&
    d.seats.every((s, i) => s.id === 0 && !s.team && s.state === original[i])
  );
}
