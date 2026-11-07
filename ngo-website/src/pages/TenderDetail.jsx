import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleCheck, FileText, Mail, Printer } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Chip, Todo } from '@/components/ui/primitives'
import { DocRow } from '@/components/DocRow'
import { NotFoundState } from '@/components/NotFoundState'
import { OfficeMap } from '@/components/OfficeMap'
import { TenderStatus } from '@/components/TenderStatus'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { daysUntil, deadlineLabel, directionsUrl, formatTenderDate } from '@/lib/format'
import { mapTender, tenderReferenceFromParam } from '@/lib/mappers'
import { getTenderBySlug } from '@/data/tenders'
import { getTenderDocument } from '@/data/tenderDocuments'
import { site } from '@/data/site'
import { cn } from '@/lib/utils'

function TenderNotFound() {
  return (
    <NotFoundState
      icon={FileText}
      title="Tender not found"
      message="This tender reference does not exist or may have been removed."
      backTo="/tenders"
      backLabel="Back to tenders"
    />
  )
}

function InfoTile({ label, children, sub, featured = false }) {
  return (
    <div className={cn('rounded-[18px] p-4', featured ? 'on-dark bg-navy text-white' : 'bg-white')}>
      <p className={cn('text-[13px]', featured ? 'text-on-dark-muted' : 'text-slate')}>{label}</p>
      <p className={cn('mt-0.5 leading-snug font-semibold', !featured && 'text-ink')}>{children}</p>
      {sub && <p className={cn('mt-0.5 text-[13px]', featured ? 'text-sun' : 'text-slate')}>{sub}</p>}
    </div>
  )
}

function ResponsiveTable({ headers, rows }) {
  return (
    <>
      <div className="tender-table-desktop hidden overflow-hidden rounded-[18px] border border-line md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-mist-soft">
            <tr className="eyebrow text-xs text-slate">
              {headers.map((header) => (
                <th key={header} scope="col" className="px-4 py-3 font-semibold">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className="border-t border-line">
                {row.map((cell, cellIdx) => (
                  <td key={cellIdx} className="px-4 py-3 text-ink">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="tender-table-mobile space-y-2.5 md:hidden">
        {rows.map((row, idx) => (
          <dl key={idx} className="space-y-1 rounded-[18px] border border-line px-4 py-3">
            {headers.map((header, cellIdx) => (
              <div key={header} className="flex justify-between gap-4">
                <dt className="text-[13px] text-slate">{header}</dt>
                <dd className="text-right text-sm font-medium text-ink">{row[cellIdx]}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    </>
  )
}

function TenderSection({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="mb-3 text-[1.625rem] text-ink">{title}</h2>
      <div className="leading-relaxed text-ink">{children}</div>
    </section>
  )
}

function CheckItems({ items }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <CircleCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-sky" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function Timeline({ tender }) {
  const closed = daysUntil(tender.deadline) < 0
  const steps = [
    { state: 'Done', title: 'Tender issued', when: formatTenderDate(tender.published) },
    { state: closed ? 'Done' : 'Now', title: 'Bids close', when: `${formatTenderDate(tender.deadline)}${tender.deadlineTime ? `, ${tender.deadlineTime}` : ''}` },
    { state: closed ? 'Now' : 'Next', title: 'Evaluation', when: 'By procurement committee' },
    { state: 'Next', title: 'Award notice', when: tender.awardedTo ? `Awarded to ${tender.awardedTo}` : 'Published on this page' },
  ]
  return (
    <section>
      <h2 className="mb-3 text-[1.625rem] text-ink">Timeline</h2>
      <ol className="grid grid-cols-2 gap-y-4 sm:grid-cols-4">
        {steps.map((step) => (
          <li key={step.title} className={cn('border-t-[3px] pt-2 pr-3', step.state === 'Done' && 'border-navy', step.state === 'Now' && 'border-sun', step.state === 'Next' && 'border-line')}>
            <p className="eyebrow text-xs text-sky">{step.state}</p>
            <p className="mt-0.5 text-[15px] font-semibold text-ink">{step.title}</p>
            <p className="text-[13px] text-slate">{step.when}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function DryFoodstuffsTenderContent({ tender, doc }) {
  const closingDisplay = `${formatTenderDate(tender.deadline)} at ${tender.deadlineTime}`

  return (
    <div className="tender-document space-y-9">
      <Timeline tender={tender} />

      <TenderSection id="section-1" title="1. About this tender">
        <p>
          Vision Mentors Group invites sealed bids from eligible and qualified suppliers for the
          supply and delivery of dry foodstuffs on a framework contract basis, to support ongoing
          operations of the Cerebral Palsy Caregiving and Rehabilitation Center.
        </p>
        <p className="no-print mt-3 text-slate">{doc.projectContext}</p>
      </TenderSection>

      <TenderSection id="section-2" title="2. Tender details">
        <ResponsiveTable
          headers={['Field', 'Value']}
          rows={[
            ['Tender Reference No.', tender.id],
            ['Tender Description', tender.title],
            ['Contract Type', `${tender.contractType} (LPO call-offs)`],
            ['Date of Issue', formatTenderDate(tender.published)],
            ['Tender Closing Date & Time', closingDisplay],
            ['Delivery Location', 'As specified in each LPO'],
          ]}
        />
      </TenderSection>

      <TenderSection id="section-3" title="3. Scope of supply">
        <p className="mb-3">The successful bidder shall supply and deliver dry foodstuffs including but not limited to:</p>
        <ResponsiveTable
          headers={['Item', 'Description', 'Unit']}
          rows={doc.scopeItems.map((item) => [item.item, item.description, item.unit])}
        />
        <p className="mt-2 text-[13px] text-slate">
          Note: The procuring entity reserves the right to amend quantities based on operational requirements.
        </p>
      </TenderSection>

      <TenderSection id="section-4" title="4. Framework contract terms">
        <ul className="list-disc space-y-1.5 pl-5">
          {doc.frameworkTerms.map((term) => <li key={term}>{term}</li>)}
        </ul>
      </TenderSection>

      <TenderSection id="section-5" title="5. Eligibility requirements">
        <p className="mb-3">Interested bidders shall submit:</p>
        <CheckItems items={doc.eligibilityRequirements} />
      </TenderSection>

      <TenderSection id="section-6" title="6. Delivery requirements">
        <ul className="list-disc space-y-1.5 pl-5">
          {doc.deliveryRequirements.map((req) => <li key={req}>{req}</li>)}
        </ul>
      </TenderSection>

      <TenderSection id="section-7" title="7. Pricing">
        <ul className="list-disc space-y-1.5 pl-5">
          {doc.pricingTerms.map((term) => <li key={term}>{term}</li>)}
        </ul>
      </TenderSection>

      <TenderSection id="section-8" title="8. Evaluation criteria">
        <p className="mb-3">Bids will be evaluated based on (in order of assessment):</p>
        <ol className="grid gap-3 sm:grid-cols-2">
          {doc.evaluationCriteria.map((criterion, idx) => (
            <li key={criterion} className={cn('rounded-[18px] p-4', idx === doc.evaluationCriteria.length - 1 ? 'bg-mint text-forest' : 'bg-mist')}>
              <p className={cn('text-[13px]', idx === doc.evaluationCriteria.length - 1 ? 'text-forest' : 'text-slate')}>Stage {idx + 1}</p>
              <p className="font-semibold">{criterion}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3">Only technically compliant bids proceed to financial evaluation.</p>
      </TenderSection>

      <TenderSection id="section-9" title="9. Payment terms">
        <p className="mb-3">
          Payment shall be made within forty-five (45) days from the date of receipt of a valid
          invoice and successful delivery of goods accepted by the procuring entity.
        </p>
        <p className="mb-1.5 font-semibold">The supplier shall submit:</p>
        <ul className="mb-3 list-disc space-y-1.5 pl-5">
          {doc.paymentDocuments.map((docItem) => <li key={docItem}>{docItem}</li>)}
        </ul>
        <p>No advance payment shall be made unless otherwise agreed in writing.</p>
      </TenderSection>

      <TenderSection id="section-10" title="10. Validity of tender">
        <p>Tender submissions shall remain valid for a period of ninety (90) days from the closing date.</p>
      </TenderSection>

      <TenderSection id="section-11" title="11. How to submit">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Complete the Price Schedule (Annex A) and gather the eligibility documents above.</li>
          <li>
            Seal your bid in an envelope clearly marked:
            <span className="mt-2 mb-1 block rounded-xl bg-mist px-4 py-2.5 text-sm font-semibold">&ldquo;{doc.envelopeMarking}&rdquo;</span>
          </li>
          <li>Deliver it on or before the closing date and time specified in this document, addressed to:</li>
        </ol>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 print:block">
          <address className="rounded-[18px] border border-line p-4 not-italic">
            Procurement Manager<br />
            Vision Mentors Group<br />
            {site.address.line1}<br />
            {site.address.line2}<br />
            P.O. Box <Todo>P.O. Box number</Todo><br />
            Email: <a href={`mailto:${site.tendersEmail}`} className="link-inline">{site.tendersEmail}</a><br />
            Telephone: {site.phone}
          </address>
          <div className="no-print min-h-[240px] overflow-hidden rounded-[18px]">
            <OfficeMap addressLine1={site.address.line1} className="h-full min-h-[240px]" />
          </div>
        </div>
        <Button asChild variant="mist" className="no-print mt-3">
          <a href={directionsUrl(site.address.line1)} target="_blank" rel="noopener noreferrer">Get directions</a>
        </Button>
        <p className="no-print mt-3 text-[15px] text-slate">
          Submit in person at our office during {site.officeHours}. Online bid upload is not available for this tender.
        </p>
      </TenderSection>

      <TenderSection id="section-12" title="12. Award of contract">
        <p>
          The contract shall be awarded to the bidder who meets the requirements of this tender and
          offers the most advantageous proposal.
        </p>
      </TenderSection>

      <TenderSection id="section-13" title="13. Reservation of rights">
        <p>
          The procuring entity reserves the right to accept or reject any tender in whole or in part
          and is not bound to give reasons for its decision.
        </p>
      </TenderSection>

      <div className="border-t border-line pt-6">
        <p><strong>Authorized by:</strong> Procurement Manager, Vision Mentors Group</p>
        <p className="mt-1"><strong>Date:</strong> {formatTenderDate(tender.published)}</p>
      </div>

      <TenderSection id="annex-a" title="Annex A: Price schedule">
        <p className="mb-3">Bidders must complete this schedule with unit prices for all items listed in Section 3.</p>
        <ResponsiveTable
          headers={['Item No.', 'Description', 'Unit', 'Unit Price (KES)']}
          rows={doc.scopeItems.map((item) => [item.item, item.description, item.unit, '_____________'])}
        />
      </TenderSection>
    </div>
  )
}

export default function TenderDetail() {
  const { slug } = useParams()
  const referenceId = tenderReferenceFromParam(slug)

  const { data: tender, loading } = useApiData(async () => {
    try {
      const res = await api.getTender(referenceId)
      return mapTender(res.data)
    } catch {
      return getTenderBySlug(slug) || null
    }
  }, [slug, referenceId])

  const doc = getTenderDocument(slug)

  usePageMeta(
    tender
      ? `${tender.id} - ${tender.title} | VMG Tenders`
      : 'Tender Not Found - Vision Mentors Group',
  )

  if (loading) {
    return (
      <PageLayout>
        <section role="status" className="section-y text-center text-slate">Loading tender…</section>
      </PageLayout>
    )
  }

  if (!tender) {
    return <TenderNotFound />
  }

  const isOpen = tender.status === 'open'
  const clarificationMailto = `mailto:${site.tendersEmail}?subject=${encodeURIComponent(`Clarification - ${tender.id}`)}`
  const requestDocsMailto = `mailto:${site.tendersEmail}?subject=${encodeURIComponent(`Request Tender Documents - ${tender.id}`)}`
  const documents = tender.documents ?? []

  return (
    <PageLayout overlapHero>
      <div className="print-only hidden px-8 py-8 print:block">
        <h1 className="mb-2 text-2xl text-ink">{doc ? 'TENDER DOCUMENT FOR THE SUPPLY OF DRY FOODSTUFFS' : tender.title}</h1>
        <p className="mb-6 text-lg text-navy">Tender No: {tender.id}</p>
      </div>

      <section className="no-print bg-mist-soft pt-24 pb-8 lg:pt-[112px] lg:pb-10">
        <div className="container-site">
          <nav aria-label="Breadcrumb" className="text-[13px] text-slate">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link to="/" className="inline-flex min-h-11 items-center underline underline-offset-3">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/tenders" className="inline-flex min-h-11 items-center underline underline-offset-3">Tenders</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{tender.id}</li>
            </ol>
          </nav>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <TenderStatus status={tender.status} />
            {tender.category && <Chip>{tender.category}</Chip>}
            {tender.contractType && <Chip>{tender.contractType}</Chip>}
            {doc && tender.location && <Chip>{tender.location}</Chip>}
            <span className="text-[13px] text-slate">Ref: {tender.id}</span>
          </div>
          <h1 className="mt-4 max-w-[880px] text-[2.25rem] text-ink lg:text-[3.25rem]">{tender.title}</h1>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <InfoTile label="Date issued">{formatTenderDate(tender.published)}</InfoTile>
            <InfoTile
              label="Closing date"
              featured
              sub={isOpen ? deadlineLabel(tender.deadline) : undefined}
            >
              {formatTenderDate(tender.deadline)}{tender.deadlineTime ? `, ${tender.deadlineTime}` : ''}
            </InfoTile>
            {doc ? (
              <>
                <InfoTile label="Clarifications by"><Todo>clarification deadline</Todo></InfoTile>
                <InfoTile label="Submission">Sealed hard copy</InfoTile>
                <InfoTile label="Bid validity">90 days</InfoTile>
                <InfoTile label="Bid security"><Todo>required or KES amount</Todo></InfoTile>
              </>
            ) : (
              <>
                <InfoTile label="Location">{tender.location}</InfoTile>
                {tender.budget && <InfoTile label="Estimated budget">{tender.budget}</InfoTile>}
                {tender.awardedTo && <InfoTile label="Awarded to">{tender.awardedTo}</InfoTile>}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="container-site grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8">
          <div className="min-w-0">
            {doc ? (
              <div className="tender-print">
                <DryFoodstuffsTenderContent tender={tender} doc={doc} />
              </div>
            ) : (
              <div className="space-y-8">
                <Timeline tender={tender} />
                <TenderSection title="About this tender">
                  <p>{tender.description}</p>
                </TenderSection>
              </div>
            )}

            <section className="no-print mt-9">
              <h2 className="mb-3 text-[1.625rem] text-ink">Clarifications &amp; addenda</h2>
              <p className="rounded-[18px] border border-line p-4 text-[15px] text-slate">No addenda have been published for this tender.</p>
            </section>
          </div>

          <aside className="no-print space-y-4 lg:sticky lg:top-28">
            <div className="on-dark rounded-[26px] bg-navy p-5 text-white lg:p-6">
              <h2 className="text-[1.625rem]">Tender documents</h2>
              {documents.length > 0 && (
                <ul className="mt-4 space-y-2.5">
                  {documents.map((item) => (
                    <li key={item.id}>
                      <DocRow onDark title={item.title} fileUrl={item.fileUrl} fileSize={item.fileSize} requestEmail={site.tendersEmail} />
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-4 space-y-2.5">
                {doc && (
                  <Button variant="sun" className="w-full" onClick={() => window.print()}>
                    <Printer /> Download PDF
                  </Button>
                )}
                <Button asChild variant={doc ? 'outline-light' : 'sun'} className="w-full">
                  <a href={requestDocsMailto}>Request documents</a>
                </Button>
              </div>
            </div>
            <div className="rounded-[22px] border border-line p-5 lg:p-6">
              <h2 className="text-[1.375rem] text-ink">Questions?</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate">
                Send clarifications before the closing date, quoting the reference.
              </p>
              <a href={`mailto:${site.tendersEmail}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold break-all text-navy underline underline-offset-3">{site.tendersEmail}</a>
              <Button asChild variant="mist" className="mt-1 w-full">
                <a href={clarificationMailto}><Mail /> Ask a question</a>
              </Button>
            </div>
            <p className="flex items-start gap-2.5 rounded-[18px] bg-sun-soft p-4 text-sm text-ink">
              <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-sun-ink" />
              <span><strong>No payment to win.</strong> Any document fee is stated in the notice. We never ask for payment to win a tender.</span>
            </p>
            <Link to="/tenders" className="inline-flex min-h-11 items-center gap-1 font-semibold text-navy underline underline-offset-3">
              <ArrowLeft size={16} aria-hidden="true" /> Back to all tenders
            </Link>
          </aside>
        </div>
      </section>
    </PageLayout>
  )
}
