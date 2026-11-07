import { Eyebrow } from '@/components/ui/primitives'
import { cn } from '@/lib/utils'

/** Centred white hero used by Support Us, Contact and the legal-adjacent pages. */
export function PageHero({ eyebrow, title, description, children, className }) {
  return (
    <section className={cn('pt-4 pb-10 text-center lg:pt-[52px] lg:pb-14', className)}>
      <div className="container-site">
        <div className="mx-auto max-w-[840px]">
          {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
          <h1 className="text-ink lg:[text-wrap:wrap]">{title}</h1>
          {description && <p className="mx-auto mt-5 max-w-[640px] text-slate lg:text-lg">{description}</p>}
          {children}
        </div>
      </div>
    </section>
  )
}
