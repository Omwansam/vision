import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { PageHero } from '@/components/PageHero'
import { Button } from '@/components/ui/button'
import { Accent, Eyebrow, IconTile, Todo } from '@/components/ui/primitives'
import { CheckboxField, SelectField, TextAreaField, TextField } from '@/components/ui/field'
import { Faq } from '@/components/Faq'
import { OfficeMap } from '@/components/OfficeMap'
import { SocialIcon } from '@/components/SocialIcon'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { directionsUrl } from '@/lib/format'
import { mapSiteSettings } from '@/lib/mappers'
import { pendingContent } from '@/data/pendingContent'
import { site as fallbackSite } from '@/data/site'
import { cn, getSiteContact, parsePhoneNumbers, phoneToHref } from '@/lib/utils'

const SUBJECTS = [
  { value: 'other', label: 'General enquiry' },
  { value: 'donation', label: 'Donation question' },
  { value: 'volunteer', label: 'Volunteer inquiry' },
  { value: 'partnership', label: 'Partnership opportunity' },
  { value: 'program', label: 'Program question' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'media', label: 'Media inquiry' },
]

const MEDIA_EMAIL = 'media@visionmentorsgroup.org'
const ACCOUNTABILITY_EMAIL = 'accountability@visionmentorsgroup.org'

function ChannelCard({ icon, tone, iconTone, title, sub, children }) {
  return (
    <div className={cn('flex h-full flex-col items-start rounded-[22px] p-6', tone)}>
      <IconTile icon={icon} tone={iconTone} />
      <h2 className="mt-4 font-sans text-lg font-semibold">{title}</h2>
      <div className="mt-1 text-[15px]">{children}</div>
      {sub && <p className="mt-1 text-[13px]">{sub}</p>}
    </div>
  )
}

function splitOfficeHours(text) {
  const [days, ...hours] = String(text).split(',')
  return hours.length ? [days.trim(), hours.join(',').trim()] : [text, '']
}

export default function Contact() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: 'other',
    organisation: '',
    message: '',
    consent: false,
    subscribeToUpdates: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const { data } = useApiData(async () => {
    try {
      const res = await api.getSite()
      return res.data ? mapSiteSettings(res.data) : fallbackSite
    } catch {
      return fallbackSite
    }
  }, [])
  const site = data ?? fallbackSite
  const contact = getSiteContact(site)
  const tendersEmail = site.tendersEmail || fallbackSite.tendersEmail
  const social = site.social?.length ? site.social : fallbackSite.social
  const phones = parsePhoneNumbers(contact.phone)
  const [officeDays, officeTimes] = splitOfficeHours(contact.officeHours)

  usePageMeta('Contact - Vision Mentors Group')

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      // The API takes a single name and has no organisation field, so fold those in here.
      await api.submitContact({
        fullName: `${form.firstName} ${form.lastName}`.trim(),
        email: form.email,
        phone: form.phone,
        subject: form.subject,
        message: form.organisation ? `Organisation: ${form.organisation}\n\n${form.message}` : form.message,
        subscribeToUpdates: form.subscribeToUpdates,
      })
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Failed to send message')
    } finally {
      setSubmitting(false)
    }
  }

  const faqs = [
    {
      q: 'I want to donate. Who do I contact?',
      a: (
        <>
          You can give directly on the <Link to="/donate#donate" className="link-inline">Support Us page</Link>. For large or in-kind gifts, email <a href={`mailto:${contact.email}`} className="link-inline">{contact.email}</a>.
        </>
      ),
    },
    {
      q: 'I have a question about a tender.',
      a: (
        <>
          Send clarifications to <a href={`mailto:${tendersEmail}`} className="link-inline">{tendersEmail}</a> quoting the tender reference, before the deadline shown on the <Link to="/tenders" className="link-inline">Tenders page</Link>.
        </>
      ),
    },
    {
      q: 'Can my school or community join a program?',
      a: 'Choose "Program question" above and tell us your location and needs. Our programs team will get back to you.',
    },
    { q: 'How quickly will I receive a response?', a: 'We typically respond to all inquiries within 24 business hours. For urgent matters, please call our office directly.' },
    { q: 'Can I visit one of your programs in person?', a: "Absolutely! We welcome donors, partners, and supporters to visit our programs. Please contact us with your interests and we'll arrange a visit with proper cultural preparation and safety briefing." },
    {
      q: 'How do I report a concern about a program?',
      a: (
        <>
          We have a dedicated ethics and accountability team. You can contact our Accountability Officer directly at <a href={`mailto:${ACCOUNTABILITY_EMAIL}`} className="link-inline">{ACCOUNTABILITY_EMAIL}</a>.
        </>
      ),
    },
    {
      q: 'Do you have a media or press contact?',
      a: (
        <>
          Yes! For media inquiries, press releases, or interviews, please contact our Communications Director at <a href={`mailto:${MEDIA_EMAIL}`} className="link-inline">{MEDIA_EMAIL}</a>.
        </>
      ),
    },
  ]

  return (
    <PageLayout>
      <PageHero
        eyebrow="Contact us"
        title={<>We'd love to <Accent>hear from you</Accent></>}
        description="Have questions about our work in Kenya? Want to partner or collaborate? Our team typically responds within 24 hours."
      />

      <section className="pb-10 lg:pb-14">
        <div className="container-site grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <ChannelCard icon={Phone} tone="on-dark bg-navy text-white" iconTone="sun" title="Call us" sub={contact.officeHours}>
            {phones.map((number) => (
              <a key={number} href={phoneToHref(number)} className="mr-3 inline-flex min-h-11 items-center font-medium">{number}</a>
            ))}
          </ChannelCard>
          <ChannelCard icon={Mail} tone="bg-mist text-ink" iconTone="navy" title="Email" sub="Typically responds within 24 hours">
            <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center font-medium break-all text-navy">{contact.email}</a>
          </ChannelCard>
          <ChannelCard icon={MessageCircle} tone="bg-mist text-ink" iconTone="navy" title="WhatsApp" sub="Quick questions">
            {pendingContent.whatsappNumber
              ? <a href={`https://wa.me/${pendingContent.whatsappNumber.replace(/\D/g, '')}`} className="inline-flex min-h-11 items-center font-medium text-navy">{pendingContent.whatsappNumber}</a>
              : <Todo>WhatsApp number</Todo>}
          </ChannelCard>
          <ChannelCard icon={MapPin} tone="bg-mint text-forest" iconTone="forest" title="Visit us" sub={contact.addressLine2}>
            <span className="font-medium">{contact.addressLine1}</span>
          </ChannelCard>
        </div>
      </section>

      <section className="pb-12 lg:pb-14">
        <div className="container-site grid items-start gap-6 lg:grid-cols-[minmax(0,1.39fr)_minmax(0,1fr)] lg:gap-8">
          <div className="rounded-[26px] bg-mist-soft p-5 sm:p-8 lg:p-10">
            <h2 className="text-[2rem] text-ink lg:text-[2.25rem]">Send us a message</h2>
            {submitted ? (
              <p role="status" className="mt-4 text-slate">Thank you for reaching out. We will respond within 24 business hours.</p>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="First name" name="firstName" required autoComplete="given-name" value={form.firstName} onChange={handleChange} />
                  <TextField label="Last name" name="lastName" required autoComplete="family-name" value={form.lastName} onChange={handleChange} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Email" name="email" type="email" required autoComplete="email" value={form.email} onChange={handleChange} />
                  <TextField label="Phone" optional name="phone" type="tel" autoComplete="tel" placeholder="+254" value={form.phone} onChange={handleChange} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField label="What's this about?" name="subject" required value={form.subject} onChange={handleChange}>
                    {SUBJECTS.map((subject) => <option key={subject.value} value={subject.value}>{subject.label}</option>)}
                  </SelectField>
                  <TextField label="Organisation" optional name="organisation" autoComplete="organization" value={form.organisation} onChange={handleChange} />
                </div>
                <TextAreaField label="Message" name="message" required rows={6} placeholder="How can we help?" value={form.message} onChange={handleChange} />
                <div>
                  <CheckboxField name="consent" required checked={form.consent} onChange={handleChange}>
                    I agree to Vision Mentors storing my details to respond to this enquiry, in line with the <Link to="/privacy" className="link-inline">Privacy Policy</Link>.
                  </CheckboxField>
                  <CheckboxField name="subscribeToUpdates" checked={form.subscribeToUpdates} onChange={handleChange}>
                    I agree to receive updates about Vision Mentors Group's work.
                  </CheckboxField>
                </div>
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button type="submit" size="lg" disabled={submitting}>{submitting ? 'Sending…' : 'Send message'}</Button>
              </form>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-[22px] border border-line p-6">
              <h2 className="text-[1.375rem] text-ink">Office hours</h2>
              <p className="mt-3 flex flex-wrap justify-between gap-x-4 text-[15px] text-slate">
                <span>{officeDays}</span>
                <strong className="font-semibold text-ink">{officeTimes}</strong>
              </p>
            </div>
            <div className="rounded-[22px] border border-line p-6">
              <h2 className="text-[1.375rem] text-ink">Direct contacts</h2>
              <dl className="mt-2 text-[15px]">
                {[
                  ['General', contact.email],
                  ['Procurement', tendersEmail],
                  ['Media', MEDIA_EMAIL],
                  ['Accountability', ACCOUNTABILITY_EMAIL],
                ].map(([label, email]) => (
                  <div key={label} className="flex flex-wrap items-center justify-between gap-x-3">
                    <dt className="text-slate">{label}</dt>
                    <dd><a href={`mailto:${email}`} className="inline-flex min-h-11 items-center text-sm font-medium break-all text-navy underline underline-offset-3">{email}</a></dd>
                  </div>
                ))}
              </dl>
            </div>
            <div id="safeguarding" className="on-dark scroll-mt-28 rounded-[22px] bg-navy p-6 text-white">
              <h2 className="flex items-center gap-2.5 text-[1.375rem]">
                <ShieldCheck size={24} aria-hidden="true" className="shrink-0 text-sun" />
                Safeguarding concerns
              </h2>
              <p className="mt-2 mb-4 text-sm leading-relaxed text-on-dark-muted">
                If you have a concern about the safety of a child or adult in our programs, contact our Accountability Officer in confidence.
              </p>
              <Button asChild variant="sun">
                <a href={`mailto:${ACCOUNTABILITY_EMAIL}?subject=${encodeURIComponent('Safeguarding concern')}`}>Report a concern</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site">
          {/* The office card sits beside the map: over it, it would hide Google's attribution and controls. */}
          <div className="grid overflow-hidden rounded-[26px] bg-mist lg:grid-cols-[340px_minmax(0,1fr)]">
            <div className="order-2 self-center p-6 lg:order-1 lg:p-8">
              <Eyebrow className="mb-2 text-xs">Head office</Eyebrow>
              <h2 className="font-sans text-lg font-semibold text-ink">{site.name || fallbackSite.name}</h2>
              <address className="mt-1 text-[15px] leading-relaxed text-slate not-italic">{contact.addressLine1}<br />{contact.addressLine2}</address>
              <p className="mt-2 text-[13px] text-slate">{contact.officeHours}</p>
              <Button asChild className="mt-4">
                <a href={directionsUrl(contact.addressLine1)} target="_blank" rel="noopener noreferrer">Get directions</a>
              </Button>
            </div>
            <OfficeMap addressLine1={contact.addressLine1} className="order-1 h-[340px] lg:order-2 lg:h-[480px]" />
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {pendingContent.fieldOffices.length > 0
              ? pendingContent.fieldOffices.map((office) => (
                  <div key={office.county} className="rounded-[18px] bg-mist p-5">
                    <Eyebrow className="text-xs">Field office</Eyebrow>
                    <p className="mt-1 font-semibold text-ink">{office.county} office</p>
                    <p className="text-sm text-slate">{office.address} · {office.phone}</p>
                  </div>
                ))
              : (
                  <div className="rounded-[18px] bg-mist p-5 md:col-span-2">
                    <Eyebrow className="text-xs">Field offices</Eyebrow>
                    <Todo className="mt-2 text-slate">field office names, addresses and phone numbers</Todo>
                  </div>
                )}
            <div className="rounded-[18px] bg-mist p-5">
              <Eyebrow className="text-xs">Follow us</Eyebrow>
              <ul className="mt-2 flex flex-wrap gap-2">
                {social.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label || link.platform}
                      className="inline-flex size-11 items-center justify-center rounded-full bg-white text-navy transition-colors hover:bg-line"
                    >
                      <SocialIcon label={link.label || link.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="mx-auto max-w-[870px] px-5">
          <h2 className="mb-7 text-center text-[2rem] text-ink lg:text-[2.25rem]">Before you write</h2>
          <Faq items={faqs} name="contact-faq" />
        </div>
      </section>
    </PageLayout>
  )
}
