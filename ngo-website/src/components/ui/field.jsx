import { useId } from 'react'
import { cn } from '@/lib/utils'

function Shell({ id, label, optional, hint, labelClassName, className, children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className={cn('mb-1.5 block text-sm font-semibold text-ink', labelClassName)}>
        {label}
        {optional && <span className="font-normal"> (optional)</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] text-slate">{hint}</p>}
    </div>
  )
}

export function TextField({ label, optional, hint, labelClassName, className, inputClassName, ...props }) {
  const id = useId()
  return (
    <Shell id={id} label={label} optional={optional} hint={hint} labelClassName={labelClassName} className={className}>
      <input id={id} className={cn('field-control', inputClassName)} {...props} />
    </Shell>
  )
}

export function SelectField({ label, optional, hint, labelClassName, className, children, ...props }) {
  const id = useId()
  return (
    <Shell id={id} label={label} optional={optional} hint={hint} labelClassName={labelClassName} className={className}>
      <select id={id} className="field-control" {...props}>
        {children}
      </select>
    </Shell>
  )
}

export function TextAreaField({ label, optional, hint, labelClassName, className, rows = 4, ...props }) {
  const id = useId()
  return (
    <Shell id={id} label={label} optional={optional} hint={hint} labelClassName={labelClassName} className={className}>
      <textarea id={id} rows={rows} className="field-control resize-y" {...props} />
    </Shell>
  )
}

export function CheckboxField({ children, className, ...props }) {
  return (
    <label className={cn('flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm text-slate', className)}>
      <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-navy" {...props} />
      <span>{children}</span>
    </label>
  )
}
