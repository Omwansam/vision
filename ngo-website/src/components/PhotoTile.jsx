import { handleUploadImageError } from '@/lib/mediaUrl'
import { cn } from '@/lib/utils'

/** Rounded photo with an ink wash so overlaid text stays readable. */
export function PhotoTile({ src, alt = '', className, imageClassName, contentClassName, wash = true, children, loading = 'lazy', style }) {
  return (
    <div className={cn('relative overflow-hidden rounded-3xl bg-ink', className)} style={style}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={cn('absolute inset-0 size-full object-cover', imageClassName)}
        onError={handleUploadImageError}
      />
      {wash && <div className={cn('absolute inset-0', wash === true ? 'bg-gradient-to-t from-ink/95 via-ink/70 via-50% to-ink/5' : wash)} />}
      {children && <div className={cn('on-dark relative flex h-full flex-col justify-end p-5 text-white', contentClassName)}>{children}</div>}
    </div>
  )
}
