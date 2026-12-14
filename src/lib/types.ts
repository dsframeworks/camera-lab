import type React from 'react';

export type Preset = { id: number; module_id: number; label: string; step_index: number; order_index: number };

export type DemoStep = {
  id: number;
  module_id: number;
  step_order: number;
  caption: string;
  target_index: number;
  highlight: string;
  duration_ms: number;
};

export type ModuleContent = {
  id: number;
  slug: string;
  title: string;
  icon: string;
  instruction: string;
  slider_label: string;
  explanation: string;
  learn_more: string;
  note: string | null;
  order_index: number;
  presets: Preset[];
  demo: DemoStep[];
};

export type CustomPreset = { id: number; module_slug: string; label: string; step_index: number };

export type Extras = { fps: number; disc: boolean };

export type Theme = 'dark' | 'light' | 'green';

export type ViewProps = {
  index: number;
  setIndex: (i: number) => void;
  labels: boolean;
  speedMs: number;
  highlight: string | null;
  extras: Extras;
  setExtras: (p: Partial<Extras>) => void;
  reduced: boolean;
  note?: string | null;
  theme: Theme;
};

export type Step = { label: string; value: number; sub?: string };

export type ModuleDef = {
  steps: Step[];
  defaultIndex: number;
  disabled?: (e: Extras) => number[];
  Illustration: React.FC<ViewProps>;
  Preview: React.FC<ViewProps>;
};
