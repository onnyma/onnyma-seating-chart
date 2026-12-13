export interface Seat {
  state: number;
  id: number;
  team: string;
  color: string;
}
export interface Team {
  title: string;
  members: number[];
  color: string;
}
export type Plan = Map<number, { id: number; team?: Team | null }>;
export interface Snapshot {
  version: 1;
  title: string;
  date: string;
  settings: Record<string, string>;
  showNames?: boolean;
  ordered?: boolean;
  orderMode?: string;
  directions?: Record<string, string>;
  team: boolean;
  teacher: boolean;
  seats: Seat[];
}
export type Edit =
  { a: number; b: number; state?: never } | { a: number; state: number; b?: never };
export const fields = [
  'studentCount',
  'colCount',
  'rowCount',
  'names',
  'teams',
  'aisle',
  'excludeStudents',
  'shape',
  'rule',
];
export function valid(input: unknown): input is Snapshot {
  const d = input as Snapshot;
  const f = d?.settings;
  return (
    d?.version === 1 &&
    typeof d.title === 'string' &&
    typeof d.date === 'string' &&
    Number.isFinite(Date.parse(d.date)) &&
    f &&
    fields.every((k) => typeof f[k] === 'string') &&
    ['studentCount', 'rowCount', 'colCount'].every((k) => Number.isInteger(+f[k]) && +f[k] > 0) &&
    ['off', 'side', 'cross', 'all'].includes(f.rule) &&
    ['auto', 'line', 'square'].includes(f.shape) &&
    typeof d.team === 'boolean' &&
    typeof d.teacher === 'boolean' &&
    Array.isArray(d.seats) &&
    d.seats.length === +f.rowCount * +f.colCount &&
    d.seats.length <= 10000 &&
    d.seats.every(
      (s) =>
        s &&
        [0, 1, 2, 3].includes(s.state) &&
        Number.isSafeInteger(s.id) &&
        s.id >= 0 &&
        typeof s.team === 'string' &&
        typeof s.color === 'string' &&
        /^(?:[0-9a-f]{6})?$/i.test(s.color),
    )
  );
}
