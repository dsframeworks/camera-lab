import { useEffect, useState } from 'react';
import { ChevronUp, Maximize2, RotateCcw, Settings2, X } from 'lucide-react';
import type { ReactNode } from 'react';

export type SlideSettings = {
  bg: 'dark' | 'light' | 'green';
  layout: 'both' | 'illustration' | 'preview';
  labels: boolean;
  speed: 'slow' | 'normal' | 'fast';
  controls: boolean;
};

type Props = {
  title: string;
  illustration: ReactNode;
  preview: ReactNode;
  controls: ReactNode;
  caption?: string | null;
  settings: SlideSettings;
  setSettings: (p: Partial<SlideSettings>) => void;
  onExit: () => void;
  onReset: () => void;
};

const BG: Record<SlideSettings['bg'], string> = {
  dark: '#080E1C',
  light: '#F3F7FC',
  green: '#00B140',
};

export default function SlideMode({
  title,
  illustration,
  preview,
  controls,
  caption,
  settings,
  setSettings,
  onExit,
  onReset,
}: Props) {
  const [panel, setPanel] = useState(false);
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const on = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', on);
    return () => document.removeEventListener('fullscreenchange', on);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      /* fullscreen may be blocked inside an iframe */
    }
  };

  const textClass = settings.bg === 'dark' ? 'text-white' : 'text-[#11203A]';
  const chromeOn = settings.controls;
  const reserved = chromeOn ? '15rem' : '2rem';

  const btn =
    'inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-black/55 px-3 py-2 text-sm text-white backdrop-blur transition hover:bg-black/70';

  return (
    <div className='fixed inset-0 z-50 flex flex-col' style={{ background: BG[settings.bg] }}>
      {chromeOn && (
        <div className='absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2'>
          <button onClick={onExit} className={btn}>
            <X size={16} /> Exit
          </button>
          <button onClick={onReset} className={btn}>
            <RotateCcw size={16} /> Reset
          </button>
          <button onClick={toggleFullscreen} className={btn}>
            <Maximize2 size={16} /> {isFs ? 'Windowed' : 'Fullscreen'}
          </button>
          <button onClick={() => setPanel((p) => !p)} className={btn}>
            <Settings2 size={16} /> Presentation
          </button>
          <button onClick={() => setSettings({ controls: false })} className={btn}>
            Hide controls (H)
          </button>
        </div>
      )}

      {!chromeOn && (
        <button
          onClick={() => setSettings({ controls: true })}
          aria-label='Show controls'
          className='absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/25 p-1.5 text-white/70 transition hover:bg-black/60 hover:text-white'
        >
          <ChevronUp size={16} />
        </button>
      )}

      {chromeOn && panel && (
        <div className='absolute top-16 left-3 z-30 w-64 rounded-2xl border border-line bg-white/97 p-3 text-chalk shadow-2xl backdrop-blur'>
          <p className='mb-2 font-display text-sm'>Presentation settings</p>

          <p className='mb-1 text-[11px] text-steel-2'>Layout</p>
          <div className='mb-3 grid grid-cols-3 gap-1'>
            {(['both', 'illustration', 'preview'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setSettings({ layout: l })}
                className={
                  'rounded-lg px-2 py-2 text-[11px] capitalize transition ' +
                  (settings.layout === l ? 'bg-mint text-ink font-semibold' : 'bg-surface-2 text-mist hover:text-chalk')
                }
              >
                {l === 'both' ? 'Both' : l}
              </button>
            ))}
          </div>

          <p className='mb-1 text-[11px] text-steel-2'>Background</p>
          <div className='mb-3 grid grid-cols-3 gap-1'>
            {(['light', 'dark', 'green'] as const).map((b) => (
              <button
                key={b}
                onClick={() => setSettings({ bg: b })}
                className={
                  'rounded-lg px-2 py-2 text-[11px] capitalize transition ' +
                  (settings.bg === b ? 'bg-mint text-ink font-semibold' : 'bg-surface-2 text-mist hover:text-chalk')
                }
              >
                {b}
              </button>
            ))}
          </div>

          <p className='mb-1 text-[11px] text-steel-2'>Animation speed</p>
          <div className='mb-3 grid grid-cols-3 gap-1'>
            {(['slow', 'normal', 'fast'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSettings({ speed: s })}
                className={
                  'rounded-lg px-2 py-2 text-[11px] capitalize transition ' +
                  (settings.speed === s ? 'bg-mint text-ink font-semibold' : 'bg-surface-2 text-mist hover:text-chalk')
                }
              >
                {s}
              </button>
            ))}
          </div>

          <div className='flex items-center justify-between'>
            <span className='text-[11px] text-steel-2'>Labels</span>
            <button
              onClick={() => setSettings({ labels: !settings.labels })}
              className={'rounded-lg px-3 py-1.5 text-[11px] ' + (settings.labels ? 'bg-mint text-ink font-semibold' : 'bg-surface-2 text-mist')}
            >
              {settings.labels ? 'On' : 'Off'}
            </button>
          </div>

          <button onClick={onReset} className='mt-3 w-full rounded-lg border border-line py-2 text-[11px] text-mist hover:text-chalk'>
            Reset demonstration
          </button>
        </div>
      )}

      <div className='flex flex-1 items-center justify-center p-3'>
        <div
          className={'relative ' + textClass}
          style={{ width: 'min(100%, calc((100vh - ' + reserved + ') * 16 / 9))', aspectRatio: '16 / 9' }}
        >
          <div className={'absolute inset-0 flex flex-col justify-center gap-3 px-4 ' + (chromeOn ? '' : '[&_button]:hidden')}>
            {settings.labels && <h2 className='text-center font-display text-xl sm:text-3xl'>{title}</h2>}
            <div className={'grid items-center gap-5 ' + (settings.layout === 'both' ? 'md:grid-cols-[1.15fr_1fr]' : 'grid-cols-1')}>
              {settings.layout !== 'preview' && <div className='mx-auto w-full max-w-[720px]'>{illustration}</div>}
              {settings.layout !== 'illustration' && <div className='mx-auto w-full max-w-[720px]'>{preview}</div>}
            </div>
            {settings.labels && caption && (
              <p className='text-center font-display text-base sm:text-xl'>{caption}</p>
            )}
          </div>
        </div>
      </div>

      {chromeOn && (
        <div className='relative z-20 mx-auto w-full max-w-5xl px-3 pb-3'>{controls}</div>
      )}
    </div>
  );
}
