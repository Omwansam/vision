import { Link, useLocation } from 'react-router-dom'
import { NewsletterSignup } from '@/components/NewsletterSignup'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapSiteSettings } from '@/lib/mappers'
import { logos, site as fallbackSite } from '@/data/site'
import { parsePhoneNumbers, phoneToHref, getSiteContact } from '@/lib/utils'

const compactLinks = [
  { href: '/about', label: 'About' },
  { href: '/impact', label: 'Impact' },
  { href: '/news', label: 'News' },
  { href: '/tenders', label: 'Tenders' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
]

const legalLinks = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/transparency', label: 'Transparency' },
  // TODO: link a published safeguarding policy here once one exists.
  { href: '/contact#safeguarding', label: 'Safeguarding policy' },
]

const linkClass = 'inline-flex min-h-11 items-center text-sm text-white hover:underline underline-offset-4'
const headingClass = 'eyebrow mb-2 text-sun'

function FooterColumn({ title, links }) {
  return (
    <div>
      <h2 className={`${headingClass} font-sans`}>{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            <Link to={link.href} className={linkClass}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FooterLogo() {
  return (
    <Link to="/" aria-label="Vision Mentors Program home" className="inline-flex">
      <img src={logos.footerReverse} alt="Vision Mentors Program" width="178" height="56" className="h-14 w-auto" />
    </Link>
  )
}

/**
 * `full` is the four-column footer (Home, Impact); `compact` is the logo and link row.
 * `newsletter` adds the "Stay close" band above the columns.
 */
export function Footer({ variant = 'compact', newsletter = false }) {
  const { pathname } = useLocation()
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
  const year = new Date().getFullYear()

  if (variant === 'full') {
    return (
      <footer className="on-dark mt-auto bg-navy text-white">
        <div className="container-site pt-14 pb-8 lg:pt-20">
          {newsletter && (
            <div className="mb-12 flex flex-col gap-6 border-b border-white/25 pb-12 lg:flex-row lg:items-center lg:justify-between">
              <h2 className="max-w-xl text-[1.75rem] sm:text-[2.5rem]">Stay close to the communities you help</h2>
              <div className="w-full lg:max-w-[460px]">
                <NewsletterSignup variant="footer" />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <FooterLogo />
              <p className="mt-3 max-w-[240px] text-sm leading-relaxed text-on-dark-muted">
                Community-focused non-profit improving learning, health and resilience in Kenya.
              </p>
            </div>
            <FooterColumn
              title="Explore"
              links={[
                { href: '/about', label: 'About us' },
                { href: '/programs', label: 'Programs' },
                { href: '/impact', label: 'Impact' },
                { href: '/news', label: 'News' },
                { href: '/gallery', label: 'Gallery' },
              ]}
            />
            <FooterColumn
              title="Get involved"
              links={[
                { href: '/donate', label: 'Support us' },
                { href: '/donate#volunteer', label: 'Volunteer' },
                { href: '/tenders', label: 'Tenders' },
                { href: '/contact', label: 'Contact us' },
              ]}
            />
            <div>
              <h2 className={`${headingClass} font-sans`}>Contact</h2>
              <ul className="text-sm text-white">
                <li className="py-2.5 leading-relaxed">{contact.addressLine1}<br />{contact.addressLine2}</li>
                <li><a href={`mailto:${contact.email}`} className={linkClass}>{contact.email}</a></li>
                {parsePhoneNumbers(contact.phone).map((number) => (
                  <li key={number}><a href={phoneToHref(number)} className={linkClass}>{number}</a></li>
                ))}
                <li className="pt-2 text-[13px] text-on-dark-muted">{contact.officeHours}</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-white/25 pt-5 text-[13px] text-on-dark-muted md:flex-row md:items-center md:justify-between">
            <p>© {year} {site.name}. All rights reserved. Developed by Draftbit Studios.</p>
            <ul className="flex flex-wrap gap-x-4">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="inline-flex min-h-11 items-center text-on-dark-muted hover:underline underline-offset-4">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="on-dark mt-auto bg-navy text-white">
      <div className="container-site flex flex-col gap-4 py-8 lg:flex-row lg:items-center lg:justify-between">
        <FooterLogo />
        <ul className="flex flex-wrap gap-x-5">
          {compactLinks.filter((link) => !pathname.startsWith(link.href)).map((link) => (
            <li key={link.href}>
              <Link to={link.href} className={linkClass}>{link.label}</Link>
            </li>
          ))}
        </ul>
        <div className="text-[13px] text-on-dark-muted lg:text-right">
          <p>© {year} {site.name}</p>
          <ul className="flex flex-wrap gap-x-3 lg:justify-end">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.href} className="inline-flex min-h-11 items-center text-on-dark-muted hover:underline underline-offset-4">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
