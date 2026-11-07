import { cn } from '@/lib/utils'

/** Native radios styled as a pill toggle or a row of tiles. */
export function RadioGroup({ legend, name, options, value, onChange, variant = 'pill', className, listClassName }) {
  return (
    <fieldset className={className}>
      <legend className="mb-1.5 text-sm font-semibold text-ink">{legend}</legend>
      <div className={cn(variant === 'pill' ? 'inline-flex rounded-full bg-line p-1' : 'grid gap-2.5', listClassName)}>
        {options.map((option) => {
          const checked = value === option.value
          return (
            <label
              key={option.value}
              className={cn(
                'relative flex min-h-11 cursor-pointer items-center justify-center text-[15px] font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky',
                variant === 'pill' && (checked ? 'rounded-full bg-navy px-5 text-white' : 'rounded-full px-5 text-navy'),
                variant === 'tile' && (checked ? 'min-h-[54px] rounded-2xl bg-navy text-white' : 'min-h-[54px] rounded-2xl border border-field bg-white text-ink hover:border-navy'),
                variant === 'choice' && (checked ? 'min-h-[54px] rounded-2xl border-2 border-navy bg-sun-soft text-navy' : 'min-h-[54px] rounded-2xl border border-field bg-white text-ink hover:border-navy'),
              )}
            >
              <input type="radio" name={name} value={option.value} checked={checked} onChange={() => onChange(option.value)} className="sr-only" />
              {option.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
