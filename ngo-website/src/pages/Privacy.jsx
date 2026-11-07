import { PageLayout } from '@/components/PageLayout'
import { LegalContent } from '@/components/LegalContent'
import { usePageMeta } from '@/hooks/usePageMeta'
import { site } from '@/data/site'

const sections = [
  {
    id: 'introduction',
    title: 'Introduction',
    body: (
      <p>
        Vision Mentors Group (&quot;VMG&quot;, &quot;we&quot;, &quot;us&quot;) is committed to protecting your personal information. This policy explains how we collect, use, and safeguard data when you visit our website, donate, volunteer, or engage with our programs.
      </p>
    ),
  },
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    body: (
      <>
        <p>We may collect:</p>
        <ul>
          <li>Contact details (name, email, phone, address) when you submit forms</li>
          <li>Donation and payment information processed through secure third-party providers</li>
          <li>Technical data such as IP address, browser type, and pages visited</li>
          <li>Communications you send to us, including tender and partnership inquiries</li>
        </ul>
      </>
    ),
  },
  {
    id: 'how-we-use-your-information',
    title: 'How We Use Your Information',
    body: (
      <>
        <p>Your data is used to:</p>
        <ul>
          <li>Process donations and send receipts</li>
          <li>Respond to inquiries and provide program updates</li>
          <li>Manage procurement and volunteer applications</li>
          <li>Improve our website and measure engagement</li>
          <li>Comply with legal and regulatory obligations in Kenya</li>
        </ul>
      </>
    ),
  },
  {
    id: 'data-sharing',
    title: 'Data Sharing',
    body: (
      <p>
        We do not sell your personal information. We may share data with trusted service providers (payment processors, email platforms) under strict confidentiality agreements, or when required by law.
      </p>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your Rights',
    body: (
      <p>
        You may request access, correction, or deletion of your personal data by contacting <a href="mailto:info@visionmentorsgroup.org" className="link-inline">info@visionmentorsgroup.org</a>. You may unsubscribe from communications at any time.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        For privacy-related questions, email <a href={`mailto:${site.email}`} className="link-inline">{site.email}</a> or write to {site.name}, {site.address.line1}, {site.address.line2}.
      </p>
    ),
  },
]

export default function Privacy() {
  usePageMeta('Privacy Policy - Vision Mentors Group')

  return (
    <PageLayout overlapHero>
      <LegalContent
        title="Privacy Policy"
        summary="How we collect, use and safeguard your information when you visit our website, donate, volunteer or engage with our programs."
        lastUpdated="June 1, 2025"
        sections={sections}
        related={{ to: '/terms', label: 'Terms of Service' }}
      />
    </PageLayout>
  )
}
