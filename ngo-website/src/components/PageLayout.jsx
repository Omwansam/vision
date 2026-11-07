import { Navigation } from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { BackToTop } from '@/components/BackToTop'
import { cn } from '@/lib/utils'

/**
 * The floating nav takes no space in the page, so `main` reserves room for it.
 * Pages whose hero runs behind the nav pass `overlapHero` and pad the hero instead.
 */
export function PageLayout({ children, className = 'bg-white', navVariant = 'floating', overlapHero = false, footerVariant = 'compact', newsletter = false }) {
  const reserveNavSpace = navVariant === 'floating' && !overlapHero

  return (
    <div className={`min-h-screen flex flex-col ${className}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-full focus:bg-navy focus:px-5 focus:text-white"
      >
        Skip to main content
      </a>
      <Navigation variant={navVariant} />
      <main id="main-content" className={cn('flex-1', reserveNavSpace && 'pt-[92px] print:pt-0 lg:pt-24')}>
        {children}
      </main>
      <Footer variant={footerVariant} newsletter={newsletter} />
      <BackToTop />
    </div>
  )
}
