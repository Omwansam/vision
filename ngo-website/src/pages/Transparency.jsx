import { Link } from 'react-router-dom'
import { FileText, PieChart, Shield } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { HeroPanel } from '@/components/HeroPanel'
import { Button } from '@/components/ui/button'
import { BrandCurve, Eyebrow, IconTile, ProgressBar } from '@/components/ui/primitives'
import { DocRow } from '@/components/DocRow'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapFundAllocation, mapTransparencyDocument } from '@/lib/mappers'
import { site } from '@/data/site'
import { fallbackAllocation, fallbackDocuments } from '@/data/transparency'

const commitments = [
  { icon: Shield, title: 'Independent Audits', desc: 'Annual financial audits conducted by certified auditors.' },
  { icon: PieChart, title: '98% Program Spend', desc: 'The vast majority of funds go directly to field programs.' },
  { icon: FileText, title: 'Public Procurement', desc: 'All tenders published openly with award results disclosed.' },
]

export default function Transparency() {
  const { data } = useApiData(async () => {
    try {
      const res = await api.getTransparency()
      return {
        year: res.data?.year || new Date().getFullYear(),
        fundAllocation: res.data?.fundAllocation?.length
          ? res.data.fundAllocation.map(mapFundAllocation)
          : fallbackAllocation,
        documents: res.data?.documents?.length
          ? res.data.documents.map(mapTransparencyDocument)
          : fallbackDocuments,
      }
    } catch {
      return {
        year: new Date().getFullYear(),
        fundAllocation: fallbackAllocation,
        documents: fallbackDocuments,
      }
    }
  }, [])

  const fundAllocation = data?.fundAllocation ?? fallbackAllocation
  const documents = data?.documents ?? fallbackDocuments
  const year = data?.year ?? new Date().getFullYear()
  const rankedAllocation = [...fundAllocation].sort((a, b) => b.percentage - a.percentage)

  usePageMeta(
    'Transparency Report - Vision Mentors Group',
    'Financial stewardship, governance policies, and published reports from Vision Mentors Group.',
  )

  return (
    <PageLayout overlapHero>
      <HeroPanel curve>
        <Eyebrow className="mb-4 text-sun">Transparency · {year}</Eyebrow>
        <h1 className="max-w-[820px] lg:[text-wrap:wrap]">Transparency &amp; <em className="font-serif text-sun italic">accountability</em></h1>
        <p className="mt-5 max-w-[640px] text-on-dark-muted lg:text-lg">
          We believe trust is earned through openness. Explore how we allocate funds, govern our work, and report on impact.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild variant="sun" size="lg"><a href="#documents">View published documents</a></Button>
          <Button asChild variant="outline-light" size="lg"><a href="#funds">See how funds are used</a></Button>
        </div>
        <ul className="mt-10 grid gap-3 md:grid-cols-3 lg:mt-14 lg:gap-4">
          {commitments.map((item) => (
            <li key={item.title} className="flex h-full flex-col items-start rounded-[22px] bg-navy/50 p-5 lg:p-6">
              <IconTile icon={item.icon} tone="sun" />
              <h2 className="mt-4 text-[1.375rem] lg:text-[1.625rem]">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-on-dark-muted">{item.desc}</p>
            </li>
          ))}
        </ul>
      </HeroPanel>

      <section id="funds" className="scroll-mt-28 section-y">
        <div className="container-site grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <Eyebrow className="mb-2">Stewardship</Eyebrow>
            <h2 className="text-ink">How funds are allocated ({year})</h2>
            <p className="mt-3 text-slate lg:text-[17px]">
              Every category of spending as a share of the total, largest first. Audited statements are published below.
            </p>
          </div>
          <ul className="space-y-5 rounded-[26px] bg-mist-soft p-6 lg:p-8">
            {rankedAllocation.map((item) => (
              <li key={item.category}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="font-medium text-ink">{item.category}</span>
                  <span className="stat text-[1.625rem] text-ink">{item.percentage}%</span>
                </div>
                <ProgressBar
                  value={item.percentage}
                  label={`${item.category} share of funds`}
                  className="h-3 rounded-[4px]"
                  barClassName="rounded-[4px] bg-navy"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="documents" className="scroll-mt-28 pb-16 lg:pb-[104px]">
        <div className="container-site grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <Eyebrow className="mb-2">Reports</Eyebrow>
            <h2 className="text-ink">Published documents</h2>
            <p className="mt-3 text-slate lg:text-[17px]">Download or request copies of our governance and impact publications.</p>
          </div>
          <ul className="space-y-3">
            {documents.map((doc) => (
              <li key={doc.id || doc.title}>
                <DocRow title={doc.title} meta={[doc.type, doc.year].filter(Boolean).join(' · ')} fileUrl={doc.fileUrl} fileSize={doc.fileSize} requestEmail={site.email} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site">
          <div className="on-dark relative flex flex-col gap-6 overflow-hidden rounded-[26px] bg-navy p-7 text-white lg:flex-row lg:items-center lg:justify-between lg:p-12">
            <BrandCurve className="absolute right-0 bottom-0 h-24 w-[300px]" />
            <div className="relative">
              <h2 className="text-[1.875rem] lg:text-[2.625rem]">Questions about our finances?</h2>
              <p className="mt-2 text-on-dark-muted">Contact our Accountability Officer or review open procurement opportunities.</p>
            </div>
            <div className="relative flex flex-wrap gap-3">
              <Button asChild variant="sun"><Link to="/contact">Contact us</Link></Button>
              <Button asChild variant="outline-light" className="bg-navy hover:bg-ink"><Link to="/tenders">View tenders</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
