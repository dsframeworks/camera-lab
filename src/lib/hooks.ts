import { useCallback, useEffect, useRef, useState } from 'react';

/** Smoothly eases a number toward a target with requestAnimationFrame. */
export function useTween(target: number, ms = 500) {
  const [value, setValue] = useState(target);
  const cur = useRef(target);
  const raf = useRef(0);

  useEffect(() => {
    if (ms <= 0) {
      cur.current = target;
      setValue(target);
      return;
    }
    const from = cur.current;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (target - from) * e;
      cur.current = v;
      setValue(v);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, ms]);

  return value;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** A running clock in seconds. */
export function useClock(running: boolean) {
  const [t, setT] = useState(0);
  const acc = useRef(0);
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      acc.current += (now - last) / 1000;
      last = now;
      setT(acc.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);
  return t;
}

/** Plays a slider from its current index to max over a duration. */
export function usePlayer(index: number, setIndex: (n: number) => void, max: number, durationMs: number) {
  const [playing, setPlaying] = useState(false);
  const idx = useRef(index);
  idx.current = index;
  const set = useRef(setIndex);
  set.current = setIndex;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      const next = idx.current + (dt / durationMs) * max;
      if (next >= max) {
        set.current(max);
        setPlaying(false);
        return;
      }
      set.current(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, durationMs, max]);

  const play = useCallback(() => {
    if (idx.current >= max - 0.001) set.current(0);
    setPlaying(true);
  }, [max]);
  const pause = useCallback(() => setPlaying(false), []);
  const replay = useCallback(() => {
    set.current(0);
    setPlaying(true);
  }, []);
  const reset = useCallback(() => {
    setPlaying(false);
    set.current(0);
  }, []);

  return { playing, play, pause, replay, reset };
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function lerpArray(arr: number[], i: number) {
  const n = arr.length - 1;
  const c = clamp(i, 0, n);
  const lo = Math.floor(c);
  const hi = Math.min(n, lo + 1);
  return lerp(arr[lo], arr[hi], c - lo);
}

export function lerpArrayLog(arr: number[], i: number) {
  return Math.exp(lerpArray(arr.map(Math.log), i));
}
