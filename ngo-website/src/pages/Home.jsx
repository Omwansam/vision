import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, FileText, Handshake, Heart, Play, UsersRound } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Accent, BrandCurve, Chip, Eyebrow, IconTile, ProgressBar, Todo } from '@/components/ui/primitives'
import { AnimationWrapper } from '@/components/AnimationWrapper'
import { Faq } from '@/components/Faq'
import { NewsCard } from '@/components/NewsCard'
import { PartnerLogos } from '@/components/PartnerLogos'
import { PhotoTile } from '@/components/PhotoTile'
import { Portrait } from '@/components/Portrait'
import { Ribbons } from '@/components/Ribbons'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import {
  mapProgram,
  mapFallbackProgram,
  mapNewsArticle,
  mapFallbackNewsArticle,
  mapTender,
  resolvePartners,
  mapTestimonial,
  mapImpactHighlight,
  mapMissionVision,
  mapSiteSettings,
} from '@/lib/mappers'
import {
  leadershipTeam,
  missionVision as fallbackMissionVision,
  impactHighlights as fallbackImpactHighlights,
  site as fallbackSite,
} from '@/data/site'
import { campaigns, pendingContent } from '@/data/pendingContent'
import { programs as fallbackPrograms } from '@/data/programs'
import { newsArticles as fallbackNews } from '@/data/news'
import { testimonials as fallbackTestimonials } from '@/data/testimonials'
import { partners as fallbackPartners } from '@/data/partners'
import { tenders as fallbackTenders } from '@/data/tenders'
import { displayImage } from '@/lib/mediaUrl'
import { PILLARS, programPillar } from '@/lib/pillars'
import { cn, getSiteContact } from '@/lib/utils'

const photo = {
  learner: displayImage('/uploads/gallery/kids-eating.jpg'),
  classroom: displayImage('/uploads/gallery/ecd-classroom.webp'),
  mother: displayImage('/uploads/gallery/ecd-mother-child.webp'),
  gathering: displayImage('/uploads/gallery/relief-distribution.jpg'),
  relief: displayImage('/uploads/gallery/food-relief-1.jpg'),
  clinic: displayImage('/uploads/gallery/maternal-health-initiative.png'),
}

// Hero cards scale with the height they are given (cqh is 1% of the card area's height).
const tilePad = 'p-[clamp(0.75rem,4.8cqh,1.25rem)]'
const tileTitle = 'font-serif font-medium leading-[1.15] text-[length:clamp(0.9375rem,6.2cqh,1.625rem)]'
const tileStat = 'stat text-[length:clamp(1.5rem,10.6cqh,2.75rem)]'
const tileLabel = 'leading-snug text-[length:clamp(0.75rem,3.4cqh,0.875rem)]'
// Text can cover most of a short card, so the wash climbs higher than PhotoTile's default.
const tileWash = 'bg-gradient-to-t from-ink/90 via-ink/65 via-60% to-transparent'

/** The API's highlights have no keys, so find each one by what it describes. */
function pickHighlight(highlights, pattern, index) {
  return highlights.find((item) => pattern.test(item.label)) ?? highlights[index] ?? highlights[0]
}

function BrandTile({ className }) {
  return (
    <div className={cn('on-dark relative overflow-hidden rounded-3xl bg-navy text-white', tilePad, className)}>
      <p className="relative font-serif leading-none">
        <span className="text-[length:clamp(1.25rem,7.7cqh,2rem)]">One</span>{' '}
        <span className="text-[length:clamp(0.875rem,4.3cqh,1.125rem)]">community,</span>
      </p>
      <p className="relative mt-1 text-right font-serif text-[length:clamp(0.875rem,4.3cqh,1.125rem)] leading-[1.25]">
        Learning<br />Health<br />Resilience
      </p>
      <BrandCurve className="absolute right-0 bottom-0 h-[36%] w-full" />
    </div>
  )
}

function StatTile({ stat, className }) {
  return (
    <div className={cn('on-dark flex flex-col justify-between gap-1 rounded-3xl bg-sky text-white', tilePad, className)}>
      <p className={tileStat}>{stat.value}</p>
      <p className={tileLabel}>{stat.label}</p>
    </div>
  )
}

function JoinTile({ communities, className }) {
  return (
    <div className={cn('flex flex-col justify-between gap-2 rounded-3xl bg-mint text-forest', tilePad, className)}>
      <p className={tileTitle}>
        Join {communities.value} communities<span className="hidden lg:inline"> building stronger futures</span>
      </p>
      <Button asChild variant="forest" size="sm" className="justify-between">
        <Link to="/get-involved"><span>Join<span className="hidden lg:inline"> community</span></span> <ArrowUpRight /></Link>
      </Button>
    </div>
  )
}

function HeroTitleTile({ title, ...props }) {
  return (
    <PhotoTile contentClassName={tilePad} wash={tileWash} loading="eager" {...props}>
      <p className={tileTitle}>{title}</p>
    </PhotoTile>
  )
}

function HeroBento({ reached, mothers, communities, funds }) {
  const learner = { src: photo.learner, alt: 'Children smiling together over a shared meal', title: 'Be the reason a learner thrives' }
  const mother = { src: photo.mother, alt: 'A mother holding her baby', imageClassName: 'object-[60%_center]', title: 'Healthy mothers, thriving children' }

  return (
    <>
      {/* Desktop: five staggered columns, bottom-aligned */}
      <div className="hidden h-full grid-cols-5 grid-rows-1 items-end gap-4 lg:grid">
        <div className="flex h-full flex-col gap-4">
          <HeroTitleTile {...learner} className="flex-[236_1_0%]" />
          <StatTile stat={funds} className="flex-[164_1_0%]" />
        </div>
        <PhotoTile
          src={photo.classroom}
          alt="Learners raising their hands in a sunlit classroom"
          className="h-[82%]"
          contentClassName={tilePad}
          wash={tileWash}
          loading="eager"
        >
          <p className={tileStat}>{reached.value}</p>
          <p className={cn('mt-1', tileLabel)}>{reached.label}</p>
        </PhotoTile>
        <JoinTile communities={communities} className="h-[64%] min-h-fit" />
        <HeroTitleTile {...mother} className="h-[82%]" />
        <div className="flex h-full flex-col gap-4">
          <BrandTile className="flex-[236_1_0%]" />
          <HeroTitleTile
            src={photo.gathering}
            alt="Community members gathered at a distribution day"
            title="Learn. Grow. Thrive."
            className="flex-[164_1_0%]"
          />
        </div>
      </div>

      {/* Phone and tablet: two staggered columns, as in the "Home — Mobile" page */}
      <div className="grid h-full grid-cols-2 grid-rows-1 gap-3 lg:hidden">
        <div className="flex h-full flex-col gap-3">
          <HeroTitleTile {...learner} className="flex-[212_1_0%]" />
          <JoinTile communities={communities} className="flex-[176_1_0%]" />
        </div>
        <div className="flex h-full flex-col gap-3 pt-4">
          <StatTile stat={funds} className="flex-[136_1_0%]" />
          <HeroTitleTile {...mother} className="flex-[236_1_0%]" />
        </div>
      </div>
      <p className="sr-only">{mothers.value} {mothers.label}</p>
    </>
  )
}

function PartnerStrip({ partners }) {
  return (
    <div className="mx-auto mt-6 max-w-[1300px] border-t border-line lg:mt-8">
      <div className="container-site flex flex-col gap-4 py-7 lg:flex-row lg:items-center lg:gap-8">
        <p className="shrink-0 text-sm text-slate lg:w-[76px]">Working alongside</p>
        <PartnerLogos partners={partners} className="flex-1" />
      </div>
    </div>
  )
}

function AboutPreview({ missionVision, aboutImage }) {
  const items = [
    { n: 1, title: 'Mission', text: missionVision.mission, active: true },
    { n: 2, title: 'Vision', text: missionVision.vision },
    { n: 3, title: 'Approach', text: 'Integrated, community-owned programs that link education, health and livelihoods instead of treating them apart.' },
  ]
  return (
    <section className="section-y pt-10 lg:pt-16">
      <div className="container-site grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <Eyebrow className="mb-2">Non-governmental organisation</Eyebrow>
          <h2 className="text-ink">Learn about us</h2>
          <p className="mt-4 text-slate lg:text-[17px]">
            Vision Mentors is a non-profit, community-focused institution in Kenya. We design integrated development programs with communities, not for them, so that every gain in a classroom, a clinic or a household keeps building long after a project ends.
          </p>
          <PhotoTile src={aboutImage} alt="The Vision Mentors team" wash={false} className="mt-7 h-[260px] rounded-[26px] sm:h-[324px]" />
        </div>
        <div>
          <ol className="space-y-4">
            {items.map((item) => (
              <li key={item.n} className={cn('flex gap-4 rounded-[22px] p-6', item.active ? 'bg-mist' : 'border border-line')}>
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full font-semibold', item.active ? 'bg-navy text-sun' : 'bg-sun-soft text-sun-ink')}>
                  {item.n}
                </span>
                <div>
                  <h3 className="font-sans text-lg font-semibold text-ink lg:text-lg">{item.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-slate">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Button asChild className="mt-6"><Link to="/about">Read our story <ArrowRight /></Link></Button>
        </div>
      </div>
    </section>
  )
}

function Pillars({ programs }) {
  return (
    <section className="section-y pt-8 lg:pt-14">
      <div className="container-site">
        <div className="mb-8 grid gap-4 lg:mb-10 lg:grid-cols-[1fr_380px] lg:items-end lg:gap-10">
          <div>
            <Eyebrow className="mb-2">What we focus on</Eyebrow>
            <h2 className="text-ink">Three pillars, one integrated approach</h2>
          </div>
          <p className="hidden text-slate lg:block">
            Learning, health and resilience reinforce each other. A well-nourished child learns better; a resilient household keeps children in school.
          </p>
        </div>

        {/* Phone: compact rows */}
        <ul className="space-y-3 md:hidden">
          {programs.map((program, idx) => {
            const dark = idx === 1
            return (
              <li key={program.id}>
                <Link
                  to={`/programs?program=${encodeURIComponent(program.id)}#featured`}
                  className={cn('flex min-h-[84px] items-center gap-4 rounded-[22px] p-4', dark ? 'on-dark bg-navy text-white' : 'bg-mist text-ink')}
                >
                  <IconTile icon={programPillar(program).icon} tone={dark ? 'sun' : 'navy'} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{program.title}</span>
                    <span className={cn('block text-[13px]', dark ? 'text-on-dark-muted' : 'text-slate')}>{program.stats[0]}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Tablet and up: photo cards */}
        <div className="hidden gap-4 md:grid md:grid-cols-3">
          {programs.map((program, idx) => {
            const dark = idx === 1
            return (
              <AnimationWrapper key={program.id} animation="slide-up" delay={idx * 80}>
                <article className={cn('flex h-full flex-col overflow-hidden rounded-[26px]', dark ? 'on-dark bg-navy text-white' : 'bg-mist text-ink')}>
                  <img src={program.image} alt="" loading="lazy" className="h-[220px] w-full object-cover" />
                  <div className="flex flex-1 flex-col items-start p-6">
                    <IconTile icon={programPillar(program).icon} tone={dark ? 'sun' : 'navy'} />
                    <h3 className="mt-4">{program.title}</h3>
                    <p className={cn('mt-2 mb-2 flex-1 text-[15px] leading-relaxed', dark ? 'text-on-dark-muted' : 'text-slate')}>{program.description}</p>
                    <Link
                      to={`/programs?program=${encodeURIComponent(program.id)}#featured`}
                      aria-label={`Explore the ${program.title} program`}
                      className={cn('inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold underline underline-offset-4', dark ? 'text-sun' : 'text-navy')}
                    >
                      Explore program <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </AnimationWrapper>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function ImpactPanel({ highlights, image }) {
  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className="container-site">
        <div className="on-dark grid gap-6 rounded-[26px] bg-ink p-4 text-white sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:p-7">
          <PhotoTile src={image} alt="The Vision Mentors team with community members" className="h-[220px] rounded-[22px] sm:h-[320px] lg:h-full lg:min-h-[500px]">
            <ul className="hidden flex-wrap gap-2 sm:flex">
              {['Early learning', 'Maternal health', 'Community resilience'].map((tag) => (
                <li key={tag} className="rounded-full bg-ink/70 px-3.5 py-1.5 text-[13px] font-medium">{tag}</li>
              ))}
            </ul>
          </PhotoTile>
          <div className="flex flex-col items-start justify-center px-2 pb-3 lg:px-0 lg:py-6 lg:pr-6">
            <Eyebrow className="mb-3 text-sun">Our impact</Eyebrow>
            <h2>Integrated programs that change a community's trajectory</h2>
            <p className="mt-4 hidden text-on-dark-muted sm:block">
              Every program is co-designed with local leaders, schools and health workers, and measured against the outcomes communities set for themselves.
            </p>
            <dl className="my-6 grid w-full grid-cols-2 gap-3">
              {highlights.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end rounded-2xl bg-navy/50 p-4">
                  <dt className="mt-1 text-[13px] leading-snug text-on-dark-muted">{stat.label}</dt>
                  <dd className="stat text-[1.75rem] text-sun lg:text-[2.25rem]">{stat.value}</dd>
                </div>
              ))}
            </dl>
            <Button asChild variant="white"><Link to="/programs">See our programs <ArrowRight /></Link></Button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Campaigns() {
  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className="container-site">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow className="mb-2 hidden sm:block">Active campaigns</Eyebrow>
            <h2 className="text-ink">Give where it matters most</h2>
          </div>
          <Link to="/donate#donate" className="hidden min-h-11 items-center gap-1 text-[15px] font-semibold text-navy underline underline-offset-4 sm:inline-flex">
            View all campaigns <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {campaigns.map((campaign, idx) => {
            const pillar = PILLARS[campaign.pillar]
            const hasProgress = campaign.target && campaign.raised !== null
            return (
              <article key={campaign.id} className={cn('flex flex-col rounded-[22px] border border-line p-3.5', idx > 0 && 'hidden md:flex')}>
                <div className="relative">
                  <img src={displayImage(campaign.image)} alt="" loading="lazy" className="h-[200px] w-full rounded-2xl object-cover" />
                  <Chip className="absolute top-3 right-3">{pillar.short}</Chip>
                </div>
                <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1.5">
                  <h3 className="font-sans text-[17px] leading-snug font-semibold text-ink lg:text-[17px]">{campaign.title}</h3>
                  <p className="mt-1 text-sm leading-snug text-slate">{campaign.impact}</p>
                  <div className="my-3 flex-1 text-[13px] text-slate">
                    {hasProgress ? (
                      <>
                        <ProgressBar value={(campaign.raised / campaign.target) * 100} label={`${campaign.title} funding progress`} />
                        <p className="mt-2 flex justify-between gap-2">
                          <span><strong className="text-ink">KES {campaign.raised.toLocaleString()}</strong> raised of {campaign.target.toLocaleString()}</span>
                          <span>{campaign.donors} donors</span>
                        </p>
                      </>
                    ) : (
                      <Todo>raised, target and donor count</Todo>
                    )}
                  </div>
                  <Button asChild className="w-full">
                    <Link to={`/donate?program=${campaign.id}#donate`} aria-label={`Donate to ${campaign.title}`}>Donate</Link>
                  </Button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function WaysToHelp() {
  const ways = [
    { icon: Heart, title: 'Donate', text: 'Give once or monthly. Every shilling goes to the program you choose.', href: '/donate#donate' },
    { icon: UsersRound, title: 'Volunteer', text: 'Mentor a learner, support outreach days, or lend your professional skills.', href: '/donate#volunteer' },
    { icon: Handshake, title: 'Partner', text: 'Schools, companies and foundations: co-fund or co-design a program with us.', href: '/donate#partner' },
  ]
  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className="container-site">
        <div className="rounded-[26px] bg-sun px-5 py-10 text-center text-ink lg:px-12 lg:py-[72px]">
          <h2 className="mx-auto max-w-[680px]">Making a difference takes just a few minutes</h2>
          <ul className="mt-8 grid grid-cols-3 gap-3 lg:mt-12 lg:gap-8">
            {ways.map((way) => (
              <li key={way.title}>
                <Link to={way.href} className="group flex flex-col items-center">
                  <IconTile icon={way.icon} tone="white" size={null} iconSize={28} className="size-16 rounded-[20px] lg:size-[84px]" />
                  <span className="mt-3 font-semibold group-hover:underline lg:text-lg">{way.title}</span>
                </Link>
                <p className="mx-auto mt-2 hidden max-w-[320px] text-[15px] leading-relaxed md:block">{way.text}</p>
              </li>
            ))}
          </ul>
          <Button asChild variant="ink" size="lg" className="mt-8 w-full sm:w-auto lg:mt-10"><Link to="/get-involved">Get involved today</Link></Button>
        </div>
      </div>
    </section>
  )
}

function Voices({ testimonials }) {
  return (
    <section className="pb-16 lg:pb-[104px]">
      <div className="container-site">
        <div className="mb-7">
          <Eyebrow className="mb-2">Voices from the field</Eyebrow>
          <h2 className="text-ink">Hear from communities, parents and supporters</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="flex flex-col rounded-[22px] border border-line p-6">
              <blockquote className="flex-1 font-serif text-xl leading-snug text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-5 text-sm text-slate"><strong className="text-ink">{t.name}</strong>, {t.role}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

function JoinBand({ stat }) {
  const floats = [
    { src: photo.classroom, className: 'top-[6%] left-[12%] size-[100px] -rotate-6' },
    { src: photo.clinic, className: 'bottom-[30%] left-[19%] size-[76px] rotate-[4deg]' },
    { src: photo.relief, className: 'top-[2%] right-[14%] size-[92px] rotate-6' },
    { src: photo.mother, className: 'right-[20%] bottom-[24%] size-[104px] -rotate-3' },
  ]
  return (
    <section className="relative overflow-hidden pb-16 lg:pb-[88px]">
      {floats.map((item) => (
        <img key={item.src} src={item.src} alt="" loading="lazy" className={cn('absolute hidden rounded-[22px] object-cover xl:block', item.className)} />
      ))}
      <div className="container-site relative text-center">
        <p className="mx-auto max-w-[520px] font-serif text-xl leading-snug text-ink lg:text-[1.625rem]">
          Join our community of donors, mentors and volunteers. Together we have reached
        </p>
        <p className="stat mt-3 text-[4rem] text-ink lg:text-[6.5rem]">{stat.value}</p>
        <p className="mt-2 text-[15px] text-slate">{stat.label}</p>
        <Button asChild className="mt-5"><Link to="/get-involved">Yes, I want to join</Link></Button>
      </div>
    </section>
  )
}

function Team() {
  return (
    <section className="section-y bg-mist-soft">
      <div className="container-site">
        <div className="mx-auto mb-10 max-w-[520px] text-center">
          <h2 className="text-ink">Meet our team</h2>
          <p className="mt-3 text-slate">Committed leaders guiding our mission, governance, and community impact.</p>
        </div>
        <ul className="mx-auto grid max-w-[900px] grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5">
          {leadershipTeam.map((member) => (
            <li key={member.name}>
              <Portrait name={member.name} image={member.image} className="h-[210px] sm:h-[300px]" />
              <h3 className="mt-3 font-sans text-base font-semibold text-ink lg:text-base">{member.name}</h3>
              <p className="text-sm text-slate">{member.title}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function NewsAndTenders({ articles, openTenders }) {
  return (
    <section className="section-y">
      <div className="container-site">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Eyebrow className="mb-2">Latest news</Eyebrow>
            <h2 className="text-ink">Updates from our programs and communities</h2>
          </div>
          <Link to="/news" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-navy underline underline-offset-4">
            All news <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-x-4 gap-y-8 md:grid-cols-3">
          {articles.slice(0, 3).map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
        {openTenders.length > 0 && (
          <div className="mt-10 flex flex-col gap-4 rounded-[22px] bg-mist p-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <IconTile icon={FileText} />
              <div>
                <h3 className="font-sans text-lg font-semibold text-ink lg:text-lg">Open procurement opportunities</h3>
                <p className="text-[15px] text-slate">
                  {openTenders.length} active tender{openTenders.length > 1 ? 's' : ''}: transparent, competitive procurement for suppliers and contractors.
                </p>
              </div>
            </div>
            <Button asChild><Link to="/tenders">View all tenders</Link></Button>
          </div>
        )}
      </div>
    </section>
  )
}

function HomeFaq({ contact }) {
  const items = [
    {
      q: 'How can I donate?',
      a: (
        <>
          Use the <Link to="/donate#donate" className="link-inline">Support Us page</Link> to give once or monthly. We record your pledge and send payment instructions by email.{' '}
          {pendingContent.mpesaPaybill ? `M-Pesa Paybill ${pendingContent.mpesaPaybill}.` : <Todo>M-Pesa Paybill number</Todo>}
        </>
      ),
    },
    { q: 'Where do you work?', a: 'We currently run programs in 45+ communities across Nairobi and Kiambu counties, Kenya.' },
    {
      q: 'Can I volunteer as a mentor?',
      a: (
        <>
          Yes. <Link to="/donate#volunteer" className="link-inline">Apply on the Get Involved page</Link> and our team will match you to a program.
        </>
      ),
    },
    {
      q: 'How are funds used and reported?',
      a: (
        <>
          Your gift goes to the program you designate. Annual reports and audited financial statements are published on our <Link to="/transparency" className="link-inline">Transparency page</Link>.
        </>
      ),
    },
  ]
  return (
    <section className="section-y pt-0 lg:pt-0">
      <div className="container-site grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className="text-ink">Frequently asked questions</h2>
          <p className="mt-4 text-slate">
            Have another question? Email us at <a href={`mailto:${contact.email}`} className="link-inline">{contact.email}</a>
          </p>
        </div>
        <Faq items={items} name="home-faq" defaultOpen={0} />
      </div>
    </section>
  )
}

export default function Home() {
  const { data: homeData } = useApiData(async () => {
    const [siteRes, programsRes, newsRes, tendersRes, partnersRes, testimonialsRes, impactRes] =
      await Promise.all([
        api.getSite().catch(() => null),
        api.getPrograms().catch(() => null),
        api.getNews({ limit: 3 }).catch(() => null),
        api.getTenders({ status: 'open', limit: 10 }).catch(() => null),
        api.getPartners().catch(() => null),
        api.getTestimonials().catch(() => null),
        api.getImpact().catch(() => null),
      ])

    return {
      missionVision: siteRes?.data ? mapMissionVision(siteRes.data) : fallbackMissionVision,
      siteSettings: siteRes?.data ? mapSiteSettings(siteRes.data) : null,
      programs: programsRes?.data?.length ? programsRes.data.map(mapProgram) : fallbackPrograms.map(mapFallbackProgram),
      newsArticles: newsRes?.data?.length ? newsRes.data.map(mapNewsArticle) : fallbackNews.slice(0, 3).map(mapFallbackNewsArticle),
      openTenders: tendersRes?.data?.length ? tendersRes.data.map(mapTender) : fallbackTenders.filter((t) => t.status === 'open'),
      partners: resolvePartners(partnersRes?.data),
      testimonials: testimonialsRes?.data?.length ? testimonialsRes.data.map(mapTestimonial) : fallbackTestimonials,
      impactHighlights: impactRes?.data?.highlights?.length
        ? impactRes.data.highlights.map(mapImpactHighlight)
        : fallbackImpactHighlights,
    }
  }, [])

  const missionVision = homeData?.missionVision ?? fallbackMissionVision
  const heroImage = displayImage(homeData?.siteSettings?.heroImageUrl, '/uploads/general/hero-team.jpg')
  const aboutImage = displayImage(homeData?.siteSettings?.aboutImageUrl, '/uploads/general/hero-team.jpg')
  const programs = homeData?.programs ?? fallbackPrograms.map(mapFallbackProgram)
  const newsArticles = homeData?.newsArticles ?? fallbackNews.slice(0, 3).map(mapFallbackNewsArticle)
  const openTenders = homeData?.openTenders ?? fallbackTenders.filter((t) => t.status === 'open')
  const testimonials = homeData?.testimonials ?? fallbackTestimonials
  const partners = homeData?.partners ?? fallbackPartners
  const impactHighlights = homeData?.impactHighlights ?? fallbackImpactHighlights
  const contact = getSiteContact(homeData?.siteSettings ?? fallbackSite)

  const children = pickHighlight(impactHighlights, /child/i, 0)
  const mothers = pickHighlight(impactHighlights, /mother/i, 1)
  const communities = pickHighlight(impactHighlights, /communit/i, 2)
  const funds = pickHighlight(impactHighlights, /fund/i, 3)

  usePageMeta('Vision Mentors Group')

  return (
    <PageLayout navVariant="default" footerVariant="full" newsletter>
      <section className="home-hero container-site">
        <div className="text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-sun-soft px-4 py-1 text-[13px] font-semibold text-sun-ink max-sm:[@media(max-height:600px)]:hidden">
            <span aria-hidden="true" className="size-2 rounded-full bg-orange" />
            Community-led non-profit · Kenya
          </p>
          <h1 className="mx-auto mt-[clamp(0.375rem,1.6svh,1.25rem)] max-w-[920px] text-[length:clamp(1.75rem,min(7.4svh,9vw),4.25rem)] text-ink">
            Turning community potential into <Accent>lasting progress</Accent>
          </h1>
          <p className="mx-auto mt-[clamp(0.375rem,1.8svh,1.25rem)] max-w-[660px] text-[length:clamp(0.875rem,2.25svh,1.125rem)] leading-normal text-slate">
            <span className="sm:hidden">We partner with Kenyan communities to improve learning, health and resilience.</span>
            <span className="hidden sm:inline">We partner with Kenyan communities to improve learning outcomes, support maternal and child health, and build resilience that lasts for generations.</span>
          </p>
          <div className="mt-[clamp(0.5rem,2.4svh,1.75rem)] flex justify-center gap-3">
            <Button asChild size="lg" className="min-h-[clamp(2.75rem,6.2svh,3.25rem)] flex-1 px-3 sm:flex-none sm:px-7">
              <Link to="/donate#donate">Donate now <ArrowUpRight className="text-sun" /></Link>
            </Button>
            <Button asChild size="lg" variant="mist" className="min-h-[clamp(2.75rem,6.2svh,3.25rem)] flex-1 px-3 sm:flex-none sm:px-7">
              <Link to="/programs"><Play className="size-3 fill-current" /> See our work</Link>
            </Button>
          </div>
        </div>
        <div role="group" aria-label="Our work at a glance" className="min-h-0 [container-type:size]">
          <HeroBento reached={children} mothers={mothers} communities={communities} funds={funds} />
        </div>
      </section>

      <PartnerStrip partners={partners} />
      <AboutPreview missionVision={missionVision} aboutImage={aboutImage} />
      <Ribbons />
      <Pillars programs={programs} />
      <ImpactPanel highlights={impactHighlights} image={heroImage} />
      <Campaigns />
      <WaysToHelp />
      <Voices testimonials={testimonials} />
      <JoinBand stat={children} />
      <Team />
      <NewsAndTenders articles={newsArticles} openTenders={openTenders} />
      <HomeFaq contact={contact} />
    </PageLayout>
  )
}
