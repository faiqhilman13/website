import type { Group } from 'three';

// Reuse the active renderer for the full-screen view, including reduced motion.
export function orbitView(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  resize: () => void,
  redraw: () => void,
) {
  const modal = root.querySelector<HTMLDialogElement>('.inspection')!;
  const stage = root.querySelector<HTMLElement>('.orbit')!;
  const zoom = modal.querySelector<HTMLInputElement>('input')!;
  const jet = root.querySelector<HTMLElement>('.jet')!;
  let yaw = 0.86,
    pitch = 0.34,
    drag: number | undefined,
    x = 0,
    y = 0;
  const aim = (dx: number, dy: number) => {
    yaw += dx;
    pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, pitch + dy));
    redraw();
  };
  function reset() {
    yaw = 0.86;
    pitch = 0.34;
    zoom.value = '100';
    drag = undefined;
    redraw();
  }
  const observer = new MutationObserver(() => {
    if (modal.open) {
      stage.append(canvas);
      reset();
      stage.focus({ preventScroll: true });
    } else if (canvas.parentElement === stage) jet.append(canvas);
    resize();
  });
  observer.observe(modal, { attributes: true, attributeFilter: ['open'] });
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  modal.querySelector('.reset-view')!.addEventListener('click', reset, { signal });
  zoom.addEventListener('input', redraw, { signal });
  stage.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      x = e.clientX;
      y = e.clientY;
      drag = e.pointerId;
      stage.setPointerCapture(drag);
    },
    { signal },
  );
  stage.addEventListener(
    'lostpointercapture',
    () => {
      drag = undefined;
    },
    { signal },
  );
  stage.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerId !== drag) return;
      const factor = 5 / Math.min(stage.clientWidth, stage.clientHeight);
      aim((e.clientX - x) * factor, (e.clientY - y) * factor);
      x = e.clientX;
      y = e.clientY;
    },
    { signal },
  );
  stage.addEventListener(
    'keydown',
    (e) => {
      const delta: Record<string, [number, number]> = {
        ArrowUp: [0, -0.1],
        ArrowDown: [0, 0.1],
        ArrowRight: [0.12, 0],
        ArrowLeft: [-0.12, 0],
      };
      if (delta[e.key]) {
        e.preventDefault();
        aim(...delta[e.key]);
      }
    },
    { signal },
  );
  return {
    modal,
    stage,
    pose(body: Group, aspect: number) {
      body.position.set(0, 0, 0);
      body.scale.setScalar((0.078 * Math.min(1.55, aspect) * zoom.valueAsNumber) / 100);
      body.rotation.set(pitch, yaw, 0, 'XYZ');
    },
  };
}
