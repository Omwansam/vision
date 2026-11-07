import { useState, useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Link2, Mail, MessageCircle, Newspaper } from 'lucide-react'
import { PageLayout } from '@/components/PageLayout'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/primitives'
import { ArticleBody } from '@/components/ArticleBody'
import { NewsCard } from '@/components/NewsCard'
import { NotFoundState } from '@/components/NotFoundState'
import { SocialIcon } from '@/components/SocialIcon'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useApiData } from '@/hooks/useApiData'
import { api } from '@/lib/api'
import { mapNewsArticle, mapFallbackNewsArticle, formatNewsDate, estimateReadTime } from '@/lib/mappers'
import { handleUploadImageError } from '@/lib/mediaUrl'
import { getNewsBySlug, getRelatedArticles, newsArticles as fallbackNews } from '@/data/news'

function NewsNotFound() {
  return (
    <NotFoundState
      icon={Newspaper}
      title="Article not found"
      message="This story may have been moved or is no longer available."
      backTo="/news"
      backLabel="Back to News"
    />
  )
}

const shareButton = 'inline-flex size-11 items-center justify-center rounded-full bg-mist text-navy transition-colors hover:bg-line'

function ShareLinks({ article }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? `${window.location.origin}/news/${article.id}` : ''
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(article.title)

  const copyLink = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a className={shareButton} href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">
        <MessageCircle size={18} />
      </a>
      <a className={shareButton} href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
        <SocialIcon name="x" size={16} />
      </a>
      <a className={shareButton} href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook">
        <SocialIcon name="facebook" size={18} />
      </a>
      <a className={shareButton} href={`mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`Read this update from Vision Mentors Group: ${url}`)}`} aria-label="Share by email">
        <Mail size={18} />
      </a>
      <button type="button" className={shareButton} onClick={copyLink} aria-label={copied ? 'Link copied' : 'Copy link'}>
        {copied ? <Check size={18} /> : <Link2 size={18} />}
      </button>
    </div>
  )
}

function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setProgress(docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div aria-hidden="true" className="fixed top-0 right-0 left-0 z-[60] h-1">
      <div className="h-full bg-sun transition-[width] duration-150" style={{ width: `${progress}%` }} />
    </div>
  )
}

export default function NewsDetail() {
  const { slug } = useParams()

  const { data: article, loading } = useApiData(async () => {
    try {
      const res = await api.getNewsArticle(slug)
      return mapNewsArticle(res.data)
    } catch {
      const fallback = getNewsBySlug(slug)
      return fallback ? mapFallbackNewsArticle(fallback) : null
    }
  }, [slug])

  const { data: allArticles = [] } = useApiData(async () => {
    try {
      const res = await api.getNews({ limit: 20 })
      return res.data?.map(mapNewsArticle) || []
    } catch {
      return []
    }
  }, [])

  const related = useMemo(() => {
    if (!article) return []
    const fromApi = allArticles.filter((a) => a.id !== article.id && a.category === article.category).slice(0, 3)
    if (fromApi.length) return fromApi
    return getRelatedArticles(article.id).map(mapFallbackNewsArticle)
  }, [article, allArticles])

  const { previous, next } = useMemo(() => {
    if (!article) return {}
    const list = allArticles.length ? allArticles : fallbackNews.map(mapFallbackNewsArticle)
    const idx = list.findIndex((a) => a.id === article.id)
    return { previous: idx > 0 ? list[idx - 1] : null, next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null }
  }, [article, allArticles])

  usePageMeta(
    article ? `${article.title} - Vision Mentors Group` : 'Article Not Found - Vision Mentors Group',
    article?.excerpt,
  )

  if (loading) {
    return (
      <PageLayout>
        <section role="status" className="section-y text-center text-slate">Loading article…</section>
      </PageLayout>
    )
  }

  if (!article) return <NewsNotFound />

  const readTime = estimateReadTime(article)

  return (
    <PageLayout>
      <ReadingProgress />
      <article>
        <div className="mx-auto max-w-[740px] px-5 pt-3 lg:pt-8">
          <nav aria-label="Breadcrumb" className="text-[13px] text-slate">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link to="/" className="inline-flex min-h-11 items-center underline underline-offset-3">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/news" className="inline-flex min-h-11 items-center underline underline-offset-3">News</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{article.category}</li>
            </ol>
          </nav>
          <Chip tone={/health/i.test(article.category) ? 'health' : 'mist'} className="mt-1">{article.category}</Chip>
          <h1 className="mt-4 text-[2.25rem] leading-[1.08] text-ink lg:text-[3.25rem]">{article.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate lg:text-xl">{article.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3.5">
            <div>
              {article.author && <p className="text-[15px] font-semibold text-ink">{article.author}</p>}
              <p className="text-[13px] text-slate">{formatNewsDate(article.date)} · {readTime} min read</p>
            </div>
            <ShareLinks article={article} />
          </div>
        </div>

        <div className="container-site mt-7 lg:mt-9">
          <img
            src={article.image}
            alt=""
            onError={handleUploadImageError}
            className="h-[260px] w-full rounded-[26px] object-cover sm:h-[380px] lg:h-[560px]"
          />
        </div>

        <div className="mx-auto max-w-[740px] px-5 pt-8 lg:pt-10">
          <ArticleBody blocks={article.body} />

          <p className="mt-7 inline-block rounded-full bg-mist px-3.5 py-1.5 text-[13px] font-semibold text-ink">#{article.category}</p>

          <div className="on-dark mt-8 flex flex-col gap-4 rounded-[26px] bg-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between lg:p-8">
            <div>
              <h2 className="text-[1.625rem]">Support this program</h2>
              <p className="mt-1 text-sm text-on-dark-muted">Your support directly funds programs that transform lives and strengthen communities.</p>
            </div>
            <Button asChild variant="sun"><Link to="/donate#donate">Donate now</Link></Button>
          </div>

          <nav aria-label="More articles" className="mt-7 mb-14 flex flex-col justify-between gap-5 sm:flex-row">
            {previous ? (
              <Link to={`/news/${previous.id}`} className="block min-h-11 max-w-[320px]">
                <span className="flex items-center gap-1 text-[13px] text-slate"><ArrowLeft size={13} aria-hidden="true" /> Previous</span>
                <span className="mt-0.5 block text-[15px] leading-snug font-semibold text-navy">{previous.title}</span>
              </Link>
            ) : <span />}
            {next && (
              <Link to={`/news/${next.id}`} className="block min-h-11 max-w-[320px] sm:text-right">
                <span className="flex items-center gap-1 text-[13px] text-slate sm:justify-end">Next <ArrowRight size={13} aria-hidden="true" /></span>
                <span className="mt-0.5 block text-[15px] leading-snug font-semibold text-navy">{next.title}</span>
              </Link>
            )}
          </nav>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section-y bg-mist-soft lg:py-[72px]">
          <div className="container-site">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-[2rem] text-ink lg:text-[2.25rem]">Related stories</h2>
              <Link to="/news" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-navy underline underline-offset-4">
                All news <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-x-4 gap-y-8 md:grid-cols-3">
              {related.map((item) => (
                <NewsCard key={item.id} article={item} variant="compact" />
              ))}
            </div>
          </div>
        </section>
      )}
    </PageLayout>
  )
}
