import { mapEmbedUrl } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Live Google map pinned on an office. The iframe keeps Google's own controls and attribution clear. */
export function OfficeMap({ addressLine1, className }) {
  return (
    <iframe
      title={`Map showing ${addressLine1}`}
      src={mapEmbedUrl(addressLine1)}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
      className={cn('block w-full border-0 bg-map', className)}
    />
  )
}
