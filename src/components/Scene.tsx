import type { ReactNode } from 'react';

type Props = {
  zoom?: number;
  origin?: string;
  exposure?: number;
  blurFg?: number;
  blurMid?: number;
  blurBg?: number;
  labels?: boolean;
  caption?: string;
  overlay?: ReactNode;
  rounded?: string;
};

/** Shared illustrated scene: character (near) -> tree & house (middle) -> mountains (far). */
export default function Scene({
  zoom = 1,
  origin = '50% 64%',
  exposure = 1,
  blurFg = 0,
  blurMid = 0,
  blurBg = 0,
  labels = true,
  caption,
  overlay,
  rounded = 'rounded-2xl',
}: Props) {
  const over = exposure > 1 ? Math.min(0.75, (exposure - 1) * 0.8) : 0;
  const under = exposure < 1 ? Math.min(0.8, (1 - exposure) * 0.95) : 0;

  return (
    <div
      className={'relative w-full overflow-hidden ring-1 ring-black/20 ' + rounded}
      style={{ aspectRatio: '16 / 9', background: '#BFE3F6' }}
    >
      <svg
        viewBox='0 0 480 270'
        className='absolute inset-0 h-full w-full'
        style={{ transform: 'scale(' + zoom + ')', transformOrigin: origin }}
        aria-hidden='true'
      >
        <defs>
          <linearGradient id='sc-sky' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='#8FD0F0' />
            <stop offset='72%' stopColor='#DAF0FB' />
          </linearGradient>
          <linearGradient id='sc-grass' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='#8CC86F' />
            <stop offset='100%' stopColor='#5FA64F' />
          </linearGradient>
        </defs>

        <g style={{ filter: blurBg ? 'blur(' + blurBg + 'px)' : undefined }}>
          <rect x='-60' y='-40' width='600' height='350' fill='url(#sc-sky)' />
          <circle cx='398' cy='52' r='34' fill='#FFE9A8' opacity='0.55' />
          <circle cx='398' cy='52' r='20' fill='#FFD465' />
          <ellipse cx='96' cy='58' rx='34' ry='14' fill='#FFFFFF' opacity='0.85' />
          <ellipse cx='122' cy='52' rx='22' ry='12' fill='#FFFFFF' opacity='0.85' />
          <ellipse cx='282' cy='40' rx='26' ry='11' fill='#FFFFFF' opacity='0.7' />
          <path d='M-10 182 L70 96 L132 182 Z' fill='#7C9DC4' />
          <path d='M70 96 L96 124 L46 124 Z' fill='#E7F2FB' />
          <path d='M96 182 L186 86 L266 182 Z' fill='#6287B2' />
          <path d='M186 86 L216 122 L156 122 Z' fill='#EDF5FC' />
          <path d='M238 182 L320 104 L402 182 Z' fill='#7C9DC4' />
          <path d='M358 182 L440 112 L520 182 Z' fill='#6287B2' />
          <rect x='-60' y='176' width='600' height='20' fill='#9FD08A' />
        </g>

        <g style={{ filter: blurMid ? 'blur(' + blurMid + 'px)' : undefined }}>
          <path d='M-60 196 Q 120 176 240 196 T 540 192 L540 232 L-60 232 Z' fill='#7FBF6A' />
          <rect x='316' y='158' width='70' height='44' rx='6' fill='#F2E4CB' />
          <path d='M310 160 L351 128 L392 160 Z' fill='#E07A64' />
          <rect x='330' y='172' width='18' height='18' rx='3' fill='#6FC4E8' />
          <rect x='358' y='174' width='16' height='28' rx='3' fill='#B2794E' />
          <rect x='134' y='162' width='12' height='46' rx='5' fill='#9A6B45' />
          <circle cx='140' cy='150' r='30' fill='#4FA05C' />
          <circle cx='118' cy='162' r='20' fill='#5CB268' />
          <circle cx='162' cy='162' r='20' fill='#43924F' />
          <rect x='-60' y='202' width='600' height='22' fill='#74B45F' />
        </g>

        <g style={{ filter: blurFg ? 'blur(' + blurFg + 'px)' : undefined }}>
          <rect x='-60' y='218' width='600' height='80' fill='url(#sc-grass)' />
          <rect x='228' y='236' width='9' height='20' rx='4' fill='#44536E' />
          <rect x='244' y='236' width='9' height='20' rx='4' fill='#44536E' />
          <rect x='221' y='196' width='40' height='46' rx='16' fill='#FF8FA3' />
          <rect x='208' y='204' width='16' height='9' rx='4' fill='#F6C89A' />
          <rect x='258' y='204' width='16' height='9' rx='4' fill='#F6C89A' />
          <circle cx='241' cy='178' r='21' fill='#F6C89A' />
          <path d='M220 172 a21 21 0 0 1 42 0 z' fill='#4FD1C5' />
          <rect x='258' y='169' width='17' height='7' rx='3' fill='#39B6AB' />
          <circle cx='234' cy='180' r='2.6' fill='#2A3550' />
          <circle cx='249' cy='180' r='2.6' fill='#2A3550' />
          <path d='M234 188 q7 6 14 0' stroke='#2A3550' strokeWidth='2.4' fill='none' strokeLinecap='round' />
          <circle cx='92' cy='244' r='5' fill='#FFE07A' />
          <circle cx='104' cy='252' r='4' fill='#FFFFFF' opacity='0.9' />
          <circle cx='386' cy='248' r='5' fill='#FF9FB2' />
        </g>
      </svg>

      {over > 0 && <div className='pointer-events-none absolute inset-0' style={{ background: 'rgba(255,252,240,' + over + ')' }} />}
      {under > 0 && <div className='pointer-events-none absolute inset-0' style={{ background: 'rgba(7,14,30,' + under + ')' }} />}
      <div className='pointer-events-none absolute inset-0' style={{ boxShadow: 'inset 0 0 60px rgba(10,16,32,0.22)' }} />
      {overlay}
      {labels && caption && (
        <div className='pointer-events-none absolute bottom-2 left-2 rounded-lg bg-ink/75 px-2.5 py-1 text-[11px] font-medium text-chalk sm:text-xs'>
          {caption}
        </div>
      )}
    </div>
  );
}
