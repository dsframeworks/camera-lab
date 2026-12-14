import type { ReactNode } from 'react';

type Props = {
  title?: string;
  badge?: string;
  active?: boolean;
  children: ReactNode;
  className?: string;
};

export default function Panel({ title, badge, active, children, className = '' }: Props) {
  return (
    <section
      className={
        'relative rounded-3xl border bg-surface/80 p-3 backdrop-blur transition-all duration-300 sm:p-4 ' +
        (active
          ? 'border-mint shadow-[0_0_0_3px_rgba(14,143,134,0.18),0_18px_40px_-22px_rgba(14,143,134,0.55)]'
          : 'border-line shadow-[0_10px_30px_-24px_rgba(17,32,58,0.5)]') +
        ' ' +
        className
      }
    >
      {(title || badge) && (
        <header className='mb-2 flex items-center justify-between gap-2'>
          {title && <h2 className='font-display text-[13px] tracking-wide text-mist uppercase'>{title}</h2>}
          {badge && <span className='rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-mint'>{badge}</span>}
        </header>
      )}
      {children}
    </section>
  );
}
