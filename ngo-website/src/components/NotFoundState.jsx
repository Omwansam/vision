import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BarChart3, Heart, Newspaper, Sprout } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { HeroPanel } from '@/components/HeroPanel'
import { Button } from '@/components/ui/button'
import { IconTile } from '@/components/ui/primitives'

const destinations = [
  { to: '/programs', icon: Sprout, title: 'Our programs', text: 'Education, health and community resilience.' },
  { to: '/impact', icon: BarChart3, title: 'Our impact', text: 'The outcomes communities set for themselves.' },
  { to: '/news', icon: Newspaper, title: 'News & stories', text: "What's happening on the ground." },
  { to: '/donate', icon: Heart, title: 'Support us', text: 'Give, volunteer or partner with us.' },
]

/** Shared "nothing here" page for unknown routes, articles and tenders. */
export function NotFoundState({ title, message, backTo = '/', backLabel = 'Back to home', icon: Icon, children }) {
  return (
    <PageLayout overlapHero>
      <HeroPanel curve className="text-center">
        {Icon
          ? <IconTile icon={Icon} tone="sun" size={72} iconSize={32} className="rounded-[22px]" />
          : <p className="stat text-[5.5rem] text-sun lg:text-[8rem]">404</p>}
        <h1 className="mt-3">{title}</h1>
        <p className="mx-auto mt-4 max-w-[560px] text-on-dark-muted lg:text-lg">{message}</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild variant="sun" size="lg">
            <Link to={backTo}><ArrowLeft />{backLabel}</Link>
          </Button>
          {children}
        </div>
      </HeroPanel>

      <section className="section-y lg:py-[72px]">
        <div className="container-site">
          <h2 className="mb-6 text-center text-[1.75rem] text-ink lg:text-[2.25rem]">Where would you like to go?</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {destinations.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="group flex h-full flex-col items-start rounded-[22px] bg-mist p-6 transition-colors hover:bg-line">
                  <IconTile icon={item.icon} />
                  <span className="mt-4 flex items-center gap-1.5 text-[17px] font-semibold text-ink group-hover:underline">
                    {item.title} <ArrowRight size={16} aria-hidden="true" />
                  </span>
                  <span className="mt-1 text-sm leading-relaxed text-slate">{item.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageLayout>
  )
}
