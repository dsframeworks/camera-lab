import type { ModuleDef, Step, ViewProps } from '../lib/types';
import { clamp, lerpArray, useTween } from '../lib/hooks';
import Scene from '../components/Scene';

const D = [0.5, 1, 2, 4, 8, 40];
const steps: Step[] = [
  { label: '0.5 m', value: 0.5 },
  { label: '1 m', value: 1 },
  { label: '2 m', value: 2 },
  { label: '4 m', value: 4 },
  { label: '8 m', value: 8 },
  { label: 'Far', value: 40 },
];

const NEAR = 1.2;
const MID = 5;
const FAR = 40;

function blurFor(objDist: number, focusDist: number) {
  return clamp(Math.abs(1 / focusDist - 1 / objDist) * 8.5, 0, 11);
}

function Illustration({ index, labels, speedMs, reduced, note }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const df = Math.exp(lerpArray(D.map(Math.log), t));
  const travel = clamp((1 / df) * 22, 0.4, 44);
  const lensX = 266 - travel;
  const sensorX = 348;

  const spreadNear = clamp((1 / NEAR - 1 / df) * 58, -46, 46);
  const spreadFar = clamp((1 / FAR - 1 / df) * 58, -46, 46);
  const blurNear = clamp(Math.abs(spreadNear) * 0.34, 0.6, 15);
  const blurFar = clamp(Math.abs(spreadFar) * 0.34, 0.6, 15);

  const ray = (fromX: number, fromY: number, spread: number) =>
    'M ' + fromX + ' ' + fromY + ' L ' + lensX + ' 112 L ' + (sensorX + spread) + ' 150';
  const ray2 = (fromX: number, fromY: number, spread: number) =>
    'M ' + fromX + ' ' + fromY + ' L ' + lensX + ' 188 L ' + (sensorX + spread) + ' 150';

  return (
    <div>
      <svg viewBox='0 0 400 300' className='w-full' role='img' aria-label='Side view of a lens moving to change focus'>
        {/* far subject */}
        <g opacity={0.95}>
          <path d='M12 190 L44 142 L76 190 Z' fill='#6287B2' style={{ filter: 'blur(' + blurFar * 0.5 + 'px)' }} />
          {labels && <text x='44' y='206' textAnchor='middle' fill='currentColor' fontSize='11'>far</text>}
        </g>
        {/* near subject */}
        <g style={{ filter: 'blur(' + blurNear * 0.5 + 'px)' }}>
          <rect x='120' y='150' width='26' height='42' rx='11' fill='#FF8FA3' />
          <circle cx='133' cy='140' r='14' fill='#F6C89A' />
          <path d='M120 135 a13 13 0 0 1 26 0 z' fill='#4FD1C5' />
        </g>
        {labels && <text x='133' y='206' textAnchor='middle' fill='currentColor' fontSize='11'>near</text>}

        {/* light rays */}
        <g fill='none' strokeWidth='2.4' strokeLinecap='round'>
          <path d={ray(133, 136, spreadNear)} stroke='#FFC65C' opacity='0.95' />
          <path d={ray2(133, 136, spreadNear)} stroke='#FFC65C' opacity='0.95' />
          <path d={ray(44, 146, spreadFar)} stroke='#7FD1FF' opacity='0.8' />
          <path d={ray2(44, 146, spreadFar)} stroke='#7FD1FF' opacity='0.8' />
        </g>

        {/* barrel */}
        <rect x='200' y='84' width='140' height='132' rx='18' fill='#16233C' stroke='#3E5574' strokeWidth='3' opacity='0.85' />
        {/* movable lens group */}
        <g style={{ transition: 'none' }}>
          <rect x={lensX - 16} y='92' width='32' height='116' rx='14' fill='#22355A' stroke='#6B86AC' strokeWidth='2.5' />
          <ellipse cx={lensX} cy='150' rx='11' ry='50' fill='#9BDCF7' opacity='0.8' />
          <path d={'M' + (lensX - 20) + ' 78 h40'} stroke='#FFC65C' strokeWidth='4' strokeLinecap='round' />
          <path d={'M' + (lensX - 8) + ' 68 l8 -8 l8 8'} stroke='#FFC65C' strokeWidth='3' fill='none' strokeLinecap='round' strokeLinejoin='round' />
        </g>

        {/* sensor */}
        <rect x={sensorX} y='96' width='12' height='108' rx='5' fill='#4FD1C5' />
        {/* blur circles landing on the sensor */}
        <circle cx={sensorX + 6} cy='128' r={clamp(Math.abs(spreadNear) * 0.22, 2, 14)} fill='#FFC65C' opacity='0.75' />
        <circle cx={sensorX + 6} cy='176' r={clamp(Math.abs(spreadFar) * 0.22, 2, 14)} fill='#7FD1FF' opacity='0.7' />

        {labels && (
          <g fill='currentColor' fontSize='11' fontWeight='600'>
            <text x={sensorX + 6} y='222' textAnchor='middle'>sensor</text>
            <text x='268' y='240' textAnchor='middle'>lens group moves</text>
            <text x='200' y='272' fill='#B06A0C' fontSize='13'>Focus distance: {df > 20 ? 'far away' : df.toFixed(1) + ' m'}</text>
          </g>
        )}
      </svg>
      {note && <p className='mt-1 text-[11px] text-current opacity-60'>{note}</p>}
    </div>
  );
}

function Preview({ index, labels, speedMs, reduced }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const df = Math.exp(lerpArray(D.map(Math.log), t));
  const caption = df < 2 ? 'The near friend is sharp' : df < 10 ? 'The tree and house are sharp' : 'The far mountains are sharp';
  return (
    <Scene
      blurFg={blurFor(NEAR, df)}
      blurMid={blurFor(MID, df)}
      blurBg={blurFor(FAR, df)}
      labels={labels}
      caption={caption}
    />
  );
}

export const focusDef: ModuleDef = { steps, defaultIndex: 1, Illustration, Preview };
