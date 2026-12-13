import { by, text } from './dom';
import { parseGroups } from '../domain/roster';
export const readNumbers = (s: string) =>
  s
    .split(/[,\s]+/)
    .map(Number)
    .filter(Number.isInteger);
export const orderLabels: Record<string, string> = {
  random: '랜덤',
  number: '번호순',
  name: '이름순',
};
export function syncOptions(orderMode: string, directions: Record<string, string>) {
  for (const key of Object.keys(orderLabels))
    by(key + 'Order').setAttribute('aria-pressed', String(key === orderMode));
  const sorted = orderMode !== 'random';
  for (const key of ['pairOption', 'ruleOption', 'ruleHelp']) by(key).hidden = sorted;
  by('orderHelp').hidden = by('sortBar').hidden = !sorted;
  for (const dir of ['asc', 'desc'])
    by(dir).setAttribute('aria-pressed', String(directions[orderMode] === dir));
  text('btnGenerate', orderLabels[orderMode] + ' 자리 배치');
  text('quickGenerate', by('btnGenerate').textContent);
  if (sorted) {
    by('teamFields').hidden = true;
    const nameMode = orderMode === 'name';
    const reverse = directions[orderMode] === 'desc';
    const desc = nameMode
      ? reverse
        ? '하 → 가'
        : '가 → 하'
      : reverse
        ? '큰 번호부터'
        : '작은 번호부터';
    text(
      'orderHelp',
      nameMode && !by('showNames').checked
        ? '참여 명단에서 이름 명단을 켜고 이름을 입력하세요.'
        : (nameMode ? desc + ' 순서로' : desc) +
            ' 앞줄 왼쪽에서 오른쪽으로 배치합니다.' +
            (nameMode ? ' 동명이인은 번호순으로, 이름이 없는 학생은 마지막에 배치합니다.' : ''),
    );
    return;
  }
  by('teamFields').hidden = !by('pairing').checked;
  updateTeamStatus();
}
export function updateTeamStatus() {
  if (!by('pairing').checked) return;
  const count = +by('studentCount').value,
    el = by('teamStatus');
  const excluded = new Set(readNumbers(by('excludeStudents').value));
  try {
    if (!Number.isInteger(count) || count < 1 || count > 10000)
      throw Error('총 학생 수를 확인해 주세요.');
    const numbers = Array.from({ length: count }, (_, i) => i + 1).filter((i) => !excluded.has(i));
    const groups = parseGroups(by('teams').value, excluded, count);
    const teamed = groups.reduce((n, g) => n + g.members.length, 0);
    el.textContent =
      groups.length +
      '팀 ' +
      teamed +
      '명 · 개별 배정 ' +
      (numbers.length - teamed) +
      '명 · 총 ' +
      numbers.length +
      '명';
    el.style.color = '';
  } catch (e) {
    el.textContent = e instanceof Error ? e.message : String(e);
    el.style.color = '#ad351f';
  }
}
export function updateCapacity(total: number) {
  const n = Number(by('studentCount').value),
    el = by('capacity');
  const excluded = new Set(readNumbers(by('excludeStudents').value).filter((i) => i > 0 && i <= n));
  const participants = n - excluded.size,
    delta = total - participants;
  const invalid = !Number.isInteger(n) || n < 1 || n > 10000;
  el.dataset.level = invalid || !participants || delta < 0 ? 'error' : delta ? 'extra' : 'ok';
  el.textContent = invalid
    ? '학생 수를 확인해 주세요.'
    : !participants
      ? '배정 대상이 없어요.'
      : '참여 ' +
        participants +
        '명 · 가능 ' +
        total +
        '석' +
        (delta > 0 ? ' · 잔여 ' + delta + '석' : delta < 0 ? ' · 부족 ' + -delta + '석' : '');
}
