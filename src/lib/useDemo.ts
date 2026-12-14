import { useCallback, useEffect, useRef, useState } from 'react';
import type { DemoStep } from './types';

export type DemoState = {
  active: boolean;
  paused: boolean;
  caption: string | null;
  highlight: string | null;
  stepNo: number;
  total: number;
  start: () => void;
  togglePause: () => void;
  replay: () => void;
  exit: () => void;
};

export function useDemo(
  steps: DemoStep[],
  getIndex: () => number,
  setIndex: (n: number) => void,
  speed: number,
  reduced: boolean,
): DemoState {
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [stepNo, setStepNo] = useState(0);
  const [runId, setRunId] = useState(0);

  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const getIdx = useRef(getIndex);
  getIdx.current = getIndex;
  const setIdx = useRef(setIndex);
  setIdx.current = setIndex;

  useEffect(() => {
    if (!active || steps.length === 0) return;
    let raf = 0;
    let last = performance.now();
    let elapsed = 0;
    let i = 0;
    let from = getIdx.current();
    setStepNo(0);

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (!pausedRef.current) {
        const s = steps[i];
        const dur = Math.max(500, (s.duration_ms || 2400) / speed) * (reduced ? 0.6 : 1);
        elapsed += dt;
        const p = Math.min(1, elapsed / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        setIdx.current(from + (s.target_index - from) * e);
        if (p >= 1) {
          if (i >= steps.length - 1) {
            setActive(false);
            return;
          }
          i += 1;
          from = s.target_index;
          elapsed = 0;
          setStepNo(i);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, steps, speed, reduced, runId]);

  const start = useCallback(() => {
    setPaused(false);
    setStepNo(0);
    setRunId((r) => r + 1);
    setActive(true);
  }, []);

  const exit = useCallback(() => {
    setActive(false);
    setPaused(false);
  }, []);

  const togglePause = useCallback(() => setPaused((p) => !p), []);

  const cur = active && steps.length ? steps[Math.min(stepNo, steps.length - 1)] : null;

  return {
    active,
    paused,
    caption: cur ? cur.caption : null,
    highlight: cur ? cur.highlight : null,
    stepNo,
    total: steps.length,
    start,
    togglePause,
    replay: start,
    exit,
  };
}
