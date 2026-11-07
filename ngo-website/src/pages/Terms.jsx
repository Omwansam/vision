import { PageLayout } from '@/components/PageLayout'
import { LegalContent } from '@/components/LegalContent'
import { usePageMeta } from '@/hooks/usePageMeta'

const sections = [
  {
    id: 'acceptance-of-terms',
    title: 'Acceptance of Terms',
    body: <p>By accessing visionmentorsgroup.org, you agree to these Terms of Service. If you do not agree, please do not use this website.</p>,
  },
  {
    id: 'use-of-website',
    title: 'Use of Website',
    body: <p>This website is provided for informational purposes about VMG programs, partnerships, donations, and procurement. You agree not to misuse the site, attempt unauthorized access, or submit false information through our forms.</p>,
  },
  {
    id: 'donations',
    title: 'Donations',
    body: <p>Donations are voluntary and, unless otherwise stated, are final. VMG will apply funds in accordance with our mission and donor designations where applicable. Tax deductibility depends on your jurisdiction and our registration status.</p>,
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property',
    body: <p>Content on this website—including text, images, logos, and reports—is owned by VMG or used with permission. You may not reproduce materials for commercial use without written consent.</p>,
  },
  {
    id: 'procurement-and-tenders',
    title: 'Procurement & Tenders',
    body: <p>Tender notices published on this site are governed by the specific terms in each tender document. VMG reserves the right to amend, cancel, or reject any bid in accordance with our procurement policy.</p>,
  },
  {
    id: 'limitation-of-liability',
    title: 'Limitation of Liability',
    body: <p>VMG provides this website &quot;as is&quot; without warranties. We are not liable for indirect damages arising from use of the site or reliance on its content.</p>,
  },
  {
    id: 'governing-law',
    title: 'Governing Law',
    body: <p>These terms are governed by the laws of the Republic of Kenya. Disputes shall be subject to the exclusive jurisdiction of Kenyan courts.</p>,
  },
]

export default function Terms() {
  usePageMeta('Terms of Service - Vision Mentors Group')

  return (
    <PageLayout overlapHero>
      <LegalContent
        title="Terms of Service"
        summary="The terms that apply when you use this website, donate or take part in our procurement."
        lastUpdated="June 1, 2025"
        sections={sections}
        related={{ to: '/privacy', label: 'Privacy Policy' }}
      />
    </PageLayout>
  )
}
