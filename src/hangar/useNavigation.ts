import { useEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

export const rooms = [
  { id: 'hangar', label: 'Hangar', detail: 'Home' },
  { id: 'deck', label: 'Flight deck', detail: 'AirAsia' },
  { id: 'engine', label: 'Engine bay', detail: 'EY' },
  { id: 'lab', label: 'Signal lab', detail: 'IlmuAI' },
  { id: 'log', label: 'Logbook', detail: 'Career' },
] as const;

function destination() {
  return Math.max(
    0,
    rooms.findIndex((room) => '#' + room.id === location.hash),
  );
}
export function advance(step: number) {
  location.hash = rooms[(destination() + step + rooms.length) % rooms.length].id;
}

interface Drag {
  id: number;
  x: number;
  y: number;
  active: boolean;
  shift: number;
}

export function useNavigation(
  root: RefObject<HTMLDivElement>,
  paused: boolean,
  cue: (travel?: boolean) => void,
) {
  const [room, setRoom] = useState(0);
  const preferences = useRef({ paused, cue });
  useEffect(() => {
    preferences.current = { paused, cue };
  }, [paused, cue]);
  useEffect(() => {
    const container = root.current!;
    const main = container.querySelector('main')!;
    const rail = container.querySelector<HTMLElement>('.route')!;
    const sections = Array.from(container.querySelectorAll('section'));
    const doors = container.querySelector<HTMLElement>('.doors')!;
    const dialogOpen = () => !!container.querySelector('dialog[open]');
    const events = new AbortController();
    const { signal } = events;
    let current = destination(),
      busy = false;
    setRoom(current);
    const activate = (index: number) => {
      const moveFocus = sections[current].contains(document.activeElement);
      current = index;
      flushSync(() => setRoom(index));
      sections[index].scrollTop = 0;
      if (moveFocus) rail.querySelector<HTMLAnchorElement>('[aria-current]')?.focus({ preventScroll: true });
    };
    // While the doors are moving, the URL remains the source of truth.
    async function navigate() {
      if (signal.aborted || busy || current === destination()) return;
      const { paused, cue } = preferences.current;
      cue(true);
      if (paused || !doors.animate) {
        activate(destination());
        return;
      }
      busy = true;
      const target = rooms[destination()];
      const pin = container.querySelector('.exits a[href="#' + target.id + '"] i');
      const departing = sections[current];
      let center = '50% 50%';
      if (current === 0 && pin) {
        const box = pin.getBoundingClientRect();
        center = box.x + box.width / 2 + 'px ' + (box.y + box.height / 2) + 'px';
      }
      const zoom = departing.animate(
        [
          { transform: 'scale(1)', transformOrigin: center },
          { transform: 'scale(1.32)', transformOrigin: center },
        ],
        { duration: 340, easing: 'cubic-bezier(.6,0,.86,.48)', fill: 'forwards' },
      );
      const leaves = [...doors.querySelectorAll('div')];
      const label = doors.querySelector('b')!;
      label.textContent = target.label;
      doors.hidden = false;
      const shutter = (closed: boolean, ms: number) =>
        leaves.map((leaf, i) => {
          const open = 'translateX(' + (i ? 64 : -64) + '%)';
          const frames = [{ transform: open }, { transform: 'translateX(0%)' }];
          return leaf.animate(closed ? frames : frames.reverse(), {
            duration: ms,
            fill: 'both',
            easing: closed ? 'cubic-bezier(.68,.04,.95,.45)' : 'cubic-bezier(.14,.73,.15,1)',
          });
        });
      const shut = shutter(true, 270);
      const word = label.animate(
        [
          { opacity: 0 },
          { opacity: 0, offset: 0.35 },
          { opacity: 1, offset: 0.52 },
          { opacity: 1, offset: 0.72 },
          { opacity: 0 },
        ],
        { duration: 540, fill: 'both' },
      );
      await shut[0].finished;
      zoom.cancel();
      if (signal.aborted) return;
      activate(destination());
      await new Promise((resolve) => setTimeout(resolve, 90));
      if (signal.aborted) return;
      const open = shutter(false, 380);
      const arrive = sections[current].animate([{ transform: 'scale(1.09)' }, { transform: 'scale(1)' }], {
        duration: 510,
        easing: 'cubic-bezier(.15,.7,.22,1)',
      });
      await open[0].finished;
      doors.hidden = true;
      [...open, ...shut, word, arrive].forEach((animation) => animation.cancel());
      busy = false;
      if (current !== destination()) void navigate();
    }

    let drag: Drag | null = null;
    let suppressUntil = 0;
    const release = (e: PointerEvent) => {
      if (!drag || drag.id !== e.pointerId) return;
      const end = drag;
      drag = null;
      main.classList.remove('dragging');
      const view = sections[current];
      view.style.translate = '';
      if (end.active) {
        if (!preferences.current.paused)
          view.animate([{ translate: end.shift + 'px 0' }, { translate: '0 0' }], {
            duration: 165,
            easing: 'ease-out',
          });
        suppressUntil = performance.now() + 250;
        if (e.type === 'pointerup' && Math.abs(e.clientX - end.x) > Math.min(85, innerWidth * 0.15))
          advance(e.clientX < end.x ? 1 : -1);
      }
    };
    for (const surface of [main, rail]) {
      surface.addEventListener(
        'pointerdown',
        (e) => {
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            busy ||
            dialogOpen() ||
            (e.target as Element).closest('input,button')
          )
            return;
          drag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false, shift: 0 };
          suppressUntil = 0;
        },
        { signal },
      );
      surface.addEventListener('dragstart', (e) => e.preventDefault(), { signal });
      surface.addEventListener(
        'click',
        (e) => {
          if (performance.now() < suppressUntil && e.detail > 0) {
            e.preventDefault();
            suppressUntil = 0;
          }
        },
        { signal, capture: true },
      );
    }
    window.addEventListener(
      'pointermove',
      (e) => {
        if (!drag || e.pointerId !== drag.id || busy) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        if (!drag.active) {
          if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
            drag = null;
            return;
          }
          if (Math.abs(dx) < 12) return;
          drag.active = true;
          main.classList.add('dragging');
          getSelection()?.removeAllRanges();
          main.setPointerCapture(drag.id);
        }
        drag.shift = Math.max(-65, Math.min(65, dx * 0.25));
        if (!preferences.current.paused) sections[current].style.translate = drag.shift + 'px 0';
      },
      { signal },
    );
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener('hashchange', navigate, { signal });
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.altKey || e.metaKey || e.ctrlKey || dialogOpen()) return;
        if (e.key === 'Escape') {
          location.hash = 'hangar';
          return;
        }
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          if (!e.repeat) advance(e.key === 'ArrowRight' ? 1 : -1);
        }
      },
      { signal },
    );
    return () => events.abort();
  }, [root]);
  useEffect(() => {
    document.title =
      room === 0 ? 'Faiq Hilman | Senior AI Engineer at AirAsia' : 'Faiq Hilman — ' + rooms[room].label;
  }, [room]);
  return room;
}
