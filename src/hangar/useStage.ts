import { useEffect, useRef, type RefObject } from 'react';
import type { buildStage } from './stage';

export interface StageState {
  room: number;
  paused: boolean;
  step: number;
  flight: number;
  separation: number;
}

export function useStage(root: RefObject<HTMLDivElement>, state: StageState) {
  const current = useRef(state);
  const stage = useRef<ReturnType<typeof buildStage>>();
  useEffect(() => {
    current.current = state;
    stage.current?.update(state);
  }, [state]);

  // Keep Three.js off the critical path for the painted first view.
  useEffect(() => {
    let active = true;
    import('./stage')
      .then(({ buildStage }) => {
        if (active && root.current) stage.current = buildStage(root.current, current.current);
      })
      .catch(() => {
        if (active) root.current?.querySelector('main')?.classList.add('flat');
      });
    return () => {
      active = false;
      stage.current?.dispose();
      stage.current = undefined;
    };
  }, [root]);
}
