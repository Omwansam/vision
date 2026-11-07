import { BrandCurve } from '@/components/ui/primitives'
import { cn } from '@/lib/utils'

/** Rounded full-width hero that runs behind the floating nav. Use with PageLayout's `overlapHero`. */
export function HeroPanel({ tone = 'ink', curve = false, children, className }) {
  return (
    <section className="px-2.5 pt-2.5 lg:px-4 lg:pt-4">
      <div className={cn('on-dark relative overflow-hidden rounded-[26px] text-white', tone === 'navy' ? 'bg-navy' : 'bg-ink')}>
        {curve && <BrandCurve className="absolute top-24 right-0 hidden h-[190px] w-[420px] lg:block" opacity={tone === 'navy' ? 0.9 : 0.45} />}
        <div className={cn('container-site relative pt-[100px] pb-10 lg:pt-[128px] lg:pb-[72px]', className)}>
          {children}
        </div>
      </div>
    </section>
  )
}
