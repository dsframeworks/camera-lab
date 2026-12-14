import { Pause, Play, RotateCcw, Repeat } from 'lucide-react';
import type { ModuleDef, Step, ViewProps } from '../lib/types';
import { clamp, usePlayer, useTween } from '../lib/hooks';
import Scene from '../components/Scene';

const STAGES = ['Subject', 'Light travels', 'Into the lens', 'Through the aperture', 'Onto the sensor', 'Picture!'];
const N = 25;

const steps: Step[] = Array.from({ length: N }, (_, i) => ({
  label: STAGES[Math.min(5, Math.floor((i / (N - 1)) * 5.999))],
  value: i,
}));

function glow(on: boolean) {
  return on ? '#FFC65C' : '#3E5574';
}

function Illustration({ index, setIndex, labels, speedMs, reduced }: ViewProps) {
  const t = useTween(index, reduced ? 0 : Math.max(120, speedMs * 0.5));
  const p = clamp(t / (N - 1), 0, 1);
  const player = usePlayer(index, setIndex, N - 1, reduced ? 3000 : 6500);

  const x = 44 + p * 376;
  const y = 176 - p * 26;
  const atSubject = p < 0.12;
  const atLens = p > 0.33 && p < 0.56;
  const atIris = p > 0.56 && p < 0.72;
  const atSensor = p > 0.74;
  const picture = clamp((p - 0.8) / 0.2, 0, 1);

  return (
    <div>
      <svg viewBox='0 0 520 300' className='w-full' role='img' aria-label='Cutaway of a camera showing light travelling from the subject to the sensor'>
        <defs>
          <radialGradient id='ov-glow'>
            <stop offset='0%' stopColor='#FFE1A3' stopOpacity='0.95' />
            <stop offset='100%' stopColor='#FFC65C' stopOpacity='0' />
          </radialGradient>
        </defs>

        {/* subject */}
        <g opacity={atSubject ? 1 : 0.92}>
          <circle cx='46' cy='150' r='34' fill={atSubject ? 'rgba(255,198,92,0.16)' : 'transparent'} />
          <rect x='40' y='160' width='10' height='40' rx='5' fill='#9A6B45' />
          <circle cx='45' cy='146' r='24' fill='#4FA05C' />
          <circle cx='30' cy='160' r='14' fill='#5CB268' />
          <circle cx='60' cy='160' r='14' fill='#43924F' />
          <rect x='20' y='198' width='54' height='8' rx='4' fill='#2B3C5C' />
        </g>

        {/* light rays */}
        <g fill='none' stroke='#FFC65C' strokeWidth='3' strokeLinecap='round' opacity='0.95'>
          <path d='M70 140 C 140 120, 170 120, 196 138' pathLength={1} strokeDasharray={clamp(p / 0.4, 0, 1) + ' 1'} />
          <path d='M70 170 C 140 170, 170 164, 196 160' pathLength={1} strokeDasharray={clamp(p / 0.4, 0, 1) + ' 1'} />
          <path d='M70 198 C 140 214, 170 206, 196 182' pathLength={1} strokeDasharray={clamp(p / 0.4, 0, 1) + ' 1'} />
        </g>

        {/* camera body */}
        <rect x='250' y='74' width='228' height='154' rx='26' fill='#16233C' stroke='#3E5574' strokeWidth='3' />
        <rect x='286' y='56' width='66' height='24' rx='10' fill='#1F304E' stroke='#3E5574' strokeWidth='3' />
        <circle cx='452' cy='98' r='7' fill='#FF8FA3' />

        {/* lens barrel */}
        <g>
          <rect x='186' y='112' width='88' height='78' rx='18' fill='#22355A' stroke={glow(atLens)} strokeWidth='3' />
          <ellipse cx='206' cy='151' rx='9' ry='31' fill='#8FD3F5' opacity='0.75' />
          <ellipse cx='240' cy='151' rx='9' ry='27' fill='#B9E6FA' opacity='0.6' />
          <rect x='186' y='112' width='88' height='8' rx='4' fill='#2E4873' />
        </g>

        {/* aperture */}
        <g>
          <rect x='296' y='104' width='14' height='94' rx='6' fill='#101B30' />
          <rect x='296' y='104' width='14' height={38 - p * 0} rx='6' fill='#44607F' stroke={glow(atIris)} strokeWidth='2.5' />
          <rect x='296' y='164' width='14' height='34' rx='6' fill='#44607F' stroke={glow(atIris)} strokeWidth='2.5' />
        </g>

        {/* inner rays to sensor */}
        <g fill='none' stroke='#FFC65C' strokeWidth='3' strokeLinecap='round'>
          <path d='M274 128 L300 140 L404 150' pathLength={1} strokeDasharray={clamp((p - 0.35) / 0.4, 0, 1) + ' 1'} />
          <path d='M274 174 L300 162 L404 150' pathLength={1} strokeDasharray={clamp((p - 0.35) / 0.4, 0, 1) + ' 1'} />
        </g>

        {/* sensor */}
        <g>
          <rect x='404' y='102' width='13' height='96' rx='5' fill='#4FD1C5' stroke={glow(atSensor)} strokeWidth='3' />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1='404' y1={110 + i * 16} x2='417' y2={110 + i * 16} stroke='#0F2A33' strokeWidth='1.6' />
          ))}
        </g>

        {/* upside-down image forming on the sensor */}
        <g opacity={picture} transform='translate(428 108)'>
          <g transform='rotate(180 22 42)'>
            <rect x='0' y='0' width='44' height='84' rx='6' fill='#BFE3F6' />
            <rect x='0' y='52' width='44' height='32' rx='0' fill='#74B45F' />
            <circle cx='33' cy='14' r='7' fill='#FFD465' />
            <path d='M2 52 L16 30 L30 52 Z' fill='#6287B2' />
            <circle cx='22' cy='60' r='7' fill='#FF8FA3' />
          </g>
          <rect x='0' y='0' width='44' height='84' rx='6' fill='none' stroke='#3E5574' strokeWidth='2' />
        </g>

        {/* travelling light packet */}
        <g>
          <circle cx={x} cy={y} r='22' fill='url(#ov-glow)' />
          <circle cx={x} cy={y} r='7' fill='#FFF3D4' />
        </g>

        {labels && (
          <g fill='currentColor' fontSize='12' fontWeight='600' fontFamily='Lexend, sans-serif'>
            <text x='46' y='232' textAnchor='middle'>Subject</text>
            <text x='230' y='210' textAnchor='middle'>Lens</text>
            <text x='303' y='248' textAnchor='middle'>Aperture</text>
            <text x='400' y='248' textAnchor='middle'>Sensor</text>
            <text x='460' y='248' textAnchor='middle'>Image</text>
            <text x='150' y='112' textAnchor='middle' fill='#B06A0C'>light</text>
          </g>
        )}
      </svg>

      <div className='mt-2 flex flex-wrap items-center gap-2'>
        <button
          onClick={player.playing ? player.pause : player.play}
          className='flex items-center gap-2 rounded-xl bg-beam px-4 py-2.5 font-display text-sm text-ink transition hover:brightness-110'
        >
          {player.playing ? <Pause size={16} /> : <Play size={16} />}
          {player.playing ? 'Pause' : 'Follow the Light'}
        </button>
        <button onClick={player.replay} className='flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-chalk transition hover:border-steel'>
          <Repeat size={16} /> Replay
        </button>
        <button onClick={player.reset} className='flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-chalk transition hover:border-steel'>
          <RotateCcw size={16} /> Reset
        </button>
        <span className='ml-auto text-xs text-steel-2'>{STAGES[Math.min(5, Math.floor(p * 5.999))]}</span>
      </div>
    </div>
  );
}

function Preview({ index, labels, speedMs, reduced }: ViewProps) {
  const t = useTween(index, reduced ? 0 : Math.max(120, speedMs * 0.5));
  const p = clamp(t / (N - 1), 0, 1);
  const form = clamp((p - 0.7) / 0.3, 0, 1);
  return (
    <div>
      <Scene
        exposure={0.35 + form * 0.65}
        blurBg={(1 - form) * 10}
        blurMid={(1 - form) * 10}
        blurFg={(1 - form) * 10}
        labels={labels}
        caption={form > 0.95 ? 'A picture is made' : 'Light is still travelling...'}
      />
    </div>
  );
}

export const overviewDef: ModuleDef = { steps, defaultIndex: 0, Illustration, Preview };
