import { useState } from 'react';
import { Pause, Play, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import type { CustomPreset, ModuleContent, ModuleDef, Extras } from '../lib/types';
import type { DemoState } from '../lib/useDemo';

type Props = {
  mod: ModuleContent;
  def: ModuleDef;
  index: number;
  setIndex: (n: number) => void;
  extras: Extras;
  demo: DemoState;
  custom: CustomPreset[];
  onSave: (label: string, stepIndex: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onReset: () => void;
  compact?: boolean;
};

export default function ControlBar({
  mod,
  def,
  index,
  setIndex,
  extras,
  demo,
  custom,
  onSave,
  onDelete,
  onReset,
  compact,
}: Props) {
  const [label, setLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showSave, setShowSave] = useState(false);

  const n = def.steps.length;
  const round = Math.round(Math.max(0, Math.min(n - 1, index)));
  const off = def.disabled ? def.disabled(extras) : [];

  const snap = (i: number) => {
    if (!off.includes(i)) return i;
    for (let d = 1; d < n; d++) {
      if (!off.includes(i + d) && i + d < n) return i + d;
      if (!off.includes(i - d) && i - d >= 0) return i - d;
    }
    return i;
  };

  const change = (i: number) => {
    if (demo.active) demo.exit();
    setIndex(snap(i));
  };

  const submitPreset = async () => {
    const clean = label.trim();
    if (!clean) {
      setErr('Please type a short name first.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await onSave(clean, round);
      setLabel('');
      setShowSave(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const chip = (active: boolean) =>
    'rounded-xl border px-3.5 py-2 text-sm transition min-h-11 ' +
    (active
      ? 'border-beam bg-beam/20 text-beam font-semibold'
      : 'border-line bg-surface-2 text-mist hover:border-steel hover:text-chalk');

  return (
    <div
      className={
        'rounded-3xl border bg-surface/85 p-3 backdrop-blur transition-all duration-300 sm:p-4 ' +
        (demo.highlight === 'control' ? 'border-beam shadow-[0_0_0_3px_rgba(194,116,15,0.18)]' : 'border-line shadow-[0_10px_30px_-24px_rgba(17,32,58,0.5)]')
      }
    >
      {demo.active && demo.caption && (
        <div className='mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-beam/15 px-3 py-2 text-beam'>
          <Sparkles size={16} />
          <span className='font-display text-base sm:text-lg'>{demo.caption}</span>
          <span className='ml-auto text-xs text-beam/70'>
            Step {demo.stepNo + 1} / {demo.total}
          </span>
        </div>
      )}

      <div className='flex flex-wrap items-end justify-between gap-2'>
        <label htmlFor='fs-slider' className='font-display text-base text-chalk sm:text-lg'>
          {mod.slider_label}
        </label>
        <span className='font-display text-2xl text-beam tabular-nums sm:text-3xl'>{def.steps[round].label}</span>
      </div>

      <input
        id='fs-slider'
        className='fs-range mt-1'
        type='range'
        min={0}
        max={n - 1}
        step={1}
        value={round}
        onChange={(e) => change(Number(e.target.value))}
        aria-label={mod.slider_label}
        aria-valuetext={def.steps[round].label}
      />

      {n <= 10 && (
        <div className='-mt-1 flex justify-between gap-1'>
          {def.steps.map((s, i) => (
            <button
              key={i}
              onClick={() => change(i)}
              disabled={off.includes(i)}
              className={
                'flex-1 truncate rounded-md py-1 text-[10px] transition sm:text-[11px] ' +
                (off.includes(i)
                  ? 'cursor-not-allowed text-steel/60 line-through'
                  : i === round
                    ? 'text-beam font-semibold'
                    : 'text-steel-2 hover:text-chalk')
              }
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      <div className='mt-3 flex flex-wrap items-center gap-2'>
        {mod.presets.map((p) => (
          <button key={p.id} onClick={() => change(p.step_index)} className={chip(round === p.step_index)}>
            {p.label}
          </button>
        ))}

        {custom.map((p) => (
          <span key={p.id} className={chip(round === p.step_index) + ' inline-flex items-center gap-1.5'}>
            <button onClick={() => change(p.step_index)}>{p.label}</button>
            <button onClick={() => onDelete(p.id)} aria-label={'Delete preset ' + p.label} className='text-steel-2 hover:text-berry'>
              <X size={14} />
            </button>
          </span>
        ))}

        <button onClick={onReset} className='inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-sm text-mist transition hover:border-steel hover:text-chalk'>
          <RotateCcw size={15} /> Reset
        </button>

        <div className='ml-auto flex flex-wrap items-center gap-2'>
          {!demo.active ? (
            <button
              onClick={demo.start}
              disabled={mod.demo.length === 0}
              className='inline-flex min-h-11 items-center gap-2 rounded-xl bg-mint px-4 py-2 font-display text-sm text-ink transition hover:brightness-110 disabled:opacity-40'
            >
              <Sparkles size={16} /> Show Me
            </button>
          ) : (
            <>
              <button onClick={demo.togglePause} className='inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-sm text-chalk'>
                {demo.paused ? <Play size={15} /> : <Pause size={15} />} {demo.paused ? 'Resume' : 'Pause'}
              </button>
              <button onClick={demo.replay} className='min-h-11 rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-sm text-chalk'>
                Replay
              </button>
              <button onClick={demo.exit} className='min-h-11 rounded-xl border border-berry/60 px-3.5 py-2 text-sm text-berry'>
                Exit Demo
              </button>
            </>
          )}
        </div>
      </div>

      {!compact && (
        <div className='mt-3 border-t border-line/70 pt-3'>
          {!showSave ? (
            <button onClick={() => setShowSave(true)} className='inline-flex items-center gap-1.5 text-xs text-steel-2 transition hover:text-mint'>
              <Plus size={14} /> Save this setting as a preset
            </button>
          ) : (
            <div className='flex flex-wrap items-center gap-2'>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submitPreset();
                }}
                placeholder={'Name this ' + def.steps[round].label + ' look'}
                maxLength={24}
                className='min-h-11 flex-1 rounded-xl border border-line bg-ink-2 px-3 py-2 text-sm text-chalk outline-none focus:border-mint'
              />
              <button onClick={submitPreset} disabled={saving} className='min-h-11 rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-ink disabled:opacity-50'>
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button onClick={() => { setShowSave(false); setErr(null); }} className='min-h-11 rounded-xl border border-line px-3 py-2 text-sm text-mist'>
                Cancel
              </button>
            </div>
          )}
          {err && <p className='mt-2 text-xs text-berry'>{err}</p>}
        </div>
      )}
    </div>
  );
}
