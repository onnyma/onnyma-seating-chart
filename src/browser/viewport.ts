import { by, text } from './dom';
export function bindViewport(
  columns: () => number,
  rows: () => number,
  gaps: () => Set<number>,
  settings: (on: boolean) => void,
) {
  const compact = matchMedia('(max-width:950px)');
  const mapView = by('mapViewport');
  let zoomStep = 0;
  function sizeMap() {
    const plan = by('plan');
    if (!compact.matches) {
      if (!by('shade').hidden) settings(false);
      return;
    }
    const w = mapView.clientWidth,
      h = mapView.clientHeight;
    if (!w || !h) return;
    const short = matchMedia('(max-height:550px)').matches;
    const factor = [0, 1, 1.35, 1.8][zoomStep];
    const units = columns() + gaps().size * 0.42;
    const target = factor ? Math.max(w * (1 + zoomStep * 0.18), units * 72 * factor + 36) : w;
    const tall = factor ? Math.max(h, rows() * 68 * factor + (short ? 90 : 144)) : h;
    plan.style.setProperty('--plan-width', Math.round(target) + 'px');
    plan.style.setProperty('--plan-height', Math.round(tall) + 'px');
    plan.style.setProperty('--map-max', Math.ceil(rows() * (factor ? 72 * factor : 74)) + 'px');
    by('zoomOut').disabled = zoomStep === 0;
    by('zoomIn').disabled = zoomStep === 3;
    text('fitMap', zoomStep ? '전체 보기' : '화면 맞춤');
  }
  function zoomMap(step: number) {
    const x = (mapView.scrollLeft + mapView.clientWidth / 2) / mapView.scrollWidth;
    const y = (mapView.scrollTop + mapView.clientHeight / 2) / mapView.scrollHeight;
    zoomStep = Math.max(0, Math.min(3, step));
    sizeMap();
    mapView.scrollLeft = zoomStep ? x * mapView.scrollWidth - mapView.clientWidth / 2 : 0;
    mapView.scrollTop = zoomStep ? y * mapView.scrollHeight - mapView.clientHeight / 2 : 0;
  }
  by('zoomIn').onclick = () => zoomMap(zoomStep + 1);
  by('zoomOut').onclick = () => zoomMap(zoomStep - 1);
  by('fitMap').onclick = () => zoomMap(0);
  return { mapView, compact, sizeMap };
}
