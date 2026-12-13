import { by, tag, pad } from './dom';
import type { Seat } from '../domain/model';
export function drawMap(
  seats: Seat[],
  picked: number | null,
  n: number,
  r: number,
  aisles: Set<number>,
  people: Record<number, string>,
  teacher: boolean,
) {
  const box = by('seatContainer'),
    isTeacher = () => teacher;
  const classes = ['disabled', 'empty', 'disabled pillar', 'disabled vacant'];
  const statusNames = ['제외', '빈 좌석', '기둥', '빈 공간'];
  const gx = Math.min(1.15, 18 / (n + aisles.size)),
    gy = Math.min(8, 65 / r);
  let unit = (100 - gx * (n + aisles.size - 1)) / (n + aisles.size * 0.42);
  const area = by('plan'),
    tracks = [],
    cols: HTMLSpanElement[] = [],
    rs = [];
  area.classList.toggle('teacher', isTeacher());
  for (let j = 1; j <= n; j++) {
    tracks.push('minmax(0,1fr)');
    const col = tag('', pad(isTeacher() ? n + 1 - j : j));
    col.style.gridColumn = String(tracks.length);
    cols.push(col);
    if (aisles.has(j)) tracks.push('minmax(0,.42fr)');
  }
  for (let j = 0; j < r; j++) rs.push(tag('', pad(isTeacher() ? r - j : j + 1)));
  by('colLabels').replaceChildren(...cols);
  by('rowLabels').replaceChildren(...rs);
  area.style.setProperty('--gx', gx + '%');
  area.style.setProperty('--gy', gy + 'px');
  area.style.setProperty('--cols', tracks.join(' '));
  area.style.setProperty('--rows', 'repeat(' + r + ',minmax(0,1fr))');
  area.style.setProperty(
    '--grid-height',
    'calc(' + (unit * r) / 1.85 + 'cqw + ' + gy * (r - 1) + 'px)',
  );
  const nodes = seats.map((s, i) => {
    const b = document.createElement('button');
    b.style.gridColumn = cols[i % n].style.gridColumn;
    b.style.gridRow = String(Math.floor(i / n) + 1);
    b.dataset.index = String(i);
    b.className = 'seat ' + classes[s.state];
    const position = isTeacher() ? seats.length - i - 1 : i;
    const name = people[s.id];
    if (s.state === 1 && s.id) {
      b.className = 'seat confirmed';
      if (s.team) {
        b.style.setProperty('--tint', '#' + s.color);
        b.dataset.team = s.team;
        b.append(tag('team', s.team));
      }
      b.append(tag('number', pad(s.id)));
      if (name) b.append(tag('name', name));
    }
    if (picked === i) b.classList.add('selected');
    b.title =
      Math.floor(position / n) +
      1 +
      '행 ' +
      ((position % n) + 1) +
      '열 · ' +
      (s.state === 1 && s.id
        ? [s.team, s.id + '번', name].filter(Boolean).join(' ')
        : statusNames[s.state]);
    b.setAttribute('aria-label', b.title);
    return b;
  });
  box.replaceChildren(...nodes);
}
