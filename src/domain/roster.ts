import type { Team } from './model.ts';
export function parseNames(raw: string): Record<number, string> {
  const map: Record<number, string> = {};
  raw.split(/\r?\n/).forEach((line, i) => {
    let m = line.trim().match(/^(\d+)[번.,\s]+(.*)$/);
    if (/^\d+[번.,]?\s*$/.test(line.trim())) return;
    if (line.trim()) map[m ? +m[1] : i + 1] = m ? m[2].trim() : line.trim();
  });
  return map;
}

// 팀 구성과 배치 조건 검사
export const palette = [
  'FFDC79',
  'AACBB7',
  'E3E3E3',
  'F3B619',
  'DDEBDB',
  'B4B4B4',
  'FFF0BD',
  '82B39C',
  'FAFAFA',
  'FDCB3C',
  'D7D7D7',
];
export function parseGroups(raw: string, excluded: Set<number>, total: number): Team[] {
  const seen = new Map<number, string>(),
    titles = new Set();
  const groups = raw
    .trim()
    .split(/\n/)
    .filter((s) => s.trim())
    .map((line, k) => {
      const parts = line.split(/[:：]/),
        title = parts.length === 1 ? k + 1 + '팀' : parts.shift()!.trim();
      if (!title || titles.has(title) || parts.length !== 1)
        throw Error(k + 1 + '번째 팀의 이름과 구분 기호를 확인하세요.');
      titles.add(title);
      const ids = parts[0]
        .trim()
        .split(/[,\s]+/)
        .map(Number);
      for (const id of ids) {
        if (!Number.isInteger(id) || id < 1 || id > total)
          throw Error(
            title +
              '에 잘못된 번호가 있어요. 총 학생 수가 ' +
              total +
              '명이므로 1~' +
              total +
              ' 사이의 번호만 입력하세요. 이름은 이름 명단에 적어주세요.',
          );
        if (seen.has(id))
          throw Error(
            id +
              '번이 ' +
              (seen.get(id) === title
                ? title + ' 안에 두 번'
                : seen.get(id) + '과 ' + title + '에 중복') +
              ' 입력됐어요. 한 번만 남겨주세요.',
          );
        seen.set(id, title);
      }
      const members = ids.filter((i) => !excluded.has(i));
      return { title, members, color: palette[k % palette.length] };
    });
  return groups.filter((g) => g.members.length);
}
