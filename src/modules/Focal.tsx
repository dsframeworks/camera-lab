import type { ModuleDef, Step, ViewProps } from '../lib/types';
import { clamp, lerpArrayLog, useTween } from '../lib/hooks';
import Scene from '../components/Scene';

const MM = [18, 24, 35, 50, 85, 135];
const steps: Step[] = MM.map((m) => ({ label: m + ' mm', value: m }));

function Illustration({ index, labels, speedMs, reduced, note }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const mm = lerpArrayLog(MM, t);

  const sensorX = 352;
  const halfH = 26;
  const wallX = 54;
  const wallTop = 34;
  const wallBottom = 266;

  // framing is driven by the real 1/focal-length relationship, then the lens
  // geometry is derived from it so the diagram stays consistent
  const halfAtWall = clamp(116 * (18 / mm), 24, 116);
  const fpx = (halfH * (sensorX - wallX)) / (halfAtWall + halfH);
  const nodeX = sensorX - fpx;
  const aov = (2 * Math.atan(18 / mm) * 180) / Math.PI;

  const barrelLeft = nodeX - fpx * 0.34 - 8;
  const e1 = barrelLeft + 22;
  const e2 = (barrelLeft + sensorX) / 2;
  const e3 = sensorX - 22;

  return (
    <div>
      <svg viewBox='0 0 400 300' className='w-full' role='img' aria-label='Zoom lens with moving elements and a field of view cone'>
        {/* the scene, seen edge-on */}
        <g>
          <rect x={wallX - 32} y={wallTop} width='32' height={wallBottom - wallTop} rx='8' fill='#8FD0F0' />
          <rect x={wallX - 32} y='136' width='32' height={wallBottom - 136} fill='#7FBF6A' />
          <path d={'M' + (wallX - 30) + ' 136 l14 -28 l14 28 z'} fill='#6287B2' />
          <circle cx={wallX - 16} cy='66' r='8' fill='#FFD465' />
          <circle cx={wallX - 16} cy='150' r='10' fill='#FF8FA3' />
          <circle cx={wallX - 16} cy='141' r='5' fill='#4FD1C5' />
          <path d={'M' + (wallX - 27) + ' 226 l11 -20 l11 20 z'} fill='#4FA05C' />

          {/* dim everything outside the frame */}
          <rect x={wallX - 32} y={wallTop} width='32' height={Math.max(0, 150 - halfAtWall - wallTop)} fill='#070D1A' opacity='0.76' />
          <rect x={wallX - 32} y={150 + halfAtWall} width='32' height={Math.max(0, wallBottom - (150 + halfAtWall))} fill='#070D1A' opacity='0.76' />
          <rect
            x={wallX - 33}
            y={150 - halfAtWall}
            width='34'
            height={halfAtWall * 2}
            fill='none'
            stroke='#FFC65C'
            strokeWidth='2.5'
          />
        </g>

        {/* field of view */}
        <path
          d={'M' + wallX + ' ' + (150 - halfAtWall) + ' L ' + nodeX + ' 150 L ' + wallX + ' ' + (150 + halfAtWall) + ' Z'}
          fill='#FFC65C'
          opacity='0.1'
        />
        <g fill='none' stroke='#FFC65C' strokeWidth='2.4' strokeLinecap='round'>
          <path d={'M' + wallX + ' ' + (150 - halfAtWall) + ' L ' + nodeX + ' 150 L ' + sensorX + ' ' + (150 + halfH)} />
          <path d={'M' + wallX + ' ' + (150 + halfAtWall) + ' L ' + nodeX + ' 150 L ' + sensorX + ' ' + (150 - halfH)} />
        </g>

        {/* zoom barrel */}
        <rect x={barrelLeft} y='104' width={sensorX - barrelLeft - 8} height='92' rx='16' fill='#16233C' stroke='#3E5574' strokeWidth='3' />
        <ellipse cx={e1} cy='150' rx='9' ry='36' fill='#9BDCF7' opacity='0.9' />
        <ellipse cx={e2} cy='150' rx='8' ry='27' fill='#7FC7EC' opacity='0.85' />
        <ellipse cx={e3} cy='150' rx='7' ry='20' fill='#BDEBFC' opacity='0.8' />
        <rect x={e1 - 11} y='96' width='22' height='9' rx='4' fill='#55708F' />
        <rect x={e2 - 9} y='96' width='18' height='9' rx='4' fill='#3E5574' />

        {/* sensor */}
        <rect x={sensorX} y={150 - halfH} width='12' height={halfH * 2} rx='5' fill='#4FD1C5' />

        {labels && (
          <g fill='currentColor' fontSize='11' fontWeight='600'>
            <text x={wallX - 16} y='284' textAnchor='middle'>scene</text>
            <text x={sensorX + 6} y='204' textAnchor='middle'>sensor</text>
            <text x='210' y='26' textAnchor='middle' fill='#B06A0C' fontSize='15'>
              {Math.round(mm)} mm &#183; about {Math.round(aov)}&#176; wide
            </text>
            <text x='220' y='284' textAnchor='middle'>camera stays in the same place</text>
          </g>
        )}
      </svg>
      {note && <p className='mt-1 text-[11px] text-current opacity-60'>{note}</p>}
    </div>
  );
}

function Preview({ index, labels, speedMs, reduced }: ViewProps) {
  const t = useTween(index, reduced ? 0 : speedMs);
  const mm = lerpArrayLog(MM, t);
  const zoom = mm / 18;
  return (
    <Scene
      zoom={zoom}
      origin='50% 72%'
      blurBg={0.3}
      labels={labels}
      caption={Math.round(mm) + ' mm \u2014 ' + (mm < 40 ? 'wider view, you see more' : 'tighter view, you see less')}
    />
  );
}

export const focalDef: ModuleDef = { steps, defaultIndex: 0, Illustration, Preview };
