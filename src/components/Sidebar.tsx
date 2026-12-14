import { Aperture, Camera, Focus as FocusIcon, Grid3x3, Timer, ZoomIn } from 'lucide-react';
import type { ModuleContent } from '../lib/types';

const ICONS: Record<string, typeof Camera> = {
  overview: Camera,
  aperture: Aperture,
  shutter: Timer,
  focus: FocusIcon,
  focal: ZoomIn,
  sensor: Grid3x3,
};

type Props = {
  modules: ModuleContent[];
  active: string;
  onSelect: (slug: string) => void;
};

export default function Sidebar({ modules, active, onSelect }: Props) {
  return (
    <nav aria-label='Lessons'>
      <p className='mb-2 hidden px-2 font-display text-[11px] tracking-[0.2em] text-steel-2 uppercase lg:block'>Lessons</p>
      <ul className='flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0 fs-scroll'>
        {modules.map((m, i) => {
          const Icon = ICONS[m.slug] ?? Camera;
          const on = m.slug === active;
          return (
            <li key={m.slug} className='shrink-0 lg:shrink'>
              <button
                onClick={() => onSelect(m.slug)}
                aria-current={on ? 'page' : undefined}
                className={
                  'group flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left transition-all duration-200 ' +
                  (on
                    ? 'border-mint/60 bg-mint/10 text-chalk shadow-[0_10px_26px_-18px_rgba(14,143,134,0.9)]'
                    : 'border-line bg-surface/70 text-mist hover:border-steel hover:bg-surface-2 hover:text-chalk')
                }
              >
                <span
                  className={
                    'grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ' +
                    (on ? 'bg-mint text-ink' : 'bg-surface-2 text-steel-2 group-hover:text-mint')
                  }
                >
                  <Icon size={18} strokeWidth={2.4} />
                </span>
                <span className='min-w-0'>
                  <span className='block font-display text-[15px] leading-tight whitespace-nowrap'>{m.title}</span>
                  <span className='hidden text-[11px] text-steel-2 lg:block'>Step {i + 1}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
