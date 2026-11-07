import { cn } from '@/lib/utils'

const cardClass =
  'flex h-full min-h-[104px] flex-col items-center justify-center gap-2 rounded-[18px] border border-line bg-white p-3 text-center'

function PartnerCard({ partner }) {
  const label = partner.shortName ?? partner.name
  const content = (
    <>
      {partner.logo && (
        <span className="flex h-14 w-full items-center justify-center">
          {/* Empty alt when the caption already gives the full name, so it isn't read twice. */}
          <img src={partner.logo} alt={label === partner.name ? '' : partner.name} loading="lazy" className="max-h-full max-w-[82%] rounded object-contain" />
        </span>
      )}
      <span className="text-xs leading-snug font-semibold text-slate">{label}</span>
    </>
  )

  if (partner.website) {
    return (
      <a href={partner.website} target="_blank" rel="noopener noreferrer" className={cn(cardClass, 'transition-colors hover:border-navy')}>
        {content}
      </a>
    )
  }
  return <div className={cardClass}>{content}</div>
}

/** Partner logos as small captioned cards. Two government crests look alike at this size, hence the captions. */
export function PartnerLogos({ partners, className }) {
  return (
    <ul className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6', className)}>
      {partners.map((partner) => (
        <li key={partner.name}>
          <PartnerCard partner={partner} />
        </li>
      ))}
    </ul>
  )
}
