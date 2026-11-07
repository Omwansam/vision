import { cn } from '@/lib/utils'

export function FilterPills({ label, options, value, onChange, className }) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => {
        const id = option.value ?? option
        const text = option.label ?? option
        const active = value === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(id)}
            className={cn(
              'inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors',
              active ? 'bg-navy text-white' : 'bg-mist text-navy hover:bg-line',
            )}
          >
            {text}
            {option.count !== undefined && (
              <span className={cn('rounded-full px-2 text-xs leading-5', active ? 'bg-sun text-ink' : 'bg-line text-navy')}>
                {option.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
