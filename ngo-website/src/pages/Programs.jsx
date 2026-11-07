import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, UsersRound } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Accent, Chip, Eyebrow, IconTile } from '@/components/ui/primitives'
import { AnimationWrapper } from '@/components/AnimationWrapper'
import { FilterPills } from '@/components/FilterPills'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapFallbackNewsArticle, mapNewsArticle, mapProgram, mapFallbackProgram } from '@/lib/mappers'
import { handleUploadImageError } from '@/lib/mediaUrl'
import { newsArticles as fallbackNews } from '@/data/news'
import { programQuotes } from '@/data/pendingContent'
import { programs as fallbackPrograms } from '@/data/programs'
import { PILLARS, parseStat, programPillar } from '@/lib/pillars'
import { cn } from '@/lib/utils'

const pillarStyles = {
  education: { tile: 'bg-mist text-ink', sub: 'text-slate', icon: 'navy' },
  health: { tile: 'on-dark bg-navy text-white', sub: 'text-on-dark-muted', icon: 'sun' },
  resilience: { tile: 'bg-mint text-forest', sub: 'text-forest', icon: 'forest' },
}

const buildSteps = [
  { n: '01', title: 'Listen', text: 'Community meetings set priorities and define success.' },
  { n: '02', title: 'Co-design', text: 'Schools, health workers and leaders shape the plan.' },
  { n: '03', title: 'Deliver', text: 'Local teams run the work, with our specialists alongside.' },
  { n: '04', title: 'Measure & hand over', text: 'Outcomes are tracked, shared and owned locally.' },
]

const storyMatchers = {
  education: /ecd|learning|school/i,
  health: /health|matern|nutrition/i,
  resilience: /resilien|relief|livelihood/i,
}

function FeaturedGallery({ program, quote }) {
  const images = program.images?.length ? program.images : [program.image]
  const [index, setIndex] = useState(0)
  // Reset when a different program is featured.
  const [shownId, setShownId] = useState(program.id)
  if (shownId !== program.id) {
    setShownId(program.id)
    setIndex(0)
  }
  const current = images[index % images.length]
  const secondary = images[(index + 1) % images.length]
  const step = (delta) => setIndex((prev) => (prev + delta + images.length) % images.length)

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
      <div className="relative h-[260px] overflow-hidden rounded-[22px] sm:h-[420px]">
        <img src={current} alt={program.title} className="size-full object-cover" onError={handleUploadImageError} />
        {images.length > 1 && (
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Previous image" className="inline-flex size-11 items-center justify-center rounded-full bg-white text-ink">
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next image" className="inline-flex size-11 items-center justify-center rounded-full bg-white text-ink">
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3 lg:gap-4">
        {images.length > 1 && (
          <img src={secondary} alt="" loading="lazy" className="hidden h-[160px] w-full rounded-[22px] object-cover sm:block" onError={handleUploadImageError} />
        )}
        <figure className="flex flex-1 flex-col justify-end rounded-[22px] bg-mint p-5 text-forest">
          <blockquote className="font-serif text-[1.0625rem] leading-snug">&ldquo;{quote.text}&rdquo;</blockquote>
          <figcaption className="mt-2 text-[13px]">{quote.name}, {quote.role}</figcaption>
        </figure>
      </div>
    </div>
  )
}

export default function Programs() {
  usePageMeta('Our Programs - Vision Mentors Group')

  const [params] = useSearchParams()
  const [filter, setFilter] = useState('all')

  const { data } = useApiData(async () => {
    const [programsRes, newsRes] = await Promise.all([
      api.getPrograms().catch(() => null),
      api.getNews({ limit: 20 }).catch(() => null),
    ])
    return {
      programs: programsRes?.data?.length ? programsRes.data.map(mapProgram) : fallbackPrograms.map(mapFallbackProgram),
      articles: newsRes?.data?.length ? newsRes.data.map(mapNewsArticle) : fallbackNews.map(mapFallbackNewsArticle),
    }
  }, [])

  const programs = data?.programs ?? fallbackPrograms.map(mapFallbackProgram)
  const articles = data?.articles ?? fallbackNews.map(mapFallbackNewsArticle)

  const counts = useMemo(() => {
    const totals = { education: 0, health: 0, resilience: 0 }
    programs.forEach((program) => { totals[programPillar(program).key] += 1 })
    return totals
  }, [programs])

  const visible = filter === 'all' ? programs : programs.filter((program) => programPillar(program).key === filter)

  // "Learn more" picks the featured program; the design's default is the health one.
  const featured =
    programs.find((program) => program.id === params.get('program'))
    ?? programs.find((program) => programPillar(program).key === 'health')
    ?? programs[0]
  const featuredPillar = featured ? programPillar(featured) : PILLARS.health
  const featuredStory = featured
    ? articles.find((article) => storyMatchers[featuredPillar.key].test(`${article.title} ${article.category}`))
    : null

  return (
    <PageLayout>
      <section className="pt-4 pb-8 lg:pt-[52px] lg:pb-12">
        <div className="container-site flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div>
            <Eyebrow className="mb-3">Our programs</Eyebrow>
            <h1 className="max-w-[640px] text-ink lg:[text-wrap:wrap]">Programs built <Accent>with</Accent> communities</h1>
          </div>
          <p className="max-w-[380px] pb-1 text-slate lg:text-[17px]">
            Every program sits under one of three connected pillars and is co-designed with the people it serves.
          </p>
        </div>
      </section>

      <section className="pb-16 lg:pb-[104px]">
        <div className="container-site">
          <ul className="grid gap-4 md:grid-cols-3">
            {Object.values(PILLARS).map((pillar) => {
              const style = pillarStyles[pillar.key]
              return (
                <li key={pillar.key}>
                  <button
                    type="button"
                    onClick={() => setFilter(pillar.key)}
                    aria-pressed={filter === pillar.key}
                    className={cn('flex min-h-[104px] w-full items-center gap-4 rounded-[22px] p-6 text-left', style.tile)}
                  >
                    <IconTile icon={pillar.icon} tone={style.icon} size={52} iconSize={24} />
                    <span>
                      <span className="block text-lg leading-snug font-semibold">{pillar.label}</span>
                      <span className={cn('block text-sm', style.sub)}>
                        {counts[pillar.key]} program{counts[pillar.key] === 1 ? '' : 's'}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          <FilterPills
            label="Filter programs by pillar"
            className="mt-8 mb-6"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All programs' },
              ...Object.values(PILLARS).map((pillar) => ({ value: pillar.key, label: pillar.short })),
            ]}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((program, idx) => {
              const pillar = programPillar(program)
              return (
                <AnimationWrapper key={program.id} animation="slide-up" delay={idx * 60} className="h-full">
                  <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-line">
                    <div className="relative">
                      <img src={program.image} alt="" loading="lazy" onError={handleUploadImageError} className="h-[210px] w-full object-cover" />
                      <Chip tone={pillar.key} className="absolute top-3.5 left-3.5">{pillar.short}</Chip>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h2 className="text-[1.375rem] leading-tight text-ink lg:text-[1.625rem]">{program.title}</h2>
                      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate">{program.description}</p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <p className="text-[13px] text-slate">{program.stats[0]}</p>
                        <Link
                          to={`/programs?program=${encodeURIComponent(program.id)}#featured`}
                          aria-label={`Learn more about ${program.title}`}
                          className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-navy underline underline-offset-4"
                        >
                          Learn more <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </AnimationWrapper>
              )
            })}
          </div>
        </div>
      </section>

      {featured && (
        <section id="featured" className="scroll-mt-28 pb-16 lg:pb-[104px]">
          <div className="container-site">
            <div className="on-dark grid gap-8 rounded-[26px] bg-ink p-5 text-white sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10">
              <div className="flex flex-col justify-center lg:py-6 lg:pl-5">
                <Eyebrow className="mb-3 text-sun">Featured program</Eyebrow>
                <h2>{featured.title}</h2>
                <p className="mt-4 text-on-dark-muted">{featured.description}</p>
                <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {featured.stats.map((stat) => {
                    const parsed = parseStat(stat)
                    return (
                      <div key={stat} className="flex flex-col-reverse justify-end rounded-2xl bg-navy/50 p-4">
                        <dt className="mt-1 text-[13px] leading-snug text-on-dark-muted">{parsed.label}</dt>
                        {parsed.value && <dd className="stat text-[1.75rem] text-sun">{parsed.value}</dd>}
                      </div>
                    )
                  })}
                </dl>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild variant="sun">
                    <Link to={`/donate?program=${featuredPillar.designation}#donate`}>Support this program</Link>
                  </Button>
                  {featuredStory && (
                    <Button asChild variant="outline-light">
                      <Link to={`/news/${featuredStory.id}`}>Read the story</Link>
                    </Button>
                  )}
                </div>
              </div>
              <FeaturedGallery program={featured} quote={programQuotes[featuredPillar.key]} />
            </div>
          </div>
        </section>
      )}

      <section className="pb-16 lg:pb-[104px]">
        <div className="container-site">
          <h2 className="mb-8 text-ink">How every program is built</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {buildSteps.map((step, idx) => {
              const last = idx === buildSteps.length - 1
              return (
                <li key={step.n} className={cn('rounded-[22px] p-6', last ? 'bg-sun text-ink' : 'bg-mist')}>
                  <p className={cn('stat text-[2rem]', last ? 'text-navy' : 'text-sky')}>{step.n}</p>
                  <h3 className="mt-2 font-sans text-base font-semibold text-ink lg:text-[17px]">{step.title}</h3>
                  <p className={cn('mt-1.5 text-sm leading-relaxed', last ? 'text-ink' : 'text-slate')}>{step.text}</p>
                </li>
              )
            })}
          </ol>

          <div className="mt-4 grid gap-4 rounded-[26px] bg-mist-soft p-6 lg:grid-cols-[1fr_1fr_auto] lg:items-center lg:p-8">
            <div className="flex items-start gap-4">
              <IconTile icon={MapPin} />
              <div>
                <h3 className="font-sans text-lg font-semibold text-ink lg:text-lg">2 Counties</h3>
                <p className="text-sm leading-relaxed text-slate">Strategic focus areas for maximum impact and community engagement</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <IconTile icon={UsersRound} />
              <div>
                <h3 className="font-sans text-lg font-semibold text-ink lg:text-lg">45+ Communities</h3>
                <p className="text-sm leading-relaxed text-slate">Sustained partnerships creating local ownership and sustainability</p>
              </div>
            </div>
            <Button asChild><Link to="/donate#donate">Support our programs</Link></Button>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
