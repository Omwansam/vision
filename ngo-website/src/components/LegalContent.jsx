import { Link } from 'react-router-dom'
import { HeroPanel } from '@/components/HeroPanel'
import { Button } from '@/components/ui/button'
import { Eyebrow } from '@/components/ui/primitives'
import { site } from '@/data/site'

/** Privacy and Terms: hero, sticky contents list and numbered sections. */
export function LegalContent({ title, summary, lastUpdated, sections, related }) {
  return (
    <>
      <HeroPanel tone="navy" curve>
        <Eyebrow className="mb-3 text-sun">Legal</Eyebrow>
        <h1>{title}</h1>
        <p className="mt-4 max-w-[640px] text-on-dark-muted lg:text-lg">{summary}</p>
        <p className="mt-4 text-sm text-on-dark-muted">Last updated: {lastUpdated}</p>
      </HeroPanel>

      <div className="section-y lg:py-[72px]">
        <div className="container-site grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="On this page" className="rounded-[22px] bg-mist p-5 lg:sticky lg:top-28">
            <Eyebrow className="mb-2">On this page</Eyebrow>
            <ol>
              {sections.map((section, idx) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="flex min-h-11 items-center gap-3 py-1 text-[15px] leading-snug font-medium text-ink hover:text-navy hover:underline">
                    <span aria-hidden="true" className="stat w-6 shrink-0 text-lg text-sky">{idx + 1}</span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="min-w-0">
            <article className="legal-prose max-w-[740px]">
              {sections.map((section, idx) => (
                <section key={section.id} id={section.id} className="scroll-mt-28">
                  <h2>{idx + 1}. {section.title}</h2>
                  {section.body}
                </section>
              ))}
            </article>

            <div className="on-dark mt-4 flex max-w-[740px] flex-col gap-5 rounded-[26px] bg-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between lg:p-8">
              <div>
                <h2 className="text-[1.625rem]">Questions about this page?</h2>
                <p className="mt-1 text-sm text-on-dark-muted">
                  Email <a href={`mailto:${site.email}`} className="link-inline text-white">{site.email}</a>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="sun"><Link to="/contact">Contact us</Link></Button>
                <Button asChild variant="outline-light"><Link to={related.to}>{related.label}</Link></Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
