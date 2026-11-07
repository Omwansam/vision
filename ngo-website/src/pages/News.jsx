import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Newspaper, Search } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Accent, Eyebrow, Todo } from '@/components/ui/primitives'
import { FilterPills } from '@/components/FilterPills'
import { NewsCard } from '@/components/NewsCard'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapNewsArticle, mapFallbackNewsArticle } from '@/lib/mappers'
import { newsArticles as fallbackNews } from '@/data/news'
import { pendingContent } from '@/data/pendingContent'

const PAGE_SIZE = 6
const MEDIA_EMAIL = 'media@visionmentorsgroup.org'

function UpcomingEvents() {
  const events = pendingContent.upcomingEvents
  return (
    <div className="rounded-[26px] bg-mist-soft p-5 sm:p-8">
      <h2 className="text-[1.75rem] text-ink lg:text-[2rem]">Upcoming events</h2>
      <ul className="mt-5 space-y-3">
        {events.length > 0 ? (
          events.map((event) => (
            <li key={event.title} className="flex items-center gap-4 rounded-[18px] bg-white p-3.5">
              <span className="on-dark flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-navy text-white">
                <span className="text-xl leading-none font-semibold">{event.day}</span>
                <span className="mt-0.5 text-[11px] text-sun">{event.month}</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{event.title}</p>
                <p className="text-[13px] text-slate">{event.venue}</p>
              </div>
              <Button asChild variant="mist" size="sm"><a href={event.href}>Details</a></Button>
            </li>
          ))
        ) : (
          <li className="rounded-[18px] bg-white p-5 text-slate">
            <Todo>add upcoming events (date, title, venue, link) in data/pendingContent.js</Todo>
          </li>
        )}
      </ul>
    </div>
  )
}

export default function News() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)

  const { data: articles = fallbackNews.map(mapFallbackNewsArticle) } = useApiData(async () => {
    try {
      const res = await api.getNews({ limit: 50 })
      return res.data?.length ? res.data.map(mapNewsArticle) : fallbackNews.map(mapFallbackNewsArticle)
    } catch {
      return fallbackNews.map(mapFallbackNewsArticle)
    }
  }, [])

  usePageMeta(
    'News & Updates - Vision Mentors Group',
    'Latest news, program updates, and announcements from Vision Mentors Group in Kenya.',
  )

  const categories = useMemo(() => {
    const unique = [...new Set(articles.map((a) => a.category))]
    return ['All', ...unique]
  }, [articles])

  const featured = useMemo(() => articles.find((a) => a.isFeatured) || articles[0], [articles])
  const sideArticles = useMemo(() => articles.filter((a) => a.id !== featured?.id).slice(0, 3), [articles, featured])

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return articles.filter((article) => {
      const matchesCategory = activeCategory === 'All' || article.category === activeCategory
      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, searchQuery, articles])

  const pageCount = Math.max(1, Math.ceil(filteredArticles.length / PAGE_SIZE))
  const pageArticles = filteredArticles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const searching = searchQuery.trim().length > 0

  const goToPage = (next) => {
    setPage(next)
    document.getElementById('latest')?.scrollIntoView()
  }

  return (
    <PageLayout>
      <section className="pt-4 pb-8 lg:pt-[52px] lg:pb-10">
        <div className="container-site">
          <Eyebrow className="mb-3">News &amp; stories</Eyebrow>
          <h1 className="text-ink">What's happening <Accent>on the ground</Accent></h1>
          <div className="relative mt-6 max-w-[340px]">
            <label htmlFor="news-search" className="sr-only">Search news</label>
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate" />
            <input
              id="news-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              placeholder="Search news"
              className="field-control rounded-full pl-10"
            />
          </div>
        </div>
      </section>

      {!searching && featured && (
        <section className="pb-10 lg:pb-14">
          <div className="container-site grid gap-4 lg:grid-cols-[minmax(0,1.41fr)_minmax(0,1fr)]">
            <NewsCard article={featured} variant="featured" />
            <div className="flex flex-col gap-4">
              {sideArticles.map((article) => (
                <NewsCard key={article.id} article={article} variant="side" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="latest" className="scroll-mt-24 pb-16 lg:pb-[72px]">
        <div className="container-site">
          <div className="flex flex-col gap-4 border-t border-line pt-8 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-[2rem] text-ink lg:text-[2.25rem]">Latest</h2>
            <FilterPills
              label="Filter news by category"
              options={categories}
              value={activeCategory}
              onChange={(next) => {
                setActiveCategory(next)
                setPage(1)
              }}
            />
          </div>

          {pageArticles.length > 0 ? (
            <div className="mt-6 grid gap-x-4 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
              {pageArticles.map((article) => (
                <NewsCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[22px] bg-mist p-12 text-center">
              <Newspaper size={40} aria-hidden="true" className="mx-auto text-slate" />
              <h3 className="mt-3 text-ink">No articles found</h3>
              <p className="mt-1 text-slate">Try a different category or search term.</p>
            </div>
          )}

          {pageCount > 1 && (
            <nav aria-label="News pages" className="mt-10 flex justify-center gap-2">
              <Button variant="mist" size="icon" disabled={page === 1} onClick={() => goToPage(page - 1)} aria-label="Previous page"><ArrowLeft /></Button>
              {Array.from({ length: pageCount }, (_, idx) => idx + 1).map((n) => (
                <Button
                  key={n}
                  size="icon"
                  variant={n === page ? 'default' : 'mist'}
                  aria-current={n === page ? 'page' : undefined}
                  aria-label={`Page ${n}`}
                  onClick={() => goToPage(n)}
                >
                  {n}
                </Button>
              ))}
              <Button variant="mist" size="icon" disabled={page === pageCount} onClick={() => goToPage(page + 1)} aria-label="Next page"><ArrowRight /></Button>
            </nav>
          )}
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site grid items-start gap-4 lg:grid-cols-[minmax(0,1.39fr)_minmax(0,1fr)] lg:gap-8">
          <UpcomingEvents />
          <div className="space-y-4">
            <div className="on-dark rounded-[26px] bg-navy p-6 text-white lg:p-8">
              <h2 className="text-[1.625rem]">Get stories in your inbox</h2>
              <p className="mt-1.5 mb-4 text-sm text-on-dark-muted">A short monthly update from the field. No spam.</p>
              <NewsletterSignup variant="inline" />
            </div>
            <div className="rounded-[26px] bg-mint p-6 text-forest lg:p-8">
              <h2 className="text-[1.625rem]">Media &amp; press</h2>
              <p className="mt-1.5 mb-4 text-sm">Logos, fact sheet and approved photos for journalists.</p>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="forest"><a href={`mailto:${MEDIA_EMAIL}?subject=${encodeURIComponent('Media kit request')}`}>Request media kit</a></Button>
                <Button asChild variant="white" className="text-forest"><a href={`mailto:${MEDIA_EMAIL}?subject=${encodeURIComponent('Press enquiry')}`}>Press enquiries</a></Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
