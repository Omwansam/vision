import { Link } from 'react-router-dom'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Accent, BrandCurve, Eyebrow, Todo } from '@/components/ui/primitives'
import { AnimationWrapper } from '@/components/AnimationWrapper'
import { PhotoTile } from '@/components/PhotoTile'
import { Portrait } from '@/components/Portrait'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapImpactHighlight, mapMissionVision, mapSiteSettings } from '@/lib/mappers'
import {
  impactHighlights as fallbackHighlights,
  leadershipTeam,
  missionVision as fallbackMissionVision,
} from '@/data/site'
import { pendingContent } from '@/data/pendingContent'
import { displayImage } from '@/lib/mediaUrl'

const values = [
  { title: 'Transparency', description: 'We openly share how funds are used, impact metrics, and decision-making processes with donors and communities.' },
  { title: 'Accountability', description: 'We measure, verify, and report our impact. Every program is evaluated for effectiveness and community benefit.' },
  { title: 'Human Dignity', description: 'Communities and beneficiaries are never reduced to statistics. We honor agency, culture, and individual worth.' },
  { title: 'Sustainability', description: 'We build long-term solutions, not band-aids. Our programs empower communities toward independence.' },
]

function mosaicPhoto(path) {
  return displayImage(`/uploads/gallery/${path}`)
}

function StoryMosaic({ communities }) {
  const founded = (
    <div className="flex h-[151px] flex-col justify-end rounded-[22px] bg-sun p-4 text-ink">
      {pendingContent.foundedYear
        ? <p className="stat text-[2rem]">{pendingContent.foundedYear}</p>
        : <Todo className="self-start">founding year</Todo>}
      <p className="mt-1 text-sm">founded</p>
    </div>
  )
  const reach = (
    <div className="on-dark flex h-[140px] flex-col justify-end rounded-[22px] bg-navy p-4 text-white">
      <p className="stat text-[2rem] text-sun">{communities}</p>
      <p className="mt-1 text-sm">communities</p>
    </div>
  )
  const tile = (src, alt, height, imageClassName) => (
    <PhotoTile src={mosaicPhoto(src)} alt={alt} wash={false} imageClassName={imageClassName} className="rounded-[22px]" style={{ height }} />
  )

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="flex flex-col gap-3 sm:mt-[70px]">
        <div style={{ height: 200 }}>{tile('kids-eating.jpg', 'Children sharing a meal', 200)}</div>
        {founded}
      </div>
      <div className="flex flex-col gap-3 sm:mt-[30px]">
        <div style={{ height: 160 }}>{tile('flood-relief.jpg', 'Community volunteers with relief supplies', 160)}</div>
        <div className="sm:mt-[62px]" style={{ height: 190 }}>{tile('ecd-classroom.webp', 'Learners in a classroom', 190)}</div>
      </div>
      <div className="flex flex-col gap-3">
        <div style={{ height: 239 }}>{tile('ecd-mother-child.webp', 'A mother holding her baby', 239, 'object-[60%_center]')}</div>
        <div className="sm:mt-[33px]" style={{ height: 160 }}>{tile('food-relief-2.jpg', 'A volunteer handing out food supplies', 160)}</div>
      </div>
      <div className="flex flex-col gap-3 sm:mt-[50px]">
        <div style={{ height: 170 }}>{tile('classroom-construction-2.jpg', 'A school building under construction', 170)}</div>
        <div className="sm:mt-[51px]">{reach}</div>
      </div>
    </div>
  )
}

function JourneyStep({ year, title, text, last }) {
  return (
    <li className={`border-t-2 pt-4 ${last ? 'border-sun' : 'border-navy'}`}>
      <p className="stat text-[1.875rem] text-sky">{year}</p>
      <h3 className="mt-1 font-sans text-base font-semibold text-ink lg:text-base">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate">{text}</p>
    </li>
  )
}

export default function About() {
  const { data: pageData } = useApiData(async () => {
    const [siteRes, impactRes] = await Promise.all([
      api.getSite().catch(() => null),
      api.getImpact().catch(() => null),
    ])
    return {
      missionVision: siteRes?.data ? mapMissionVision(siteRes.data) : fallbackMissionVision,
      siteSettings: siteRes?.data ? mapSiteSettings(siteRes.data) : null,
      highlights: impactRes?.data?.highlights?.length ? impactRes.data.highlights.map(mapImpactHighlight) : fallbackHighlights,
    }
  }, [])

  const missionVision = pageData?.missionVision ?? fallbackMissionVision
  const aboutImage = displayImage(pageData?.siteSettings?.aboutImageUrl, '/uploads/general/hero-team.jpg')
  const highlights = pageData?.highlights ?? fallbackHighlights
  const communities = (highlights.find((item) => /communit/i.test(item.label)) ?? highlights[2])?.value
  const { foundedYear, milestones } = pendingContent

  usePageMeta('About Us - Vision Mentors Group')

  return (
    <PageLayout overlapHero>
      <section className="p-2.5 lg:p-4">
        <PhotoTile
          src={aboutImage}
          alt="The Vision Mentors team"
          loading="eager"
          imageClassName="object-[center_30%]"
          wash="bg-ink/65"
          className="h-[320px] rounded-[26px] sm:h-[420px] lg:h-[520px]"
        >
          <div className="flex h-full items-center justify-center pt-12">
            <h1 className="text-[clamp(3.25rem,7vw,5.5rem)] text-white">Our Story</h1>
          </div>
        </PhotoTile>
      </section>

      <section className="section-y pb-16 lg:pb-[72px]">
        <div className="container-site grid gap-10 lg:grid-cols-[465px_minmax(0,1fr)] lg:gap-[60px]">
          <div>
            <p className="font-serif text-[1.625rem] leading-[1.28] text-ink lg:text-[1.875rem]">
              At Vision Mentors, we believe every community already holds the potential it needs. Our work is to help turn it into <Accent>long-term progress</Accent>.
            </p>
            <div className="mt-5 space-y-4 text-slate">
              <p>
                Vision Mentors Group works closely with communities and local government partners in Kenya to address barriers to quality education, health, and resilience. We began with a clear commitment: to combine evidence-based programming with deep community engagement.
              </p>
              <p>
                We recognized that sustainable change requires partnerships, not dependence. Communities possess wisdom and agency. Our role is to listen, collaborate, and support local leadership in building long-term solutions that honor dignity and drive real outcomes.
              </p>
              <p>
                Today, we work across multiple counties in Kenya, supported by dedicated partners, volunteers, and donors who believe in evidence-based, community-centered development.
              </p>
            </div>
          </div>
          <StoryMosaic communities={communities} />
        </div>
      </section>

      <section className="pb-16 lg:pb-[72px]">
        <div className="container-site">
          <div className="grid gap-6 lg:grid-cols-[465px_minmax(0,1fr)] lg:gap-[60px]">
            <div>
              <Eyebrow className="mb-2">The challenge</Eyebrow>
              <h2 className="text-ink">What we do</h2>
            </div>
            <div>
              <p className="font-serif text-[1.375rem] leading-[1.3] text-ink lg:text-[1.625rem]">
                Learning, health and livelihoods are connected. Programs that treat them separately often fade when funding ends.
              </p>
              <p className="mt-4 text-slate">
                We design integrated programs with local leaders, schools and health workers: improving student learning outcomes and educational pathways, supporting maternal and child nutrition, and strengthening household and community resilience so progress outlives any single project.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-4 lg:mt-14 lg:grid-cols-3">
            <AnimationWrapper animation="slide-up" className="h-full">
              <div className="on-dark h-full rounded-[26px] bg-navy p-7 text-white lg:p-8">
                <Eyebrow as="h3" className="mb-3 font-sans text-sun">Mission</Eyebrow>
                <p className="font-serif text-[1.375rem] leading-[1.3]">{missionVision.mission}</p>
              </div>
            </AnimationWrapper>
            <AnimationWrapper animation="slide-up" delay={80} className="h-full">
              <div className="h-full rounded-[26px] bg-mint p-7 text-forest lg:p-8">
                <Eyebrow as="h3" className="mb-3 font-sans text-forest">Vision</Eyebrow>
                <p className="font-serif text-[1.375rem] leading-[1.3]">{missionVision.vision}</p>
              </div>
            </AnimationWrapper>
            <AnimationWrapper animation="slide-up" delay={160} className="h-full">
              <div className="h-full rounded-[26px] bg-mist p-7 lg:p-8">
                <Eyebrow as="h3" className="mb-3 font-sans">Values</Eyebrow>
                <ul className="space-y-3">
                  {values.map((value) => (
                    <li key={value.title}>
                      <p className="font-semibold text-ink">{value.title}</p>
                      <p className="text-sm leading-snug text-slate">{value.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </AnimationWrapper>
          </div>
        </div>
      </section>

      <section className="section-y bg-mist-soft lg:py-[72px]">
        <div className="container-site">
          <h2 className="mb-8 text-ink lg:mb-10">Our journey</h2>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            <JourneyStep
              year={foundedYear ?? <Todo>year</Todo>}
              title="Founded"
              text={milestones.founded ?? <Todo>how it started</Todo>}
            />
            <JourneyStep
              year={milestones.firstSchoolPartnership?.year ?? <Todo>year</Todo>}
              title="First school partnership"
              text={milestones.firstSchoolPartnership?.text ?? <Todo>milestone description</Todo>}
            />
            <JourneyStep
              year={milestones.healthLaunched?.year ?? <Todo>year</Todo>}
              title="Health & nutrition launched"
              text={milestones.healthLaunched?.text ?? <Todo>milestone description</Todo>}
            />
            <JourneyStep year="Today" title="Integrated programs" text={`Education, health and resilience in ${communities} communities.`} last />
          </ol>
        </div>
      </section>

      <section className="section-y lg:py-[72px]">
        <div className="container-site">
          <div className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="text-ink">The people behind the work</h2>
            <p className="max-w-[380px] text-slate">Committed leaders guiding our mission, governance, and community impact.</p>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3 lg:gap-5">
            {leadershipTeam.map((member) => (
              <li key={member.name}>
                <Portrait name={member.name} image={member.image} className="h-[260px] lg:h-[320px]" />
                <h3 className="mt-3 font-sans text-base font-semibold text-ink lg:text-base">{member.name}</h3>
                <p className="text-sm text-slate">{member.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate">{member.bio}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-16 lg:pb-[104px]">
        <div className="container-site">
          <div className="on-dark relative flex flex-col gap-6 overflow-hidden rounded-[26px] bg-navy p-7 text-white lg:flex-row lg:items-center lg:justify-between lg:p-12">
            <BrandCurve className="absolute right-0 bottom-0 h-24 w-[300px]" />
            <div className="relative">
              <h2 className="text-[1.875rem] lg:text-[2.625rem]">Write the next chapter with us</h2>
              <p className="mt-2 max-w-[560px] text-sm text-on-dark-muted">
                Explore partnerships, volunteering, and procurement opportunities. See <Link to="/tenders" className="link-inline text-white">open tenders</Link>.
              </p>
            </div>
            <div className="relative flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="sun"><Link to="/donate#donate">Donate now</Link></Button>
              <Button asChild variant="outline-light" className="bg-navy hover:bg-ink"><Link to="/donate#volunteer">Volunteer</Link></Button>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
