import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle, Handshake, Heart, ShieldCheck, TrendingUp, Globe, UsersRound } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { PageHero } from '@/components/PageHero'
import { Button } from '@/components/ui/button'
import { Eyebrow, IconTile, ProgressBar, Todo } from '@/components/ui/primitives'
import { SelectField, TextAreaField, TextField } from '@/components/ui/field'
import { RadioGroup } from '@/components/ui/segmented'
import { OfficeMap } from '@/components/OfficeMap'
import { PhotoTile } from '@/components/PhotoTile'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapFundAllocation, mapSiteSettings, partnershipTypeValue, volunteerRoleValue } from '@/lib/mappers'
import { directionsUrl } from '@/lib/format'
import { displayImage } from '@/lib/mediaUrl'
import { getSiteContact, parsePhoneNumbers, phoneToHref } from '@/lib/utils'
import { pendingContent } from '@/data/pendingContent'
import { site as fallbackSite } from '@/data/site'
import { fallbackAllocation } from '@/data/transparency'

const CURRENCIES = {
  KES: { code: 'KES', symbol: 'KSh', label: 'KES: Kenyan Shilling' },
  USD: { code: 'USD', symbol: '$', label: 'USD: US Dollar' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR: Euro' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP: British Pound' },
}

const GIFT_TIERS = [
  {
    id: 'tier1',
    amounts: { KES: 3000, USD: 25, EUR: 23, GBP: 20 },
    description: 'School supplies for 5 children',
    impact: 'Notebooks, pencils, and learning materials for one term',
  },
  {
    id: 'tier2',
    amounts: { KES: 10000, USD: 75, EUR: 70, GBP: 60 },
    description: 'Maternal health outreach',
    impact: 'Supports antenatal visits for 3 mothers',
  },
  {
    id: 'tier3',
    amounts: { KES: 25000, USD: 200, EUR: 185, GBP: 160 },
    description: 'ECD program support',
    impact: 'Funds play-based learning for 40 children for one month',
  },
  {
    id: 'custom',
    amounts: null,
    description: 'Choose your own amount',
    impact: 'Designate funds to the program that matters most to you',
  },
]

const PROGRAM_OPTIONS = [
  { id: 'general', label: 'Where Most Needed' },
  { id: 'ecd', label: 'Early Childhood Development' },
  { id: 'maternal', label: 'Maternal Health' },
  { id: 'resilience', label: 'Community Resilience' },
]

const VOLUNTEER_ROLES = ['Food Distribution', 'Community Liaison', 'Logistics Support', 'Impact Documentation', 'Translation', 'Administration', 'Other']
const AVAILABILITY = ['Weekdays', 'Weekends', 'Evenings', 'Flexible']
const PARTNERSHIP_TYPES = ['Corporate Partnership', 'Supply Chain', 'Technology', 'Research', 'Advocacy', 'Other']

const VOLUNTEER_OPPORTUNITIES = [
  'Food Distribution Coordinator',
  'Community Liaison & Engagement',
  'Supply & Logistics Support',
  'Impact Documentation',
  'Translation & Cultural Support',
  'Administration & Operations',
]

const PARTNERSHIP_OPPORTUNITIES = [
  'Corporate Social Responsibility Programs',
  'Supply Chain Partnerships',
  'Skills & Expertise Sharing',
  'Research & Impact Evaluation',
  'Technology & Innovation',
  'Advocacy & Policy Work',
]

const VOLUNTEER_STORIES = [
  { name: 'Maria Rodriguez', role: 'Food Distribution Coordinator', quote: 'Volunteering with VMG showed me the real impact of transparency. I can see exactly how our work changes lives every single day.' },
  { name: 'James Okonkwo', role: 'Community Liaison', quote: "What impressed me most is how the organization treats beneficiaries with dignity. There's no us vs. them—it's a genuine partnership." },
  { name: 'Dr. Amina Hassan', role: 'Impact Documentation', quote: "The commitment to accountability and measurable outcomes aligned perfectly with my professional values. I'm proud to contribute." },
]

const DONATION_STEPS = [
  { step: '1', title: 'You Donate', description: 'Your gift is processed securely and you receive immediate confirmation with a tracking reference.' },
  { step: '2', title: 'Funds Allocated', description: '98% of your donation goes directly to the program you selected.' },
  { step: '3', title: 'Program Execution', description: 'Supplies, training, and services reach communities within documented timeframes.' },
  { step: '4', title: 'Impact Documented', description: 'You receive photos, stories, and impact reports showing outcomes achieved.' },
  { step: '5', title: 'Full Accountability', description: 'Annual transparency reports published on our website for public review.' },
]

const DONOR_BENEFITS = [
  { icon: TrendingUp, title: 'Impact Dashboard', description: 'Track how your donation creates measurable change across our programs.' },
  { icon: Heart, title: 'Monthly Stories', description: 'Receive inspiring updates from communities you support.' },
  { icon: Globe, title: 'Global Community', description: 'Join donors worldwide committed to dignified, transparent development.' },
]

function formatAmount(currency, value) {
  const formatted = Number(value).toLocaleString()
  if (currency === 'KES') return `KSh ${formatted}`
  return `${CURRENCIES[currency].symbol}${formatted}`
}

function WayCard({ tone, icon, iconTone, title, text, href, cta }) {
  return (
    <article className={`flex h-full flex-col items-start rounded-[26px] p-7 ${tone}`}>
      <IconTile icon={icon} tone={iconTone} size={56} iconSize={24} className="rounded-2xl" />
      <h2 className="mt-5 text-[1.625rem]">{title}</h2>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed">{text}</p>
      <a href={href} className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold">
        {cta} <ArrowRight size={16} aria-hidden="true" />
      </a>
    </article>
  )
}

function DonationForm({ initialProgram }) {
  const [currency, setCurrency] = useState('KES')
  const [selectedGift, setSelectedGift] = useState('tier2')
  const [frequency, setFrequency] = useState('one_time')
  const [customAmount, setCustomAmount] = useState('')
  const [program, setProgram] = useState(initialProgram)
  const [method, setMethod] = useState('mpesa')
  const [donorName, setDonorName] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [donorPhone, setDonorPhone] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [referenceCode, setReferenceCode] = useState('')

  const isMonthly = frequency === 'monthly'
  const tier = GIFT_TIERS.find((item) => item.id === selectedGift)
  const amountValue = tier.amounts ? tier.amounts[currency] : parseFloat(customAmount)
  const displayAmount = amountValue ? formatAmount(currency, amountValue) : '—'
  const programLabel = PROGRAM_OPTIONS.find((item) => item.id === program)?.label

  const handleDonate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const res = await api.createDonation({
        donorName: donorName || 'Anonymous Donor',
        donorEmail,
        donorPhone: method === 'mpesa' ? donorPhone : undefined,
        amount: amountValue,
        currency,
        type: frequency,
        designation: program,
      })
      setReferenceCode(res.data?.referenceCode || '')
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Failed to record donation')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div role="status" className="rounded-[26px] bg-mist-soft p-8 text-center lg:p-12">
        <IconTile icon={Heart} tone="sun" size={64} iconSize={28} className="rounded-[20px]" />
        <h2 className="mt-4 text-[2rem] text-ink">Thank you for your generosity</h2>
        <p className="mx-auto mt-3 max-w-md text-slate">
          Your {isMonthly ? 'monthly ' : ''}pledge of {displayAmount} toward {programLabel} has been recorded.
          {referenceCode && <> Reference: <strong className="text-ink">{referenceCode}</strong>.</>}
          {' '}Our team will follow up with payment instructions.
        </p>
        <Button asChild variant="outline" className="mt-6"><Link to="/impact">See your impact</Link></Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleDonate} className="rounded-[26px] bg-mist-soft p-5 sm:p-8 lg:p-9">
      <h2 className="text-[2rem] text-ink lg:text-[2.25rem]">Make a donation</h2>
      {/* TODO: M-Pesa STK push and card checkout aren't connected yet; the API records a pledge. Update this copy when they are. */}
      <p className="mt-1 text-sm text-slate">We record your pledge and email your reference and payment instructions.</p>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <RadioGroup
          legend="How often?"
          name="frequency"
          value={frequency}
          onChange={setFrequency}
          options={[
            { value: 'one_time', label: 'One-time' },
            { value: 'monthly', label: 'Monthly' },
          ]}
        />
        <SelectField
          label="Currency"
          className="w-full sm:w-56"
          value={currency}
          onChange={(e) => {
            setCurrency(e.target.value)
            setCustomAmount('')
          }}
        >
          {Object.values(CURRENCIES).map((c) => (
            <option key={c.code} value={c.code}>{c.label}</option>
          ))}
        </SelectField>
      </div>

      <RadioGroup
        legend={`Choose an amount (${currency})`}
        name="gift"
        className="mt-5"
        variant="tile"
        listClassName="grid-cols-2 sm:grid-cols-4"
        value={selectedGift}
        onChange={setSelectedGift}
        options={GIFT_TIERS.map((item) => ({
          value: item.id,
          label: item.amounts ? formatAmount(currency, item.amounts[currency]) : 'Custom',
        }))}
      />
      <p className="mt-2 text-[13px] text-sky">
        {tier.amounts ? `${formatAmount(currency, tier.amounts[currency])}: ${tier.impact}.` : `${tier.impact}.`}
      </p>

      {selectedGift === 'custom' && (
        <TextField
          label={`Enter amount (${currency === 'KES' ? 'KSh' : currency})`}
          className="mt-4"
          type="number"
          min="1"
          required
          value={customAmount}
          onChange={(e) => setCustomAmount(e.target.value)}
          placeholder={currency === 'KES' ? 'e.g. 5000' : 'e.g. 150'}
        />
      )}

      <SelectField label="Designate to program" className="mt-5" value={program} onChange={(e) => setProgram(e.target.value)}>
        {PROGRAM_OPTIONS.map((item) => (
          <option key={item.id} value={item.id}>{item.label}</option>
        ))}
      </SelectField>

      <RadioGroup
        legend="Pay with"
        name="method"
        className="mt-5"
        variant="choice"
        listClassName="grid-cols-2"
        value={method}
        onChange={setMethod}
        options={[
          { value: 'mpesa', label: 'M-Pesa' },
          { value: 'card', label: 'Card' },
        ]}
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" value={donorName} onChange={(e) => setDonorName(e.target.value)} placeholder="Jane Wanjiku" />
        <TextField label="Email" type="email" autoComplete="email" required value={donorEmail} onChange={(e) => setDonorEmail(e.target.value)} placeholder="you@example.com" />
      </div>

      {method === 'mpesa' && (
        <div className="mt-4">
          <TextField
            label="M-Pesa phone number"
            optional
            type="tel"
            autoComplete="tel"
            value={donorPhone}
            onChange={(e) => setDonorPhone(e.target.value)}
            placeholder="07XX XXX XXX"
          />
          <p className="mt-1.5 text-[13px] text-slate">
            We'll send M-Pesa instructions to confirm your pledge. Paybill:{' '}
            {pendingContent.mpesaPaybill ?? <Todo>M-Pesa Paybill number</Todo>}
          </p>
        </div>
      )}

      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}

      <Button type="submit" size="lg" className="mt-6 w-full" disabled={submitting}>
        {submitting ? 'Processing…' : `Donate ${displayAmount}${isMonthly && amountValue ? ' monthly' : ''}`}
      </Button>
    </form>
  )
}

function CheckList({ items, className, iconClassName }) {
  return (
    <ul className={`grid gap-x-4 gap-y-2 sm:grid-cols-2 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-sm leading-snug">
          <CheckCircle size={18} aria-hidden="true" className={`mt-px shrink-0 ${iconClassName}`} />
          {item}
        </li>
      ))}
    </ul>
  )
}

export default function SupportUs() {
  const [params] = useSearchParams()
  const requestedProgram = params.get('program')
  const initialProgram = PROGRAM_OPTIONS.some((item) => item.id === requestedProgram) ? requestedProgram : 'general'

  const [volunteerForm, setVolunteerForm] = useState({
    fullName: '', email: '', phone: '', preferredRole: '', availability: AVAILABILITY[1], message: '',
  })
  const [partnerForm, setPartnerForm] = useState({
    organizationName: '', contactName: '', email: '', phone: '', partnershipType: '', vision: '',
  })
  const [volunteerSubmitted, setVolunteerSubmitted] = useState(false)
  const [partnerSubmitted, setPartnerSubmitted] = useState(false)
  const [volunteerError, setVolunteerError] = useState('')
  const [partnerError, setPartnerError] = useState('')

  const { data } = useApiData(async () => {
    const [siteRes, transparencyRes] = await Promise.all([
      api.getSite().catch(() => null),
      api.getTransparency().catch(() => null),
    ])
    return {
      siteSettings: siteRes?.data ? mapSiteSettings(siteRes.data) : null,
      fundAllocation: transparencyRes?.data?.fundAllocation?.length
        ? transparencyRes.data.fundAllocation.map(mapFundAllocation)
        : fallbackAllocation,
    }
  }, [])

  const siteSettings = data?.siteSettings
  const fundAllocation = data?.fundAllocation ?? fallbackAllocation
  const contact = getSiteContact(siteSettings ?? fallbackSite)
  const volunteerImage = displayImage(siteSettings?.getInvolvedImage1Url, '/uploads/general/gallery-1.jpg')
  const partnershipImage = displayImage(siteSettings?.getInvolvedImage2Url, '/uploads/general/gallery-2.jpg')

  usePageMeta(
    'Support Us - Vision Mentors Group',
    'Support education, health, and resilience programs in Kenya: donate, volunteer or partner with Vision Mentors Group.',
  )

  const submitVolunteer = async (e) => {
    e.preventDefault()
    setVolunteerError('')
    try {
      await api.submitVolunteer({
        ...volunteerForm,
        preferredRole: volunteerRoleValue(volunteerForm.preferredRole),
      })
      setVolunteerSubmitted(true)
    } catch (err) {
      setVolunteerError(err.message || 'Submission failed')
    }
  }

  const submitPartner = async (e) => {
    e.preventDefault()
    setPartnerError('')
    try {
      await api.submitPartnership({
        ...partnerForm,
        partnershipType: partnershipTypeValue(partnerForm.partnershipType),
      })
      setPartnerSubmitted(true)
    } catch (err) {
      setPartnerError(err.message || 'Submission failed')
    }
  }

  const volunteerField = (key) => ({
    value: volunteerForm[key],
    onChange: (e) => setVolunteerForm((prev) => ({ ...prev, [key]: e.target.value })),
  })
  const partnerField = (key) => ({
    value: partnerForm[key],
    onChange: (e) => setPartnerForm((prev) => ({ ...prev, [key]: e.target.value })),
  })

  return (
    <PageLayout>
      <PageHero
        eyebrow="Get involved"
        title="Be part of the change you want to see"
        description="Give, volunteer or partner. However you join, your support goes straight into community-led programs in Kenya."
      />

      <section className="pb-12 lg:pb-[72px]">
        <div className="container-site grid gap-4 md:grid-cols-3">
          <WayCard
            tone="on-dark bg-navy text-white"
            icon={Heart}
            iconTone="sun"
            title="Donate"
            text="Give once or monthly to the program you choose."
            href="#donate"
            cta={<span className="text-sun">Give now</span>}
          />
          <WayCard
            tone="bg-mint text-forest"
            icon={UsersRound}
            iconTone="forest"
            title="Volunteer"
            text="Mentor learners, join outreach days or share your skills."
            href="#volunteer"
            cta="Apply"
          />
          <WayCard
            tone="bg-mist text-ink"
            icon={Handshake}
            iconTone="navy"
            title="Partner"
            text="Schools, companies and foundations: co-fund a program."
            href="#partner"
            cta="Talk to us"
          />
        </div>
      </section>

      <section id="donate" className="scroll-mt-28 pb-16 lg:pb-[88px]">
        <div className="container-site grid items-start gap-6 lg:grid-cols-[minmax(0,1.39fr)_minmax(0,1fr)] lg:gap-8">
          <DonationForm key={initialProgram} initialProgram={initialProgram} />
          <div className="space-y-4">
            <PhotoTile src={displayImage('/uploads/gallery/ecd-classroom.webp')} alt="Learners raising their hands in class" className="h-[300px] rounded-[26px]">
              <p className="font-serif text-[1.625rem] leading-tight">Every gift goes to a named program</p>
            </PhotoTile>
            <div className="rounded-[26px] bg-sun p-6 text-ink">
              <h2 className="font-sans text-lg font-semibold">Where your money goes</h2>
              <ul className="mt-3 space-y-2.5">
                {fundAllocation.map((item, idx) => (
                  <li key={item.category}>
                    <div className="flex justify-between gap-3 text-[15px]">
                      <span>{item.category}</span>
                      <span className="font-semibold">{item.percentage}%</span>
                    </div>
                    {idx === 0 && (
                      <ProgressBar
                        value={item.percentage}
                        label={`${item.category} share of funds`}
                        className="mt-1.5"
                        trackClassName="bg-sun-ink/25"
                        barClassName="bg-navy"
                      />
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-start gap-3 rounded-[22px] border border-line p-5">
              <ShieldCheck size={24} aria-hidden="true" className="shrink-0 text-sky" />
              <p className="text-sm leading-relaxed text-slate">
                Registered non-profit in Kenya, reg. no. {pendingContent.registrationNumber ?? <Todo>registration number</Todo>}. We never ask for card details on this form.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-mist-soft section-y lg:py-[72px]">
        <div className="container-site">
          <div className="mb-8 text-center">
            <Eyebrow className="mb-2">Transparency in action</Eyebrow>
            <h2 className="text-ink">Here's exactly what happens with your donation</h2>
          </div>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DONATION_STEPS.map((item) => (
              <li key={item.step} className="rounded-[22px] bg-white p-5">
                <p className="stat text-[2rem] text-sky">{item.step.padStart(2, '0')}</p>
                <h3 className="mt-2 font-sans text-base font-semibold text-ink lg:text-base">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate">{item.description}</p>
              </li>
            ))}
          </ol>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {DONOR_BENEFITS.map((benefit) => (
              <li key={benefit.title} className="flex items-start gap-3 rounded-[22px] bg-white p-5">
                <IconTile icon={benefit.icon} size={44} iconSize={20} />
                <div>
                  <h3 className="font-sans text-base font-semibold text-ink lg:text-base">{benefit.title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-slate">{benefit.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 text-center">
            <Button asChild variant="outline"><Link to="/transparency">Read transparency report</Link></Button>
          </div>
        </div>
      </section>

      <section id="volunteer" className="on-dark scroll-mt-24 bg-navy section-y text-white lg:py-[72px]">
        <div className="container-site grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-8">
          <div>
            <Eyebrow className="mb-2 text-sun">Volunteer</Eyebrow>
            <h2>Lend your time and skills</h2>
            <p className="mt-3 text-on-dark-muted">
              Mentors, teachers, health professionals, designers, developers and organisers: there's a place for you. No experience necessary: we provide training.
            </p>
            <CheckList items={VOLUNTEER_OPPORTUNITIES} className="mt-5" iconClassName="text-sun" />
            <PhotoTile src={volunteerImage} alt="Volunteers working together" wash={false} className="mt-6 h-[240px] rounded-[22px]" />
          </div>
          <div className="rounded-[26px] bg-white p-5 text-ink sm:p-8">
            {volunteerSubmitted ? (
              <p role="status" className="text-slate">Thank you for applying to volunteer. Our team will be in touch shortly.</p>
            ) : (
              <form className="space-y-4" onSubmit={submitVolunteer}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Full name" required autoComplete="name" {...volunteerField('fullName')} />
                  <TextField label="Phone" optional type="tel" autoComplete="tel" placeholder="+254" {...volunteerField('phone')} />
                </div>
                <TextField label="Email" type="email" required autoComplete="email" {...volunteerField('email')} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField label="Area of interest" required {...volunteerField('preferredRole')}>
                    <option value="">Select a role</option>
                    {VOLUNTEER_ROLES.map((role) => <option key={role}>{role}</option>)}
                  </SelectField>
                  <SelectField label="Availability" {...volunteerField('availability')}>
                    {AVAILABILITY.map((slot) => <option key={slot}>{slot}</option>)}
                  </SelectField>
                </div>
                <TextAreaField label="Tell us about yourself" rows={4} {...volunteerField('message')} />
                {volunteerError && <p role="alert" className="text-sm text-destructive">{volunteerError}</p>}
                <Button type="submit" size="lg">Submit application</Button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section id="partner" className="scroll-mt-24 section-y lg:py-[72px]">
        <div className="container-site grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-8">
          <div>
            <Eyebrow className="mb-2">Partner</Eyebrow>
            <h2 className="text-ink">Partnership opportunities</h2>
            <p className="mt-3 text-slate">
              We welcome partnerships with organizations, businesses, and institutions that share our commitment to transparency and human dignity.
            </p>
            <CheckList items={PARTNERSHIP_OPPORTUNITIES} className="mt-5 text-ink" iconClassName="text-sky" />
            <PhotoTile src={partnershipImage} alt="Community partnership" wash={false} className="mt-6 h-[240px] rounded-[22px]" />
          </div>
          <div className="rounded-[26px] bg-mist-soft p-5 sm:p-8">
            {partnerSubmitted ? (
              <p role="status" className="text-slate">Thank you for your partnership inquiry. We will respond within a few business days.</p>
            ) : (
              <form className="space-y-4" onSubmit={submitPartner}>
                <TextField label="Organisation name" required autoComplete="organization" {...partnerField('organizationName')} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Contact name" required autoComplete="name" {...partnerField('contactName')} />
                  <TextField label="Phone" optional type="tel" autoComplete="tel" placeholder="+254" {...partnerField('phone')} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Email" type="email" required autoComplete="email" {...partnerField('email')} />
                  <SelectField label="Partnership type" required {...partnerField('partnershipType')}>
                    <option value="">Select type</option>
                    {PARTNERSHIP_TYPES.map((type) => <option key={type}>{type}</option>)}
                  </SelectField>
                </div>
                <TextAreaField label="Partnership vision" required rows={4} placeholder="Tell us about your vision..." {...partnerField('vision')} />
                {partnerError && <p role="alert" className="text-sm text-destructive">{partnerError}</p>}
                <Button type="submit" size="lg">Submit inquiry</Button>
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[72px]">
        <div className="container-site">
          <div className="mb-7">
            <Eyebrow className="mb-2">Volunteer stories</Eyebrow>
            <h2 className="text-ink">Hear from people making a difference</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {VOLUNTEER_STORIES.map((story) => (
              <figure key={story.name} className="flex flex-col rounded-[22px] border border-line p-6">
                <blockquote className="flex-1 font-serif text-xl leading-snug text-ink">&ldquo;{story.quote}&rdquo;</blockquote>
                <figcaption className="mt-5 text-sm text-slate"><strong className="text-ink">{story.name}</strong>, {story.role}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <h2 className="text-ink">Contact &amp; partnerships</h2>
            <p className="mt-3 text-slate">For partnerships, media or general questions.</p>
            <ul className="mt-5 space-y-3">
              <li className="rounded-2xl bg-mist px-4 py-3">
                <p className="text-[13px] text-slate">Email</p>
                <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center font-semibold break-all text-navy underline underline-offset-3">{contact.email}</a>
              </li>
              <li className="rounded-2xl bg-mist px-4 py-3">
                <p className="text-[13px] text-slate">Phone</p>
                {parsePhoneNumbers(contact.phone).map((number) => (
                  <a key={number} href={phoneToHref(number)} className="mr-4 inline-flex min-h-11 items-center font-semibold text-ink">{number}</a>
                ))}
              </li>
              <li className="rounded-2xl bg-mist px-4 py-3">
                <p className="text-[13px] text-slate">Office</p>
                <p className="font-semibold text-ink">{contact.addressLine1}, {contact.addressLine2}</p>
                <a href={directionsUrl(contact.addressLine1)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-navy underline underline-offset-3">Get directions</a>
              </li>
            </ul>
          </div>
          <div className="h-[340px] overflow-hidden rounded-[26px] lg:h-auto lg:min-h-[420px]">
            <OfficeMap addressLine1={contact.addressLine1} className="h-full" />
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
