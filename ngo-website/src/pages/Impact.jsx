import { Link } from 'react-router-dom'
import { ArrowRight, Download, Quote } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Eyebrow, IconTile, ProgressBar, Todo } from '@/components/ui/primitives'
import { AnimationWrapper } from '@/components/AnimationWrapper'
import { DocRow } from '@/components/DocRow'
import { HeroPanel } from '@/components/HeroPanel'
import { KenyaMap } from '@/components/KenyaMap'
import { PartnerLogos } from '@/components/PartnerLogos'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import {
  mapFallbackProgram,
  mapImpactHighlight,
  resolvePartners,
  mapProgram,
  mapProgramOutcome,
  mapSiteSettings,
  mapTestimonial,
  mapTransparencyDocument,
} from '@/lib/mappers'
import { impactHighlights as fallbackHighlights, site as fallbackSite } from '@/data/site'
import { partners as fallbackPartners } from '@/data/partners'
import { pendingContent } from '@/data/pendingContent'
import { programs as fallbackPrograms } from '@/data/programs'
import { testimonials as fallbackTestimonials } from '@/data/testimonials'
import { fallbackDocuments } from '@/data/transparency'
import { parseStat, programPillar } from '@/lib/pillars'
import { cn, getSiteContact } from '@/lib/utils'

const fallbackOutcomes = [
  { program: 'Early Childhood Development', metric: '65%', detail: 'improvement in school readiness scores' },
  { program: 'Maternal Health Initiative', metric: '38%', detail: 'reduction in reported maternal complications' },
  { program: 'Community Resilience', metric: '12,500', detail: 'community members supported with livelihood programs' },
]

const counties = ['Nairobi', 'Kiambu']

const theoryOfChange = [
  { label: 'Inputs', title: 'People & resources', text: 'Mentors, specialists, funding, community partners.', tone: 'bg-mist text-ink', labelTone: 'text-sky', textTone: 'text-slate' },
  { label: 'Activities', title: 'Integrated programs', text: 'Mentorship, school support, nutrition, resilience groups.', tone: 'bg-mist text-ink', labelTone: 'text-sky', textTone: 'text-slate' },
  { label: 'Outcomes', title: 'Measurable change', text: 'Better learning, healthier families, stronger households.', tone: 'bg-mint text-forest', labelTone: 'text-forest', textTone: 'text-forest' },
  { label: 'Long-term impact', title: 'Lasting progress', text: 'Communities that own and sustain their development.', tone: 'on-dark bg-navy text-white', labelTone: 'text-sun', textTone: 'text-on-dark-muted' },
]

const sdgs = [
  { n: 2, label: 'Zero hunger' },
  { n: 3, label: 'Good health & well-being' },
  { n: 4, label: 'Quality education' },
  { n: 17, label: 'Partnerships for the goals' },
]

const cardTones = {
  education: { card: 'bg-mist text-ink', icon: 'navy', muted: 'text-slate', bar: 'bg-navy', track: 'bg-line' },
  health: { card: 'on-dark bg-navy text-white', icon: 'sun', muted: 'text-on-dark-muted', bar: 'bg-sun', track: 'bg-white/25' },
  resilience: { card: 'bg-mint text-forest', icon: 'forest', muted: 'text-forest', bar: 'bg-forest', track: 'bg-forest/20' },
}

function PillarCard({ program, outcomes }) {
  const pillar = programPillar(program)
  const tone = cardTones[pillar.key]
  const rows = program.stats.map(parseStat)
  // Outcomes the API adds beyond the program's own stats.
  const extras = outcomes.filter(
    (outcome) => outcome.program === program.title && !program.stats.some((stat) => stat.startsWith(outcome.metric)),
  )
  return (
    <article className={cn('flex h-full flex-col rounded-[26px] p-6', tone.card)}>
      <div className="mb-5 flex items-center gap-3">
        <IconTile icon={pillar.icon} tone={tone.icon} />
        <h3>{program.title}</h3>
      </div>
      <ul className="flex-1 space-y-4">
        {rows.map((row) => {
          const percent = row.value?.endsWith('%') ? parseFloat(row.value) : null
          return (
            <li key={row.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="inline-block first-letter:uppercase">{row.label}</span>
                {row.value && <span className="font-semibold">{row.value}</span>}
              </div>
              {percent !== null && (
                <ProgressBar value={percent} label={row.label} className="mt-1.5" barClassName={tone.bar} trackClassName={tone.track} />
              )}
            </li>
          )
        })}
        {extras.map((outcome) => (
          <li key={outcome.detail} className="flex items-baseline justify-between gap-3 text-sm">
            <span className="inline-block first-letter:uppercase">{outcome.detail}</span>
            <span className="font-semibold">{outcome.metric}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

export default function Impact() {
  const { data } = useApiData(async () => {
    const [impactRes, programsRes, transparencyRes, partnersRes, testimonialsRes, siteRes] = await Promise.all([
      api.getImpact().catch(() => null),
      api.getPrograms().catch(() => null),
      api.getTransparency().catch(() => null),
      api.getPartners().catch(() => null),
      api.getTestimonials().catch(() => null),
      api.getSite().catch(() => null),
    ])

    return {
      highlights: impactRes?.data?.highlights?.length ? impactRes.data.highlights.map(mapImpactHighlight) : fallbackHighlights,
      outcomes: impactRes?.data?.outcomes?.length ? impactRes.data.outcomes.map(mapProgramOutcome) : fallbackOutcomes,
      programs: programsRes?.data?.length ? programsRes.data.map(mapProgram) : fallbackPrograms.map(mapFallbackProgram),
      documents: transparencyRes?.data?.documents?.length ? transparencyRes.data.documents.map(mapTransparencyDocument) : fallbackDocuments,
      partners: resolvePartners(partnersRes?.data),
      testimonials: testimonialsRes?.data?.length ? testimonialsRes.data.map(mapTestimonial) : fallbackTestimonials,
      contact: getSiteContact(siteRes?.data ? mapSiteSettings(siteRes.data) : fallbackSite),
    }
  }, [])

  const highlights = data?.highlights ?? fallbackHighlights
  const outcomes = data?.outcomes ?? fallbackOutcomes
  const programs = data?.programs ?? fallbackPrograms.map(mapFallbackProgram)
  const documents = data?.documents ?? fallbackDocuments
  const partners = data?.partners ?? fallbackPartners
  const testimonials = data?.testimonials ?? fallbackTestimonials
  const contact = data?.contact ?? getSiteContact(fallbackSite)

  const annualReport = documents.find((doc) => /annual|impact/i.test(doc.title)) ?? documents[0]
  const reportHref = annualReport?.fileUrl ?? `mailto:${contact.email}?subject=${encodeURIComponent(`Request: ${annualReport?.title ?? 'Annual report'}`)}`
  const communities = (highlights.find((item) => /communit/i.test(item.label)) ?? highlights[2])?.value

  usePageMeta(
    'Our Impact - Vision Mentors Group',
    'Measurable outcomes from our education, health, and resilience programs across Kenya.',
  )

  return (
    <PageLayout overlapHero footerVariant="full">
      <HeroPanel curve className="lg:pb-[88px]">
        <Eyebrow className="mb-4 text-sun">Our impact{annualReport?.year ? ` · ${annualReport.year} report` : ''}</Eyebrow>
        <h1 className="max-w-[820px] lg:[text-wrap:wrap]">Measuring what matters <em className="font-serif text-sun italic">to communities</em></h1>
        <p className="mt-5 max-w-[640px] text-on-dark-muted lg:text-lg">
          We track outcomes that communities set for themselves: who is learning, who is healthier, and which households are better able to withstand shocks.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild variant="sun" size="lg">
            <a href={reportHref} {...(annualReport?.fileUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <Download /> {annualReport?.fileUrl ? 'Download annual report' : 'Request annual report'}
            </a>
          </Button>
          <Button asChild variant="outline-light" size="lg"><a href="#stories">Read stories of change</a></Button>
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-3 lg:mt-14 lg:grid-cols-4 lg:gap-4">
          {highlights.map((item, idx) => (
            <AnimationWrapper key={item.label} animation="scale-in" delay={idx * 70}>
              <div className="flex h-full flex-col-reverse justify-end rounded-[22px] bg-navy/50 p-5 lg:p-6">
                <dt className="mt-2 text-sm leading-snug text-on-dark-muted">{item.label}</dt>
                <dd className="stat text-[2.25rem] text-sun lg:text-[3.75rem]">{item.value}</dd>
              </div>
            </AnimationWrapper>
          ))}
        </dl>
      </HeroPanel>

      <section className="section-y">
        <div className="container-site">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow className="mb-2">Outcomes</Eyebrow>
              <h2 className="text-ink">Results by pillar</h2>
            </div>
            <Todo className="self-start text-slate lg:self-end">year-by-year results for the [YEAR] / [YEAR-1] / All time switch</Todo>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {programs.map((program) => (
              <PillarCard key={program.id} program={program} outcomes={outcomes} />
            ))}
          </div>
          <p className="mt-3 text-[13px] text-slate">Key results from our most recent evaluation cycle, verified by independent assessors.</p>
        </div>
      </section>

      <section className="section-y bg-mist-soft">
        <div className="container-site grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative overflow-hidden rounded-[26px] bg-map p-3 sm:p-5">
            <KenyaMap highlighted={counties} className="mx-auto block h-auto w-full max-w-[560px]" />
            <p className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-ink">
              <span aria-hidden="true" className="size-2.5 rounded-full bg-sun ring-1 ring-ink" />
              {counties.join(' & ')} counties
            </p>
          </div>
          <div>
            <Eyebrow className="mb-2">Where we work</Eyebrow>
            <h2 className="text-ink">Rooted in {communities} communities across Kenya</h2>
            <ul className="mt-6 space-y-3">
              {counties.map((county) => {
                const figures = pendingContent.countyFigures[county]
                return (
                  <li key={county} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-5 py-4">
                    <span className="flex items-center gap-2.5 font-semibold text-ink">
                      <span aria-hidden="true" className="size-3 rounded-full bg-sun ring-1 ring-ink" />
                      {county} County
                    </span>
                    {figures
                      ? <span className="text-sm text-slate">{figures.programs} programs · {figures.people} people</span>
                      : <Todo className="text-slate">programs and people</Todo>}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-site">
          <div className="mb-8 text-center">
            <Eyebrow className="mb-2">How change happens</Eyebrow>
            <h2 className="text-ink">Our theory of change</h2>
          </div>
          <ol className="grid gap-3 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-center">
            {theoryOfChange.flatMap((step, idx) => [
              <li key={step.label} className={cn('h-full rounded-[22px] p-6', step.tone)}>
                <p className={cn('eyebrow text-xs', step.labelTone)}>{step.label}</p>
                <h3 className="mt-1 font-sans text-[17px] font-semibold lg:text-[17px]">{step.title}</h3>
                <p className={cn('mt-1.5 text-sm leading-relaxed', step.textTone)}>{step.text}</p>
              </li>,
              idx < theoryOfChange.length - 1 && (
                <li key={`${step.label}-arrow`} aria-hidden="true" className="flex justify-center text-sky">
                  <ArrowRight size={22} className="rotate-90 lg:rotate-0" />
                </li>
              ),
            ])}
          </ol>
        </div>
      </section>

      <section id="stories" className="scroll-mt-28 pb-16 lg:pb-[104px]">
        <div className="container-site">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-ink">Stories of change</h2>
            <Link to="/news" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-navy underline underline-offset-4">
              More stories in News <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-[22px] border border-line p-3.5">
                {t.image ? (
                  <img src={t.image} alt={`Portrait of ${t.name}`} loading="lazy" className="h-[220px] w-full rounded-2xl object-cover" />
                ) : (
                  // A program photo here would imply it shows the person quoted, so wait for a real portrait.
                  <div className="flex h-[220px] flex-col justify-between rounded-2xl bg-mist p-4 text-navy">
                    <Quote size={36} aria-hidden="true" />
                    <Todo className="self-start">portrait, shared with consent</Todo>
                  </div>
                )}
                <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2.5">
                  <blockquote className="flex-1 font-serif text-xl leading-snug text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-3 text-sm text-slate"><strong className="text-ink">{t.name}</strong>, {t.role}</figcaption>
                </div>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site">
          <div className="grid items-center gap-6 rounded-[26px] bg-mist p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:p-12">
            <div>
              <Eyebrow className="mb-2">Global goals</Eyebrow>
              <h2 className="text-[1.75rem] text-ink lg:text-[2.25rem]">Aligned with the Sustainable Development Goals</h2>
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {sdgs.map((goal) => (
                <li key={goal.n} className="flex min-h-[130px] flex-col justify-between rounded-[18px] bg-white p-4">
                  <span className="stat text-[2rem] text-navy">{goal.n}</span>
                  <span className="text-[13px] leading-snug font-medium text-ink">{goal.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <Eyebrow className="mb-2">Transparency</Eyebrow>
            <h2 className="text-ink">Reports &amp; accountability</h2>
            <p className="mt-3 text-slate">
              We publish our annual reports, audited financial statements and program evaluations so donors, partners and communities can hold us to account.
            </p>
            <Button asChild variant="outline" className="mt-5"><Link to="/transparency">View transparency portal</Link></Button>
          </div>
          <ul className="space-y-3">
            {documents.map((doc) => (
              <li key={doc.id || doc.title}>
                <DocRow title={doc.title} meta={[doc.type, doc.year].filter(Boolean).join(' · ')} fileUrl={doc.fileUrl} fileSize={doc.fileSize} requestEmail={contact.email} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site">
          <p className="eyebrow mb-5 text-center text-slate">Partners &amp; funders who make this possible</p>
          <PartnerLogos partners={partners} />
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site">
          <div className="flex flex-col gap-6 rounded-[26px] bg-sun p-7 text-ink lg:flex-row lg:items-center lg:justify-between lg:p-12">
            <h2 className="max-w-[640px] text-[1.875rem] lg:text-[2.625rem]">Help us grow these numbers next year</h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="ink"><Link to="/donate#donate">Support Us</Link></Button>
              <Button asChild variant="white"><Link to="/donate#partner">Partner with us</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
