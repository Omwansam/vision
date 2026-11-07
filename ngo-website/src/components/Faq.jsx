import { cn } from '@/lib/utils'

/** Native <details> disclosure list: keyboard and screen-reader support built in. */
export function Faq({ items, name, defaultOpen, className, itemClassName }) {
  return (
    <div className={cn('space-y-3', className)}>
      {items.map((item, idx) => (
        <details key={item.q} name={name} open={defaultOpen === idx} className={cn('rounded-2xl bg-mist px-5', itemClassName)}>
          <summary className="min-h-11 py-3.5 text-[15px] font-semibold leading-snug text-ink">{item.q}</summary>
          <div className="pb-4 text-[15px] leading-relaxed text-slate">{item.a}</div>
        </details>
      ))}
    </div>
  )
}
