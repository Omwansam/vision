import { Eyebrow } from '@/components/ui/primitives'
import { cn } from '@/lib/utils'

export function SectionHeading({ eyebrow, title, description, centered = false, className = '' }) {
  return (
    <div className={cn('mb-8 lg:mb-10', centered && 'mx-auto max-w-2xl text-center', className)}>
      {eyebrow && <Eyebrow className="mb-2">{eyebrow}</Eyebrow>}
      <h2 className="text-ink">{title}</h2>
      {description && <p className="mt-3 text-slate lg:text-[17px]">{description}</p>}
    </div>
  )
}
