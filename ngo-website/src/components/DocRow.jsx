import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatFileSize } from '@/lib/format'
import { cn } from '@/lib/utils'

/** One downloadable document. Without a file it offers to request a copy by email. */
export function DocRow({ title, meta, fileUrl, fileSize, requestEmail, kind = 'PDF', onDark = false, muted = false }) {
  const href = fileUrl ?? `mailto:${requestEmail}?subject=${encodeURIComponent(`Request: ${title}`)}`
  const details = [meta, formatFileSize(fileSize)].filter(Boolean).join(' · ')
  return (
    <div className={cn('flex items-center gap-3.5 rounded-[18px] p-3.5', onDark ? 'border border-white/25' : 'border border-line bg-white')}>
      <span
        aria-hidden="true"
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold',
          kind === 'DOC' ? 'bg-mint-soft text-forest' : onDark ? 'bg-sun text-ink' : 'bg-sun-soft text-sun-ink',
        )}
      >
        {kind}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('text-[15px] leading-snug font-semibold', onDark ? 'text-white' : 'text-ink')}>{title}</p>
        {details && <p className={cn('text-[13px]', onDark ? 'text-on-dark-muted' : 'text-slate')}>{details}</p>}
      </div>
      <Button asChild size="sm" variant={onDark ? 'sun' : muted ? 'mist' : 'default'} className="shrink-0">
        <a
          href={href}
          {...(fileUrl ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          aria-label={`${fileUrl ? 'Download' : 'Request'} ${title}`}
        >
          {fileUrl ? <Download className="sm:hidden" /> : null}
          <span className={fileUrl ? 'hidden sm:inline' : ''}>{fileUrl ? 'Download' : 'Request'}</span>
        </a>
      </Button>
    </div>
  )
}
