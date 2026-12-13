import type { Seat, Team, Plan } from './model.ts';
interface Options {
  seats: Seat[];
  aisles: Set<number>;
  rule: string;
  form: string;
  teacher: boolean;
  test?: boolean;
}
export function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [items[i], items[k]] = [items[k], items[i]];
  }
  return items;
}
export function planSeats(
  numbers: number[],
  groups: Team[] | null,
  n: number,
  opts: Options,
): Plan {
  const { seats, aisles, rule, form } = opts;
  const available = seats.flatMap((s, i) => (s.state === 1 ? [i] : []));
  const row = (i: number) => Math.floor(i / n),
    col = (i: number) => i % n;
  function neighbor(a: number, b: number, mode: string) {
    if (mode === 'off') return false;
    const dx = Math.abs(col(a) - col(b)),
      dy = Math.abs(row(a) - row(b));
    if (dx > 1 || dy > 1 || (dx && aisles.has(Math.max(col(a), col(b))))) return false;
    return mode === 'side' ? dy === 0 : mode === 'cross' ? dx + dy === 1 : true;
  }
  const result: Plan = new Map(),
    locations = new Map<number, number>(),
    deadline = performance.now() + (opts.test ? 240 : 1800);
  function checkTime() {
    if (performance.now() > deadline)
      throw Error(
        '배치 조합이 많아 1.8초 안에 탐색을 마치지 못했어요. 배치 가능 여부는 아직 확인되지 않았습니다. 다시 시도하거나 통로와 연속 번호 조건을 조정하세요.',
      );
  }
  function fits(id: number, p: number) {
    return [id - 1, id + 1].every(
      (k) => !locations.has(k) || !neighbor(p, locations.get(k)!, rule),
    );
  }
  function put(id: number, p: number, team: Team | null) {
    result.set(p, { id, team });
    locations.set(id, p);
  }
  function undo(id: number, p: number) {
    result.delete(p);
    locations.delete(id);
  }
  if (!groups?.length) {
    const places = shuffle(available);
    if (rule === 'off') {
      numbers.forEach((id, i) => result.set(places[i], { id, team: null }));
      return result;
    }
    function assign(k: number): boolean {
      if (k === numbers.length) return true;
      checkTime();
      const start = Math.floor(Math.random() * places.length);
      for (let i = 0; i < places.length; i++) {
        const p = places[(start + i) % places.length],
          id = numbers[k];
        if (result.has(p) || !fits(id, p)) continue;
        put(id, p, null);
        if (assign(k + 1)) return true;
        undo(id, p);
      }
      return false;
    }
    if (!assign(0))
      throw Error('연속 번호를 피할 수 없어요. 인접 범위를 줄이거나 좌석을 늘려주세요.');
    return result;
  }
  function fail(reason: string): never {
    if (opts.test) throw Error(reason);
    const alternatives: [Partial<Options>, string][] = [];
    if (form !== 'auto') alternatives.push([{ form: 'auto' }, '팀 좌석 형태를 ‘자동’으로 변경']);
    if (rule !== 'off')
      alternatives.push([{ rule: 'off' }, '연속 번호 분리를 ‘사용 안 함’으로 변경']);
    if (aisles.size > 1 && !opts.teacher)
      for (const gap of aisles) {
        const rest = new Set(aisles);
        rest.delete(gap);
        alternatives.push([
          { aisles: rest },
          gap + '열 뒤에 실제 통로가 없다면 해당 통로 번호만 삭제',
        ]);
      }
    if (aisles.size)
      alternatives.push([{ aisles: new Set() }, '실제 통로가 없다면 통로 번호를 모두 삭제']);
    for (const [options, text] of alternatives) {
      try {
        planSeats(numbers, groups, n, { ...opts, test: true, ...options });
      } catch {
        continue;
      }
      throw Error(reason + '\n\n다음 설정으로 배치가 가능한 것을 확인했어요.\n' + text);
    }
    throw Error(reason + '\n\n팀별 인원, 통로와 기둥 위치, 좌석 형태를 함께 확인하세요.');
  }
  const unseen = new Set(available),
    zones = [];
  while (unseen.size) {
    const stack = [unseen.values().next().value!],
      zone = [];
    unseen.delete(stack[0]);
    while (stack.length) {
      const p = stack.pop()!;
      zone.push(p);
      for (const q of [p - 1, p + 1, p - n, p + n])
        if (unseen.has(q) && neighbor(p, q, 'cross')) {
          unseen.delete(q);
          stack.push(q);
        }
    }
    zones.push(zone);
  }
  const sizes = zones.map((z) => z.length).join(' / ') + '석';
  const assigned = new Map<number, Team>();
  for (const g of groups) for (const id of g.members) assigned.set(id, g);
  const solo = numbers.filter((id) => !assigned.has(id));
  const order = shuffle([...groups]).sort((a, b) => b.members.length - a.members.length);
  const summary = order.map((g) => g.members.length + '명').join(' · ');
  const openSet = new Set(available);
  const links = new Map(
    available.map((p) => [
      p,
      [p - 1, p + 1, p - n, p + n].filter((q) => openSet.has(q) && neighbor(p, q, 'cross')),
    ]),
  );
  function parts(free: number[]) {
    const unseen = new Set(free),
      out = [];
    while (unseen.size) {
      const cells = [unseen.values().next().value!];
      unseen.delete(cells[0]);
      for (const p of cells) for (const q of links.get(p)!) if (unseen.delete(q)) cells.push(q);
      out.push(cells);
    }
    return out;
  }
  // Check whether every remaining team can fit in one connected region.
  const cache = new Map<string, boolean>();
  function canFit(k: number, counts: number[]): boolean {
    if (k === order.length) return true;
    checkTime();
    counts.sort((a, b) => b - a);
    const key = k + ':' + counts.join(',');
    if (cache.has(key)) return cache.get(key)!;
    const need = order[k].members.length;
    for (let i = 0; i < counts.length && counts[i] >= need; i++) {
      if (i && counts[i] === counts[i - 1]) continue;
      const next = counts.slice();
      next[i] -= need;
      if (canFit(k + 1, next)) {
        cache.set(key, true);
        return true;
      }
    }
    cache.set(key, false);
    return false;
  }
  if (
    !canFit(
      0,
      zones.map((z) => z.length),
    )
  )
    fail(
      '통로와 제외된 자리를 기준으로 이어진 좌석은 ' +
        sizes +
        '입니다. 팀별 인원(' +
        summary +
        ')을 각 구역에 나눠 넣을 수 없어요. 개인 배정 ' +
        solo.length +
        '명은 남는 자리에 앉습니다.',
    );
  if (form === 'square' && order[0].members.length > 4)
    fail(
      order[0].title + '은 ' + order[0].members.length + '명이라 2×2 네 자리에 들어갈 수 없어요.',
    );
  // Generate connected shapes lazily so large teams do not require a precomputed list.
  function* candidates(region: number[], size: number): Generator<number[]> {
    if (region.length < size) return;
    if (region.length === size && form === 'auto') {
      yield region;
      return;
    }
    const allowed = new Set(region),
      seen = new Set();
    function* grow(cells: number[]): Generator<number[]> {
      checkTime();
      const key = cells.join(',');
      if (seen.has(key)) return;
      seen.add(key);
      const h = new Set(cells.map(row)).size,
        w = new Set(cells.map(col)).size;
      if ((form === 'line' && w > 1 && h > 1) || (form === 'square' && (w > 2 || h > 2))) return;
      if (cells.length === size) {
        yield cells;
        return;
      }
      const options = new Set<number>();
      for (const p of cells)
        for (const q of links.get(p)!) if (allowed.has(q) && !cells.includes(q)) options.add(q);
      const score = (q: number) => links.get(q)!.filter((p) => cells.includes(p)).length;
      for (const q of shuffle([...options]).sort((a, b) => score(b) - score(a)))
        yield* grow([...cells, q].sort((a, b) => a - b));
    }
    for (const p of shuffle(region.slice())) yield* grow([p]);
  }
  const feasible = new Map<string, boolean>();
  function compatible(g: Team, cells: number[]) {
    if (rule === 'off') return true;
    const ids = g.members.slice().sort((a, b) => a - b);
    const key =
      ids.map((id, k) => (k && id - ids[k - 1] === 1 ? 1 : 0)).join('') +
      '|' +
      cells.map((p) => p - cells[0]).join(',');
    if (!feasible.has(key)) {
      function arrange(left: number[], prev: number, k: number): boolean {
        checkTime();
        return (
          !left.length ||
          left.some(
            (p) =>
              (!k || ids[k] - ids[k - 1] !== 1 || !neighbor(prev, p, rule)) &&
              arrange(
                left.filter((q) => q !== p),
                p,
                k + 1,
              ),
          )
        );
      }
      feasible.set(key, arrange(cells, -1, 0));
    }
    return feasible.get(key);
  }
  for (const group of order) {
    let any = false,
      ok = false;
    outer: for (const zone of zones)
      for (const cells of candidates(zone, group.members.length)) {
        any = true;
        if (compatible(group, cells)) {
          ok = true;
          break outer;
        }
      }
    if (!any)
      fail(
        group.title +
          ' ' +
          group.members.length +
          '명이 선택한 형태로 함께 앉을 공간이 없어요. 구역별 좌석은 ' +
          sizes +
          '입니다.',
      );
    if (!ok)
      fail(
        group.title +
          '(' +
          group.members.join(', ') +
          ')이 함께 앉으면 연속 번호 분리 조건과 충돌해요.',
      );
  }
  const blocks = new Map<Team, number[]>();
  function fill(free: number[]) {
    const choices = new Map(numbers.map((id) => [id, blocks.get(assigned.get(id)!) || free]));
    const pending = shuffle(numbers.slice());
    function solve(): boolean {
      checkTime();
      if (locations.size === numbers.length) return true;
      let id, opts;
      for (const num of pending) {
        if (locations.has(num)) continue;
        const possible = choices.get(num)!.filter((p) => !result.has(p) && fits(num, p));
        if (!possible.length) return false;
        if (!opts || possible.length < opts.length) {
          id = num;
          opts = possible;
        }
      }
      if (id === undefined || !opts) return false;
      for (const p of shuffle(opts)) {
        put(id, p, assigned.get(id) || null);
        if (solve()) return true;
        undo(id, p);
      }
      return false;
    }
    return solve();
  }
  function pack(k: number, free: number[]): boolean {
    checkTime();
    if (k === order.length) return fill(free);
    const regions = parts(free);
    if (
      !canFit(
        k,
        regions.map((z) => z.length),
      )
    )
      return false;
    const group = order[k],
      size = group.members.length;
    for (const region of shuffle(regions)) {
      for (const cells of candidates(region, size)) {
        if (!compatible(group, cells)) continue;
        blocks.set(group, cells);
        if (
          pack(
            k + 1,
            free.filter((p) => !cells.includes(p)),
          )
        )
          return true;
        blocks.delete(group);
      }
    }
    return false;
  }
  if (!pack(0, available))
    fail(
      '현재 좌석 형태와 통로에서 ' +
        summary +
        ' 팀과 개인 ' +
        solo.length +
        '명을 함께 배치할 수 없어요. 구역별 좌석은 ' +
        sizes +
        '입니다.' +
        (rule === 'off' ? '' : ' 연속 번호 분리 조건은 개인과 팀 사이에도 적용됩니다.'),
    );
  return result;
}
