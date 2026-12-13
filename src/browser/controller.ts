import { blank, resetRoom, defaultSeats, originalEmptyDraft } from '../domain/room';
import { readNumbers, orderLabels, syncOptions, updateCapacity, updateTeamStatus } from './options';
import { bindViewport } from './viewport';
import { orderedPlan } from '../domain/ordered';
import { by, field, text, pad, tag } from './dom';
import { bindRecords, defaultTitle, notifyRecord } from './records';
import { drawMap } from './map';
import { downloadExcel } from './excel';
import { valid, fields, type Seat, type Snapshot, type Plan, type Edit } from '../domain/model';
import { parseNames, parseGroups, palette } from '../domain/roster';
import { planSeats, shuffle } from '../domain/planner';
const draftKey = 'seatmap.general.studio.draft';

export function mount() {
  const events = new AbortController();
  const { signal } = events;
  const box = by('seatContainer'),
    roster = by('names'),
    walk = by('aisle');
  const defaults = Object.fromEntries(fields.map((k) => [k, field(k).value]));
  let seats: Seat[] = [],
    swapping = false,
    picked: number | null = null,
    busy = false;
  const moves: Edit[] = [],
    redos: Edit[] = [];
  let teacherView = false;
  const isTeacher = () => teacherView;
  const columns = () => Number(by('colCount').value) || 10;
  const rows = () => Number(by('rowCount').value) || 4;
  function readLocal(key: string): unknown {
    try {
      return JSON.parse(localStorage.getItem(key) || 'null');
    } catch {
      return null;
    }
  }
  function snapshot(): Snapshot {
    return {
      version: 1,
      title: by('recordTitle').value.trim() || defaultTitle(),
      date: new Date().toISOString(),
      settings: Object.fromEntries(fields.map((k) => [k, field(k).value])),
      showNames: by('showNames').checked,
      ordered: orderMode === 'number',
      orderMode,
      directions: { ...directions },
      team: by('pairing').checked,
      teacher: isTeacher(),
      seats: seats.map((s) => ({ ...s })),
    };
  }
  function saveData() {
    const current = snapshot();
    if (!valid(current)) return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(current));
      text('saveWarning', '');
    } catch {
      text('saveWarning', '자동 저장에 실패했어요. 파일로 저장해 주세요.');
    }
  }
  function restore(d: Snapshot) {
    if (!valid(d)) return notifyRecord('기록을 확인해 주세요.');
    fields.forEach((k) => (field(k).value = d.settings[k]));
    by('showNames').checked = d.showNames !== false;
    for (const mode of ['number', 'name'])
      directions[mode] = d.directions?.[mode] === 'desc' ? 'desc' : 'asc';
    orderMode = ['random', 'name', 'number'].includes(d.orderMode ?? '')
      ? d.orderMode!
      : d.ordered === true
        ? 'number'
        : 'random';
    by('pairing').checked = d.team;
    teacherView = d.teacher;
    const colors = new Map();
    seats = d.seats.map(({ state, id, team, color }) => {
      if (team && !colors.has(team))
        colors.set(team, palette.includes(color) ? color : palette[colors.size % palette.length]);
      return { state, id, team, color: colors.get(team) || '' };
    });
    by('records').close();
    editMode(false, true);
    syncOptions(orderMode, directions);
    saveData();
  }
  function applyReset() {
    const scope = document.querySelector<HTMLInputElement>('input[name=scope]:checked')!.value;
    if (scope === 'all') return resetLayout();
    if (scope === 'results') seats = seats.map((s) => blank(s.state));
    else {
      const next = resetRoom(seats, columns(), teacherView);
      if (!next)
        return text('resetError', '기본 교실은 40석이에요. 배정 결과를 먼저 초기화해 주세요.');
      seats = next;
      for (const k of ['colCount', 'rowCount', 'aisle']) field(k).value = defaults[k];
    }
    editMode(false, true);
    syncOptions(orderMode, directions);
    saveData();
    by('resetDialog').close();
  }
  function resetLayout() {
    restore({
      version: 1,
      date: new Date().toISOString(),
      title: '기본 배치',
      settings: defaults,
      showNames: false,
      teacher: false,
      team: false,
      seats: defaultSeats().map(blank),
    });
    by('resetDialog').close();
  }
  function gaps() {
    const n = columns();
    return new Set(
      readNumbers(walk.value)
        .filter((x) => x > 0 && x < n)
        .map((x) => (isTeacher() ? n - x : x)),
    );
  }

  const names = () => parseNames(by('showNames').checked ? roster.value : '');
  let orderMode = 'random';
  const directions: Record<string, string> = { number: 'asc', name: 'asc' };
  for (const dir of ['asc', 'desc']) {
    by(dir).onclick = () => {
      if (orderMode === 'random') return;
      directions[orderMode] = dir;
      syncOptions(orderMode, directions);
      saveData();
    };
  }
  for (const key of Object.keys(orderLabels)) {
    by(key + 'Order').onclick = () => {
      orderMode = key;
      syncOptions(orderMode, directions);
      saveData();
    };
  }
  function explainIssue(message: string) {
    by('issueTitle').textContent =
      orderMode === 'random' && by('pairing').checked
        ? '팀 배치를 진행하지 못했어요'
        : '자리 배치를 진행하지 못했어요';
    by('issueText').textContent =
      message + (box.querySelector('.confirmed') ? '\n\n기존 배치는 그대로 유지됩니다.' : '');
    by('issueDialog').showModal();
  }
  function render() {
    roster.hidden = by('rosterSize').hidden = !by('showNames').checked;
    const people = names();
    drawMap(seats, picked, columns(), rows(), gaps(), people, teacherView);
    by('studentView').setAttribute('aria-pressed', String(!teacherView));
    by('teacherView').setAttribute('aria-pressed', String(teacherView));
    text('rosterSize', '총 ' + Object.keys(people).length + '명');
    const open = seats.filter((s) => s.state === 1);
    text('count', open.filter((s) => s.id).length + '명 배정 / ' + open.length + '석');
    text('mobileCount', by('count').textContent);
    sizeMap();
    by('editHistory').hidden = !swapping;
    by('undoSwap').disabled = !moves.length;
    updateCapacity(open.length);
    by('editSeats').setAttribute('aria-pressed', String(!swapping));
    by('swap').setAttribute('aria-pressed', String(swapping));
    by('redoSwap').disabled = !redos.length;
  }
  let noticeTimer: ReturnType<typeof setTimeout>;
  function swapNotice(message: string, detail = '') {
    clearTimeout(noticeTimer);
    by('toast').hidden = !message;
    const notice = by('swapNotice');
    notice.textContent = message;
    if (!message) return;
    if (detail) {
      const note = document.createElement('small');
      note.textContent = detail;
      notice.append(note);
    }
    noticeTimer = setTimeout(() => swapNotice(''), 4000);
  }
  by('dismissToast').onclick = () => swapNotice('');
  function editMode(on: boolean, clear = false) {
    swapNotice(
      on ? '교환할 두 좌석을 차례로 선택하세요.' : '',
      '수동 교환에는 배치 조건이 적용되지 않아요.',
    );
    swapping = on;
    picked = null;
    if (clear) moves.length = redos.length = 0;
    render();
  }
  // 같은 동작을 두 번 적용하면 이전 상태로 돌아간다.
  function applyEdit(edit: Edit) {
    swapNotice('');
    const { a, b } = edit;
    if (b === undefined) {
      [seats[a].state, edit.state] = [edit.state, seats[a].state];
    } else {
      [seats[a], seats[b]] = [seats[b], seats[a]];
    }
    picked = null;
    render();
    saveData();
  }
  function commitEdit(edit: Edit) {
    redos.length = 0;
    moves.push(edit);
    applyEdit(edit);
  }
  function replay(from: Edit[], to: Edit[]) {
    if (!from.length) return;
    const edit = from.pop()!;
    to.push(edit);
    applyEdit(edit);
  }
  function selectSeat(i: number) {
    const seat = seats[i];
    if (!swapping) {
      commitEdit({ a: i, state: [2, 0, 3, 1][seat.state] });
    } else if (seat.state !== 1) swapNotice('제외된 자리, 기둥, 빈 공간은 선택할 수 없어요.');
    else if (picked === null || picked === i) {
      picked = picked === i ? null : i;
      swapNotice(
        picked === null ? '선택을 취소했어요.' : '두 번째 좌석을 선택하세요.',
        picked === null ? '' : '같은 자리를 다시 누르면 취소돼요.',
      );
      render();
    } else {
      commitEdit({ a: picked, b: i });
    }
  }
  function resizeGrid() {
    if (
      !by('colCount').checkValidity() ||
      !by('rowCount').checkValidity() ||
      !by('colCount').value ||
      !by('rowCount').value ||
      rows() * columns() > 10000
    ) {
      by('colCount').value = by('colCount').dataset.last ?? '';
      by('rowCount').value = by('rowCount').dataset.last ?? '';
      explainIssue('행과 열을 양의 정수로 입력하세요. 전체 자리는 10,000개까지 지원합니다.');
      return;
    }
    seats = Array.from({ length: rows() * columns() }, () => blank(1));
    editMode(false, true);
    saveData();
  }
  function settings(on: boolean) {
    by('controlPanel').classList.toggle('active', on);
    const wasOpen = !by('shade').hidden;
    by('shade').hidden = !on;
    by('phoneSettings').setAttribute('aria-expanded', String(on));
    document.querySelector('main')!.inert = on;
    document.querySelector('header')!.inert = on;
    if (on) by('close').focus();
    else if (wasOpen && compact.matches) by('phoneSettings').focus();
  }
  async function generateSeats(approved = false) {
    if (busy) return;
    if (!approved && seats.some((s) => s.id)) {
      text(
        'shuffleTitle',
        orderMode === 'random'
          ? '랜덤으로 다시 배치할까요?'
          : orderLabels[orderMode] +
              ' · ' +
              (directions[orderMode] === 'desc' ? '내림차순' : '오름차순') +
              '으로 다시 배치할까요?',
      );
      by('shuffleDialog').showModal();
      return;
    }
    const count = Number(by('studentCount').value);
    if (!Number.isInteger(count) || count < 1 || count > 10000)
      return explainIssue('학생 수를 확인해 주세요.');
    const excluded = new Set(readNumbers(by('excludeStudents').value));
    const numbers = Array.from({ length: count }, (_, i) => i + 1).filter((i) => !excluded.has(i));
    const capacity = seats.filter((s) => s.state === 1).length;
    if (!numbers.length) return explainIssue('배정 대상이 없습니다.');
    if (numbers.length > capacity)
      return explainIssue(
        '배정 대상 ' +
          numbers.length +
          '명, 가능한 좌석 ' +
          capacity +
          '개입니다. ' +
          (numbers.length - capacity) +
          '석이 더 필요해요.',
      );
    let plan: Plan;
    try {
      if (orderMode !== 'random') {
        plan = orderedPlan(
          seats,
          numbers,
          orderMode === 'name' ? 'name' : 'number',
          directions[orderMode],
          names(),
          teacherView,
        );
      } else {
        const groups = by('pairing').checked
          ? parseGroups(by('teams').value, excluded, count)
          : null;
        plan = planSeats(numbers, groups, columns(), {
          seats,
          aisles: gaps(),
          teacher: teacherView,
          form: by('shape').value,
          rule: by('rule').value,
        });
      }
    } catch (e) {
      explainIssue(e instanceof Error ? e.message : String(e));
      return;
    }
    settings(false);
    busy = true;
    const surfaces = [by('workspace'), document.querySelector('header')!];
    surfaces.forEach((el) => (el.inert = true));
    try {
      if (
        orderMode === 'random' &&
        plan.size <= 200 &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        for (let step = 0; step < 6; step++) {
          const spinning = shuffle([...numbers]);
          for (const i of plan.keys())
            box.children[i].replaceChildren(tag('number', pad(spinning.pop()!)));
          await new Promise((resolve) => setTimeout(resolve, 45 + step * 12));
        }
      }
      seats = seats.map(({ state }, i) => {
        const entry = plan.get(i);
        return entry
          ? { state, id: entry.id, team: entry.team?.title || '', color: entry.team?.color || '' }
          : blank(state);
      });
      editMode(false, true);
      saveData();
    } finally {
      surfaces.forEach((el) => (el.inert = false));
      busy = false;
    }
  }

  // 화면 이벤트와 시작 상태
  by('reset').onclick = () => {
    document.querySelector<HTMLInputElement>('input[value=results]')!.checked = true;
    text('resetError', '');
    by('resetDialog').showModal();
  };
  by('resetDialog').onchange = () => text('resetError', '');
  by('applyReset').onclick = applyReset;
  const menuButton = by('exportBtn'),
    exportList = by('exportList');
  function setExport(open: boolean) {
    exportList.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
  }
  menuButton.onclick = () => setExport(exportList.hidden);
  document.addEventListener(
    'click',
    (e) => {
      if (!menuButton.contains(e.target as Node)) setExport(false);
    },
    { signal },
  );
  document.addEventListener(
    'focusin',
    (e) => {
      if (!exportList.contains(e.target as Node) && e.target !== menuButton) setExport(false);
    },
    { signal },
  );
  by('editSeats').onclick = () => editMode(false);
  by('settings').onclick = () => settings(true);
  by('close').onclick = by('shade').onclick = () => settings(false);

  by('swap').onclick = () => editMode(true);
  by('undoSwap').onclick = () => replay(moves, redos);
  by('redoSwap').onclick = () => replay(redos, moves);
  by('btnGenerate').onclick = () => generateSeats();
  by('excel').onclick = async () => {
    const btn = by('excel');
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      if (!window.ExcelJS) {
        swapNotice('엑셀 내보내기를 준비하고 있어요.');
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = './excel-v1.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.append(script);
        });
      }
      await downloadExcel(seats, names(), gaps(), columns(), rows(), teacherView);
      swapNotice('');
    } catch {
      swapNotice('엑셀 파일을 만들지 못했어요. 연결을 확인한 뒤 다시 시도해 주세요.');
    } finally {
      btn.disabled = false;
    }
  };
  by('pdf').onclick = () => {
    setExport(false);
    settings(false);
    window.print();
  };
  by('studentView').onclick = () => setView(false);
  by('teacherView').onclick = () => setView(true);
  function setView(next: boolean) {
    if (teacherView === next) return;
    teacherView = next;
    seats.reverse();
    editMode(false, true);
    saveData();
  }
  box.onclick = (e) => {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    const i = Number(b.dataset.index);
    selectSeat(i);
    if (!e.detail) (box.children[i] as HTMLElement).focus();
  };
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape' && !exportList.hidden) {
        setExport(false);
        menuButton.focus();
        return;
      }
      if (e.key === 'Escape' && !document.querySelector('dialog[open]') && !busy) {
        settings(false);
        editMode(false);
      }
    },
    { signal },
  );
  for (const key of ['rowCount', 'colCount']) {
    const el = field(key);
    el.onfocus = () => (el.dataset.last = el.value);
    el.onchange = resizeGrid;
  }
  for (const key of [
    'names',
    'aisle',
    'teams',
    'studentCount',
    'shape',
    'rule',
    'excludeStudents',
    'pairing',
    'showNames',
  ]) {
    by(key).oninput = () => {
      if (key === 'pairing' || key === 'showNames') syncOptions(orderMode, directions);
      else if (['teams', 'studentCount', 'excludeStudents'].includes(key)) updateTeamStatus();
      if (key === 'aisle' || key === 'showNames' || key === 'names') render();
      else if (key === 'studentCount' || key === 'excludeStudents')
        updateCapacity(seats.filter((s) => s.state === 1).length);
      saveData();
    };
  }
  const { mapView, compact, sizeMap } = bindViewport(columns, rows, gaps, settings);
  by('quickGenerate').onclick = () => generateSeats();
  by('phoneSettings').onclick = () => settings(true);
  window.addEventListener('resize', sizeMap, { signal });

  bindRecords(snapshot, restore, editMode);
  by('confirmShuffle').onclick = () => {
    by('shuffleDialog').close();
    void generateSeats(true);
  };
  document
    .querySelectorAll<HTMLElement>('[data-dismiss]')
    .forEach((button) => (button.onclick = () => button.closest('dialog')?.close()));
  const panel = by('controlPanel').querySelector<HTMLElement>('.scroll')!;
  function alignReset() {
    by('controlPanel').style.setProperty(
      '--scroll-width',
      panel.offsetWidth - panel.clientWidth + 'px',
    );
  }
  alignReset();
  const observer = new ResizeObserver(() => {
    alignReset();
    sizeMap();
  });
  observer.observe(panel);
  observer.observe(mapView);
  const initial = readLocal(draftKey);
  if (valid(initial) && !originalEmptyDraft(initial, defaults)) restore(initial);
  else resetLayout();

  if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator)
    navigator.serviceWorker
      .register('/sw.js')
      .catch(() => text('saveWarning', '오프라인 준비에 실패했습니다.'));
  return () => {
    events.abort();
    observer.disconnect();
    clearTimeout(noticeTimer);
  };
}
