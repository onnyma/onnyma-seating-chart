type ElementFor<K> = K extends 'names' | 'teams'
  ? HTMLTextAreaElement
  : K extends 'shape' | 'rule'
    ? HTMLSelectElement
    : K extends 'records' | 'recordConfirm' | 'issueDialog' | 'shuffleDialog' | 'resetDialog'
      ? HTMLDialogElement
      : K extends
            | 'studentCount'
            | 'colCount'
            | 'rowCount'
            | 'recordTitle'
            | 'showNames'
            | 'pairing'
            | 'importRecord'
            | 'aisle'
            | 'excludeStudents'
        ? HTMLInputElement
        : K extends
              'excel' | 'zoomIn' | 'zoomOut' | 'fitMap' | 'undoSwap' | 'redoSwap' | 'btnGenerate'
          ? HTMLButtonElement
          : HTMLElement;
export function by<K extends string>(id: K): ElementFor<K> {
  const el = document.getElementById(id);
  if (!el) throw Error('Missing control: ' + id);
  return el as ElementFor<K>;
}
export const pad = (n: number) => String(n).padStart(2, '0');
export const text = (id: string, value: string) => {
  by(id).textContent = value;
};
export const field = (key: string) =>
  by(key) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
export function tag(cls: string, value: string) {
  const el = document.createElement('span');
  el.className = cls;
  el.textContent = value;
  return el;
}
