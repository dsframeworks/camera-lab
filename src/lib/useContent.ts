import { useCallback, useEffect, useState } from 'react';
import { STATIC_MODULES } from './staticContent';
import type { CustomPreset, ModuleContent } from './types';

const LS_KEY = 'film_skool_camera_lab_custom_presets';

function readLocalPresets(): CustomPreset[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalPresets(items: CustomPreset[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
  } catch {
    /* ignore quota errors */
  }
}

export function useContent() {
  const [modules, setModules] = useState<ModuleContent[]>(STATIC_MODULES);
  const [custom, setCustom] = useState<CustomPreset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isStatic, setIsStatic] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('./api/content');
      if (!res.ok) throw new Error('Static mode');
      const data = await res.json();
      if (!data?.modules?.length) throw new Error('Empty API');
      setModules(data.modules);
      setIsStatic(false);
      try {
        const cp = await fetch('./api/custom-presets');
        if (cp.ok) setCustom(await cp.json());
      } catch {
        setCustom(readLocalPresets());
      }
    } catch {
      // Static GitHub Pages hosting fallback: loads embedded lessons & localStorage presets cleanly
      setModules(STATIC_MODULES);
      setCustom(readLocalPresets());
      setIsStatic(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refreshCustom = useCallback(async () => {
    if (isStatic) {
      setCustom(readLocalPresets());
      return;
    }
    const r = await fetch('./api/custom-presets');
    if (r.ok) setCustom(await r.json());
  }, [isStatic]);

  const savePreset = useCallback(
    async (module_slug: string, label: string, step_index: number) => {
      if (isStatic) {
        const next: CustomPreset[] = [...readLocalPresets(), { id: Date.now(), module_slug, label: label.slice(0, 24), step_index }];
        writeLocalPresets(next);
        setCustom(next);
        return;
      }
      const r = await fetch('./api/custom-presets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ module_slug, label, step_index }),
      });
      if (!r.ok) throw new Error('Could not save that preset.');
      await refreshCustom();
    },
    [isStatic, refreshCustom],
  );

  const deletePreset = useCallback(
    async (id: number) => {
      if (isStatic) {
        const next = readLocalPresets().filter((p) => p.id !== id);
        writeLocalPresets(next);
        setCustom(next);
        return;
      }
      const r = await fetch('./api/custom-presets', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!r.ok) throw new Error('Could not delete that preset.');
      await refreshCustom();
    },
    [isStatic, refreshCustom],
  );

  return { modules, custom, loading, error, reload: load, savePreset, deletePreset };
}
