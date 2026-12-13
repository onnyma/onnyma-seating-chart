import { by } from './dom';
import { valid, type Snapshot } from '../domain/model';
const recordKey = 'seatmap.general.records.v1';
export function defaultTitle() {
  return (
    new Date().toLocaleString('ko-KR', {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' 배치'
  );
}
export function notifyRecord(text: string) {
  by('recordNote').textContent = text;
}
export function bindRecords(
  snapshot: () => Snapshot,
  restore: (d: Snapshot) => void,
  editMode: (on: boolean) => void,
) {
  by('saveFile').onclick = () => exportRecord(snapshot());
  by('loadFile').onclick = () => by('importRecord').click();
  function readRecords(): Snapshot[] {
    try {
      return JSON.parse(localStorage.getItem(recordKey) || '[]').filter(valid);
    } catch {
      return [];
    }
  }
  function writeRecords(list: Snapshot[]) {
    try {
      localStorage.setItem(recordKey, JSON.stringify(list));
      renderRecords();
      return true;
    } catch {
      notifyRecord('브라우저에 저장할 수 없어요. 현재 배치를 파일로 저장해 주세요.');
      return false;
    }
  }
  function exportRecord(d: Snapshot) {
    if (!valid(d)) return notifyRecord('학생 수와 행·열 입력을 확인해 주세요.');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' }));
    a.download = d.title.replace(/[^가-힣a-zA-Z0-9 _-]/g, '_') + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  function askRecord(text: string, action: () => void) {
    by('confirmText').textContent = text;
    by('acceptRecord').onclick = () => {
      by('recordConfirm').close();
      action();
    };
    by('recordConfirm').showModal();
  }
  function loadRecord(d: Snapshot) {
    askRecord('‘' + d.title + '’ 배치를 열까요? 저장하지 않은 현재 배치는 사라집니다.', () =>
      restore(d),
    );
  }
  function renderRecords() {
    const list = readRecords(),
      root = by('recordList');
    root.replaceChildren();
    if (!list.length) root.textContent = '저장된 기록이 없습니다.';
    for (const d of list) {
      const row = document.createElement('div'),
        info = document.createElement('div'),
        title = document.createElement('b'),
        meta = document.createElement('small');
      title.textContent = d.title;
      meta.textContent =
        new Date(d.date).toLocaleString('ko-KR') +
        ' · ' +
        d.settings.colCount +
        '열 × ' +
        d.settings.rowCount +
        '행 · ' +
        d.seats.filter((s) => s.state === 1 && s.id).length +
        '명';
      info.append(title, meta);
      row.append(info);
      for (const [text, fn] of [
        ['열기', () => loadRecord(d)],
        ['파일 저장', () => exportRecord(d)],
        [
          '삭제',
          () =>
            askRecord('‘' + d.title + '’ 기록을 삭제할까요?', () => {
              if (writeRecords(readRecords().filter((item) => item.date !== d.date)))
                notifyRecord('기록을 삭제했어요.');
            }),
        ],
      ] as const) {
        const b = document.createElement('button');
        b.textContent = text;
        b.onclick = fn;
        row.append(b);
      }
      root.append(row);
    }
  }
  by('openRecords').onclick = () => {
    editMode(false);
    by('recordTitle').value = '';
    by('recordTitle').placeholder = defaultTitle();
    notifyRecord('');
    renderRecords();
    by('records').showModal();
  };
  by('saveRecord').onclick = () => {
    const d = snapshot();
    if (!valid(d)) return notifyRecord('학생 수와 행·열 입력을 확인해 주세요.');
    if (writeRecords([d, ...readRecords()])) {
      notifyRecord('‘' + d.title + '’ 기록을 저장했어요.');
      by('recordTitle').value = '';
    }
  };
  by('importRecord').onchange = async (e) => {
    const file = by('importRecord').files?.[0];
    if (!file) return;
    by('importRecord').value = '';
    try {
      if (file.size > 5000000) throw Error();
      const d = JSON.parse(await file.text());
      if (!valid(d)) throw Error();
      loadRecord(d);
    } catch {
      notifyRecord('이 앱에서 저장한 JSON 파일을 선택해 주세요.');
    }
  };
}
