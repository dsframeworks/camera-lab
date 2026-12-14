import type { ModuleDef, Step, ViewProps } from '../lib/types';
import { clamp, lerpArray, useClock, useTween } from '../lib/hooks';
import Scene from '../components/Scene';

const SH = [1 / 30, 1 / 60, 1 / 125, 1 / 250, 1 / 500];
const steps: Step[] = [
  { label: '1/30', value: 1 / 30 },
  { label: '1/60', value: 1 / 60 },
  { label: '1/125', value: 1 / 125 },
  { label: '1/250', value: 1 / 250 },
  { label: '1/500', value: 1 / 500 },
];

const EXPOSURE = [1.46, 1.3, 1.12, 0.94, 0.76];
const FPS = [24, 30, 60];

function disabled(e: { fps: number }) {
  const out: number[] = [];
  SH.forEach((s, i) => {
    if (s > 1 / e.fps + 1e-6) out.push(i);
  });
  return out;
}

function Illustration({ index, labels, speedMs, reduced, extras, setExtras, note }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const sec = Math.exp(lerpArray(SH.map(Math.log), t));
  const frame = 1 / extras.fps;
  const openFrac = clamp(sec / frame, 0.02, 1);
  const clock = useClock(!reduced);
  const cyclePos = (clock / 2.2) % 1;
  const open = cyclePos < openFrac;
  const ballX = 46 + (((clock * 0.34) % 1) * 268);
  const trail = clamp(sec * 1500, 2, 70);
  const discAngle = (clock * 140) % 360;

  return (
    <div>
      <svg viewBox='0 0 380 300' className='w-full' role='img' aria-label='Shutter, exposure time bar and a moving ball'>
        {/* sensor + curtain */}
        <g>
          <rect x='26' y='24' width='150' height='96' rx='12' fill='#0F1A2E' stroke='#3E5574' strokeWidth='3' />
          <rect x='34' y='32' width='134' height='80' rx='8' fill={open ? '#FFD98A' : '#17253E'} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={34 + i * 19} y1='32' x2={34 + i * 19} y2='112' stroke='#0C1526' strokeWidth='1' opacity='0.5' />
          ))}
          <rect x='34' y='32' width='134' height={open ? 0 : 80} rx='8' fill='#2C4162' />
          <rect x='34' y={open ? 24 : 104} width='134' height='10' rx='5' fill='#55708F' />
          {labels && (
            <text x='101' y='136' textAnchor='middle' fill='currentColor' fontSize='12' fontWeight='600'>
              Sensor + shutter
            </text>
          )}
        </g>

        {/* rotating disc analogy */}
        {extras.disc && (
          <g transform='translate(282 72)'>
            <circle r='46' fill='#17253E' stroke='#3E5574' strokeWidth='3' />
            <g transform={'rotate(' + discAngle + ')'}>
              <path d={'M0 0 L46 0 A46 46 0 0 1 ' + (46 * Math.cos(Math.PI * openFrac * 2)).toFixed(1) + ' ' + (46 * Math.sin(Math.PI * openFrac * 2)).toFixed(1) + ' Z'} fill='#FFD98A' />
            </g>
            <circle r='7' fill='#55708F' />
            {labels && (
              <text y='64' textAnchor='middle' fill='currentColor' fontSize='10'>
                Film-camera analogy
              </text>
            )}
          </g>
        )}

        {/* exposure bar */}
        <g>
          <rect x='26' y='164' width='326' height='26' rx='13' fill='#17253E' stroke='#3E5574' strokeWidth='2' />
          <rect x='28' y='166' width={Math.max(6, 322 * openFrac)} height='22' rx='11' fill='#FFC65C' />
          {labels && (
            <>
              <text x='26' y='156' fill='currentColor' fontSize='12' fontWeight='600'>
                One frame at {extras.fps} fps = 1/{extras.fps} s
              </text>
              <text x='352' y='156' textAnchor='end' fill='#B06A0C' fontSize='12' fontWeight='600'>
                open {Math.round(openFrac * 100)}% of the frame
              </text>
            </>
          )}
        </g>

        {/* moving ball with smear */}
        <g>
          <rect x='26' y='216' width='326' height='56' rx='16' fill='#101B30' stroke='#27385A' strokeWidth='2' />
          <rect x={clamp(ballX - trail, 30, 346)} y='236' width={Math.min(trail, ballX - 30)} height='18' rx='9' fill='#FF8FA3' opacity='0.4' />
          <circle cx={clamp(ballX, 30, 346)} cy='245' r='11' fill='#FF8FA3' />
          {labels && (
            <text x='189' y='292' textAnchor='middle' fill='currentColor' fontSize='11'>
              The ball always moves at the same speed
            </text>
          )}
        </g>
      </svg>

      <div className='mt-1 flex flex-wrap items-center gap-2'>
        <span className='text-xs text-steel-2'>Frame rate</span>
        <div className='flex overflow-hidden rounded-xl border border-line'>
          {FPS.map((f) => (
            <button
              key={f}
              onClick={() => setExtras({ fps: f })}
              className={'px-3 py-2 text-sm transition ' + (extras.fps === f ? 'bg-mint text-ink font-semibold' : 'bg-surface-2 text-mist hover:text-chalk')}
            >
              {f} fps
            </button>
          ))}
        </div>
        <button
          onClick={() => setExtras({ disc: !extras.disc })}
          className={'rounded-xl border px-3 py-2 text-sm transition ' + (extras.disc ? 'border-beam text-beam' : 'border-line bg-surface-2 text-mist hover:text-chalk')}
        >
          {extras.disc ? 'Hide' : 'Show'} spinning disc
        </button>
      </div>
      {note && <p className='mt-2 text-[11px] text-current opacity-60'>{note}</p>}
    </div>
  );
}

function Preview({ index, labels, speedMs, reduced }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const sec = Math.exp(lerpArray(SH.map(Math.log), t));
  const exposure = lerpArray(EXPOSURE, t);
  const clock = useClock(!reduced);
  const x = 40 + ((clock * 0.3) % 1) * 400;
  const trail = clamp(sec * 2600, 3, 110);
  const ghosts = [0, 1, 2, 3, 4, 5];

  const overlay = (
    <svg viewBox='0 0 480 270' className='absolute inset-0 h-full w-full' aria-hidden='true'>
      {ghosts.map((g) => (
        <circle key={g} cx={x - (trail * g) / ghosts.length} cy='210' r='15' fill='#FF8FA3' opacity={0.5 * (1 - g / ghosts.length)} />
      ))}
      <circle cx={x} cy='210' r='15' fill='#FF6E8A' stroke='#FFFFFF' strokeWidth='2' />
    </svg>
  );

  return (
    <Scene
      exposure={exposure}
      labels={labels}
      overlay={overlay}
      caption={sec > 1 / 90 ? 'Longer exposure — the ball smears' : 'Shorter exposure — the ball looks sharper'}
    />
  );
}

export const shutterDef: ModuleDef = { steps, defaultIndex: 2, disabled, Illustration, Preview };
