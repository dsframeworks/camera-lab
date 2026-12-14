import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, Camera, Monitor } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Panel from './components/Panel';
import Connector from './components/Connector';
import ControlBar from './components/ControlBar';
import SlideMode from './components/SlideMode';
import type { SlideSettings } from './components/SlideMode';
import { REGISTRY } from './modules/registry';
import { useContent } from './lib/useContent';
import { useDemo } from './lib/useDemo';
import { clamp, useReducedMotion } from './lib/hooks';
import type { Extras, ViewProps } from './lib/types';

const SPEED_MS = { slow: 900, normal: 520, fast: 280 };
const SPEED_FACTOR = { slow: 0.65, normal: 1, fast: 1.6 };

export default function App() {
  const { modules, custom, loading, error, reload, savePreset, deletePreset } = useContent();
  const reduced = useReducedMotion();

  const [slug, setSlug] = useState('overview');
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(Object.entries(REGISTRY).map(([k, v]) => [k, v.defaultIndex])),
  );
  const [extras, setExtrasState] = useState<Extras>({ fps: 30, disc: false });
  const [slide, setSlide] = useState(false);
  const [learn, setLearn] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [settings, setSettingsState] = useState<SlideSettings>({
    bg: 'dark',
    layout: 'both',
    labels: true,
    speed: 'normal',
    controls: true,
  });

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const mod = useMemo(() => modules.find((m) => m.slug === slug) || modules[0], [modules, slug]);
  const def = REGISTRY[mod ? mod.slug : slug] || REGISTRY.overview;
  const activeSlug = mod ? mod.slug : slug;

  const setIndex = useCallback(
    (n: number) => {
      setValues((v) => ({ ...v, [activeSlug]: clamp(n, 0, REGISTRY[activeSlug].steps.length - 1) }));
    },
    [activeSlug],
  );

  const getIndex = useCallback(() => valuesRef.current[activeSlug] ?? 0, [activeSlug]);

  const demo = useDemo(mod ? mod.demo : [], getIndex, setIndex, SPEED_FACTOR[settings.speed], reduced);

  const setExtras = useCallback((p: Partial<Extras>) => setExtrasState((e) => ({ ...e, ...p })), []);
  const setSettings = useCallback((p: Partial<SlideSettings>) => setSettingsState((s) => ({ ...s, ...p })), []);

  // shutter speeds must fit inside one frame
  useEffect(() => {
    const d = REGISTRY.shutter.disabled;
    if (!d) return;
    const off = d(extras);
    setValues((v) => {
      const cur = Math.round(v.shutter);
      if (!off.includes(cur)) return v;
      let next = cur;
      while (off.includes(next) && next < REGISTRY.shutter.steps.length - 1) next += 1;
      return { ...v, shutter: next };
    });
  }, [extras]);

  const resetModule = useCallback(() => {
    demo.exit();
    setValues((v) => ({ ...v, [activeSlug]: REGISTRY[activeSlug].defaultIndex }));
    if (activeSlug === 'shutter') setExtrasState({ fps: 30, disc: false });
  }, [activeSlug, demo]);

  useEffect(() => {
    demo.exit();
    setLearn(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
      if (typing && el && (el as HTMLInputElement).type !== 'range') return;
      const k = e.key.toLowerCase();
      if (k === 's' && !typing) {
        setSlide((s) => !s);
      } else if (slide && k === 'escape') {
        setSlide(false);
      } else if (slide && k === 'h') {
        setSettingsState((s) => ({ ...s, controls: !s.controls }));
      } else if (slide && k === 'f') {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else document.documentElement.requestFullscreen().catch(() => {});
      } else if (slide && k === 'r') {
        resetModule();
      } else if (slide && k === 'b') {
        setSettingsState((s) => ({ ...s, bg: s.bg === 'dark' ? 'light' : s.bg === 'light' ? 'green' : 'dark' }));
      } else if (!typing && (k === 'arrowright' || k === 'arrowleft')) {
        const delta = k === 'arrowright' ? 1 : -1;
        setIndex(Math.round(valuesRef.current[activeSlug]) + delta);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slide, resetModule, setIndex, activeSlug]);

  if (loading) {
    return (
      <div className='grid min-h-screen place-items-center px-6'>
        <div className='text-center'>
          <div className='mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-line border-t-mint' />
          <p className='font-display text-lg text-chalk'>Warming up the camera...</p>
          <p className='text-sm text-steel-2'>Loading the lessons</p>
        </div>
      </div>
    );
  }

  if (error || !mod) {
    return (
      <div className='grid min-h-screen place-items-center px-6'>
        <div className='max-w-md rounded-3xl border border-berry/40 bg-surface p-6 text-center'>
          <AlertTriangle className='mx-auto mb-3 text-berry' size={32} />
          <p className='font-display text-xl'>We could not load the lessons</p>
          <p className='mt-1 text-sm text-mist'>{error || 'No lessons found.'}</p>
          <button onClick={reload} className='mt-4 rounded-xl bg-mint px-5 py-2.5 font-semibold text-ink'>
            Try again
          </button>
        </div>
      </div>
    );
  }

  const index = values[activeSlug] ?? 0;
  const speedMs = reduced ? 0 : SPEED_MS[settings.speed];
  const viewProps: ViewProps = {
    index,
    setIndex,
    labels: slide ? settings.labels : true,
    speedMs,
    highlight: demo.highlight,
    extras,
    setExtras,
    reduced,
    note: slide && !settings.labels ? null : mod.note,
    theme: slide ? settings.bg : 'dark',
  };

  const Illustration = def.Illustration;
  const Preview = def.Preview;
  const myCustom = custom.filter((c) => c.module_slug === activeSlug);

  const handleSave = async (label: string, stepIndex: number) => {
    await savePreset(activeSlug, label, stepIndex);
    setToast('Preset saved');
  };
  const handleDelete = async (id: number) => {
    try {
      await deletePreset(id);
      setToast('Preset removed');
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Could not delete');
    }
  };

  const controlBar = (
    <ControlBar
      mod={mod}
      def={def}
      index={index}
      setIndex={setIndex}
      extras={extras}
      demo={demo}
      custom={myCustom}
      onSave={handleSave}
      onDelete={handleDelete}
      onReset={resetModule}
      compact={slide}
    />
  );

  if (slide) {
    return (
      <SlideMode
        title={mod.title}
        illustration={<Illustration {...viewProps} />}
        preview={<Preview {...viewProps} />}
        controls={controlBar}
        caption={demo.active ? demo.caption : mod.explanation}
        settings={settings}
        setSettings={setSettings}
        onExit={() => setSlide(false)}
        onReset={resetModule}
      />
    );
  }

  return (
    <div className='min-h-screen pb-10'>
      <header className='mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-4'>
        <button
          onClick={() => setSlide(true)}
          className='inline-flex items-center gap-2 rounded-xl border border-mint/50 bg-mint/10 px-3 py-2 text-sm font-semibold text-mint transition hover:bg-mint/20'
          title='Press S'
        >
          <Monitor size={16} /> Slide Mode
        </button>
        <div className='flex items-center gap-2'>
          <span className='grid h-9 w-9 place-items-center rounded-xl bg-beam text-ink'>
            <Camera size={18} strokeWidth={2.6} />
          </span>
          <div className='leading-tight'>
            <p className='font-display text-lg text-chalk'>Film Skool</p>
            <p className='text-[11px] tracking-wide text-steel-2 uppercase'>by Fusion Flix</p>
          </div>
        </div>
        <p className='ml-auto hidden text-xs text-steel-2 md:block'>
          Keyboard: S slide mode · arrows change the slider
        </p>
      </header>

      <div className='mx-auto grid max-w-[1500px] gap-4 px-4 lg:grid-cols-[220px_minmax(0,1fr)]'>
        <Sidebar modules={modules} active={activeSlug} onSelect={setSlug} />

        <main className='flex min-w-0 flex-col gap-4'>
          <div className='fs-rise' key={activeSlug}>
            <h1 className='font-display text-3xl text-chalk sm:text-4xl'>{mod.title}</h1>
            <p className='mt-1 text-sm text-mist sm:text-base'>{mod.instruction}</p>
          </div>

          <div className='grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,400px)]'>
            <Panel title='Inside the camera' active={demo.highlight === 'mechanism'}>
              <Illustration {...viewProps} />
            </Panel>
            <div className='hidden xl:flex xl:h-full xl:items-center'>
              <Connector active={Boolean(demo.active)} label='changes' />
            </div>
            <Panel title='Live preview' badge='what the camera sees' active={demo.highlight === 'preview'}>
              <Preview {...viewProps} />
            </Panel>
          </div>

          <div className='hidden justify-center xl:flex'>
            <Connector vertical active={Boolean(demo.active)} label='your control' />
          </div>

          {controlBar}

          <section className='rounded-3xl border border-line bg-surface/70 p-4'>
            <p className='font-display text-lg text-chalk sm:text-xl'>{mod.explanation}</p>
            <button
              onClick={() => setLearn((l) => !l)}
              className='mt-2 inline-flex items-center gap-2 text-sm text-mint transition hover:brightness-125'
            >
              <BookOpen size={15} /> {learn ? 'Hide' : 'Learn More'}
            </button>
            {learn && <p className='mt-2 max-w-3xl text-sm leading-relaxed text-mist'>{mod.learn_more}</p>}
            {mod.note && <p className='mt-3 text-xs text-steel-2'>{mod.note}</p>}
          </section>
        </main>
      </div>

      {toast && (
        <div className='fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-mint px-4 py-2 text-sm font-semibold text-ink shadow-xl'>
          {toast}
        </div>
      )}
    </div>
  );
}
