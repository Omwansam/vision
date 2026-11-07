import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Scale, Search, Shield, TriangleAlert } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Eyebrow, IconTile, Todo } from '@/components/ui/primitives'
import { DocRow } from '@/components/DocRow'
import { HeroPanel } from '@/components/HeroPanel'
import { Faq } from '@/components/Faq'
import { FilterPills } from '@/components/FilterPills'
import { TenderStatus } from '@/components/TenderStatus'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { daysUntil, deadlineLabel, directionsUrl, formatTenderDate } from '@/lib/format'
import { mapTender } from '@/lib/mappers'
import { tenderProcessSteps, tenders as fallbackTenders, tenderFaqs } from '@/data/tenders'
import { site } from '@/data/site'
import { cn, parsePhoneNumbers, phoneToHref } from '@/lib/utils'

const SUBMISSION_REQUIREMENTS = [
  'Completed tender forms as provided in the document pack',
  'Certificate of incorporation or business registration',
  'Valid KRA PIN and tax compliance certificate',
  'Company profile and relevant experience (minimum 3 years)',
  'Technical proposal addressing all evaluation criteria',
  'Financial proposal in the prescribed format (sealed if required)',
  'Bid security or tender bond where specified',
]

const PRINCIPLES = [
  { icon: Shield, title: 'Transparent Process', desc: 'All open tenders are published publicly with clear criteria and deadlines.' },
  { icon: Scale, title: 'Fair Evaluation', desc: 'Independent procurement committees score bids on merit, compliance, and value.' },
  { icon: FileText, title: 'Accountability', desc: 'Award results are published so donors and partners can verify how funds are used.' },
]

function tenderAction(tender) {
  if (tender.slug) return { as: Link, props: { to: `/tenders/${tender.slug}` }, label: 'View & download' }
  return {
    as: 'a',
    props: { href: `mailto:${site.tendersEmail}?subject=${encodeURIComponent(`Request Tender Documents - ${tender.id}`)}` },
    label: 'Request documents',
  }
}

function TenderActionButton({ tender, className }) {
  const action = tenderAction(tender)
  const Comp = action.as
  return (
    <Button asChild size="sm" className={className}>
      <Comp {...action.props} aria-label={`${action.label}: ${tender.title}`}>{action.label}</Comp>
    </Button>
  )
}

function ClosingCell({ tender }) {
  return (
    <>
      <span className="block leading-snug font-medium text-ink">
        {formatTenderDate(tender.deadline)}{tender.deadlineTime ? `, ${tender.deadlineTime}` : ''}
      </span>
      {tender.status === 'open' && (
        <span className={cn('mt-0.5 block text-[13px]', daysUntil(tender.deadline) < 0 ? 'font-medium text-destructive' : 'text-sky')}>
          {deadlineLabel(tender.deadline)}
        </span>
      )}
      {tender.awardedTo && <span className="mt-0.5 block text-[13px] text-slate">Awarded to {tender.awardedTo}</span>}
    </>
  )
}

function TenderTitle({ tender }) {
  const meta = [tender.category, tender.contractType, tender.published && `Issued ${formatTenderDate(tender.published)}`].filter(Boolean).join(' · ')
  return (
    <>
      <span className="block leading-snug font-semibold text-ink">{tender.title}</span>
      <span className="mt-0.5 block text-[13px] text-slate">{meta}</span>
      {tender.location && <span className="block text-[13px] text-slate">{tender.location}{tender.budget ? ` · ${tender.budget}` : ''}</span>}
    </>
  )
}

export default function Tenders() {
  const [alertEmail, setAlertEmail] = useState('')
  const [alertSubmitted, setAlertSubmitted] = useState(false)
  const [alertError, setAlertError] = useState('')
  const [tab, setTab] = useState('open')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const { data: tenders = fallbackTenders } = useApiData(async () => {
    try {
      const res = await api.getTenders({ limit: 50 })
      return res.data?.length ? res.data.map(mapTender) : fallbackTenders
    } catch {
      return fallbackTenders
    }
  }, [])

  usePageMeta('Tenders & Procurement - Vision Mentors Group')

  const counts = useMemo(() => {
    const totals = { open: 0, closed: 0, awarded: 0 }
    tenders.forEach((tender) => { if (tender.status in totals) totals[tender.status] += 1 })
    return totals
  }, [tenders])

  const categories = useMemo(() => [...new Set(tenders.map((tender) => tender.category).filter(Boolean))], [tenders])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tenders.filter((tender) => (
      tender.status === tab
      && (category === 'all' || tender.category === category)
      && (!q || tender.title.toLowerCase().includes(q) || tender.id.toLowerCase().includes(q))
    ))
  }, [tenders, tab, query, category])

  const handleAlertSubmit = async (e) => {
    e.preventDefault()
    setAlertError('')
    try {
      await api.subscribeTenderAlerts({ email: alertEmail })
      setAlertSubmitted(true)
    } catch (err) {
      setAlertError(err.message || 'Subscription failed')
    }
  }

  const stepCount = tenderProcessSteps.length

  return (
    <PageLayout overlapHero>
      <HeroPanel tone="navy" className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-[720px]">
          <Eyebrow className="mb-3 text-sun">Procurement</Eyebrow>
          <h1>Tenders &amp; opportunities</h1>
          <p className="mt-4 text-on-dark-muted lg:text-lg">
            We buy goods and services through a fair, open and transparent process. Browse current tenders, download documents and submit bids before the closing date.
          </p>
        </div>
        <dl className="flex gap-3">
          {[
            { value: counts.open, label: 'open now', tone: 'text-sun' },
            { value: counts.awarded, label: 'awarded', tone: 'text-white' },
          ].map((stat) => (
            <div key={stat.label} className="flex min-w-[150px] flex-col-reverse rounded-[22px] bg-ink/45 p-5 lg:min-w-[178px]">
              <dt className="mt-1 text-sm text-on-dark-muted">{stat.label}</dt>
              <dd className={cn('stat text-[2.75rem]', stat.tone)}>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </HeroPanel>

      <section className="pt-7 pb-14 lg:pt-10 lg:pb-[72px]">
        <div className="container-site">
          {/* Worded to match the tender FAQ, which allows for a stated document fee. */}
          <p className="flex items-start gap-3 rounded-[18px] border border-sun bg-sun-soft p-4 text-[15px] text-ink">
            <TriangleAlert size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-sun-ink" />
            <span>
              <strong>Most tender documents are free.</strong> Any fee is stated in the tender notice, and Vision Mentors never asks for payment to win a tender. Report suspicious requests to{' '}
              <a href={`mailto:${site.tendersEmail}`} className="link-inline">{site.tendersEmail}</a>.
            </span>
          </p>

          <div className="mt-7 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <FilterPills
              label="Filter tenders by status"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'open', label: 'Open', count: counts.open },
                { value: 'closed', label: 'Closed', count: counts.closed },
                { value: 'awarded', label: 'Awarded', count: counts.awarded },
              ]}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative sm:w-[300px]">
                <label htmlFor="tender-search" className="sr-only">Search by title or reference</label>
                <Search size={16} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate" />
                <input
                  id="tender-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by title or reference"
                  className="field-control rounded-full pl-10"
                />
              </div>
              <label htmlFor="tender-category" className="sr-only">Category</label>
              <select id="tender-category" value={category} onChange={(e) => setCategory(e.target.value)} className="field-control rounded-full sm:w-[170px]">
                <option value="all">All categories</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
          </div>

          {/* Desktop table */}
          <div className="mt-4 hidden overflow-hidden rounded-[22px] border border-line md:block">
            <table className="w-full text-left text-[15px]">
              <thead className="bg-mist-soft">
                <tr className="eyebrow text-xs text-slate">
                  <th scope="col" className="px-5 py-3.5 font-semibold">Reference</th>
                  <th scope="col" className="px-3 py-3.5 font-semibold">Tender</th>
                  <th scope="col" className="px-3 py-3.5 font-semibold">Closing date</th>
                  <th scope="col" className="px-3 py-3.5 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((tender) => (
                  <tr key={tender.id} className="border-t border-line">
                    <td className="px-5 py-5 text-sm whitespace-nowrap text-slate">{tender.id}</td>
                    <td className="px-3 py-5"><TenderTitle tender={tender} /></td>
                    <td className="w-[200px] px-3 py-5"><ClosingCell tender={tender} /></td>
                    <td className="px-3 py-5"><TenderStatus status={tender.status} /></td>
                    <td className="px-5 py-5 text-right"><TenderActionButton tender={tender} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="border-t border-line p-8 text-center text-slate">No tenders match this view. Check back soon or subscribe for alerts below.</p>}
          </div>

          {/* Phone cards */}
          <ul className="mt-4 space-y-3 md:hidden">
            {rows.map((tender) => (
              <li key={tender.id} className="rounded-[22px] border border-line p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] text-slate">{tender.id}</p>
                  <TenderStatus status={tender.status} />
                </div>
                <div className="mt-2"><TenderTitle tender={tender} /></div>
                <div className="mt-3 text-sm"><ClosingCell tender={tender} /></div>
                <TenderActionButton tender={tender} className="mt-4 w-full" />
              </li>
            ))}
            {rows.length === 0 && <li className="rounded-[22px] border border-line p-6 text-center text-slate">No tenders match this view. Check back soon or subscribe for alerts below.</li>}
          </ul>

          <p className="mt-3 text-[13px] text-slate">All times are East Africa Time (EAT). Late submissions will not be considered.</p>
        </div>
      </section>

      <section className="section-y bg-mist-soft lg:py-[72px]">
        <div className="container-site">
          <h2 className="mb-2 text-ink">How to bid</h2>
          <p className="mb-8 max-w-2xl text-slate">Our procurement follows a structured process to ensure integrity, competition, and value for money.</p>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {tenderProcessSteps.map((item, idx) => {
              const last = idx === stepCount - 1
              return (
                <li key={item.step} className={cn('rounded-[22px] p-5', last ? 'on-dark bg-navy text-white' : 'bg-white')}>
                  <p className={cn('stat text-[2rem]', last ? 'text-sun' : 'text-sky')}>{item.step.padStart(2, '0')}</p>
                  <h3 className={cn('mt-2 font-sans text-[17px] font-semibold lg:text-[17px]', !last && 'text-ink')}>{item.title}</h3>
                  <p className={cn('mt-1.5 text-sm leading-relaxed', last ? 'text-on-dark-muted' : 'text-slate')}>{item.description}</p>
                </li>
              )
            })}
          </ol>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <li key={item.title} className="flex items-start gap-3 rounded-[22px] bg-white p-5">
                <IconTile icon={item.icon} size={44} iconSize={20} />
                <div>
                  <h3 className="font-sans text-base font-semibold text-ink lg:text-base">{item.title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y lg:pb-[64px]">
        <div className="container-site grid items-start gap-8 lg:grid-cols-2">
          <div className="rounded-[26px] bg-sun p-6 text-ink lg:p-10">
            <h2 className="text-[2rem] lg:text-[2.25rem]">Register as a supplier</h2>
            <p className="mt-3 text-[15px] leading-relaxed">
              Registered businesses, NGOs, and consultants are welcome to hear about new opportunities first. While each tender has specific requirements, most submissions must include:
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px]">
              {SUBMISSION_REQUIREMENTS.map((req) => <li key={req}>{req}</li>)}
            </ul>
            <Button asChild variant="ink" className="mt-5">
              <a href={`mailto:${site.tendersEmail}?subject=${encodeURIComponent('Supplier registration')}`}>Start registration</a>
            </Button>
            <div className="mt-6 border-t border-ink/25 pt-5">
              {alertSubmitted ? (
                <p role="status" className="text-[15px] font-medium">You are subscribed to tender alerts.</p>
              ) : (
                <form onSubmit={handleAlertSubmit}>
                  <label htmlFor="tender-alerts" className="mb-1.5 block text-sm font-semibold">Get tender alerts by email</label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id="tender-alerts"
                      type="email"
                      required
                      autoComplete="email"
                      value={alertEmail}
                      onChange={(e) => setAlertEmail(e.target.value)}
                      placeholder="you@company.co.ke"
                      className="field-control flex-1 rounded-full border-ink/40"
                    />
                    <Button type="submit" variant="ink" className="min-h-12">Subscribe</Button>
                  </div>
                  {alertError && <p role="alert" className="mt-2 text-sm">{alertError}</p>}
                </form>
              )}
            </div>
          </div>

          <div>
            <h2 className="mb-5 text-[2rem] text-ink lg:text-[2.25rem]">Procurement documents</h2>
            <ul className="space-y-3">
              <li>
                <DocRow title="Procurement Policy & Guidelines" meta="Governance · 2025" requestEmail={site.tendersEmail} />
              </li>
              <li className="rounded-[18px] border border-dashed border-field p-4 text-slate">
                <Todo>add Supplier code of conduct, Supplier registration form and Anti-fraud &amp; whistleblowing policy</Todo>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site grid items-start gap-8 lg:grid-cols-2">
          <div>
            <h2 className="mb-5 text-[2rem] text-ink lg:text-[2.25rem]">Procurement FAQs</h2>
            <Faq items={tenderFaqs} name="tender-faq" />
          </div>
          <div className="on-dark rounded-[26px] bg-navy p-6 text-white lg:p-10">
            <h2 className="text-[2rem] lg:text-[2.25rem]">Procurement office</h2>
            <p className="mt-2 text-on-dark-muted">
              Questions about a tender? Quote the reference number. Office hours: Mon–Fri, 9:00 AM – 5:00 PM EAT.
            </p>
            <a href={`mailto:${site.tendersEmail}`} className="mt-3 inline-flex min-h-11 items-center font-semibold break-all text-sun underline underline-offset-3">{site.tendersEmail}</a>
            <p>
              {parsePhoneNumbers(site.phone).map((number) => (
                <a key={number} href={phoneToHref(number)} className="mr-4 inline-flex min-h-11 items-center">{number}</a>
              ))}
            </p>
            <p className="mt-1 text-on-dark-muted">{site.name}<br />{site.address.line1}<br />{site.address.line2}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild variant="white" className="text-navy"><Link to="/contact">Contact procurement</Link></Button>
              <Button asChild variant="outline-light">
                <a href={directionsUrl(site.address.line1)} target="_blank" rel="noopener noreferrer">Get directions</a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
