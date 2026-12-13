import type { Seat } from '../domain/model';
import { pad } from './dom';
interface Sheet {
  getCell(y: number, x: number): Record<string, unknown>;
  getRow(i: number): { height: number };
  getColumn(i: number): { width: number };
  mergeCells(a: number, b: number, c: number, d: number): void;
}
declare global {
  interface Window {
    ExcelJS?: {
      Workbook: new () => {
        addWorksheet(title: string, settings: object): Sheet;
        xlsx: { writeBuffer(): Promise<ArrayBuffer> };
      };
    };
  }
}
function label(s: Seat, people: Record<number, string>) {
  if (s.state !== 1) return ['×', '', '□', ''][s.state];
  return s.id ? [pad(s.id), people[s.id]].filter(Boolean).join(' ') : '';
}
export async function downloadExcel(
  seats: Seat[],
  people: Record<number, string>,
  g: Set<number>,
  n: number,
  r: number,
  t: boolean,
) {
  const ExcelJS = window.ExcelJS;
  if (!ExcelJS) throw Error('ExcelJS unavailable');
  const book = new ExcelJS.Workbook(),
    sheet = book.addWorksheet('자리표', {
      pageSetup: {
        orientation: 'landscape',
        paperSize: 9,
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 1,
      },
    });
  if (!n || !r) return alert('행과 열을 확인해 주세요.');
  let last = n + g.size,
    board = t ? r + 1 : 1;
  const widths: number[] = [];
  for (let j = 1; j <= n; j++) {
    widths.push(23);
    if (g.has(j)) widths.push(5);
  }
  const third = widths.reduce((sum, w) => sum + w, 0) / 3;
  function boundary(target: number, min: number, max: number) {
    let total = 0,
      best = min,
      error = Infinity;
    for (let i = 1; i <= max; i++) {
      total += widths[i - 1];
      if (i >= min && Math.abs(total - target) < error) {
        best = i;
        error = Math.abs(total - target);
      }
    }
    return best;
  }
  const left = last >= 3 ? boundary(third, 1, last - 2) : 0;
  const right = last >= 3 ? boundary(2 * third, left + 1, last - 1) : last;
  function put(y: number, x: number, value: string, bg: string, fg: string, size: number) {
    let c = sheet.getCell(y, x);
    c.value = value;
    c.font = { name: 'Pretendard', bold: true, size, color: { argb: 'FF' + fg } };
    c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + bg } };
    let edge = { style: 'thin', color: { argb: 'FFB4B4B4' } };
    c.border = { top: edge, bottom: edge, left: edge, right: edge };
  }

  sheet.getRow(board).height = 32;
  if (left + 1 < right) sheet.mergeCells(board, left + 1, board, right);
  put(board, left + 1, '선생님', '016837', 'FFFFFF', 12);
  for (let i = 0; i < r; i++) {
    let y = i + (t ? 1 : 2),
      x = 1;
    sheet.getRow(y).height = 62;
    for (let j = 1; j <= n; j++) {
      let s = seats[i * n + j - 1],
        v = label(s, people);
      sheet.getColumn(x).width = 23;
      if (v === '□') {
        let c = sheet.getCell(y, x++);
        c.value = v;
        c.font = { name: 'Pretendard', size: 28, bold: true, color: { argb: 'FF797979' } };
        c.alignment = { horizontal: 'center', vertical: 'middle' };
      } else if (s.state === 3) x++;
      else if (s.team && s.state === 1) put(y, x++, s.team + '\n' + v, s.color, '1E1E1E', 12);
      else put(y, x++, v.replace('  |  ', '\n'), v === '×' ? 'EFEFEF' : 'FFFAE6', '016837', 12);
      if (g.has(j)) sheet.getColumn(x++).width = 5;
    }
  }
  let a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([await book.xlsx.writeBuffer()], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  );
  a.download = '자리배치도.xlsx';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
