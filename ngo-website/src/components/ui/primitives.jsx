import { cn } from '@/lib/utils'

/** Small caps label above a heading (13 caps +8% in the style guide). */
export function Eyebrow({ children, className, as: Tag = 'p' }) {
  return <Tag className={cn('eyebrow text-sky', className)}>{children}</Tag>
}

/** Italic orange emphasis inside a display headline. */
export function Accent({ children, className }) {
  return <em className={cn('font-serif italic text-orange', className)}>{children}</em>
}

const chipTones = {
  white: 'bg-white text-navy',
  mist: 'bg-mist text-navy',
  education: 'bg-sun-soft text-sun-ink',
  health: 'bg-mint-soft text-forest',
  resilience: 'bg-mist text-navy',
  sun: 'bg-sun text-ink',
}

export function Chip({ tone = 'white', className, children }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold leading-5', chipTones[tone], className)}>
      {children}
    </span>
  )
}

const iconTones = {
  navy: 'bg-navy text-sun',
  sun: 'bg-sun text-navy',
  forest: 'bg-forest text-mint',
  white: 'bg-white text-navy',
}

export function IconTile({ icon: Icon, tone = 'navy', size = 48, iconSize = 22, className }) {
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 items-center justify-center rounded-[14px]', iconTones[tone], className)}
      style={size ? { width: size, height: size } : undefined}
    >
      <Icon size={iconSize} />
    </span>
  )
}

export function ProgressBar({ value, label, className, barClassName, trackClassName }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-line', trackClassName, className)}
    >
      <div className={cn('h-full rounded-full bg-sky', barClassName)} style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  )
}

/**
 * Marks a spot where the design needs content the site does not have yet.
 * Deliberately visible on the page; `grep -rn "<Todo" src` lists them all.
 */
export function Todo({ children, className }) {
  return (
    <span
      data-todo
      className={cn('inline-block rounded-md border border-dashed border-current px-1.5 py-0.5 text-[0.8125rem] font-medium leading-snug', className)}
    >
      TODO: {children}
    </span>
  )
}

/** The hand-drawn sun-yellow line on brand cards. Purely decorative. */
export function BrandCurve({ className, opacity = 1 }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 120" fill="none" preserveAspectRatio="none" className={cn('pointer-events-none', className)} style={{ opacity }}>
      <path
        d="M4 112C42 106 70 62 86 28c10-20 28-24 36 2 9 30 8 70 34 76 26 6 54-24 80-84"
        stroke="var(--sun)"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  )
}
