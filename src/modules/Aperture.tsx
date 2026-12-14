import type { ModuleDef, Step, ViewProps } from '../lib/types';
import { clamp, lerpArray, lerpArrayLog, useTween } from '../lib/hooks';
import Scene from '../components/Scene';

const F = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
const steps: Step[] = F.map((f) => ({ label: 'f/' + f, value: f }));

const EXPOSURE = [1.5, 1.38, 1.25, 1.12, 1.0, 0.87, 0.76, 0.64];
const BLUR_BG = [9, 7.4, 6, 4.6, 3.2, 2.1, 1.3, 0.5];
const BLUR_MID = [4.6, 3.7, 2.9, 2.1, 1.4, 0.9, 0.5, 0.15];

const BLADES = 8;

/** Real iris geometry: every blade is its own path, rotating and sweeping as the hole changes. */
function bladePaths(r: number, R: number, phase: number, lean: number) {
  const out: string[] = [];
  const stepA = (Math.PI * 2) / BLADES;
  const rm = (r + R) / 2;
  const pt = (a: number, rad: number) => [rad * Math.cos(a), rad * Math.sin(a)];
  for (let k = 0; k < BLADES; k++) {
    const a0 = phase + k * stepA;
    const a1 = phase + (k + 1) * stepA;
    const [v0x, v0y] = pt(a0, r);
    const [v1x, v1y] = pt(a1, r);
    const [o0x, o0y] = pt(a0 - lean, R);
    const [o1x, o1y] = pt(a1 - lean, R);
    const [c0x, c0y] = pt(a0 - lean * 0.45, rm);
    const [c1x, c1y] = pt(a1 - lean * 0.45, rm);
    out.push(
      'M ' + v0x.toFixed(2) + ' ' + v0y.toFixed(2) +
      ' Q ' + c0x.toFixed(2) + ' ' + c0y.toFixed(2) + ' ' + o0x.toFixed(2) + ' ' + o0y.toFixed(2) +
      ' A ' + R + ' ' + R + ' 0 0 1 ' + o1x.toFixed(2) + ' ' + o1y.toFixed(2) +
      ' Q ' + c1x.toFixed(2) + ' ' + c1y.toFixed(2) + ' ' + v1x.toFixed(2) + ' ' + v1y.toFixed(2) + ' Z',
    );
  }
  return out;
}

export function Iris({ f, className = 'w-full max-w-[420px]' }: { f: number; className?: string }) {
  const R = 108;
  const r = clamp((1.4 / f) * 0.82 * R, 3, R * 0.84);
  const openT = r / (0.82 * R);
  const phase = -Math.PI / 2 + (1 - openT) * ((Math.PI * 2) / BLADES) * 0.9;
  const paths = bladePaths(r, R + 6, phase, 0.62);

  return (
    <svg viewBox='-132 -132 264 264' className={className} role='img' aria-label={'Aperture blades at f/' + f.toFixed(1)}>
      <defs>
        <radialGradient id='ap-hole'>
          <stop offset='0%' stopColor='#FFF6DF' />
          <stop offset='60%' stopColor='#FFD98A' />
          <stop offset='100%' stopColor='#F0A93D' />
        </radialGradient>
        <linearGradient id='ap-blade' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#5A7496' />
          <stop offset='100%' stopColor='#2C4162' />
        </linearGradient>
        <clipPath id='ap-clip'>
          <circle cx='0' cy='0' r='112' />
        </clipPath>
      </defs>

      <circle cx='0' cy='0' r='126' fill='#101B30' />
      <circle cx='0' cy='0' r='126' fill='none' stroke='#3E5574' strokeWidth='5' />
      <circle cx='0' cy='0' r='112' fill='url(#ap-hole)' />

      <g clipPath='url(#ap-clip)'>
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill='url(#ap-blade)'
            stroke='#8CA7C9'
            strokeWidth='1.2'
            strokeLinejoin='round'
            opacity={i % 2 === 0 ? 1 : 0.93}
          />
        ))}
      </g>

      <circle cx='0' cy='0' r='112' fill='none' stroke='#0C1526' strokeWidth='3' />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={Math.cos((i * Math.PI) / 2 + 0.78) * 120} cy={Math.sin((i * Math.PI) / 2 + 0.78) * 120} r='4' fill='#4A5F80' />
      ))}
    </svg>
  );
}

function Illustration({ index, labels, speedMs, reduced, note }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const f = lerpArrayLog(F, t);
  const light = clamp(Math.pow(1.4 / f, 2), 0.01, 1);

  return (
    <div className='flex flex-col items-center'>
      <Iris f={f} />
      <div className='mt-1 flex w-full max-w-sm items-center gap-3'>
        <span className='font-display text-3xl text-beam tabular-nums'>f/{f < 10 ? f.toFixed(1) : Math.round(f)}</span>
        <div className='flex-1'>
          {labels && <p className='mb-1 text-[11px] text-current opacity-70'>Light getting in</p>}
          <div className='h-3 w-full overflow-hidden rounded-full bg-surface-2'>
            <div className='h-full rounded-full bg-gradient-to-r from-beam-soft to-beam transition-[width] duration-200' style={{ width: Math.max(4, light * 100) + '%' }} />
          </div>
        </div>
      </div>
      {labels && note && <p className='mt-2 text-center text-[11px] text-current opacity-60'>{note}</p>}
    </div>
  );
}

function Preview({ index, labels, speedMs, reduced }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const f = lerpArrayLog(F, t);
  const exposure = lerpArray(EXPOSURE, t);
  const blurBg = lerpArray(BLUR_BG, t);
  const blurMid = lerpArray(BLUR_MID, t);
  const wide = t < 3.5;
  return (
    <Scene
      exposure={exposure}
      blurBg={blurBg}
      blurMid={blurMid}
      labels={labels}
      caption={'f/' + (f < 10 ? f.toFixed(1) : Math.round(f)) + (wide ? ' — brighter, soft background' : ' — darker, more of the scene is sharp')}
    />
  );
}

export const apertureDef: ModuleDef = { steps, defaultIndex: 2, Illustration, Preview };
