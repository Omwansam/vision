import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { X, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Accent, Chip, Eyebrow, Todo } from '@/components/ui/primitives'
import { FilterPills } from '@/components/FilterPills'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapGalleryImage, mapSiteSettings } from '@/lib/mappers'
import { handleUploadImageError } from '@/lib/mediaUrl'
import { galleryImages as fallbackGallery } from '@/data/galleryImages'
import { pendingContent } from '@/data/pendingContent'
import { site as fallbackSite } from '@/data/site'

const PAGE_SIZE = 9
const MEDIA_EMAIL = 'media@visionmentorsgroup.org'

const ETHICS = [
  { title: 'Consent & Dignity', description: 'Every person photographed has provided explicit consent. We never photograph individuals without permission, especially children. Dignity is non-negotiable.' },
  { title: 'Authentic Moments', description: 'No staged photos. Every image captures real moments of genuine help and authentic community interaction. We avoid imagery that exploits or patronizes.' },
  { title: 'Community Agency', description: 'We share photos with the communities photographed. Local leaders have approval rights. Their voices shape how their stories are told.' },
  { title: 'Impact Verification', description: 'GPS coordinates and timestamps accompany all program photos. We provide verification data to donors so they can confirm authentic implementation.' },
]

// Varying heights give the masonry rhythm from the design.
const TILE_HEIGHTS = ['h-[360px]', 'h-[240px]', 'h-[260px]', 'h-[320px]', 'h-[300px]', 'h-[260px]', 'h-[300px]', 'h-[380px]', 'h-[340px]']

function mapFallbackGalleryImage(image) {
  return mapGalleryImage({
    url: image.secure_url,
    publicId: image.public_id,
    title: image.title,
    category: image.category,
  })
}

function Lightbox({ images, index, onClose, onStep }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onStep(-1)
      if (e.key === 'ArrowRight') onStep(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onStep])

  const image = images[index]
  const controlClass = 'absolute z-10 inline-flex size-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30'

  return (
    <div role="dialog" aria-modal="true" aria-label={image.title} className="on-dark fixed inset-0 z-[70] flex items-center justify-center bg-ink/95 p-4">
      <button type="button" autoFocus onClick={onClose} aria-label="Close lightbox" className={`${controlClass} top-4 right-4`}>
        <X size={22} />
      </button>
      <button type="button" onClick={() => onStep(-1)} aria-label="Previous image" className={`${controlClass} top-1/2 left-3 -translate-y-1/2`}>
        <ChevronLeft size={24} />
      </button>
      <figure className="flex max-h-full max-w-5xl flex-col items-center">
        <img src={image.secure_url} alt={image.title} onError={handleUploadImageError} className="max-h-[80vh] max-w-full rounded-2xl object-contain" />
        <figcaption className="mt-3 text-center text-sm text-white">{image.title} · {index + 1} / {images.length}</figcaption>
      </figure>
      <button type="button" onClick={() => onStep(1)} aria-label="Next image" className={`${controlClass} top-1/2 right-3 -translate-y-1/2`}>
        <ChevronRight size={24} />
      </button>
    </div>
  )
}

export default function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [category, setCategory] = useState('All')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const { data } = useApiData(async () => {
    const [galleryRes, siteRes] = await Promise.all([
      api.getGallery().catch(() => null),
      api.getSite().catch(() => null),
    ])
    return {
      images: galleryRes?.data?.length ? galleryRes.data.map(mapGalleryImage) : fallbackGallery.map(mapFallbackGalleryImage),
      social: siteRes?.data ? mapSiteSettings(siteRes.data).social : fallbackSite.social,
    }
  }, [])

  const allImages = useMemo(() => data?.images ?? fallbackGallery.map(mapFallbackGalleryImage), [data])
  const social = data?.social?.length ? data.social : fallbackSite.social
  const followLink = social.find((link) => /instagram/i.test(link.label || link.platform)) ?? social[0]

  const categories = useMemo(() => [...new Set(allImages.map((image) => image.category).filter(Boolean))], [allImages])
  const albums = useMemo(
    () => categories.map((name) => {
      const photos = allImages.filter((image) => image.category === name)
      return { name, count: photos.length, cover: photos[0], under: photos[1] ?? photos[0] }
    }),
    [categories, allImages],
  )

  const filtered = category === 'All' ? allImages : allImages.filter((image) => image.category === category)
  const shown = filtered.slice(0, visibleCount)

  const pickCategory = (next) => {
    setCategory(next)
    setVisibleCount(PAGE_SIZE)
    setSelectedIndex(null)
  }

  const closeLightbox = useCallback(() => setSelectedIndex(null), [])
  const stepLightbox = useCallback(
    (delta) => setSelectedIndex((prev) => (prev === null ? prev : (prev + delta + filtered.length) % filtered.length)),
    [filtered.length],
  )

  usePageMeta('Gallery - Vision Mentors Group')

  return (
    <PageLayout>
      <section className="pt-4 pb-7 lg:pt-[52px] lg:pb-8">
        <div className="container-site flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow className="mb-3">Gallery</Eyebrow>
            <h1 className="text-ink">Moments from <Accent>the field</Accent></h1>
            <p className="mt-3 max-w-[680px] text-slate lg:text-lg">
              Classrooms, clinics, community meetings and celebrations: a look at the people behind our work.
            </p>
          </div>
          <dl className="flex gap-3">
            {[
              [allImages.length, 'photos'],
              [categories.length, 'albums'],
            ].map(([value, label]) => (
              <div key={label} className="flex min-w-[126px] flex-col-reverse items-center rounded-[18px] bg-mist px-5 py-3">
                <dt className="text-[13px] text-slate">{label}</dt>
                <dd className="stat text-[2rem] text-navy">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="photos" className="scroll-mt-24 pb-16 lg:pb-[72px]">
        <div className="container-site">
          <FilterPills
            label="Filter photos by album"
            className="mb-5"
            value={category}
            onChange={pickCategory}
            options={['All', ...categories]}
          />

          <ul className="gap-4 sm:columns-2 lg:columns-3">
            {shown.map((image, idx) => (
              <li key={image.public_id || idx} className="mb-4 break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`View photo: ${image.title}`}
                  className={`group relative block w-full overflow-hidden rounded-[22px] ${TILE_HEIGHTS[idx % TILE_HEIGHTS.length]}`}
                >
                  <img
                    src={image.secure_url}
                    alt=""
                    loading={idx < 3 ? 'eager' : 'lazy'}
                    decoding="async"
                    onError={handleUploadImageError}
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {image.category && <Chip className="absolute top-3.5 left-3.5">{image.category}</Chip>}
                </button>
              </li>
            ))}
          </ul>

          {visibleCount < filtered.length && (
            <div className="mt-4 text-center">
              <Button variant="mist" size="lg" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>Load more photos</Button>
            </div>
          )}
        </div>
      </section>

      <section className="section-y bg-mist-soft lg:py-[72px]">
        <div className="container-site">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-ink">Albums</h2>
            <p className="text-sm text-slate">Grouped by program and activity</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4">
            {albums.slice(0, 8).map((album) => (
              <li key={album.name}>
                <a
                  href="#photos"
                  onClick={() => pickCategory(album.name)}
                  aria-label={`Open album: ${album.name}, ${album.count} photos`}
                  className="group block"
                >
                  <span className="relative block h-[150px] sm:h-[210px]">
                    <img src={album.under.secure_url} alt="" loading="lazy" onError={handleUploadImageError} className="absolute inset-x-1 inset-y-2 size-[calc(100%-0.5rem)] rotate-2 rounded-[18px] object-cover" />
                    <img src={album.cover.secure_url} alt="" loading="lazy" onError={handleUploadImageError} className="absolute inset-0 size-full rounded-[18px] object-cover shadow-md" />
                  </span>
                  <span className="mt-3.5 block text-[15px] font-semibold text-ink group-hover:underline">{album.name}</span>
                  <span className="block text-[13px] text-slate">{album.count} photo{album.count === 1 ? '' : 's'}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y lg:py-[72px]">
        <div className="container-site">
          <h2 className="mb-6 text-ink">Videos</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {pendingContent.videos.length > 0
              ? pendingContent.videos.map((video) => (
                  <a key={video.url} href={video.url} target="_blank" rel="noopener noreferrer" className="group block">
                    <span className="flex h-[240px] items-center justify-center rounded-[22px] bg-ink sm:h-[340px]">
                      <span className="flex size-[72px] items-center justify-center rounded-full bg-sun text-navy"><Play size={24} fill="currentColor" aria-hidden="true" /></span>
                    </span>
                    <span className="mt-3 block font-semibold text-ink group-hover:underline">{video.title}</span>
                  </a>
                ))
              : ['Our story in 3 minutes', 'A day with a community health worker'].map((title) => (
                  <div key={title}>
                    <div className="on-dark flex h-[240px] flex-col items-center justify-center gap-3 rounded-[22px] bg-ink text-white sm:h-[340px]">
                      <span aria-hidden="true" className="flex size-[72px] items-center justify-center rounded-full bg-sun text-navy"><Play size={24} fill="currentColor" /></span>
                      <Todo>video URL</Todo>
                    </div>
                    <p className="mt-3 font-semibold text-ink">{title}</p>
                  </div>
                ))}
          </div>
        </div>
      </section>

      <section className="pb-16 lg:pb-[72px]">
        <div className="container-site">
          <div className="mb-6">
            <Eyebrow className="mb-2">Consent and care</Eyebrow>
            <h2 className="text-ink">Our photography ethics</h2>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ETHICS.map((ethic) => (
              <li key={ethic.title} className="rounded-[22px] bg-mist p-6">
                <h3 className="font-sans text-[17px] font-semibold text-ink lg:text-[17px]">{ethic.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate">{ethic.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pb-16 lg:pb-[88px]">
        <div className="container-site">
          <div className="on-dark flex flex-col gap-6 rounded-[26px] bg-navy p-7 text-white lg:flex-row lg:items-center lg:justify-between lg:p-12">
            <div>
              <h2 className="max-w-[560px] text-[1.875rem] lg:text-[2.625rem]">Every photo is a story you can be part of</h2>
              <p className="mt-2 text-sm text-on-dark-muted">
                All photos are shared with consent. Media requests: <a href={`mailto:${MEDIA_EMAIL}`} className="link-inline text-white">{MEDIA_EMAIL}</a>
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="sun"><Link to="/donate#donate">Support Us</Link></Button>
              {followLink && (
                <Button asChild variant="outline-light">
                  <a href={followLink.href} target="_blank" rel="noopener noreferrer">Follow on {(followLink.label || followLink.platform).replace(/\s*\(.*\)/, '')}</a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {selectedIndex !== null && filtered[selectedIndex] && (
        <Lightbox images={filtered} index={selectedIndex} onClose={closeLightbox} onStep={stepLightbox} />
      )}
    </PageLayout>
  )
}
