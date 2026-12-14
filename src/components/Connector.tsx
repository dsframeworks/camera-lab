type Props = { active?: boolean; vertical?: boolean; label?: string };

/** Subtle arrow that links control -> mechanism -> preview. */
export default function Connector({ active, vertical, label }: Props) {
  const color = active ? '#FFC65C' : '#3E5574';
  if (vertical) {
    return (
      <div className='flex flex-col items-center py-1' aria-hidden='true'>
        <svg width='22' height='30' viewBox='0 0 22 30'>
          <line x1='11' y1='2' x2='11' y2='18' stroke={color} strokeWidth='3' strokeLinecap='round' className={active ? 'fs-flow' : ''} />
          <path d='M11 28 L4 17 L18 17 Z' fill={color} />
        </svg>
        {label && (
          <span className='mt-0.5 text-[10px] font-medium' style={{ color }}>
            {label}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className='flex flex-col items-center justify-center px-1' aria-hidden='true'>
      <svg width='34' height='20' viewBox='0 0 34 20'>
        <line x1='2' y1='10' x2='21' y2='10' stroke={color} strokeWidth='3' strokeLinecap='round' className={active ? 'fs-flow' : ''} />
        <path d='M32 10 L21 3.5 L21 16.5 Z' fill={color} />
      </svg>
      {label && (
        <span className='text-[10px] font-medium whitespace-nowrap' style={{ color }}>
          {label}
        </span>
      )}
    </div>
  );
}
