import { Play } from 'lucide-react';
import type { ModuleDef, Step, ViewProps } from '../lib/types';
import { clamp, usePlayer, useTween } from '../lib/hooks';

const STAGE_LABELS = [
  'Light arrives',
  'Colour filters',
  'One reading each',
  'Look at neighbours',
  'Fill in the colours',
  'Final picture',
];

const steps: Step[] = STAGE_LABELS.map((l, i) => ({ label: l, value: i }));

const IMG = [
  'sssssuus',
  'ssssuuus',
  'smmsssss',
  'mmmmmsss',
  'mmmmmhhs',
  'gggggghg',
  'gtgggggg',
  'gggggggg',
];

const PAL: Record<string, [number, number, number]> = {
  s: [150, 210, 240],
  u: [255, 212, 101],
  m: [98, 135, 178],
  h: [224, 122, 100],
  g: [124, 180, 95],
  t: [79, 160, 92],
};

const px = (x: number, y: number) => PAL[IMG[y][x]] || PAL.s;
const rgb = (c: [number, number, number]) => 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')';
/** RGGB Bayer: 0 = red, 1 = green, 2 = blue */
const channelAt = (x: number, y: number) => (y % 2 === 0 ? (x % 2 === 0 ? 0 : 1) : x % 2 === 0 ? 1 : 2);
const CH_COLOR = ['#E4564F', '#53B96A', '#4C8AE0'];

function Illustration({ index, setIndex, labels, speedMs, reduced, note }: ViewProps) {
  const t = useTween(index, reduced ? 0 : Math.max(160, speedMs));
  const player = usePlayer(index, setIndex, steps.length - 1, reduced ? 3000 : 9000);

  const a0 = clamp(1.15 - t * 0.7, 0, 1);
  const a1 = clamp(t - 1, 0, 1);
  const a2 = clamp(t - 2, 0, 1);
  const a4 = clamp(t - 4, 0, 1);
  const win = Math.min(5, Math.floor(clamp(t - 3, 0, 1) * 5.99));
  const winOp = clamp(t - 3, 0, 1) * clamp(5.4 - t, 0, 1);

  const cell = 23;
  const ox = 22;
  const oy = 64;

  return (
    <div>
      <svg viewBox='0 0 400 300' className='w-full' role='img' aria-label='Sensor grid with a Bayer colour filter pattern'>
        {labels && (
          <text x='22' y='24' fill='currentColor' fontSize='13' fontWeight='600'>
            Photosites (light buckets)
          </text>
        )}
        <rect x={ox - 7} y={oy - 7} width={cell * 8 + 14} height={cell * 8 + 14} rx='12' fill='#101B30' stroke='#3E5574' strokeWidth='3' />

        {IMG.map((row, y) =>
          row.split('').map((_, x) => {
            const ch = channelAt(x, y);
            const c = px(x, y);
            const reading = Math.round((c[ch] / 255) * 99);
            return (
              <g key={x + '-' + y}>
                <rect x={ox + x * cell} y={oy + y * cell} width={cell - 2} height={cell - 2} rx='4' fill='#1C2B46' />
                <rect
                  x={ox + x * cell}
                  y={oy + y * cell}
                  width={cell - 2}
                  height={cell - 2}
                  rx='4'
                  fill={CH_COLOR[ch]}
                  opacity={0.22 + a1 * 0.62}
                />
                {a2 > 0.05 && (
                  <text
                    x={ox + x * cell + (cell - 2) / 2}
                    y={oy + y * cell + (cell - 2) / 2 + 4}
                    textAnchor='middle'
                    fontSize='9'
                    fontWeight='700'
                    fill='#09111F'
                    opacity={a2}
                  >
                    {reading}
                  </text>
                )}
              </g>
            );
          }),
        )}

        {/* falling light */}
        <g opacity={a0}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              <line x1={ox + i * cell + 10} y1={oy - 36} x2={ox + i * cell + 10} y2={oy - 12} stroke='#FFC65C' strokeWidth='3' strokeLinecap='round' />
              <path d={'M' + (ox + i * cell + 10) + ' ' + (oy - 6) + ' l-5 -8 l10 0 z'} fill='#FFC65C' />
            </g>
          ))}
        </g>

        {/* neighbour window */}
        {winOp > 0.02 && (
          <rect
            x={ox + win * cell - 3}
            y={oy + win * cell - 3}
            width={cell * 2 + 4}
            height={cell * 2 + 4}
            rx='6'
            fill='none'
            stroke='#FFC65C'
            strokeWidth='3'
            opacity={winOp}
          />
        )}

        {/* output pixels */}
        <g opacity={a4}>
          {labels && (
            <text x='236' y='24' fill='currentColor' fontSize='13' fontWeight='600'>
              Output pixels
            </text>
          )}
          <rect x='229' y='57' width='152' height='152' rx='12' fill='#101B30' stroke='#3E5574' strokeWidth='3' />
          {IMG.map((row, y) =>
            row.split('').map((_, x) => (
              <rect key={'o' + x + '-' + y} x={236 + x * 17} y={64 + y * 17} width='16' height='16' fill={rgb(px(x, y))} />
            )),
          )}
        </g>

        <g opacity={a1}>
          <rect x='236' y='222' width='14' height='14' rx='3' fill={CH_COLOR[0]} />
          <rect x='258' y='222' width='14' height='14' rx='3' fill={CH_COLOR[1]} />
          <rect x='280' y='222' width='14' height='14' rx='3' fill={CH_COLOR[1]} />
          <rect x='302' y='222' width='14' height='14' rx='3' fill={CH_COLOR[2]} />
          {labels && (
            <text x='236' y='254' fill='currentColor' fontSize='11'>
              One common 2×2 pattern:
            </text>
          )}
          {labels && (
            <text x='236' y='270' fill='currentColor' fontSize='11'>
              2 green, 1 red, 1 blue
            </text>
          )}
        </g>

        {labels && (
          <text x='22' y='276' fill='#B06A0C' fontSize='13' fontWeight='600'>
            {STAGE_LABELS[Math.min(5, Math.round(t))]}
          </text>
        )}
      </svg>

      <div className='mt-1 flex flex-wrap items-center gap-2'>
        <button
          onClick={player.playing ? player.pause : player.play}
          className='flex items-center gap-2 rounded-xl bg-beam px-4 py-2.5 font-display text-sm text-ink transition hover:brightness-110'
        >
          <Play size={16} /> {player.playing ? 'Pause' : 'Show how colour is built'}
        </button>
        <button onClick={player.reset} className='rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-chalk transition hover:border-steel'>
          Reset
        </button>
      </div>
      {note && <p className='mt-2 text-[11px] text-current opacity-60'>{note}</p>}
    </div>
  );
}

function Preview({ index, labels, speedMs, reduced }: ViewProps) {
  const t = useTween(index, reduced ? 0 : Math.max(160, speedMs));
  const gray = clamp(1.4 - t, 0, 1);
  const built = clamp((t - 2.8) / 2.2, 0, 1);

  return (
    <div>
      <div className='relative w-full overflow-hidden rounded-2xl bg-ink-2 ring-1 ring-[#11203A]/12' style={{ aspectRatio: '16 / 9' }}>
        <svg viewBox='0 0 480 270' className='absolute inset-0 h-full w-full' aria-hidden='true'>
          <rect x='0' y='0' width='480' height='270' fill='#F3F7FC' />
          <g transform='translate(104 11)'>
            {IMG.map((row, y) =>
              row.split('').map((_, x) => {
                const c = px(x, y);
                const ch = channelAt(x, y);
                const lum = Math.round(0.3 * c[0] + 0.6 * c[1] + 0.1 * c[2]);
                const raw: [number, number, number] = [0, 0, 0];
                raw[ch] = c[ch];
                const mix: [number, number, number] = [0, 1, 2].map((k) => {
                  const colour = raw[k] + (c[k] - raw[k]) * built;
                  return Math.round(colour + (lum - colour) * gray);
                }) as unknown as [number, number, number];
                return <rect key={'p' + x + y} x={x * 34} y={y * 31} width='34' height='31' fill={rgb(mix)} />;
              }),
            )}
          </g>
          <rect x='104' y='11' width='272' height='248' fill='none' stroke='#C3D1E2' strokeWidth='2' />
        </svg>
      </div>
      {labels && (
        <p className='mt-2 text-[11px] text-current opacity-70'>
          {gray > 0.5
            ? 'Each photosite only measures how much light it received.'
            : built < 0.5
              ? 'Through its filter, every photosite knows just one colour.'
              : 'Neighbouring readings are combined to estimate full colour for every output pixel.'}
        </p>
      )}
    </div>
  );
}

export const sensorDef: ModuleDef = { steps, defaultIndex: 0, Illustration, Preview };
