import { Link } from 'react-router-dom'
import { Chip } from '@/components/ui/primitives'
import { PhotoTile } from '@/components/PhotoTile'
import { estimateReadTime, formatNewsDate } from '@/lib/mappers'
import { handleUploadImageError } from '@/lib/mediaUrl'

function articleHref(article) {
  return `/news/${article.id}`
}

/**
 * `default` is the "Latest" grid card, `featured` the big photo card, `side` the
 * small row beside it, and `compact` the related-stories card under an article.
 */
export function NewsCard({ article, variant = 'default' }) {
  const href = articleHref(article)
  const readTime = estimateReadTime(article)

  if (variant === 'featured') {
    return (
      <Link to={href} className="group block h-full">
        <PhotoTile src={article.image} className="h-[340px] rounded-[26px] lg:h-full lg:min-h-[460px]" loading="eager">
          <div className="p-1 lg:p-3">
            <Chip tone="sun" className="mb-4">Featured · {article.category}</Chip>
            <h2 className="max-w-xl text-[1.75rem] leading-[1.12] text-white group-hover:underline lg:text-[2.625rem]">{article.title}</h2>
            <p className="mt-3 text-sm text-on-dark-muted">{formatNewsDate(article.date)} · {readTime} min read</p>
          </div>
        </PhotoTile>
      </Link>
    )
  }

  if (variant === 'side') {
    return (
      <Link to={href} className="group flex min-h-[136px] items-center gap-4 rounded-[22px] bg-mist p-3.5 transition-colors hover:bg-line">
        <img src={article.image} alt="" loading="lazy" onError={handleUploadImageError} className="size-[110px] shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0">
          <p className="eyebrow text-xs text-sky">{article.category}</p>
          <h3 className="mt-1 font-sans text-[15px] leading-snug font-semibold text-ink group-hover:underline">{article.title}</h3>
          <p className="mt-1 text-[13px] text-slate">{formatNewsDate(article.date)}</p>
        </div>
      </Link>
    )
  }

  if (variant === 'compact') {
    return (
      <Link to={href} className="group block h-full">
        <img src={article.image} alt="" loading="lazy" onError={handleUploadImageError} className="h-[210px] w-full rounded-[22px] object-cover" />
        <p className="mt-3 text-[13px] text-slate">{article.category} · {formatNewsDate(article.date)}</p>
        <h3 className="mt-1 text-xl leading-snug text-ink group-hover:underline">{article.title}</h3>
      </Link>
    )
  }

  return (
    <Link to={href} className="group block h-full">
      <div className="relative">
        <img src={article.image} alt="" loading="lazy" onError={handleUploadImageError} className="h-[230px] w-full rounded-[22px] object-cover" />
        <Chip className="absolute top-3.5 left-3.5">{article.category}</Chip>
      </div>
      <p className="mt-3 text-[13px] text-slate">{formatNewsDate(article.date)} · {readTime} min read</p>
      <h3 className="mt-1.5 text-[1.3125rem] leading-snug text-ink group-hover:underline">{article.title}</h3>
      <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-slate">{article.excerpt}</p>
    </Link>
  )
}
